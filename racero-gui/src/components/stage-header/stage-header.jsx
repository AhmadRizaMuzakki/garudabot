import {defineMessages, injectIntl, intlShape} from 'react-intl';
import PropTypes from 'prop-types';
import React from 'react';
import classNames from 'classnames';
import {connect} from 'react-redux';
import VM from 'racero-vm';

import Box from '../box/box.jsx';
import Button from '../button/button.jsx';
import ToggleButtons from '../toggle-buttons/toggle-buttons.jsx';
import Controls from '../../containers/controls.jsx';
import {getStageDimensions} from '../../lib/screen-utils';
import {STAGE_SIZE_MODES, STAGE_VIEW_MODES} from '../../lib/layout-constants';

import fullScreenIcon from './icon--fullscreen.svg';
import largeStageIcon from './icon--large-stage.svg';
import smallStageIcon from './icon--small-stage.svg';
import unFullScreenIcon from './icon--unfullscreen.svg';

import raceroLogo from '../menu-bar/racer-logo.svg';
import styles from './stage-header.css';

const messages = defineMessages({
    largeStageSizeMessage: {
        defaultMessage: 'Switch to large stage',
        description: 'Button to change stage size to large',
        id: 'gui.stageHeader.stageSizeLarge'
    },
    smallStageSizeMessage: {
        defaultMessage: 'Switch to small stage',
        description: 'Button to change stage size to small',
        id: 'gui.stageHeader.stageSizeSmall'
    },
    fullStageSizeMessage: {
        defaultMessage: 'Enter full screen mode',
        description: 'Button to change stage size to full screen',
        id: 'gui.stageHeader.stageSizeFull'
    },
    unFullStageSizeMessage: {
        defaultMessage: 'Exit full screen mode',
        description: 'Button to get out of full screen mode',
        id: 'gui.stageHeader.stageSizeUnFull'
    },
    fullscreenControl: {
        defaultMessage: 'Full Screen Control',
        description: 'Button to enter/exit full screen mode',
        id: 'gui.stageHeader.fullscreenControl'
    },
    animationMode: {
        defaultMessage: 'Animation',
        description: 'Show sprite stage animation view',
        id: 'gui.stageHeader.animationMode'
    },
    codeMode: {
        defaultMessage: 'Code',
        description: 'Show generated code view of blocks',
        id: 'gui.stageHeader.codeMode'
    }
});

