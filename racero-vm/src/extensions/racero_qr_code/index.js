/**
 * Extension QR Code Scanner.
 *
 * Alur:
 * 1. Kamera MATI saat ekstensi dipilih. Kamera baru menyala ketika blok
 *    "turn [on] video on stage with (0)" dijalankan dari script (misalnya di bawah
 *    "when green flag clicked"). Kamera dimatikan lagi lewat "turn [off] video"
 *    atau otomatis saat project di-reset (File > New / buka project lain).
 * 2. "analyse image for QR code from camera" mengambil SATU frame dan men-decode
 *    QR dengan jsQR. Tidak ada loop latar belakang: user menaruh blok ini di
 *    dalam "forever" kalau ingin scan terus-menerus.
 * 3. Reporter/boolean membaca hasil scan terakhir.
 *
 * Catatan koordinat:
 * - Frame di-scan TANPA mirror, karena QR yang dicerminkan tidak bisa di-decode.
 * - Posisi & sudut lalu dikonversi ke tampilan stage (ikut mirror kalau video "on"),
 *   jadi sprite bisa langsung "go to x/y" ke posisi QR yang terlihat.
 *
 * Bounding box digambar lewat renderer (bitmap skin di layer pen), bukan elemen
 * DOM, supaya ikut skala stage/fullscreen dan berada di atas video.
 *
 * Blok-blok ini hanya berjalan di PC (VM). racero-compiler tidak menerjemahkannya
 * ke kode Arduino.
 */
const formatMessage = require('format-message');
const jsQR = require('jsqr');

const Runtime = require('../../engine/runtime');
const StageLayering = require('../../engine/stage-layering');
const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const Cast = require('../../util/cast');

const FRAME_WIDTH = 480;
const FRAME_HEIGHT = 360;
const BOX_COLOR = '#10B981';

const qrIconSvg = (bg, fg) => '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">' +
    `<rect width="40" height="40" rx="8" fill="${bg}"/>` +
    `<g fill="none" stroke="${fg}" stroke-width="2.4">` +
    '<rect x="8.2" y="8.2" width="9" height="9" rx="1"/>' +
    '<rect x="22.8" y="8.2" width="9" height="9" rx="1"/>' +
    '<rect x="8.2" y="22.8" width="9" height="9" rx="1"/>' +
    '</g>' +
    `<g fill="${fg}">` +
    '<rect x="11" y="11" width="3.4" height="3.4"/>' +
    '<rect x="25.6" y="11" width="3.4" height="3.4"/>' +
    '<rect x="11" y="25.6" width="3.4" height="3.4"/>' +
    '<rect x="22" y="22" width="4" height="4"/>' +
    '<rect x="28" y="22" width="4" height="4"/>' +
    '<rect x="25" y="26" width="3" height="3"/>' +
    '<rect x="22" y="29" width="4" height="3"/>' +
    '<rect x="29" y="29" width="3" height="3"/>' +
    '</g>' +
    '</svg>';

const blockIconURI = `data:image/svg+xml,${encodeURIComponent(qrIconSvg('#FFFFFF', '#B83232'))}`;
const menuIconURI = `data:image/svg+xml,${encodeURIComponent(qrIconSvg('#10B981', '#FFFFFF'))}`;

/** Nilai sama dengan RenderedTarget.VIDEO_STATE & videoSensing. */
const VideoState = {
    OFF: 'off',
    ON: 'on',
    ON_FLIPPED: 'on-flipped'
};

const Point = {
    CENTER: 'center',
    TOP_LEFT: 'topLeft',
    TOP_RIGHT: 'topRight',
    BOTTOM_LEFT: 'bottomLeft',
    BOTTOM_RIGHT: 'bottomRight'
};

const Axis = {
    X: 'x',
    Y: 'y'
};

const round2 = n => Math.round(n * 100) / 100;

