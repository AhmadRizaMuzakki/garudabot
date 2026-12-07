import bindAll from 'lodash.bindall';
import PropTypes from 'prop-types';
import React from 'react';
import {connect} from 'react-redux';
import {defineMessages, injectIntl, intlShape} from 'react-intl';

import ExampleLibraryComponent from '../components/example-library/example-library.jsx';
import {
    EXAMPLE_TEMPLATE_LOAD,
    addUserTemplate,
    exampleAssetUrl,
    exampleCatalogUrl,
    loadUserTemplates,
    normalizeTemplateXml,
    removeUserTemplate
} from '../lib/example-library';
import sharedMessages from '../lib/shared-messages';
import log from '../lib/log';
import {
    closeExampleLibrary,
    closeLoadingProject,
    openLoadingProject
} from '../reducers/modals';
import {
    LoadingState,
    onLoadedProject,
    requestProjectUpload,
    setProjectPath
} from '../reducers/project-state';
import {setProjectTitle} from '../reducers/project-title';

const messages = defineMessages({
    missingProject: {
        defaultMessage: 'This example does not have a project or XML template yet.',
        description: 'Shown when an example card has no project or xml file',
        id: 'gui.exampleLibrary.missingProject'
    },
    openError: {
        defaultMessage: 'The example project could not be opened.',
        description: 'Shown when an example project file fails to load',
        id: 'gui.exampleLibrary.openError'
    },
    xmlError: {
        defaultMessage: 'The XML template could not be loaded into blocks.',
        description: 'Shown when an XML template fails to load',
        id: 'gui.exampleLibrary.xmlError'
    },
    xmlImportError: {
        defaultMessage: 'Could not import that XML file.',
        description: 'Shown when importing an XML template fails',
        id: 'gui.exampleLibrary.xmlImportError'
    },
    replaceBlocks: {
        defaultMessage: 'Replace the blocks on the current sprite with this template?',
        description: 'Confirmation before loading an XML template onto the workspace',
        id: 'gui.exampleLibrary.replaceBlocks'
    }
});

