import {STAGE_VIEW_MODES, CODE_LANGUAGES} from '../lib/layout-constants.js';

const SET_STAGE_VIEW_MODE = 'racero-gui/StageView/SET_STAGE_VIEW_MODE';
const SET_CODE_LANGUAGE = 'racero-gui/StageView/SET_CODE_LANGUAGE';

const initialState = {
    stageViewMode: STAGE_VIEW_MODES.animation,
    codeLanguage: CODE_LANGUAGES.cpp
};

const reducer = function (state, action) {
    if (typeof state === 'undefined') state = initialState;
    switch (action.type) {
    case SET_STAGE_VIEW_MODE:
        return Object.assign({}, state, {
            stageViewMode: action.stageViewMode
        });
    case SET_CODE_LANGUAGE:
        return Object.assign({}, state, {
            codeLanguage: action.codeLanguage
        });
    default:
        return state;
    }
};

const setStageViewMode = function (stageViewMode) {
    return {
        type: SET_STAGE_VIEW_MODE,
        stageViewMode: stageViewMode
    };
};

const setCodeLanguage = function (codeLanguage) {
    return {
        type: SET_CODE_LANGUAGE,
        codeLanguage: codeLanguage
    };
};

export {
    reducer as default,
    initialState as stageViewInitialState,
    setStageViewMode,
    setCodeLanguage
};
