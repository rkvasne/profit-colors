/**
 * Lógica da Aplicação ProfitColors
 */

import {
    rgbToProfitCode,
    profitCodeToRgb,
    hexToRgb,
    rgbToHex,
    hsvToRgb,
    rgbToHsv,
    parseRgbString,
    clientToCanvasCoords,
    normalizeRgb,
    sanitizeHistoryList,
    MAX_HISTORY_ITEMS,
} from './color-core.js';
import { copyToClipboard, showCopyMessage, t } from './main.js';

// Elementos DOM
const profitCodeInput = document.getElementById('profitCodeInput');
const profitCodeValue = document.getElementById('profitCodeValue');
const hexInput = document.getElementById('hexInput');
const rgbSingle = document.getElementById('rgbSingle');
const redInput = document.getElementById('red');
const greenInput = document.getElementById('green');
const blueInput = document.getElementById('blue');
const colorPreview = document.getElementById('colorPreview');
const resultDiv = document.getElementById('result');
const colorPickerCanvas = document.getElementById('colorPicker');
const huePickerCanvas = document.getElementById('huePicker');

// Contextos Canvas
const ctxColor = colorPickerCanvas?.getContext('2d');
const ctxHue = huePickerCanvas?.getContext('2d');

// Estado
let currentColor = { r: 0, g: 0, b: 0 };
let currentHsv = { h: 0, s: 0, v: 0 };
const HISTORY_KEY = 'colorHistory';

function clearElement(element) {
    while (element.firstChild) element.removeChild(element.firstChild);
}

function setInvalid(el, isInvalid) {
    el?.setAttribute('aria-invalid', isInvalid ? 'true' : 'false');
}

function setColorState(r, g, b) {
    const normalized = normalizeRgb(r, g, b);
    currentColor = normalized;
    const hsv = rgbToHsv(normalized.r, normalized.g, normalized.b);
    currentHsv = {
        h: hsv.s === 0 ? currentHsv.h : hsv.h,
        s: hsv.s,
        v: hsv.v,
    };
}

function syncColorPickerHue(h) {
    const { r: pr, g: pg, b: pb } = hsvToRgb(h, 1, 1);
    drawColorPicker(`rgb(${pr}, ${pg}, ${pb})`);
}

// Atualização da UI
function updateUI(sourceEl = null) {
    const { r, g, b } = currentColor;
    const profitCode = rgbToProfitCode(r, g, b);

    // Inputs Numéricos
    if (redInput && redInput !== sourceEl) {
        redInput.value = String(r);
        setInvalid(redInput, false);
    }
    if (greenInput && greenInput !== sourceEl) {
        greenInput.value = String(g);
        setInvalid(greenInput, false);
    }
    if (blueInput && blueInput !== sourceEl) {
        blueInput.value = String(b);
        setInvalid(blueInput, false);
    }

    // Inputs Texto / Código Profit
    if (rgbSingle && rgbSingle !== sourceEl) {
        rgbSingle.value = `${r}, ${g}, ${b}`;
        setInvalid(rgbSingle, false);
    }
    if (hexInput && hexInput !== sourceEl) {
        hexInput.value = rgbToHex(r, g, b);
        setInvalid(hexInput, false);
    }
    if (profitCodeInput && profitCodeInput !== sourceEl) {
        profitCodeInput.value = String(profitCode);
        setInvalid(profitCodeInput, false);
    }

    // Preview
    if (colorPreview) {
        colorPreview.style.backgroundColor = `rgb(${r}, ${g}, ${b})`;
        colorPreview.style.boxShadow = `0 0 20px rgb(${r}, ${g}, ${b})`;
    }

    // Resultado Profit (preserva <span data-i18n="result.profit">)
    if (profitCodeValue) {
        profitCodeValue.textContent = String(profitCode);
    } else if (resultDiv) {
        const strong = resultDiv.querySelector('strong');
        if (strong) {
            strong.textContent = String(profitCode);
        } else {
            const newStrong = document.createElement('strong');
            newStrong.id = 'profitCodeValue';
            newStrong.textContent = String(profitCode);
            resultDiv.appendChild(newStrong);
        }
    }
}

