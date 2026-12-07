const EXAMPLE_LIBRARY_BASE = 'static/examples';
const USER_TEMPLATES_STORAGE_KEY = 'garudabot.exampleTemplates';
const EXAMPLE_TEMPLATE_LOAD = 'EXAMPLE_TEMPLATE_LOAD';

const exampleAssetUrl = function (relativePath) {
    const trimmed = String(relativePath || '').replace(/^\/+/, '');
    return `${EXAMPLE_LIBRARY_BASE}/${trimmed}`;
};

const exampleCatalogUrl = function () {
    return exampleAssetUrl('catalog.json');
};

const normalizeTemplateXml = function (xmlText) {
    const trimmed = String(xmlText || '').trim();
    if (!trimmed) {
        throw new Error('empty xml');
    }
    if (/^<\?xml/i.test(trimmed) || /^<xml[\s>]/i.test(trimmed)) {
        return trimmed;
    }
    return `<xml xmlns="http://www.w3.org/1999/xhtml">${trimmed}</xml>`;
};

const loadUserTemplates = function () {
    try {
        const raw = localStorage.getItem(USER_TEMPLATES_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        return [];
    }
};

const saveUserTemplates = function (templates) {
    localStorage.setItem(USER_TEMPLATES_STORAGE_KEY, JSON.stringify(templates));
};

const addUserTemplate = function ({title, xmlContent, category}) {
    const templates = loadUserTemplates();
    const id = `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const item = {
        id,
        title: title || 'Untitled Template',
        category: category || '',
        xmlContent: normalizeTemplateXml(xmlContent),
        type: 'xml',
        userAdded: true,
        createdAt: Date.now()
    };
    templates.unshift(item);
    saveUserTemplates(templates);
    return item;
};

const removeUserTemplate = function (id) {
    const templates = loadUserTemplates().filter(item => item.id !== id);
    saveUserTemplates(templates);
    return templates;
};

export {
    EXAMPLE_LIBRARY_BASE,
    EXAMPLE_TEMPLATE_LOAD,
    USER_TEMPLATES_STORAGE_KEY,
    exampleAssetUrl,
    exampleCatalogUrl,
    normalizeTemplateXml,
    loadUserTemplates,
    saveUserTemplates,
    addUserTemplate,
    removeUserTemplate
};