class RaceroQrCodeBlocks {
    constructor (runtime) {
        this.runtime = runtime;

        /**
         * Hasil scan terakhir, atau null kalau tidak ada QR.
         * @type {?{data: string, corners: object, angle: number}}
         */
        this._result = null;

        /** Tampilkan kotak di sekitar QR yang terdeteksi. */
        this._showBox = true;

        this._boxCanvas = null;
        this._boxSkinId = -1;
        this._boxDrawableId = -1;
        this._boxVisible = false;

        /** True kalau kamera sedang menyala karena blok QR ("turn [on] video"). */
        this._videoOn = false;

        if (this.runtime.ioDevices) {
            // Tombol stop: hasil scan lama tidak boleh tertinggal (kamera tetap menyala,
            // sama seperti videoSensing; user mematikannya lewat blok "turn [off] video").
            this.runtime.on(Runtime.PROJECT_STOP_ALL, this._reset.bind(this));
            // File > New / buka project lain: matikan kamera yang dinyalakan oleh QR.
            this.runtime.on(Runtime.RUNTIME_DISPOSED, this._onRuntimeDisposed.bind(this));
        }
    }

    // ---------------------------------------------------------------- video
    //
    // Kamera TIDAK menyala otomatis saat ekstensi dipilih atau project dibuka.
    // Kamera hanya menyala lewat blok "turn [on] video", misalnya di bawah
    // "when green flag clicked".

    _applyTransparency (transparency) {
        const stage = this.runtime.getTargetForStage();
        if (stage) stage.videoTransparency = transparency;
        this.runtime.ioDevices.video.setPreviewGhost(transparency);
    }

    _applyVideoState (state) {
        const video = this.runtime.ioDevices.video;
        const stage = this.runtime.getTargetForStage();
        if (stage) stage.videoState = state;
        if (state === VideoState.OFF) {
            video.disableVideo();
            this._videoOn = false;
            this._reset();
        } else {
            video.enableVideo();
            // Mirror kalau "on", tidak mirror kalau "on flipped" (sama dengan videoSensing).
            video.mirror = state === VideoState.ON;
            this._videoOn = true;
        }
    }

    _onRuntimeDisposed () {
        this._reset();
        if (this._videoOn) {
            this.runtime.ioDevices.video.disableVideo();
            this._videoOn = false;
        }
    }

    // ---------------------------------------------------------------- info

    get VIDEO_STATE_INFO () {
        return [
            {
                name: formatMessage({
                    id: 'qrcode.off',
                    default: 'off',
                    description: 'Option for the "turn video [STATE]" block'
                }),
                value: VideoState.OFF
            },
            {
                name: formatMessage({
                    id: 'qrcode.on',
                    default: 'on',
                    description: 'Option for the "turn video [STATE]" block'
                }),
                value: VideoState.ON
            },
            {
                name: formatMessage({
                    id: 'qrcode.onFlipped',
                    default: 'on flipped',
                    description: 'Option for the "turn video [STATE]" block that flips the video horizontally'
                }),
                value: VideoState.ON_FLIPPED
            }
        ];
    }

