import bindAll from 'lodash.bindall';
import classNames from 'classnames';
import PropTypes from 'prop-types';
import React from 'react';
import {defineMessages, injectIntl, intlShape} from 'react-intl';

import {exampleAssetUrl} from '../../lib/example-library';

import styles from './example-library.css';

const messages = defineMessages({
    title: {
        defaultMessage: 'Choose a Tutorial',
        description: 'Heading for the example project library',
        id: 'gui.exampleLibrary.title'
    },
    back: {
        defaultMessage: 'Back',
        description: 'Button to close the example project library',
        id: 'gui.exampleLibrary.back'
    },
    search: {
        defaultMessage: 'Search',
        description: 'Placeholder for the example library search field',
        id: 'gui.exampleLibrary.search'
    },
    all: {
        defaultMessage: 'All',
        description: 'Filter that shows every example project',
        id: 'gui.exampleLibrary.all'
    },
    loading: {
        defaultMessage: 'Loading examples…',
        description: 'Shown while the example catalog is loading',
        id: 'gui.exampleLibrary.loading'
    },
    loadError: {
        defaultMessage: 'Could not load the example list.',
        description: 'Shown when the example catalog fails to load',
        id: 'gui.exampleLibrary.loadError'
    },
    addXml: {
        defaultMessage: 'upload xml',
        description: 'Button to import an XML block template',
        id: 'gui.exampleLibrary.addXml'
    },
    xmlBadge: {
        defaultMessage: 'XML',
        description: 'Badge for XML block templates',
        id: 'gui.exampleLibrary.xmlBadge'
    },
    xmlPlaceholder: {
        defaultMessage: 'Block template',
        description: 'Placeholder text for XML cards without a thumbnail',
        id: 'gui.exampleLibrary.xmlPlaceholder'
    },
    deleteTemplate: {
        defaultMessage: 'hapus',
        description: 'Button to delete a user-added XML template',
        id: 'gui.exampleLibrary.deleteTemplate'
    },
    deleteConfirm: {
        defaultMessage: 'Delete this template?',
        description: 'Confirmation before deleting a user-added template',
        id: 'gui.exampleLibrary.deleteConfirm'
    },
    deleteAllConfirm: {
        defaultMessage: 'Delete all uploaded templates?',
        description: 'Confirmation before deleting every user-added template',
        id: 'gui.exampleLibrary.deleteAllConfirm'
    }
});

const ALL_CATEGORY = 'all';