// Histórico
function addToHistory(r, g, b, code) {
    const historyContainer = document.getElementById('colorHistory');
    if (!historyContainer) return;

    const codeStr = String(code);

    // Verificar duplicata recente
    const firstItem = historyContainer.firstElementChild;
    if (firstItem && firstItem.dataset.code === codeStr) return;

    // Remover duplicata antiga se existir em outra posição
    const existingDuplicate = Array.from(historyContainer.children).find(
        (child) => child.dataset.code === codeStr
    );
    if (existingDuplicate) {
        historyContainer.removeChild(existingDuplicate);
    }

    const item = document.createElement('div');
    item.className = 'history-item';
    item.dataset.code = codeStr;
    item.setAttribute('role', 'button');
    item.tabIndex = 0;
    item.addEventListener('click', () => {
        loadColor(r, g, b);
    });
    item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            loadColor(r, g, b);
        }
    });

    const swatch = document.createElement('div');
    swatch.className = 'history-swatch';
    swatch.style.backgroundColor = `rgb(${r},${g},${b})`;

    const info = document.createElement('div');
    info.className = 'history-info';

    const strong = document.createElement('strong');
    strong.textContent = codeStr;

    const hex = document.createElement('span');
    hex.textContent = rgbToHex(r, g, b);

    info.appendChild(strong);
    info.appendChild(hex);
    item.appendChild(swatch);
    item.appendChild(info);

    historyContainer.insertBefore(item, historyContainer.firstChild);
    if (historyContainer.children.length > MAX_HISTORY_ITEMS) {
        historyContainer.removeChild(historyContainer.lastChild);
    }
}

function getStoredHistory() {
    try {
        const raw = localStorage.getItem(HISTORY_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return sanitizeHistoryList(parsed, MAX_HISTORY_ITEMS);
    } catch {
        try {
            localStorage.removeItem(HISTORY_KEY);
        } catch {}
        return [];
    }
}

function setStoredHistory(items) {
    try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, MAX_HISTORY_ITEMS)));
    } catch {
        showCopyMessage(t('history.save_error', 'Não foi possível salvar o histórico'));
    }
}

function addToHistoryAndPersist(r, g, b, code) {
    const existing = getStoredHistory();
    const next = [{ r, g, b, code }, ...existing.filter((x) => x.code !== code)].slice(0, MAX_HISTORY_ITEMS);
    setStoredHistory(next);
    addToHistory(r, g, b, code);
}

function renderStoredHistory() {
    const historyContainer = document.getElementById('colorHistory');
    if (!historyContainer) return;
    clearElement(historyContainer);
    const items = getStoredHistory();
    items.slice().reverse().forEach((x) => addToHistory(x.r, x.g, x.b, x.code));
}

function createColorTile({ r, g, b, label }) {
    const item = document.createElement('div');
    item.className = 'color-item-std';
    item.setAttribute('role', 'button');
    item.tabIndex = 0;
    const swatch = document.createElement('div');
    swatch.className = 'std-swatch';
    swatch.style.backgroundColor = `rgb(${r}, ${g}, ${b})`;

    const text = document.createElement('span');
    text.textContent = label;

    item.appendChild(swatch);
    item.appendChild(text);

    item.addEventListener('click', () => {
        loadColor(r, g, b);
    });
    item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            loadColor(r, g, b);
        }
    });

    return item;
}

function initProfitDefaults() {
    const colorsGrid = document.getElementById('profitHueGrid');
    const graysGrid = document.getElementById('profitGrayGrid');
    if (!colorsGrid || !graysGrid) return;

    clearElement(colorsGrid);
    clearElement(graysGrid);

    const hueStep = 6;
    const hueColors = [];
    for (let hue = 0; hue <= 354; hue += hueStep) {
        const { r, g, b } = hsvToRgb(hue, 1, 1);
        hueColors.push({ r, g, b, label: `${hue}°`, sortHue: hue });
    }

    const specialByHue = new Map([
        [0, { r: 255, g: 0, b: 0, label: 'Vermelho (Baixa)', sortHue: 0 }],
        [120, { r: 0, g: 255, b: 0, label: 'Verde (Alta)', sortHue: 120 }],
        [162, { r: 0, g: 227, b: 150, label: 'Verde Profit', sortHue: 162 }],
        [210, { r: 46, g: 147, b: 250, label: 'Azul Profit', sortHue: 210 }],
        [354, { r: 255, g: 69, b: 96, label: 'Vermelho Profit', sortHue: 354 }],
    ]);

    hueColors
        .map((x) => specialByHue.get(x.sortHue) ?? x)
        .forEach(({ r, g, b, label }) => {
            colorsGrid.appendChild(createColorTile({ r, g, b, label }));
        });

    const grays = [
        { r: 11, g: 15, b: 25, label: 'Fundo Dark' },
        { r: 21, g: 26, b: 37, label: 'Card Dark' },
        { r: 255, g: 255, b: 255, label: 'Branco' },
        { r: 230, g: 230, b: 230, label: 'Cinza 90%' },
        { r: 200, g: 200, b: 200, label: 'Cinza Claro' },
        { r: 179, g: 179, b: 179, label: 'Cinza 70%' },
        { r: 139, g: 155, b: 180, label: 'Cinza (Texto)' },
        { r: 128, g: 128, b: 128, label: 'Cinza 50%' },
        { r: 102, g: 102, b: 102, label: 'Cinza 40%' },
        { r: 64, g: 64, b: 64, label: 'Cinza Escuro' },
        { r: 51, g: 51, b: 51, label: 'Cinza 20%' },
        { r: 0, g: 0, b: 0, label: 'Preto (Fundo)' },
    ];

    grays.forEach(({ r, g, b, label }) => {
        graysGrid.appendChild(createColorTile({ r, g, b, label }));
    });
}

