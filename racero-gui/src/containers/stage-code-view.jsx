import bindAll from 'lodash.bindall';
import debounce from 'lodash.debounce';
import PropTypes from 'prop-types';
import React from 'react';
import ReactDOM from 'react-dom';
import {connect} from 'react-redux';
import VM from 'racero-vm';
import {
    generateCode,
    generatePreviewCode,
    generatePreviewPythonCode
} from 'racero-compiler';

import StageCodeViewComponent from '../components/stage-code-view/stage-code-view.jsx';
import BoardUploaderOverlay from './board-uploader-overlay.jsx';
import {CODE_LANGUAGES, STAGE_DISPLAY_SIZES} from '../lib/layout-constants';
import {setCodeLanguage} from '../reducers/stage-view';
import {
    appendDebugLog,
    appendSerialOut,
    clearDebugLog,
    clearSerialOut,
    setDebugPanelTab,
    setSerialStatus
} from '../reducers/debug-panel';
import {simulateBlocks} from '../lib/block-simulator.js';

const TAB_SPACES = '    ';

class StageCodeView extends React.Component {
    constructor (props) {
        super(props);
        bindAll(this, [
            'handleBaudChange',
            'handleChange',
            'handleClearLog',
            'handleClearSerial',
            'handleConnectSerial',
            'handleConsoleTabLog',
            'handleConsoleTabSerial',
            'handleCopy',
            'handleDisconnectSerial',
            'handleKeyDown',
            'handlePortChange',
            'handleRefreshPorts',
            'handleResetFromBlocks',
            'handleRun',
            'handleStop',
            'handleUpload',
            'handleSelectCpp',
            'handleSelectPython',
            'handleSendSerial',
            'handleSendTextChange',
            'handleUploadClose',
            'refreshCode',
            'setLogBottomRef',
            'setSerialBottomRef'
        ]);
        this.state = {
            code: '',
            isDirty: false,
            drafts: {
                [CODE_LANGUAGES.cpp]: {code: '', isDirty: false},
                [CODE_LANGUAGES.python]: {code: '', isDirty: false}
            },
            consoleTab: 'log',
            ports: [],
            sendText: '',
            isSimulating: false,
            uploadVisible: false,
            uploadCode: ''
        };
        this.debouncedRefresh = debounce(this.refreshCode, 200);
        this.pendingSelection = null;
        this.logBottomRef = null;
        this.serialBottomRef = null;
        this._unlistenLog = null;
        this._unlistenSerial = null;
        this._logBuffer = '';
        this._logFlushTimer = null;
        this._stopSimulation = false;
    }
    componentDidMount () {
        this.refreshCode(true);
        this.props.vm.on('PROJECT_CHANGED', this.debouncedRefresh);
        this.props.vm.on('workspaceUpdate', this.debouncedRefresh);
        this.props.vm.on('targetsUpdate', this.debouncedRefresh);
        this.subscribeEvents();
        this.handleRefreshPorts();
        if (this.props.connectedDevice &&
            !String(this.props.connectedDevice).startsWith('ble:') &&
            !this.props.serialPort) {
            this.props.onSetSerialStatus({port: this.props.connectedDevice});
        }
    }
    componentDidUpdate (prevProps) {
        if (prevProps.codeLanguage !== this.props.codeLanguage) {
            this.loadLanguageDraft(this.props.codeLanguage);
        }
        if (this.props.logs !== prevProps.logs && this.logBottomRef) {
            this.logBottomRef.scrollIntoView({behavior: 'auto'});
        }
        if (this.props.serialOut !== prevProps.serialOut && this.serialBottomRef) {
            this.serialBottomRef.scrollIntoView({behavior: 'auto'});
        }
        if (this.props.connectedDevice &&
            this.props.connectedDevice !== prevProps.connectedDevice &&
            !String(this.props.connectedDevice).startsWith('ble:') &&
            !this.props.serialConnected) {
            this.props.onSetSerialStatus({port: this.props.connectedDevice});
        }
    }
    async componentWillUnmount () {
        this._stopSimulation = true;
        this.debouncedRefresh.cancel();
        this.flushLogBuffer(true);
        this.props.vm.removeListener('PROJECT_CHANGED', this.debouncedRefresh);
        this.props.vm.removeListener('workspaceUpdate', this.debouncedRefresh);
        this.props.vm.removeListener('targetsUpdate', this.debouncedRefresh);
        if (this._unlistenLog) {
            const u = await this._unlistenLog;
            if (typeof u === 'function') u();
        }
        if (this._unlistenSerial) {
            const u = await this._unlistenSerial;
            if (typeof u === 'function') u();
        }
    }
    async subscribeEvents () {
        const tauri = window.__TAURI__;
        if (!tauri || !tauri.event) return;

        this._unlistenLog = tauri.event.listen('compiler-log', event => {
            const payload = String(event.payload || '');
            this._logBuffer += payload.endsWith('\n') ? payload : `${payload}\n`;
            this.scheduleLogFlush();
        });

        this._unlistenSerial = tauri.event.listen('serial-monitor-data', event => {
            const payload = String(event.payload || '');
            this.props.onAppendSerial(payload);
            if (payload.includes('[Serial putus') ||
                payload.includes('Serial Monitor ditutup')) {
                this.props.onSetSerialStatus({
                    connected: false,
                    status: 'Terputus'
                });
            }
        });
    }
    scheduleLogFlush () {
        if (this._logFlushTimer) return;
        this._logFlushTimer = setTimeout(() => {
            this.flushLogBuffer(false);
        }, 200);
    }
    flushLogBuffer (force) {
        if (this._logFlushTimer) {
            clearTimeout(this._logFlushTimer);
            this._logFlushTimer = null;
        }
        if (!this._logBuffer && !force) return;
        if (this._logBuffer) {
            this.props.onAppendLog(this._logBuffer);
            this._logBuffer = '';
        }
    }
    setLogBottomRef (el) {
        this.logBottomRef = el;
    }
    setSerialBottomRef (el) {
        this.serialBottomRef = el;
    }
    generateForLanguage (language) {
        if (language === CODE_LANGUAGES.python) {
            return generatePreviewPythonCode(this.props.vm) || '';
        }
        return generatePreviewCode(this.props.vm) || '';
    }
    loadLanguageDraft (language) {
        const draft = this.state.drafts[language] || {code: '', isDirty: false};
        if (draft.isDirty) {
            this.setState({
                code: draft.code,
                isDirty: true
            });
            return;
        }
        let code = '';
        try {
            code = this.generateForLanguage(language);
        } catch (err) {
            // eslint-disable-next-line no-console
            console.warn('Stage code view: generate failed', err);
            return;
        }
        this.setState(prev => ({
            code,
            isDirty: false,
            drafts: Object.assign({}, prev.drafts, {
                [language]: {code, isDirty: false}
            })
        }));
    }
    refreshCode (force) {
        if (!force && this.state.isDirty) {
            return;
        }
        let code = '';
        try {
            code = this.generateForLanguage(this.props.codeLanguage);
        } catch (err) {
            // eslint-disable-next-line no-console
            console.warn('Stage code view: generate failed', err);
            return;
        }
        if (code === this.state.code && !this.state.isDirty) {
            return;
        }
        const language = this.props.codeLanguage;
        this.setState(prev => ({
            code,
            isDirty: false,
            drafts: Object.assign({}, prev.drafts, {
                [language]: {code, isDirty: false}
            })
        }));
    }
    handleChange (event) {
        const code = event.target.value;
        const language = this.props.codeLanguage;
        this.setState(prev => ({
            code,
            isDirty: true,
            drafts: Object.assign({}, prev.drafts, {
                [language]: {code, isDirty: true}
            })
        }));
    }
    setCodeAndCaret (textarea, code, selectionStart, selectionEnd) {
        const language = this.props.codeLanguage;
        this.pendingSelection = {
            start: selectionStart,
            end: typeof selectionEnd === 'number' ? selectionEnd : selectionStart
        };
        this.setState(prev => ({
            code,
            isDirty: true,
            drafts: Object.assign({}, prev.drafts, {
                [language]: {code, isDirty: true}
            })
        }), () => {
            if (!textarea || !this.pendingSelection) return;
            const {start, end} = this.pendingSelection;
            this.pendingSelection = null;
            textarea.selectionStart = start;
            textarea.selectionEnd = end;
        });
    }
    handleKeyDown (event) {
        const textarea = event.target;
        if (!textarea || textarea.tagName !== 'TEXTAREA') return;

        const {value, selectionStart, selectionEnd} = textarea;
        const hasSelection = selectionStart !== selectionEnd;

        if (event.key === 'Tab') {
            event.preventDefault();

            const lineStart = value.lastIndexOf('\n', selectionStart - 1) + 1;
            let rangeEnd = selectionEnd;
            if (hasSelection && rangeEnd > lineStart && value[rangeEnd - 1] === '\n') {
                rangeEnd -= 1;
            }
            const nextNewline = value.indexOf('\n', Math.max(rangeEnd, selectionStart));
            const lineEnd = nextNewline === -1 ? value.length : nextNewline;

            if (event.shiftKey) {
                const block = value.slice(lineStart, lineEnd);
                const lines = block.split('\n');
                let removedBeforeCaret = 0;
                let removedTotal = 0;
                const outdented = lines.map((line, index) => {
                    let remove = 0;
                    if (line.startsWith(TAB_SPACES)) {
                        remove = TAB_SPACES.length;
                    } else if (line.startsWith('\t')) {
                        remove = 1;
                    } else if (line.startsWith(' ')) {
                        remove = Math.min(TAB_SPACES.length, line.match(/^ +/)[0].length);
                    }
                    if (index === 0) removedBeforeCaret = remove;
                    removedTotal += remove;
                    return line.slice(remove);
                }).join('\n');

                const next = value.slice(0, lineStart) + outdented + value.slice(lineEnd);
                const nextStart = Math.max(lineStart, selectionStart - removedBeforeCaret);
                const nextEnd = Math.max(nextStart, selectionEnd - removedTotal);
                this.setCodeAndCaret(textarea, next, nextStart, hasSelection ? nextEnd : nextStart);
                return;
            }

            if (hasSelection) {
                const block = value.slice(lineStart, lineEnd);
                const lines = block.split('\n');
                const indented = lines.map(line => TAB_SPACES + line).join('\n');
                const next = value.slice(0, lineStart) + indented + value.slice(lineEnd);
                const added = lines.length * TAB_SPACES.length;
                this.setCodeAndCaret(
                    textarea,
                    next,
                    selectionStart + TAB_SPACES.length,
                    selectionEnd + added
                );
                return;
            }

            const next = `${value.slice(0, selectionStart)}${TAB_SPACES}${value.slice(selectionEnd)}`;
            const caret = selectionStart + TAB_SPACES.length;
            this.setCodeAndCaret(textarea, next, caret);
            return;
        }

        if (event.key === 'Enter' && !event.shiftKey && !event.ctrlKey && !event.metaKey && !event.altKey) {
            event.preventDefault();
            const lineStart = value.lastIndexOf('\n', selectionStart - 1) + 1;
            const currentLine = value.slice(lineStart, selectionStart);
            const indentMatch = currentLine.match(/^[ \t]*/);
            const indent = indentMatch ? indentMatch[0] : '';
            const insert = `\n${indent}`;
            const next = `${value.slice(0, selectionStart)}${insert}${value.slice(selectionEnd)}`;
            const caret = selectionStart + insert.length;
            this.setCodeAndCaret(textarea, next, caret);
        }
    }
    handleResetFromBlocks () {
        this.refreshCode(true);
    }
    handleSelectCpp () {
        this.props.onSetCodeLanguage(CODE_LANGUAGES.cpp);
    }
    handleSelectPython () {
        this.props.onSetCodeLanguage(CODE_LANGUAGES.python);
    }
    handleCopy () {
        const {code} = this.state;
        if (!code) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(code).catch(() => {
                this.copyFallback(code);
            });
            return;
        }
        this.copyFallback(code);
    }
    copyFallback (code) {
        const textarea = document.createElement('textarea');
        textarea.value = code;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'absolute';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.select();
        try {
            document.execCommand('copy');
        } finally {
            document.body.removeChild(textarea);
        }
    }
    handleConsoleTabLog () {
        this.setState({consoleTab: 'log'});
        this.props.onSetDebugTab('log');
    }
    handleConsoleTabSerial () {
        this.setState({consoleTab: 'serial'});
        this.props.onSetDebugTab('serial');
        this.handleRefreshPorts();
    }
    handleClearLog () {
        this.flushLogBuffer(true);
        this.props.onClearLog();
    }
    handleClearSerial () {
        this.props.onClearSerial();
    }
    handlePortChange (e) {
        this.props.onSetSerialStatus({port: e.target.value});
    }
    handleBaudChange (e) {
        this.props.onSetSerialStatus({baud: Number(e.target.value) || 115200});
    }
    handleSendTextChange (e) {
        this.setState({sendText: e.target.value});
    }
    async handleRefreshPorts () {
        const tauri = window.__TAURI__;
        if (!tauri || !tauri.core) return;
        try {
            const raw = await tauri.core.invoke('port_list');
            let data = raw;
            if (typeof raw === 'string') {
                try {
                    data = JSON.parse(raw);
                } catch (e) {
                    data = {};
                }
            }
            const list = (data && (data.detected_ports || data.ports)) ||
                (Array.isArray(data) ? data : []);
            const ports = list
                .map(p => {
                    if (typeof p === 'string') return p;
                    if (!p) return null;
                    if (p.port && typeof p.port === 'object') {
                        return p.port.address || p.port.path;
                    }
                    return p.address || p.port || p.name || p.path;
                })
                .filter(p => p && !String(p).toLowerCase().startsWith('ble:'))
                .map(String);
            this.setState({ports});
        } catch (e) {
            this.setState({ports: []});
        }
    }
    async handleConnectSerial () {
        const tauri = window.__TAURI__;
        if (!tauri || !tauri.core) return;
        const port = this.props.serialPort;
        const baud = this.props.serialBaud || 115200;
        if (!port) return;
        try {
            this.props.onSetSerialStatus({status: 'Menyambung…'});
            await tauri.core.invoke('serial_monitor_open', {port, baud});
            this.props.onSetSerialStatus({
                connected: true,
                status: `${port} @ ${baud}`
            });
            this.setState({consoleTab: 'serial'});
            this.props.onSetDebugTab('serial');
        } catch (e) {
            this.props.onSetSerialStatus({
                connected: false,
                status: String(e && e.message ? e.message : e)
            });
        }
    }
    async handleDisconnectSerial () {
        const tauri = window.__TAURI__;
        if (!tauri || !tauri.core) return;
        try {
            await tauri.core.invoke('serial_monitor_close');
        } catch (e) { /* ignore */ }
        this.props.onSetSerialStatus({
            connected: false,
            status: 'Disconnect'
        });
        this.props.onAppendSerial('\n[Disconnect]\n');
    }
    async handleSendSerial () {
        const tauri = window.__TAURI__;
        if (!tauri || !tauri.core) return;
        const text = this.state.sendText;
        if (!text) return;
        try {
            await tauri.core.invoke('serial_monitor_write', {text: `${text}\n`});
            this.setState({sendText: ''});
        } catch (e) {
            this.props.onSetSerialStatus({
                status: String(e && e.message ? e.message : e)
            });
        }
    }
    getFullSketch () {
        return generateCode(this.props.vm) || '';
    }
    async handleRun () {
        // Soft-run: simulate blocks into Log — no board required.
        if (this.state.isSimulating || this.state.uploadVisible) return;

        const target = this.props.vm && this.props.vm.editingTarget;
        const blocks = target && target.blocks;
        if (!blocks) {
            this.props.onAppendLog('Tidak ada block untuk diuji.\n');
            this.setState({consoleTab: 'log'});
            return;
        }

        this._stopSimulation = false;
        this.props.onClearLog();
        this.setState({consoleTab: 'log', isSimulating: true});
        this.props.onSetDebugTab('log');

        try {
            await simulateBlocks(blocks, {
                onLog: line => this.props.onAppendLog(line),
                shouldStop: () => this._stopSimulation
            });
        } catch (err) {
            this.props.onAppendLog(
                `Simulasi gagal: ${err && err.message ? err.message : err}\n`
            );
        } finally {
            this.setState({isSimulating: false});
        }
    }
    handleStop () {
        this._stopSimulation = true;
    }
    handleUpload () {
        if (this.state.isSimulating) {
            this.props.onAppendLog(
                'Hentikan Run (Stop) dulu sebelum Upload.\n'
            );
            this.setState({consoleTab: 'log'});
            return;
        }
        // Allow retry even if a previous overlay left visible=true stuck.
        if (this.state.uploadVisible) {
            this.setState({uploadVisible: false, uploadCode: ''}, () => {
                this.handleUpload();
            });
            return;
        }

        this.setState({consoleTab: 'log'});
        this.props.onSetDebugTab('log');

        if (!this.props.connectedDevice) {
            this.props.onClearLog();
            this.props.onAppendLog(
                'Upload gagal: belum Connect USB/BLE.\n' +
                'Board → Connect dulu, lalu tekan Upload lagi.\n'
            );
            return;
        }

        let cppCode = '';
        try {
            cppCode = this.getFullSketch();
        } catch (err) {
            this.props.onAppendLog(`Upload gagal generate sketch: ${err}\n`);
            return;
        }
        if (!String(cppCode).trim()) {
            this.props.onAppendLog(
                'Upload gagal: sketch kosong. Tambahkan block board dulu.\n'
            );
            return;
        }

        this.props.onClearLog();
        this.props.onAppendLog(
            `Upload: compile & flash ke ${this.props.connectedDevice}…\n`
        );
        this.setState({
            uploadVisible: true,
            uploadCode: cppCode
        });
    }
    handleUploadClose () {
        this.setState({
            uploadVisible: false,
            uploadCode: ''
        });
    }
    render () {
        const overlay = (
            <BoardUploaderOverlay
                isVisible={this.state.uploadVisible}
                cppCode={this.state.uploadCode}
                onClose={this.handleUploadClose}
                vm={this.props.vm}
            />
        );

        return (
            <React.Fragment>
                <StageCodeViewComponent
                    code={this.state.code}
                    codeLanguage={this.props.codeLanguage}
                    consoleTab={this.state.consoleTab}
                    isDirty={this.state.isDirty}
                    isFullScreen={this.props.isFullScreen}
                    isSimulating={this.state.isSimulating}
                    isUploading={this.state.uploadVisible}
                    logBottomRef={this.setLogBottomRef}
                    logs={this.props.logs}
                    onBaudChange={this.handleBaudChange}
                    onChange={this.handleChange}
                    onClearLog={this.handleClearLog}
                    onClearSerial={this.handleClearSerial}
                    onConnectSerial={this.handleConnectSerial}
                    onConsoleTabLog={this.handleConsoleTabLog}
                    onConsoleTabSerial={this.handleConsoleTabSerial}
                    onCopy={this.handleCopy}
                    onDisconnectSerial={this.handleDisconnectSerial}
                    onKeyDown={this.handleKeyDown}
                    onPortChange={this.handlePortChange}
                    onRefreshPorts={this.handleRefreshPorts}
                    onResetFromBlocks={this.handleResetFromBlocks}
                    onRun={this.handleRun}
                    onStop={this.handleStop}
                    onUpload={this.handleUpload}
                    onSelectCpp={this.handleSelectCpp}
                    onSelectPython={this.handleSelectPython}
                    onSendSerial={this.handleSendSerial}
                    onSendTextChange={this.handleSendTextChange}
                    ports={this.state.ports}
                    sendText={this.state.sendText}
                    serialBaud={this.props.serialBaud}
                    serialBottomRef={this.setSerialBottomRef}
                    serialConnected={this.props.serialConnected}
                    serialOut={this.props.serialOut}
                    serialPort={this.props.serialPort}
                    serialStatus={this.props.serialStatus}
                    stageSize={this.props.stageSize}
                />
                {typeof document !== 'undefined' ?
                    ReactDOM.createPortal(overlay, document.body) :
                    overlay}
            </React.Fragment>
        );
    }
}

