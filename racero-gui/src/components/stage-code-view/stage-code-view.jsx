import PropTypes from 'prop-types';
import React from 'react';
import classNames from 'classnames';
import {FormattedMessage} from 'react-intl';

import Box from '../box/box.jsx';
import {CODE_LANGUAGES} from '../../lib/layout-constants.js';
import {getStageDimensions} from '../../lib/screen-utils.js';

import styles from './stage-code-view.css';

const StageCodeViewComponent = props => {
    const {
        code,
        codeLanguage,
        consoleTab,
        isDirty,
        isFullScreen,
        isSimulating,
        isUploading,
        logs,
        onChange,
        onClearLog,
        onClearSerial,
        onConsoleTabLog,
        onConsoleTabSerial,
        onCopy,
        onKeyDown,
        onPortChange,
        onBaudChange,
        onConnectSerial,
        onDisconnectSerial,
        onRefreshPorts,
        onResetFromBlocks,
        onRun,
        onStop,
        onUpload,
        onSelectCpp,
        onSelectPython,
        onSendSerial,
        onSendTextChange,
        ports,
        sendText,
        serialBaud,
        serialConnected,
        serialOut,
        serialPort,
        serialStatus,
        stageSize,
        logBottomRef,
        serialBottomRef
    } = props;

    const stageDimensions = getStageDimensions(stageSize, isFullScreen);
    const hasCode = Boolean(code && String(code).trim());

    return (
        <Box
            className={styles.codeView}
            style={{
                width: stageDimensions.width
            }}
        >
            <div className={styles.toolbar}>
                <button
                    type="button"
                    className={classNames(
                        styles.langButton,
                        {[styles.langButtonActive]: codeLanguage === CODE_LANGUAGES.cpp}
                    )}
                    onClick={onSelectCpp}
                >
                    C++
                </button>
                <button
                    type="button"
                    className={classNames(
                        styles.langButton,
                        {[styles.langButtonActive]: codeLanguage === CODE_LANGUAGES.python}
                    )}
                    onClick={onSelectPython}
                >
                    Python
                </button>
                {isDirty ? (
                    <span className={styles.dirtyBadge}>
                        <FormattedMessage
                            defaultMessage="Edited"
                            description="Badge when user edited code manually"
                            id="gui.stageCodeView.edited"
                        />
                    </span>
                ) : null}
                <div className={styles.spacer} />
                <button
                    type="button"
                    className={styles.copyButton}
                    onClick={onResetFromBlocks}
                    title="Reload code generated from blocks"
                >
                    <FormattedMessage
                        defaultMessage="From blocks"
                        description="Reload preview code from blocks"
                        id="gui.stageCodeView.fromBlocks"
                    />
                </button>
                <button
                    type="button"
                    className={styles.copyButton}
                    onClick={onCopy}
                    disabled={!hasCode}
                >
                    <FormattedMessage
                        defaultMessage="Copy"
                        description="Copy generated code to clipboard"
                        id="gui.stageCodeView.copy"
                    />
                </button>
                {isSimulating ? (
                    <button
                        type="button"
                        className={styles.stopButton}
                        onClick={onStop}
                        title="Stop simulation"
                    >
                        <FormattedMessage
                            defaultMessage="Stop"
                            description="Stop block simulation"
                            id="gui.stageCodeView.stop"
                        />
                    </button>
                ) : (
                    <button
                        type="button"
                        className={styles.runButton}
                        onClick={onRun}
                        disabled={isUploading}
                        title="Simulate blocks in Log without connecting a board"
                    >
                        <FormattedMessage
                            defaultMessage="Run"
                            description="Simulate block actions in the log before board upload"
                            id="gui.stageCodeView.run"
                        />
                    </button>
                )}
                <button
                    type="button"
                    className={styles.uploadButton}
                    onClick={onUpload}
                    disabled={isSimulating || isUploading}
                    title="Compile and upload sketch to board"
                >
                    <FormattedMessage
                        defaultMessage="Upload"
                        description="Compile and flash sketch to the board"
                        id="gui.stageCodeView.upload"
                    />
                </button>
            </div>
            <textarea
                className={styles.codeEditor}
                spellCheck={false}
                value={code}
                onChange={onChange}
                onKeyDown={onKeyDown}
                placeholder={
                    codeLanguage === CODE_LANGUAGES.python ?
                        '# Write Python here, or add blocks then click From blocks' :
                        '// Write C++ here, or add blocks then click From blocks'
                }
            />
            <div className={styles.console}>
                <div className={styles.consoleHeader}>
                    <button
                        type="button"
                        className={classNames(
                            styles.consoleTab,
                            {[styles.consoleTabActive]: consoleTab === 'log'}
                        )}
                        onClick={onConsoleTabLog}
                    >
                        <FormattedMessage
                            defaultMessage="Log"
                            description="Code mode compile/upload log tab"
                            id="gui.stageCodeView.tabLog"
                        />
                    </button>
                    <button
                        type="button"
                        className={classNames(
                            styles.consoleTab,
                            {[styles.consoleTabActive]: consoleTab === 'serial'}
                        )}
                        onClick={onConsoleTabSerial}
                    >
                        <FormattedMessage
                            defaultMessage="Serial"
                            description="Code mode serial monitor tab"
                            id="gui.stageCodeView.tabSerial"
                        />
                    </button>
                    <div className={styles.spacer} />
                    {consoleTab === 'log' ? (
                        <button
                            type="button"
                            className={styles.copyButton}
                            onClick={onClearLog}
                        >
                            Clear
                        </button>
                    ) : (
                        <button
                            type="button"
                            className={styles.copyButton}
                            onClick={onClearSerial}
                        >
                            Clear
                        </button>
                    )}
                </div>
                {consoleTab === 'log' ? (
                    <div className={styles.consoleBody}>
                        <pre className={styles.consolePre}>
                            {logs || 'Log compile/upload muncul di sini setelah Run…\n'}
                        </pre>
                        <div ref={logBottomRef} />
                    </div>
                ) : (
                    <div className={styles.serialPane}>
                        <div className={styles.serialToolbar}>
                            <input
                                className={styles.serialInput}
                                type="text"
                                value={sendText}
                                placeholder={serialConnected ?
                                    'Kirim (Enter)…' :
                                    'Connect dulu…'}
                                disabled={!serialConnected}
                                onChange={onSendTextChange}
                                onKeyDown={e => {
                                    if (e.key === 'Enter') onSendSerial();
                                }}
                            />
                            <select
                                className={styles.serialSelect}
                                value={serialPort}
                                disabled={serialConnected}
                                onChange={onPortChange}
                            >
                                <option value="">COM…</option>
                                {ports.map(p => (
                                    <option key={p} value={p}>{p}</option>
                                ))}
                            </select>
                            <select
                                className={styles.serialSelect}
                                value={String(serialBaud)}
                                disabled={serialConnected}
                                onChange={onBaudChange}
                            >
                                <option value="9600">9600</option>
                                <option value="57600">57600</option>
                                <option value="115200">115200</option>
                                <option value="230400">230400</option>
                            </select>
                            <button
                                type="button"
                                className={styles.copyButton}
                                onClick={onRefreshPorts}
                                disabled={serialConnected}
                            >
                                ↻
                            </button>
                            {serialConnected ? (
                                <button
                                    type="button"
                                    className={styles.serialDisconnect}
                                    onClick={onDisconnectSerial}
                                >
                                    Disconnect
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    className={styles.serialConnect}
                                    onClick={onConnectSerial}
                                    disabled={!serialPort}
                                >
                                    Connect
                                </button>
                            )}
                        </div>
                        {serialStatus ? (
                            <div className={styles.serialStatus}>{serialStatus}</div>
                        ) : null}
                        <div className={styles.consoleBody}>
                            <pre className={styles.consolePre}>
                                {serialOut || 'Connect ke COMx untuk Serial.println…\n'}
                            </pre>
                            <div ref={serialBottomRef} />
                        </div>
                    </div>
                )}
            </div>
        </Box>
    );
};