function initColorTable() {
    const hueGrid = document.getElementById('hueColorGrid');
    const grayGrid = document.getElementById('grayColorGrid');
    if (!hueGrid || !grayGrid) return;

    clearElement(hueGrid);
    clearElement(grayGrid);

    const hueStep = 6;
    for (let hue = 0; hue <= 354; hue += hueStep) {
        const { r, g, b } = hsvToRgb(hue, 1, 1);
        hueGrid.appendChild(createColorTile({ r, g, b, label: `${hue}°` }));
    }

    const grayScaleColors = [
        { rgb: [255, 255, 255], label: 'Cinza 100%' },
        { rgb: [230, 230, 230], label: 'Cinza 90%' },
        { rgb: [204, 204, 204], label: 'Cinza 80%' },
        { rgb: [179, 179, 179], label: 'Cinza 70%' },
        { rgb: [153, 153, 153], label: 'Cinza 60%' },
        { rgb: [128, 128, 128], label: 'Cinza 50%' },
        { rgb: [102, 102, 102], label: 'Cinza 40%' },
        { rgb: [77, 77, 77], label: 'Cinza 30%' },
        { rgb: [51, 51, 51], label: 'Cinza 20%' },
        { rgb: [26, 26, 26], label: 'Cinza 10%' },
        { rgb: [13, 13, 13], label: 'Cinza 5%' },
        { rgb: [0, 0, 0], label: 'Cinza 0%' },
    ];

    grayScaleColors.forEach(({ rgb, label }) => {
        const [r, g, b] = rgb;
        grayGrid.appendChild(createColorTile({ r, g, b, label }));
    });
}

// Canvas Logic
function initCanvas() {
    if (!ctxColor || !ctxHue) return;

    // Desenhar Hue
    const gradHue = ctxHue.createLinearGradient(0, 0, huePickerCanvas.width, 0);
    gradHue.addColorStop(0, 'red');
    gradHue.addColorStop(0.17, 'yellow');
    gradHue.addColorStop(0.33, 'green');
    gradHue.addColorStop(0.5, 'cyan');
    gradHue.addColorStop(0.67, 'blue');
    gradHue.addColorStop(0.83, 'magenta');
    gradHue.addColorStop(1, 'red');
    ctxHue.fillStyle = gradHue;
    ctxHue.fillRect(0, 0, huePickerCanvas.width, huePickerCanvas.height);

    // Desenhar Color Picker Inicial com matiz puro
    syncColorPickerHue(currentHsv.h);
}

function drawColorPicker(color) {
    if (!ctxColor) return;

    ctxColor.fillStyle = color;
    ctxColor.fillRect(0, 0, colorPickerCanvas.width, colorPickerCanvas.height);

    const gradWhite = ctxColor.createLinearGradient(0, 0, colorPickerCanvas.width, 0);
    gradWhite.addColorStop(0, 'rgba(255,255,255,1)');
    gradWhite.addColorStop(1, 'rgba(255,255,255,0)');
    ctxColor.fillStyle = gradWhite;
    ctxColor.fillRect(0, 0, colorPickerCanvas.width, colorPickerCanvas.height);

    const gradBlack = ctxColor.createLinearGradient(0, 0, 0, colorPickerCanvas.height);
    gradBlack.addColorStop(0, 'rgba(0,0,0,0)');
    gradBlack.addColorStop(1, 'rgba(0,0,0,1)');
    ctxColor.fillStyle = gradBlack;
    ctxColor.fillRect(0, 0, colorPickerCanvas.width, colorPickerCanvas.height);
}