    getInfo () {
        return {
            id: 'qrcode',
            name: formatMessage({
                id: 'qrcode.categoryName',
                default: 'QR Code Scanner',
                description: 'Name of the QR Code Scanner extension category'
            }),
            blockIconURI: blockIconURI,
            menuIconURI: menuIconURI,
            color1: '#D04A4A',
            color2: '#B83232',
            color3: '#9A2828',
            blocks: [
                // Sub-judul toolbox memakai konvensi proyek: string "label:<teks>".
                `label:${formatMessage({
                    id: 'qrcode.settingsLabel',
                    default: 'Settings',
                    description: 'Label above the QR Code Scanner settings blocks'
                })}`,
                {
                    opcode: 'videoToggle',
                    blockType: BlockType.COMMAND,
                    text: formatMessage({
                        id: 'qrcode.videoToggle',
                        default: 'turn [VIDEO_STATE] video on stage with [TRANSPARENCY] % transparency',
                        description: 'Turns the camera on or off and sets the video transparency'
                    }),
                    arguments: {
                        VIDEO_STATE: {
                            type: ArgumentType.STRING,
                            menu: 'VIDEO_STATE',
                            defaultValue: VideoState.ON
                        },
                        TRANSPARENCY: {
                            type: ArgumentType.NUMBER,
                            defaultValue: 0
                        }
                    }
                },
                {
                    opcode: 'setBoundingBox',
                    blockType: BlockType.COMMAND,
                    text: formatMessage({
                        id: 'qrcode.setBoundingBox',
                        default: '[BOX_STATE] bounding box',
                        description: 'Shows or hides the box drawn around a detected QR code'
                    }),
                    arguments: {
                        BOX_STATE: {
                            type: ArgumentType.STRING,
                            menu: 'BOX_STATE',
                            defaultValue: 'show'
                        }
                    }
                },
                `label:${formatMessage({
                    id: 'qrcode.analyseLabel',
                    default: 'Analyse Image',
                    description: 'Label above the QR Code Scanner analysis blocks'
                })}`,
                {
                    opcode: 'analyseImage',
                    blockType: BlockType.COMMAND,
                    text: formatMessage({
                        id: 'qrcode.analyseImage',
                        default: 'analyse image for QR code from camera',
                        description: 'Scans the current camera frame for a QR code'
                    })
                },
                '---',
                {
                    opcode: 'isDetected',
                    blockType: BlockType.BOOLEAN,
                    text: formatMessage({
                        id: 'qrcode.isDetected',
                        default: 'is QR code detected?',
                        description: 'True when the last analysed frame contained a QR code'
                    })
                },
                {
                    opcode: 'getData',
                    blockType: BlockType.REPORTER,
                    text: formatMessage({
                        id: 'qrcode.getData',
                        default: 'get QR code data',
                        description: 'Text stored in the last detected QR code'
                    })
                },
                {
                    opcode: 'getPosition',
                    blockType: BlockType.REPORTER,
                    disableMonitor: true,
                    text: formatMessage({
                        id: 'qrcode.getPosition',
                        default: '[AXIS] of [POINT]',
                        description: 'Stage x or y position of a point of the detected QR code'
                    }),
                    arguments: {
                        AXIS: {
                            type: ArgumentType.STRING,
                            menu: 'AXIS',
                            defaultValue: Axis.X
                        },
                        POINT: {
                            type: ArgumentType.STRING,
                            menu: 'POINT',
                            defaultValue: Point.CENTER
                        }
                    }
                },
                {
                    opcode: 'getAngle',
                    blockType: BlockType.REPORTER,
                    text: formatMessage({
                        id: 'qrcode.getAngle',
                        default: 'get angle',
                        description: 'Rotation of the detected QR code in degrees'
                    })
                }
            ],
            menus: {
                VIDEO_STATE: {
                    acceptReporters: true,
                    items: this.VIDEO_STATE_INFO.map(info => ({text: info.name, value: info.value}))
                },
                BOX_STATE: {
                    acceptReporters: false,
                    items: [
                        {
                            text: formatMessage({
                                id: 'qrcode.show',
                                default: 'show',
                                description: 'Option to show the bounding box'
                            }),
                            value: 'show'
                        },
                        {
                            text: formatMessage({
                                id: 'qrcode.hide',
                                default: 'hide',
                                description: 'Option to hide the bounding box'
                            }),
                            value: 'hide'
                        }
                    ]
                },
                AXIS: {
                    acceptReporters: false,
                    items: [
                        {
                            text: formatMessage({
                                id: 'qrcode.xPosition',
                                default: 'x position',
                                description: 'Option for the "[AXIS] of [POINT]" block'
                            }),
                            value: Axis.X
                        },
                        {
                            text: formatMessage({
                                id: 'qrcode.yPosition',
                                default: 'y position',
                                description: 'Option for the "[AXIS] of [POINT]" block'
                            }),
                            value: Axis.Y
                        }
                    ]
                },
                POINT: {
                    acceptReporters: false,
                    items: [
                        {
                            text: formatMessage({
                                id: 'qrcode.center',
                                default: 'center',
                                description: 'Center point of the QR code'
                            }),
                            value: Point.CENTER
                        },
                        {
                            text: formatMessage({
                                id: 'qrcode.topLeft',
                                default: 'top left',
                                description: 'Top left corner of the QR code'
                            }),
                            value: Point.TOP_LEFT
                        },
                        {
                            text: formatMessage({
                                id: 'qrcode.topRight',
                                default: 'top right',
                                description: 'Top right corner of the QR code'
                            }),
                            value: Point.TOP_RIGHT
                        },
                        {
                            text: formatMessage({
                                id: 'qrcode.bottomLeft',
                                default: 'bottom left',
                                description: 'Bottom left corner of the QR code'
                            }),
                            value: Point.BOTTOM_LEFT
                        },
                        {
                            text: formatMessage({
                                id: 'qrcode.bottomRight',
                                default: 'bottom right',
                                description: 'Bottom right corner of the QR code'
                            }),
                            value: Point.BOTTOM_RIGHT
                        }
                    ]
                }
            }
        };
    }