StageCodeView.propTypes = {
    codeLanguage: PropTypes.oneOf(Object.keys(CODE_LANGUAGES)).isRequired,
    connectedDevice: PropTypes.string,
    isFullScreen: PropTypes.bool,
    logs: PropTypes.string,
    onAppendLog: PropTypes.func.isRequired,
    onAppendSerial: PropTypes.func.isRequired,
    onClearLog: PropTypes.func.isRequired,
    onClearSerial: PropTypes.func.isRequired,
    onSetCodeLanguage: PropTypes.func.isRequired,
    onSetDebugTab: PropTypes.func.isRequired,
    onSetSerialStatus: PropTypes.func.isRequired,
    serialBaud: PropTypes.number,
    serialConnected: PropTypes.bool,
    serialOut: PropTypes.string,
    serialPort: PropTypes.string,
    serialStatus: PropTypes.string,
    stageSize: PropTypes.oneOf(Object.keys(STAGE_DISPLAY_SIZES)).isRequired,
    vm: PropTypes.instanceOf(VM).isRequired
};

const mapStateToProps = state => ({
    codeLanguage: state.raceroGui.stageView.codeLanguage,
    connectedDevice: state.raceroGui.board.connectedDevice,
    isFullScreen: state.raceroGui.mode.isFullScreen,
    logs: state.raceroGui.debugPanel.logs,
    serialBaud: state.raceroGui.debugPanel.serialBaud,
    serialConnected: state.raceroGui.debugPanel.serialConnected,
    serialOut: state.raceroGui.debugPanel.serialOut,
    serialPort: state.raceroGui.debugPanel.serialPort,
    serialStatus: state.raceroGui.debugPanel.serialStatus
});

const mapDispatchToProps = dispatch => ({
    onSetCodeLanguage: language => dispatch(setCodeLanguage(language)),
    onAppendLog: text => dispatch(appendDebugLog(text)),
    onClearLog: () => dispatch(clearDebugLog()),
    onAppendSerial: text => dispatch(appendSerialOut(text)),
    onClearSerial: () => dispatch(clearSerialOut()),
    onSetSerialStatus: opts => dispatch(setSerialStatus(opts)),
    onSetDebugTab: tab => dispatch(setDebugPanelTab(tab))
});

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(StageCodeView);
