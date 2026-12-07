import PropTypes from 'prop-types';
import React from 'react';
import {connect} from 'react-redux';
import VM from 'racero-vm';
import {STAGE_DISPLAY_SIZES, STAGE_VIEW_MODES} from '../lib/layout-constants.js';
import StageWrapperComponent from '../components/stage-wrapper/stage-wrapper.jsx';

const StageWrapper = props => <StageWrapperComponent {...props} />;

StageWrapper.propTypes = {
    isRendererSupported: PropTypes.bool.isRequired,
    stageSize: PropTypes.oneOf(Object.keys(STAGE_DISPLAY_SIZES)).isRequired,
    stageViewMode: PropTypes.oneOf(Object.keys(STAGE_VIEW_MODES)),
    vm: PropTypes.instanceOf(VM).isRequired
};

const mapStateToProps = state => ({
    stageViewMode: state.raceroGui.stageView.stageViewMode
});

export default connect(mapStateToProps)(StageWrapper);