    // ---------------------------------------------------------------- blocks

    videoToggle (args) {
        const state = Cast.toString(args.VIDEO_STATE);
        const valid = state === VideoState.OFF || state === VideoState.ON || state === VideoState.ON_FLIPPED;
        this._applyVideoState(valid ? state : VideoState.ON);
        const transparency = Math.max(0, Math.min(100, Cast.toNumber(args.TRANSPARENCY)));
        this._applyTransparency(transparency);
    }

    setBoundingBox (args) {
        this._showBox = Cast.toString(args.BOX_STATE) !== 'hide';
        this._drawBox();
    }

    analyseImage () {
        const video = this.runtime.ioDevices && this.runtime.ioDevices.video;
        // Frame tanpa mirror: QR yang dicerminkan tidak bisa di-decode.
        const frame = video ? video.getFrame({
            dimensions: [FRAME_WIDTH, FRAME_HEIGHT],
            mirror: false
        }) : null;

        if (!frame) {
            this._result = null;
            this._drawBox();
            return;
        }

        let code = null;
        try {
            code = jsQR(frame.data, frame.width, frame.height, {inversionAttempts: 'dontInvert'});
        } catch (e) {
            code = null;
        }

        this._result = code ? this._buildResult(code, Boolean(video.mirror)) : null;
        this._drawBox();
    }

    isDetected () {
        return this._result !== null;
    }

    getData () {
        return this._result ? this._result.data : '';
    }

    getPosition (args) {
        if (!this._result) return 0;
        const corners = this._result.corners;
        const key = Cast.toString(args.POINT);
        const point = corners[key] || corners[Point.CENTER];
        // Piksel frame -> koordinat stage Scratch (x: -240..240, y: 180..-180).
        if (Cast.toString(args.AXIS) === Axis.Y) {
            return round2((FRAME_HEIGHT / 2) - point.y);
        }
        return round2(point.x - (FRAME_WIDTH / 2));
    }

    getAngle () {
        return this._result ? this._result.angle : 0;
    }

    // ---------------------------------------------------------------- helpers

    /**
     * Konversi hasil jsQR ke koordinat tampilan stage (piksel 480x360).
     * Sudut 0 = QR tegak; positif = searah jarum jam (sama dengan arah Scratch).
     * @param {object} code - hasil jsQR
     * @param {boolean} mirrored - true kalau preview stage dicerminkan
     * @returns {{data: string, corners: object, angle: number}} hasil siap pakai
     */
    _buildResult (code, mirrored) {
        const loc = code.location;
        const toStage = p => ({
            x: mirrored ? FRAME_WIDTH - p.x : p.x,
            y: p.y
        });
        const corners = {
            [Point.TOP_LEFT]: toStage(loc.topLeftCorner),
            [Point.TOP_RIGHT]: toStage(loc.topRightCorner),
            [Point.BOTTOM_LEFT]: toStage(loc.bottomLeftCorner),
            [Point.BOTTOM_RIGHT]: toStage(loc.bottomRightCorner)
        };
        const all = [corners.topLeft, corners.topRight, corners.bottomLeft, corners.bottomRight];
        corners[Point.CENTER] = {
            x: all.reduce((sum, p) => sum + p.x, 0) / 4,
            y: all.reduce((sum, p) => sum + p.y, 0) / 4
        };

        // Sudut dari tepi atas QR pada frame asli (y ke bawah => positif searah jarum jam).
        const tl = loc.topLeftCorner;
        const tr = loc.topRightCorner;
        let angle = Math.atan2(tr.y - tl.y, tr.x - tl.x) * 180 / Math.PI;
        // Cermin membalik arah putaran yang terlihat di stage.
        if (mirrored) angle = -angle;
        if (angle === 0) angle = 0; // hindari -0

        return {
            data: code.data,
            corners,
            angle: round2(angle)
        };
    }