// Event Listeners Canvas
function pickHue(e) {
    if (!huePickerCanvas || !ctxHue) return;
    const rect = huePickerCanvas.getBoundingClientRect();
    const { x } = clientToCanvasCoords(
        e.clientX,
        e.clientY,
        rect,
        huePickerCanvas.width,
        huePickerCanvas.height
    );
    const y = Math.floor(huePickerCanvas.height / 2);
    const pixel = ctxHue.getImageData(x, y, 1, 1).data;
    const { h } = rgbToHsv(pixel[0], pixel[1], pixel[2]);

    syncColorPickerHue(h);

    const s = currentHsv.s || 1;
    const v = currentHsv.v || 1;
    currentColor = hsvToRgb(h, s, v);
    currentHsv = { h, s, v };
    updateUI();
}

function pickColor(e) {
    if (!colorPickerCanvas || !ctxColor) return;
    const rect = colorPickerCanvas.getBoundingClientRect();
    const { x, y } = clientToCanvasCoords(
        e.clientX,
        e.clientY,
        rect,
        colorPickerCanvas.width,
        colorPickerCanvas.height
    );
    const pixel = ctxColor.getImageData(x, y, 1, 1).data;

    setColorState(pixel[0], pixel[1], pixel[2]);
    updateUI();
}

function bindCanvasPointerEvents(canvas, onPick) {
    if (!canvas) return;
    let isDragging = false;
    let activePointerId = null;

    canvas.addEventListener('pointerdown', (e) => {
        isDragging = true;
        activePointerId = e.pointerId ?? null;
        if (e.pointerId !== undefined) {
            try {
                canvas.setPointerCapture?.(e.pointerId);
            } catch {}
        }
        onPick(e);
    });

    canvas.addEventListener('pointermove', (e) => {
        if (!isDragging) return;
        if (activePointerId !== null && e.pointerId !== undefined && e.pointerId !== activePointerId) {
            return;
        }
        onPick(e);
    });

    const endDrag = (e) => {
        if (!isDragging) return;
        if (activePointerId !== null && e.pointerId !== undefined && e.pointerId !== activePointerId) {
            return;
        }
        isDragging = false;
        if (e.pointerId !== undefined) {
            try {
                canvas.releasePointerCapture?.(e.pointerId);
            } catch {}
        }
        activePointerId = null;
    };

    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
}

// Event Listeners Inputs
function handleProfitCodeInput() {
    if (!profitCodeInput) return;
    const rgb = profitCodeToRgb(profitCodeInput.value);
    if (rgb) {
        setColorState(rgb.r, rgb.g, rgb.b);
        syncColorPickerHue(currentHsv.h);
        setInvalid(profitCodeInput, false);
        updateUI(profitCodeInput);
    } else {
        setInvalid(profitCodeInput, true);
    }
}

function handleProfitCodeCommit() {
    if (!profitCodeInput) return;
    profitCodeInput.value = String(rgbToProfitCode(currentColor.r, currentColor.g, currentColor.b));
    setInvalid(profitCodeInput, false);
}

function handleRgbSingleInput() {
    if (!rgbSingle) return;
    const rgb = parseRgbString(rgbSingle.value);
    if (rgb) {
        setColorState(rgb.r, rgb.g, rgb.b);
        syncColorPickerHue(currentHsv.h);
        setInvalid(rgbSingle, false);
        updateUI(rgbSingle);
    } else {
        setInvalid(rgbSingle, true);
    }
}

function handleRgbSingleCommit() {
    if (!rgbSingle) return;
    const { r, g, b } = currentColor;
    rgbSingle.value = `${r}, ${g}, ${b}`;
    setInvalid(rgbSingle, false);
}

function handleChannelInput(channelKey, inputEl) {
    if (!inputEl) return;
    const raw = inputEl.value.trim();
    if (raw === '') {
        setInvalid(inputEl, false);
        return;
    }
    if (!/^\d+$/.test(raw)) {
        setInvalid(inputEl, true);
        return;
    }
    const n = Number(raw);
    if (!Number.isInteger(n) || n < 0 || n > 255) {
        setInvalid(inputEl, true);
        return;
    }
    const next = { ...currentColor, [channelKey]: n };
    setColorState(next.r, next.g, next.b);
    syncColorPickerHue(currentHsv.h);
    setInvalid(inputEl, false);
    updateUI(inputEl);
}

function parseChannelForCommit(inputEl, fallback) {
    if (!inputEl) return fallback;
    const raw = inputEl.value.trim();
    if (raw === '') return 0;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : fallback;
}