class ExampleLibraryComponent extends React.Component {
    constructor (props) {
        super(props);
        bindAll(this, [
            'handleSearchChange',
            'handleKeyDown',
            'handleAddClick',
            'handleFileSelected',
            'handleDeleteClick',
            'handleDeleteAllClick',
            'setFileInput'
        ]);
        this.state = {
            query: '',
            category: ALL_CATEGORY
        };
        this.fileInput = null;
    }
    componentDidMount () {
        document.addEventListener('keydown', this.handleKeyDown);
    }
    componentWillUnmount () {
        document.removeEventListener('keydown', this.handleKeyDown);
    }
    setFileInput (ref) {
        this.fileInput = ref;
    }
    handleKeyDown (event) {
        if (event.key === 'Escape') {
            this.props.onRequestClose();
        }
    }
    handleSearchChange (event) {
        this.setState({query: event.target.value});
    }
    handleAddClick () {
        if (this.fileInput) {
            this.fileInput.click();
        }
    }
    handleFileSelected (event) {
        const file = event.target.files && event.target.files[0];
        event.target.value = '';
        if (!file) return;
        this.props.onAddXmlFile(file);
    }
    handleDeleteClick (event, item) {
        event.stopPropagation();
        const ready = confirm( // eslint-disable-line no-alert
            this.props.intl.formatMessage(messages.deleteConfirm)
        );
        if (!ready) return;
        this.props.onDelete(item);
    }
    handleDeleteAllClick () {
        const userTemplates = this.props.examples.filter(item => item.userAdded);
        if (!userTemplates.length) return;
        const ready = confirm( // eslint-disable-line no-alert
            this.props.intl.formatMessage(messages.deleteAllConfirm)
        );
        if (!ready) return;
        userTemplates.forEach(item => this.props.onDelete(item));
    }
    userTemplateCount () {
        return this.props.examples.filter(item => item.userAdded).length;
    }
    filteredExamples () {
        const query = this.state.query.trim().toLowerCase();
        return this.props.examples.filter(item => {
            if (this.state.category !== ALL_CATEGORY && item.category !== this.state.category) {
                return false;
            }
            if (!query) return true;
            return String(item.title || '').toLowerCase().indexOf(query) !== -1;
        });
    }
    isXmlItem (item) {
        return Boolean(item.xmlContent || item.xml || item.type === 'xml');
    }
    renderCardMedia (item) {
        if (item.thumbnail) {
            return (
                <img
                    alt=""
                    className={styles.thumb}
                    src={exampleAssetUrl(item.thumbnail)}
                />
            );
        }
        return <div className={styles.thumbPlaceholder} aria-hidden="true" />;
    }
    render () {
        const {intl} = this.props;
        const examples = this.filteredExamples();
        let status = null;
        if (this.props.loading) {
            status = intl.formatMessage(messages.loading);
        } else if (this.props.error) {
            status = intl.formatMessage(messages.loadError);
        }

        return (
            <div className={styles.page}>
                <header className={styles.header}>
                    <button
                        className={styles.back}
                        type="button"
                        onClick={this.props.onRequestClose}
                    >
                        <svg
                            className={styles.backIcon}
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                        >
                            <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
                        </svg>
                        {intl.formatMessage(messages.back)}
                    </button>
                    <h2 className={styles.title}>
                        {intl.formatMessage(messages.title)}
                    </h2>
                </header>
                <div className={styles.toolbar}>
                    <label className={styles.search}>
                        <svg
                            className={styles.searchIcon}
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                        >
                            <circle cx="11" cy="11" r="6" />
                            <path d="M16 16l5 5" />
                        </svg>
                        <input
                            className={styles.searchInput}
                            placeholder={intl.formatMessage(messages.search)}
                            type="search"
                            value={this.state.query}
                            onChange={this.handleSearchChange}
                        />
                    </label>
                    {this.props.categories.length > 0 ? (
                        <div className={styles.chips}>
                            <button
                                className={classNames(styles.chip, {
                                    [styles.chipSelected]: this.state.category === ALL_CATEGORY
                                })}
                                type="button"
                                onClick={() => this.setState({category: ALL_CATEGORY})}
                            >
                                {intl.formatMessage(messages.all)}
                            </button>
                            {this.props.categories.map(category => {
                                const id = typeof category === 'string' ? category : category.id;
                                const name = typeof category === 'string' ? category : category.name;
                                if (!id) return null;
                                return (
                                    <button
                                        key={id}
                                        className={classNames(styles.chip, {
                                            [styles.chipSelected]: this.state.category === id
                                        })}
                                        type="button"
                                        onClick={() => this.setState({category: id})}
                                    >
                                        {name || id}
                                    </button>
                                );
                            })}
                        </div>
                    ) : null}
                    <div className={styles.toolbarActions}>
                        <button
                            className={styles.addButton}
                            type="button"
                            onClick={this.handleAddClick}
                        >
                            {intl.formatMessage(messages.addXml)}
                        </button>
                        <button
                            className={styles.deleteToolbarButton}
                            disabled={this.userTemplateCount() === 0}
                            type="button"
                            onClick={this.handleDeleteAllClick}
                        >
                            {intl.formatMessage(messages.deleteTemplate)}
                        </button>
                        <input
                            ref={this.setFileInput}
                            accept=".xml,text/xml,application/xml"
                            className={styles.hiddenInput}
                            type="file"
                            onChange={this.handleFileSelected}
                        />
                    </div>
                </div>
                <div className={styles.grid}>
                    {status ? (
                        <div className={styles.status}>{status}</div>
                    ) : examples.map(item => (
                        <article
                            key={item.id}
                            className={styles.card}
                        >
                            <button
                                className={styles.cardButton}
                                type="button"
                                onClick={() => this.props.onSelect(item)}
                            >
                                <span className={styles.preview}>
                                    {item.thumbnail ? (
                                        this.renderCardMedia(item)
                                    ) : (
                                        <span className={styles.previewIcon} aria-hidden="true">
                                            {this.isXmlItem(item) ? (
                                                <svg viewBox="0 0 48 48" className={styles.previewSvg}>
                                                    <rect x="8" y="6" width="32" height="36" rx="4" />
                                                    <path d="M16 16h16M16 24h16M16 32h10" />
                                                </svg>
                                            ) : (
                                                <svg viewBox="0 0 48 48" className={styles.previewSvg}>
                                                    <rect x="6" y="14" width="22" height="12" rx="3" />
                                                    <rect x="20" y="28" width="22" height="12" rx="3" />
                                                </svg>
                                            )}
                                        </span>
                                    )}
                                </span>
                                <span className={styles.cardBody}>
                                    <span className={styles.name}>
                                        {item.title || intl.formatMessage(messages.xmlPlaceholder)}
                                    </span>
                                </span>
                            </button>
                            {item.userAdded ? (
                                <button
                                    className={styles.deleteButton}
                                    type="button"
                                    onClick={event => this.handleDeleteClick(event, item)}
                                >
                                    {intl.formatMessage(messages.deleteTemplate)}
                                </button>
                            ) : null}
                        </article>
                    ))}
                </div>
            </div>
        );
    }
}

ExampleLibraryComponent.propTypes = {
    categories: PropTypes.arrayOf(PropTypes.shape({
        id: PropTypes.string.isRequired,
        name: PropTypes.string.isRequired
    })),
    error: PropTypes.bool,
    examples: PropTypes.arrayOf(PropTypes.shape({
        id: PropTypes.string.isRequired,
        title: PropTypes.string,
        category: PropTypes.string,
        thumbnail: PropTypes.string,
        project: PropTypes.string,
        xml: PropTypes.string,
        xmlContent: PropTypes.string,
        type: PropTypes.string,
        userAdded: PropTypes.bool
    })),
    intl: intlShape.isRequired,
    loading: PropTypes.bool,
    onAddXmlFile: PropTypes.func.isRequired,
    onDelete: PropTypes.func.isRequired,
    onRequestClose: PropTypes.func.isRequired,
    onSelect: PropTypes.func.isRequired
};

ExampleLibraryComponent.defaultProps = {
    categories: [],
    error: false,
    examples: [],
    loading: false
};

export default injectIntl(ExampleLibraryComponent);
