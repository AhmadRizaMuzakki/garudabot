/**
 * Pegangan geser di tepi palet blok agar lebar flyout bisa diperbesar ke kanan.
 *
 * Lebar disimpan di localStorage dan diterapkan ke flyout Blockly, toolbox,
 * serta variabel CSS layout di sekitar palet.
 */

const STORAGE_KEY = 'garudabot.flyoutWidth';
const DEFAULT_FLYOUT_WIDTH = 250;
const CATEGORY_WIDTH = 60;
const MIN_FLYOUT_WIDTH = 250;
const MAX_FLYOUT_WIDTH = 720;
const MIN_WORKSPACE_WIDTH = 220;
const HANDLE_WIDTH = 8;
const HANDLE_CLASS = 'flyoutResizeHandle';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const readStoredWidth = () => {
    if (typeof localStorage === 'undefined') return DEFAULT_FLYOUT_WIDTH;
    const stored = Number(localStorage.getItem(STORAGE_KEY));
    if (!Number.isFinite(stored)) return DEFAULT_FLYOUT_WIDTH;
    return clamp(Math.round(stored), MIN_FLYOUT_WIDTH, MAX_FLYOUT_WIDTH);
};

const writeStoredWidth = width => {
    if (typeof localStorage === 'undefined') return;
    try {
        localStorage.setItem(STORAGE_KEY, String(width));
    } catch (e) { /* localStorage penuh / privat — abaikan */ }
};

class FlyoutResize {
    /**
     * @param {object} options
     * @param {Blockly.WorkspaceSvg} options.workspace Workspace editor utama.
     * @param {object} options.Blockly Namespace Blockly / RaceroBlocks.
     * @param {boolean} options.isRtl Arah teks kanan-ke-kiri.
     */
    constructor (options) {
        this.workspace = options.workspace;
        this.Blockly = options.Blockly;
        this.isRtl = Boolean(options.isRtl);
        this.width = readStoredWidth();
        this.dragging = false;
        this.startX = 0;
        this.startWidth = this.width;
        this.handle = null;
        this.injectionDiv = null;
        this.rafId = 0;

        this.handlePointerDown = this.handlePointerDown.bind(this);
        this.handlePointerMove = this.handlePointerMove.bind(this);
        this.handlePointerUp = this.handlePointerUp.bind(this);
        this.handleWindowResize = this.handleWindowResize.bind(this);
        this.handleDoubleClick = this.handleDoubleClick.bind(this);
    }

    /** Pasang pegangan, pulihkan lebar tersimpan, dan ikuti resize jendela. */
    attach () {
        const svg = this.workspace && this.workspace.getParentSvg();
        this.injectionDiv = svg && svg.parentNode;
        if (!this.injectionDiv) return;

        this.handle = document.createElement('div');
        this.handle.className = HANDLE_CLASS;
        this.handle.setAttribute('role', 'separator');
        this.handle.setAttribute('aria-orientation', 'vertical');
        this.handle.setAttribute('aria-label', 'Resize block palette');
        this.handle.title = 'Drag to resize';
        this.handle.addEventListener('pointerdown', this.handlePointerDown);
        this.handle.addEventListener('dblclick', this.handleDoubleClick);
        this.injectionDiv.appendChild(this.handle);

        this.applyWidth(this.width, {persist: false, reflow: true});
        window.addEventListener('resize', this.handleWindowResize);
    }

