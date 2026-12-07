import PropTypes from 'prop-types';
import React from 'react';
import classNames from 'classnames';
import VM from 'racero-vm';

import Box from '../box/box.jsx';
import {STAGE_DISPLAY_SIZES, STAGE_VIEW_MODES} from '../../lib/layout-constants.js';
import StageHeader from '../../containers/stage-header.jsx';
import Stage from '../../containers/stage.jsx';
import StageCodeView from '../../containers/stage-code-view.jsx';
import Loader from '../loader/loader.jsx';

import styles from './stage-wrapper.css';

const StageWrapperComponent = function (props) {
    const {
        isFullScreen,
        isRtl,
        isRendererSupported,
        loading,
        stageSize,
        stageViewMode,
        vm
    } = props;

    const showCode = !isFullScreen && stageViewMode === STAGE_VIEW_MODES.code;

    return (
        <Box
            className={classNames(
                styles.stageWrapper,
                {
                    [styles.fullScreen]: isFullScreen,
                    [styles.codeMode]: showCode
                }
            )}
            dir={isRtl ? 'rtl' : 'ltr'}
        >
            <Box className={styles.stageMenuWrapper}>
                <StageHeader
                    stageSize={stageSize}
                    vm={vm}
                />
            </Box>
            <Box
                className={classNames(
                    styles.stageCanvasWrapper,
                    {[styles.codeCanvas]: showCode}
                )}
            >
                {/* Keep Stage mounted so the VM renderer/canvas stay attached. */}
                <Box className={showCode ? styles.hiddenPane : null}>
                    {
                        isRendererSupported ?
                            <Stage
                                stageSize={stageSize}
                                vm={vm}
                            /> :
                            null
                    }
                </Box>
                {showCode ? (
                    <StageCodeView
                        stageSize={stageSize}
                        vm={vm}
                    />
                ) : null}
            </Box>
            {loading ? (
                <Loader isFullScreen={isFullScreen} />
            ) : null}
        </Box>
    );
};

StageWrapperComponent.propTypes = {
    isFullScreen: PropTypes.bool,
    isRendererSupported: PropTypes.bool.isRequired,
    isRtl: PropTypes.bool.isRequired,
    loading: PropTypes.bool,
    stageSize: PropTypes.oneOf(Object.keys(STAGE_DISPLAY_SIZES)).isRequired,
    stageViewMode: PropTypes.oneOf(Object.keys(STAGE_VIEW_MODES)),
    vm: PropTypes.instanceOf(VM).isRequired
};

StageWrapperComponent.defaultProps = {
    stageViewMode: STAGE_VIEW_MODES.animation
};

export default StageWrapperComponent;