class ExampleLibrary extends React.Component {
    constructor (props) {
        super(props);
        bindAll(this, [
            'handleSelect',
            'handleAddXmlFile',
            'handleDelete',
            'refreshExamples'
        ]);
        this.state = {
            loading: false,
            error: false,
            categories: [],
            catalogExamples: [],
            examples: []
        };
    }
    componentDidMount () {
        this.loadCatalog();
    }
    refreshExamples (catalogExamples = this.state.catalogExamples) {
        const userTemplates = loadUserTemplates();
        this.setState({
            examples: userTemplates.concat(catalogExamples)
        });
    }
    loadCatalog () {
        this.setState({loading: true, error: false});
        fetch(exampleCatalogUrl())
            .then(response => {
                if (!response.ok) throw new Error(`catalog ${response.status}`);
                return response.json();
            })
            .then(catalog => {
                const catalogExamples = Array.isArray(catalog.examples) ? catalog.examples : [];
                this.setState({
                    loading: false,
                    categories: Array.isArray(catalog.categories) ? catalog.categories : [],
                    catalogExamples
                });
                this.refreshExamples(catalogExamples);
            })
            .catch(error => {
                log.warn(error);
                this.setState({
                    loading: false,
                    error: true,
                    categories: [],
                    catalogExamples: [],
                    examples: loadUserTemplates()
                });
            });
    }
    readFileAsText (file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(reader.error || new Error('read failed'));
            reader.readAsText(file);
        });
    }
    handleAddXmlFile (file) {
        this.readFileAsText(file)
            .then(text => {
                const title = String(file.name || 'template.xml').replace(/\.xml$/i, '');
                addUserTemplate({
                    title,
                    xmlContent: text
                });
                this.refreshExamples();
            })
            .catch(error => {
                log.warn(error);
                alert(this.props.intl.formatMessage(messages.xmlImportError)); // eslint-disable-line no-alert
            });
    }
    handleDelete (item) {
        if (!item || !item.userAdded) return;
        removeUserTemplate(item.id);
        this.refreshExamples();
    }
    loadXmlTemplate (xmlText) {
        const xml = normalizeTemplateXml(xmlText);
        const ready = confirm(this.props.intl.formatMessage(messages.replaceBlocks)); // eslint-disable-line no-alert
        if (!ready) return;

        this.props.onRequestClose();
        this.props.vm.emit(EXAMPLE_TEMPLATE_LOAD, {xml});
    }
    handleSelect (item) {
        if (item.xmlContent) {
            try {
                this.loadXmlTemplate(item.xmlContent);
            } catch (error) {
                log.warn(error);
                alert(this.props.intl.formatMessage(messages.xmlError)); // eslint-disable-line no-alert
            }
            return;
        }

        if (item.xml) {
            fetch(exampleAssetUrl(item.xml))
                .then(response => {
                    if (!response.ok) throw new Error(`xml ${response.status}`);
                    return response.text();
                })
                .then(text => this.loadXmlTemplate(text))
                .catch(error => {
                    log.warn(error);
                    alert(this.props.intl.formatMessage(messages.xmlError)); // eslint-disable-line no-alert
                });
            return;
        }

        if (this.props.projectChanged) {
            const ready = confirm(this.props.intl.formatMessage(sharedMessages.replaceProjectWarning)); // eslint-disable-line no-alert
            if (!ready) return;
        }
        if (!item.project) {
            alert(this.props.intl.formatMessage(messages.missingProject)); // eslint-disable-line no-alert
            return;
        }

        const uploadAction = requestProjectUpload(this.props.loadingState);
        if (!uploadAction) return;

        this.props.onRequestProjectUpload(uploadAction);
        this.props.onLoadingStarted();
        this.props.onRequestClose();

        fetch(exampleAssetUrl(item.project))
            .then(response => {
                if (!response.ok) throw new Error(`project ${response.status}`);
                return response.arrayBuffer();
            })
            .then(buffer => this.props.vm.loadProject(buffer))
            .then(() => {
                this.props.onSetProjectTitle(item.title || '');
                this.props.onSetProjectPath(null);
                this.props.onLoadingFinished(true);
            })
            .catch(error => {
                log.warn(error);
                alert(this.props.intl.formatMessage(messages.openError)); // eslint-disable-line no-alert
                this.props.onLoadingFinished(false);
            });
    }
    render () {
        if (!this.props.visible) return null;
        return (
            <ExampleLibraryComponent
                categories={this.state.categories}
                error={this.state.error}
                examples={this.state.examples}
                loading={this.state.loading}
                onAddXmlFile={this.handleAddXmlFile}
                onDelete={this.handleDelete}
                onRequestClose={this.props.onRequestClose}
                onSelect={this.handleSelect}
            />
        );
    }
}

ExampleLibrary.propTypes = {
    canSave: PropTypes.bool,
    intl: intlShape.isRequired,
    loadingState: PropTypes.oneOf(Object.keys(LoadingState)),
    onLoadingFinished: PropTypes.func.isRequired,
    onLoadingStarted: PropTypes.func.isRequired,
    onRequestClose: PropTypes.func.isRequired,
    onRequestProjectUpload: PropTypes.func.isRequired,
    onSetProjectPath: PropTypes.func.isRequired,
    onSetProjectTitle: PropTypes.func.isRequired,
    projectChanged: PropTypes.bool,
    visible: PropTypes.bool,
    vm: PropTypes.shape({
        emit: PropTypes.func.isRequired,
        loadProject: PropTypes.func.isRequired
    })
};

const mapStateToProps = state => ({
    loadingState: state.raceroGui.projectState.loadingState,
    projectChanged: state.raceroGui.projectChanged,
    visible: state.raceroGui.modals.exampleLibrary,
    vm: state.raceroGui.vm
});

const mapDispatchToProps = (dispatch, ownProps) => ({
    onLoadingFinished: success => {
        dispatch(onLoadedProject(LoadingState.LOADING_VM_FILE_UPLOAD, ownProps.canSave, success));
        dispatch(closeLoadingProject());
    },
    onLoadingStarted: () => dispatch(openLoadingProject()),
    onRequestClose: () => dispatch(closeExampleLibrary()),
    onRequestProjectUpload: action => dispatch(action),
    onSetProjectPath: path => dispatch(setProjectPath(path)),
    onSetProjectTitle: title => dispatch(setProjectTitle(title))
});

export default injectIntl(connect(
    mapStateToProps,
    mapDispatchToProps
)(ExampleLibrary));