    /** Lepas listener dan hapus pegangan. */
    dispose () {
        this.stopDragging();
        window.removeEventListener('resize', this.handleWindowResize);
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = 0;
        }
        if (this.handle) {
            this.handle.removeEventListener('pointerdown', this.handlePointerDown);
            this.handle.removeEventListener('dblclick', this.handleDoubleClick);
            if (this.handle.parentNode) {
                this.handle.parentNode.removeChild(this.handle);
            }
        }
        this.handle = null;
        this.injectionDiv = null;
        this.workspace = null;
    }

    /** Lebar maksimum agar area kerja blok tetap punya ruang. */
    getMaxWidth () {
        const containerWidth = this.injectionDiv ? this.injectionDiv.clientWidth : 0;
        if (!containerWidth) return MAX_FLYOUT_WIDTH;
        const available = containerWidth - CATEGORY_WIDTH - MIN_WORKSPACE_WIDTH;
        return clamp(available, MIN_FLYOUT_WIDTH, MAX_FLYOUT_WIDTH);
    }

    /**
     * Terapkan lebar flyout ke Blockly dan layout di sekitarnya.
     * @param {number} width Lebar flyout dalam piksel.
     * @param {object} options
     * @param {boolean} options.persist Simpan lebar ke localStorage.
     * @param {boolean} options.reflow Posisikan ulang toolbox dan workspace.
     */
    applyWidth (width, options) {
        const persist = !options || options.persist !== false;
        const reflow = !options || options.reflow !== false;
        const nextWidth = clamp(Math.round(width), MIN_FLYOUT_WIDTH, this.getMaxWidth());
        this.width = nextWidth;

        if (this.Blockly && this.Blockly.VerticalFlyout) {
            this.Blockly.VerticalFlyout.prototype.DEFAULT_WIDTH = nextWidth;
        }

        const flyout = this.workspace && this.workspace.getFlyout && this.workspace.getFlyout();
        if (flyout) {
            flyout.DEFAULT_WIDTH = nextWidth;
            flyout.width_ = nextWidth;
        }

        const toolbox = this.workspace && this.workspace.getToolbox && this.workspace.getToolbox();
        if (toolbox) {
            toolbox.width = CATEGORY_WIDTH + nextWidth;
        }

        this.syncLayoutVars(nextWidth);
        this.positionHandle(nextWidth);

        if (reflow && this.workspace) {
            if (toolbox && typeof toolbox.position === 'function') {
                toolbox.position();
            } else if (flyout && typeof flyout.position === 'function') {
                flyout.position();
            }
            if (typeof this.workspace.resize === 'function') {
                this.workspace.resize();
            }
        }

        if (persist) writeStoredWidth(nextWidth);
    }

    /** Bagikan lebar palet ke CSS tab, overlay pencarian, dan pegangan. */
    syncLayoutVars (width) {
        const root = document.documentElement;
        if (!root) return;
        root.style.setProperty('--blocks-flyout-width', `${width}px`);
        root.style.setProperty('--blocks-toolbox-width', `${CATEGORY_WIDTH + width}px`);
    }

    /** Letakkan pegangan di tepi palet yang menghadap area kerja. */
    positionHandle (width) {
        if (!this.handle) return;
        // Letakkan di sisi area kerja supaya scrollbar palet tetap bisa diklik.
        const offset = CATEGORY_WIDTH + width;
        if (this.isRtl) {
            this.handle.style.left = 'auto';
            this.handle.style.right = `${offset}px`;
        } else {
            this.handle.style.right = 'auto';
            this.handle.style.left = `${offset}px`;
        }
    }

    handlePointerDown (event) {
        if (typeof event.button === 'number' && event.button !== 0) return;
        event.preventDefault();
        event.stopPropagation();
        this.dragging = true;
        this.startX = event.clientX;
        this.startWidth = this.width;
        if (this.handle && this.handle.setPointerCapture && event.pointerId != null) {
            this.handle.setPointerCapture(event.pointerId);
        }
        document.body.classList.add('flyoutResizeDragging');
        window.addEventListener('pointermove', this.handlePointerMove);
        window.addEventListener('pointerup', this.handlePointerUp);
        window.addEventListener('pointercancel', this.handlePointerUp);
    }

    handlePointerMove (event) {
        if (!this.dragging) return;
        const delta = this.isRtl ? (this.startX - event.clientX) : (event.clientX - this.startX);
        const nextWidth = this.startWidth + delta;
        if (this.rafId) cancelAnimationFrame(this.rafId);
        this.rafId = requestAnimationFrame(() => {
            this.rafId = 0;
            this.applyWidth(nextWidth, {persist: false, reflow: true});
        });
    }

    handlePointerUp () {
        if (!this.dragging) return;
        this.stopDragging();
        this.applyWidth(this.width, {persist: true, reflow: true});
    }

    handleDoubleClick (event) {
        event.preventDefault();
        event.stopPropagation();
        this.applyWidth(DEFAULT_FLYOUT_WIDTH, {persist: true, reflow: true});
    }

    handleWindowResize () {
        this.applyWidth(this.width, {persist: false, reflow: true});
    }

    stopDragging () {
        this.dragging = false;
        document.body.classList.remove('flyoutResizeDragging');
        window.removeEventListener('pointermove', this.handlePointerMove);
        window.removeEventListener('pointerup', this.handlePointerUp);
        window.removeEventListener('pointercancel', this.handlePointerUp);
    }
}

export default FlyoutResize;
export {
    CATEGORY_WIDTH,
    DEFAULT_FLYOUT_WIDTH
};