const StageHeaderComponent = function (props) {
    const {
        isFullScreen,
        isPlayerOnly,
        onKeyPress,
        onSetStageLarge,
        onSetStageSmall,
        onSetStageFull,
        onSetStageUnFull,
        onSetStageViewAnimation,
        onSetStageViewCode,
        showBranding,
        stageSizeMode,
        stageViewMode,
        vm
    } = props;

    let header = null;

    if (isFullScreen) {
        const stageDimensions = getStageDimensions(null, true);
        const stageButton = showBranding ? (
            <div className={styles.embedRaceroLogo}>
                <a
                    href="https://racer-robot.id"
                    rel="noopener noreferrer"
                    target="_blank"
                >
                    <img
                        alt="Racero"
                        src={raceroLogo}
                    />
                </a>
            </div>
        ) : (
            <div className={styles.unselectWrapper}>
                <Button
                    className={styles.stageButton}
                    onClick={onSetStageUnFull}
                    onKeyPress={onKeyPress}
                >
                    <img
                        alt={props.intl.formatMessage(messages.unFullStageSizeMessage)}
                        className={styles.stageButtonIcon}
                        draggable={false}
                        src={unFullScreenIcon}
                        title={props.intl.formatMessage(messages.fullscreenControl)}
                    />
                </Button>
            </div>
        );
        header = (
            <Box className={styles.stageHeaderWrapperOverlay}>
                <Box
                    className={styles.stageMenuWrapper}
                    style={{width: stageDimensions.width}}
                >
                    <Controls vm={vm} />
                    {stageButton}
                </Box>
            </Box>
        );
    } else {
        const stageControls =
            isPlayerOnly ? (
                []
            ) : (
                <React.Fragment>
                    <div className={styles.stageViewToggleGroup}>
                        <button
                            type="button"
                            className={classNames(
                                styles.viewModeButton,
                                {[styles.viewModeButtonSelected]:
                                    stageViewMode === STAGE_VIEW_MODES.animation}
                            )}
                            onClick={onSetStageViewAnimation}
                            title={props.intl.formatMessage(messages.animationMode)}
                        >
                            {props.intl.formatMessage(messages.animationMode)}
                        </button>
                        <button
                            type="button"
                            className={classNames(
                                styles.viewModeButton,
                                {[styles.viewModeButtonSelected]:
                                    stageViewMode === STAGE_VIEW_MODES.code}
                            )}
                            onClick={onSetStageViewCode}
                            title={props.intl.formatMessage(messages.codeMode)}
                        >
                            {props.intl.formatMessage(messages.codeMode)}
                        </button>
                    </div>
                    <div className={styles.stageSizeToggleGroup}>
                        <ToggleButtons
                            buttons={[
                                {
                                    handleClick: onSetStageSmall,
                                    icon: smallStageIcon,
                                    iconClassName: styles.stageButtonIcon,
                                    isSelected: stageSizeMode === STAGE_SIZE_MODES.small,
                                    title: props.intl.formatMessage(messages.smallStageSizeMessage)
                                },
                                {
                                    handleClick: onSetStageLarge,
                                    icon: largeStageIcon,
                                    iconClassName: styles.stageButtonIcon,
                                    isSelected: stageSizeMode === STAGE_SIZE_MODES.large,
                                    title: props.intl.formatMessage(messages.largeStageSizeMessage)
                                }
                            ]}
                        />
                    </div>
                </React.Fragment>
            );
        header = (
            <Box className={styles.stageHeaderWrapper}>
                <Box className={styles.stageMenuWrapper}>
                    <Controls vm={vm} />
                    <div className={styles.stageSizeRow}>
                        {stageControls}
                        <div>
                            <Button
                                className={styles.stageButton}
                                onClick={onSetStageFull}
                            >
                                <img
                                    alt={props.intl.formatMessage(messages.fullStageSizeMessage)}
                                    className={styles.stageButtonIcon}
                                    draggable={false}
                                    src={fullScreenIcon}
                                    title={props.intl.formatMessage(messages.fullscreenControl)}
                                />
                            </Button>
                        </div>
                    </div>
                </Box>
            </Box>
        );
    }

    return header;
};

const mapStateToProps = state => ({
    // This is the button's mode, as opposed to the actual current state
    stageSizeMode: state.raceroGui.stageSize.stageSize,
    stageViewMode: state.raceroGui.stageView.stageViewMode
});

StageHeaderComponent.propTypes = {
    intl: intlShape,
    isFullScreen: PropTypes.bool.isRequired,
    isPlayerOnly: PropTypes.bool.isRequired,
    onKeyPress: PropTypes.func.isRequired,
    onSetStageFull: PropTypes.func.isRequired,
    onSetStageLarge: PropTypes.func.isRequired,
    onSetStageSmall: PropTypes.func.isRequired,
    onSetStageUnFull: PropTypes.func.isRequired,
    onSetStageViewAnimation: PropTypes.func.isRequired,
    onSetStageViewCode: PropTypes.func.isRequired,
    showBranding: PropTypes.bool.isRequired,
    stageSizeMode: PropTypes.oneOf(Object.keys(STAGE_SIZE_MODES)),
    stageViewMode: PropTypes.oneOf(Object.keys(STAGE_VIEW_MODES)),
    vm: PropTypes.instanceOf(VM).isRequired
};

StageHeaderComponent.defaultProps = {
    stageSizeMode: STAGE_SIZE_MODES.large,
    stageViewMode: STAGE_VIEW_MODES.animation
};

export default injectIntl(connect(
    mapStateToProps
)(StageHeaderComponent));