function handleChannelCommit() {
    const normalized = normalizeRgb(
        parseChannelForCommit(redInput, currentColor.r),
        parseChannelForCommit(greenInput, currentColor.g),
        parseChannelForCommit(blueInput, currentColor.b)
    );
    setColorState(normalized.r, normalized.g, normalized.b);
    syncColorPickerHue(currentHsv.h);
    setInvalid(redInput, false);
    setInvalid(greenInput, false);
    setInvalid(blueInput, false);
    updateUI();
}

function handleHexInput() {
    if (!hexInput) return;
    const rgb = hexToRgb(hexInput.value);
    if (rgb) {
        setColorState(rgb.r, rgb.g, rgb.b);
        syncColorPickerHue(currentHsv.h);
        setInvalid(hexInput, false);
        updateUI(hexInput);
    } else {
        setInvalid(hexInput, true);
    }
}

function handleHexCommit() {
    if (!hexInput) return;
    hexInput.value = rgbToHex(currentColor.r, currentColor.g, currentColor.b);
    setInvalid(hexInput, false);
}

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    initCanvas();
    updateUI();
    renderStoredHistory();
    initProfitDefaults();
    initColorTable();

    // Pointer events canvas
    bindCanvasPointerEvents(huePickerCanvas, pickHue);
    bindCanvasPointerEvents(colorPickerCanvas, pickColor);

    // Inputs
    profitCodeInput?.addEventListener('input', handleProfitCodeInput);
    profitCodeInput?.addEventListener('blur', handleProfitCodeCommit);
    profitCodeInput?.addEventListener('change', handleProfitCodeCommit);

    rgbSingle?.addEventListener('input', handleRgbSingleInput);
    rgbSingle?.addEventListener('blur', handleRgbSingleCommit);
    rgbSingle?.addEventListener('change', handleRgbSingleCommit);

    [
        ['r', redInput],
        ['g', greenInput],
        ['b', blueInput],
    ].forEach(([channelKey, inputEl]) => {
        inputEl?.addEventListener('input', () => handleChannelInput(channelKey, inputEl));
        inputEl?.addEventListener('blur', handleChannelCommit);
        inputEl?.addEventListener('change', handleChannelCommit);
    });

    hexInput?.addEventListener('input', handleHexInput);
    hexInput?.addEventListener('blur', handleHexCommit);
    hexInput?.addEventListener('change', handleHexCommit);

    // Copy result
    resultDiv?.addEventListener('click', copyCurrentResult);
    resultDiv?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            copyCurrentResult();
        }
    });

    const copyPreviewBtn = document.getElementById('copyPreviewBtn');
    copyPreviewBtn?.addEventListener('click', copyColorFromPreview);

    // Shortcuts Logic
    setupShortcuts();
});

// Função auxiliar para carregar cor padrão
function loadColor(r, g, b) {
    setColorState(r, g, b);
    syncColorPickerHue(currentHsv.h);
    updateUI();
}

function setupShortcuts() {
    // Toggle Help
    const helpBtn = document.getElementById('helpButton');
    const helpContent = document.getElementById('helpContent');

    if (helpBtn && helpContent) {
        helpBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            helpContent.classList.toggle('show');
        });

        document.addEventListener('click', (e) => {
            if (!helpContent.contains(e.target) && e.target !== helpBtn) {
                helpContent.classList.remove('show');
            }
        });
    }

    // Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            loadColor(0, 0, 0);
            helpContent?.classList.remove('show');
            document.activeElement?.blur?.();
            return;
        }

        if (!e.altKey) return;

        switch (e.key.toLowerCase()) {
            case 'c':
                e.preventDefault();
                copyColorFromPreview();
                break;
            case 'h':
                e.preventDefault();
                hexInput?.focus();
                hexInput?.select();
                break;
            case 'r':
                e.preventDefault();
                redInput?.focus();
                redInput?.select();
                break;
            case 'g':
                e.preventDefault();
                greenInput?.focus();
                greenInput?.select();
                break;
            case 'b':
                e.preventDefault();
                blueInput?.focus();
                blueInput?.select();
                break;
        }
    });
}

function copyCurrentResult() {
    const code = rgbToProfitCode(currentColor.r, currentColor.g, currentColor.b);
    addToHistoryAndPersist(currentColor.r, currentColor.g, currentColor.b, code);
    copyToClipboard(String(code), 'copy.success');
}

function copyColorFromPreview() {
    const { r, g, b } = currentColor;
    const code = rgbToProfitCode(r, g, b);
    addToHistoryAndPersist(r, g, b, code);
    copyToClipboard(String(code), 'copy.profit_success');
}