StageCodeViewComponent.propTypes = {
    code: PropTypes.string,
    codeLanguage: PropTypes.oneOf(Object.keys(CODE_LANGUAGES)).isRequired,
    consoleTab: PropTypes.oneOf(['log', 'serial']).isRequired,
    isDirty: PropTypes.bool,
    isFullScreen: PropTypes.bool,
    isSimulating: PropTypes.bool,
    isUploading: PropTypes.bool,
    logBottomRef: PropTypes.func,
    logs: PropTypes.string,
    onBaudChange: PropTypes.func.isRequired,
    onChange: PropTypes.func.isRequired,
    onClearLog: PropTypes.func.isRequired,
    onClearSerial: PropTypes.func.isRequired,
    onConnectSerial: PropTypes.func.isRequired,
    onConsoleTabLog: PropTypes.func.isRequired,
    onConsoleTabSerial: PropTypes.func.isRequired,
    onCopy: PropTypes.func.isRequired,
    onDisconnectSerial: PropTypes.func.isRequired,
    onKeyDown: PropTypes.func.isRequired,
    onPortChange: PropTypes.func.isRequired,
    onRefreshPorts: PropTypes.func.isRequired,
    onResetFromBlocks: PropTypes.func.isRequired,
    onRun: PropTypes.func.isRequired,
    onStop: PropTypes.func.isRequired,
    onUpload: PropTypes.func.isRequired,
    onSelectCpp: PropTypes.func.isRequired,
    onSelectPython: PropTypes.func.isRequired,
    onSendSerial: PropTypes.func.isRequired,
    onSendTextChange: PropTypes.func.isRequired,
    ports: PropTypes.arrayOf(PropTypes.string),
    sendText: PropTypes.string,
    serialBaud: PropTypes.number,
    serialBottomRef: PropTypes.func,
    serialConnected: PropTypes.bool,
    serialOut: PropTypes.string,
    serialPort: PropTypes.string,
    serialStatus: PropTypes.string,
    stageSize: PropTypes.string.isRequired
};

export default StageCodeViewComponent;