    _reset () {
        this._result = null;
        this._drawBox();
    }

    _ensureBoxLayer () {
        const renderer = this.runtime.renderer;
        if (!renderer || typeof document === 'undefined') return false;
        if (this._boxSkinId !== -1) return true;

        this._boxCanvas = document.createElement('canvas');
        this._boxCanvas.width = FRAME_WIDTH;
        this._boxCanvas.height = FRAME_HEIGHT;
        this._boxSkinId = renderer.createBitmapSkin(this._boxCanvas, 1);
        // Layer pen: di atas video, di bawah sprite.
        this._boxDrawableId = renderer.createDrawable(StageLayering.PEN_LAYER);
        renderer.updateDrawableSkinId(this._boxDrawableId, this._boxSkinId);
        renderer.updateDrawableVisible(this._boxDrawableId, false);
        return true;
    }

    _drawBox () {
        const shouldShow = this._showBox && this._result !== null;
        if (!shouldShow) {
            // Tidak perlu membuat layer hanya untuk menyembunyikannya.
            if (this._boxVisible && this._boxDrawableId !== -1) {
                this.runtime.renderer.updateDrawableVisible(this._boxDrawableId, false);
                this._boxVisible = false;
                this.runtime.requestRedraw();
            }
            return;
        }
        if (!this._ensureBoxLayer()) return;

        const ctx = this._boxCanvas.getContext('2d');
        const c = this._result.corners;
        ctx.clearRect(0, 0, FRAME_WIDTH, FRAME_HEIGHT);

        ctx.lineWidth = 3;
        ctx.strokeStyle = BOX_COLOR;
        ctx.beginPath();
        ctx.moveTo(c.topLeft.x, c.topLeft.y);
        ctx.lineTo(c.topRight.x, c.topRight.y);
        ctx.lineTo(c.bottomRight.x, c.bottomRight.y);
        ctx.lineTo(c.bottomLeft.x, c.bottomLeft.y);
        ctx.closePath();
        ctx.stroke();

        const label = this._result.data.length > 40 ?
            `${this._result.data.slice(0, 37)}...` :
            this._result.data;
        if (label) {
            ctx.font = 'bold 13px sans-serif';
            const textWidth = ctx.measureText(label).width;
            const top = Math.min(c.topLeft.y, c.topRight.y, c.bottomLeft.y, c.bottomRight.y);
            const left = Math.min(c.topLeft.x, c.topRight.x, c.bottomLeft.x, c.bottomRight.x);
            const x = Math.max(0, Math.min(FRAME_WIDTH - textWidth - 8, left));
            const y = Math.max(0, top - 22);
            ctx.fillStyle = BOX_COLOR;
            ctx.fillRect(x, y, textWidth + 8, 18);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillText(label, x + 4, y + 13);
        }

        const renderer = this.runtime.renderer;
        renderer.updateBitmapSkin(this._boxSkinId, this._boxCanvas, 1);
        renderer.updateDrawableVisible(this._boxDrawableId, true);
        this._boxVisible = true;
        this.runtime.requestRedraw();
    }
}

module.exports = RaceroQrCodeBlocks;
