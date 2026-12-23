export const MAX_PROFIT_CODE = 16777215;
export const MAX_HISTORY_ITEMS = 12;

export function resolveLanguage(candidate, supported = ['pt-BR', 'en'], fallback = 'pt-BR') {
    if (typeof candidate === 'string' && Array.isArray(supported) && supported.includes(candidate)) {
        return candidate;
    }
    return fallback;
}

export function clampChannel(value) {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
        return 0;
    }
    return Math.min(255, Math.max(0, Math.round(value)));
}

export function isValidChannel(value) {
    return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 255;
}

export function normalizeRgb(r, g, b) {
    return {
        r: clampChannel(r),
        g: clampChannel(g),
        b: clampChannel(b),
    };
}

export function rgbToProfitCode(r, g, b) {
    const { r: nr, g: ng, b: nb } = normalizeRgb(r, g, b);
    return nr + (ng * 256) + (nb * 65536);
}

export function profitCodeToRgb(code) {
    let n;
    if (typeof code === 'string') {
        if (!/^\s*\d+\s*$/.test(code)) {
            return null;
        }
        n = Number(code.trim());
    } else if (typeof code === 'number') {
        if (!Number.isInteger(code)) {
            return null;
        }
        n = code;
    } else {
        return null;
    }

    if (!Number.isInteger(n) || n < 0 || n > MAX_PROFIT_CODE) {
        return null;
    }

    return {
        r: n & 0xff,
        g: (n >> 8) & 0xff,
        b: (n >> 16) & 0xff,
    };
}

export function hexToRgb(hex) {
    if (typeof hex !== 'string') {
        return null;
    }

    const trimmed = hex.trim();
    const match6 = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(trimmed);
    if (match6) {
        return {
            r: parseInt(match6[1], 16),
            g: parseInt(match6[2], 16),
            b: parseInt(match6[3], 16),
        };
    }

    const match3 = /^#?([a-f\d])([a-f\d])([a-f\d])$/i.exec(trimmed);
    if (match3) {
        return {
            r: parseInt(match3[1] + match3[1], 16),
            g: parseInt(match3[2] + match3[2], 16),
            b: parseInt(match3[3] + match3[3], 16),
        };
    }

    return null;
}

export function rgbToHex(r, g, b) {
    const { r: nr, g: ng, b: nb } = normalizeRgb(r, g, b);
    const toHex = (n) => n.toString(16).padStart(2, '0');
    return `#${toHex(nr)}${toHex(ng)}${toHex(nb)}`.toUpperCase();
}

export function parseRgbString(value) {
    if (typeof value !== 'string') {
        return null;
    }

    const trimmed = value.trim();
    if (!trimmed) {
        return null;
    }

    const match = /^(rgb\s*\(\s*)?(\d{1,3})\s*(?:,\s*|\s+)(\d{1,3})\s*(?:,\s*|\s+)(\d{1,3})(\s*\))?$/i.exec(trimmed);
    if (!match) {
        return null;
    }

    const hasOpen = Boolean(match[1]);
    const hasClose = Boolean(match[5]);
    if (hasOpen !== hasClose) {
        return null;
    }

    const r = Number.parseInt(match[2], 10);
    const g = Number.parseInt(match[3], 10);
    const b = Number.parseInt(match[4], 10);

    if (!isValidChannel(r) || !isValidChannel(g) || !isValidChannel(b)) {
        return null;
    }

    return { r, g, b };
}

export function clientToCanvasCoords(clientX, clientY, rect, canvasWidth, canvasHeight) {
    if (
        !rect ||
        typeof rect !== 'object' ||
        !Number.isFinite(rect.left) ||
        !Number.isFinite(rect.top) ||
        !Number.isFinite(rect.width) ||
        !Number.isFinite(rect.height) ||
        !Number.isFinite(canvasWidth) ||
        !Number.isFinite(canvasHeight) ||
        rect.width <= 0 ||
        rect.height <= 0 ||
        canvasWidth <= 0 ||
        canvasHeight <= 0
    ) {
        return { x: 0, y: 0 };
    }

    const maxX = Math.max(0, Math.floor(canvasWidth) - 1);
    const maxY = Math.max(0, Math.floor(canvasHeight) - 1);

    const rawX = typeof clientX === 'number' && Number.isFinite(clientX)
        ? ((clientX - rect.left) * canvasWidth) / rect.width
        : NaN;
    const rawY = typeof clientY === 'number' && Number.isFinite(clientY)
        ? ((clientY - rect.top) * canvasHeight) / rect.height
        : NaN;

    const x = Number.isFinite(rawX) ? Math.min(maxX, Math.max(0, Math.floor(rawX))) : 0;
    const y = Number.isFinite(rawY) ? Math.min(maxY, Math.max(0, Math.floor(rawY))) : 0;

    return { x, y };
}

export function hsvToRgb(h, s, v) {
    const nh = typeof h === 'number' && Number.isFinite(h) ? ((h % 360) + 360) % 360 : 0;
    const ns = typeof s === 'number' && Number.isFinite(s) ? Math.min(1, Math.max(0, s)) : 0;
    const nv = typeof v === 'number' && Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;

    const c = nv * ns;
    const hp = nh / 60;
    const x = c * (1 - Math.abs((hp % 2) - 1));
    let r1 = 0;
    let g1 = 0;
    let b1 = 0;

    if (hp >= 0 && hp < 1) {
        r1 = c; g1 = x; b1 = 0;
    } else if (hp >= 1 && hp < 2) {
        r1 = x; g1 = c; b1 = 0;
    } else if (hp >= 2 && hp < 3) {
        r1 = 0; g1 = c; b1 = x;
    } else if (hp >= 3 && hp < 4) {
        r1 = 0; g1 = x; b1 = c;
    } else if (hp >= 4 && hp < 5) {
        r1 = x; g1 = 0; b1 = c;
    } else {
        r1 = c; g1 = 0; b1 = x;
    }

    const m = nv - c;
    return {
        r: clampChannel((r1 + m) * 255),
        g: clampChannel((g1 + m) * 255),
        b: clampChannel((b1 + m) * 255),
    };
}

export function rgbToHsv(r, g, b) {
    const { r: nr, g: ng, b: nb } = normalizeRgb(r, g, b);
    const rn = nr / 255;
    const gn = ng / 255;
    const bn = nb / 255;

    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const delta = max - min;

    let h = 0;
    if (delta !== 0) {
        if (max === rn) {
            h = 60 * (((gn - bn) / delta) % 6);
        } else if (max === gn) {
            h = 60 * (((bn - rn) / delta) + 2);
        } else {
            h = 60 * (((rn - gn) / delta) + 4);
        }
        if (h < 0) {
            h += 360;
        }
    }

    if (h === 360 || Object.is(h, -0)) {
        h = 0;
    }

    const s = max === 0 ? 0 : delta / max;
    const v = max;

    return { h, s, v };
}

export function sanitizeHistoryItem(item) {
    if (!item || typeof item !== 'object') {
        return null;
    }

    if (!isValidChannel(item.r) || !isValidChannel(item.g) || !isValidChannel(item.b)) {
        return null;
    }

    const expectedCode = rgbToProfitCode(item.r, item.g, item.b);
    if (item.code !== undefined) {
        if (typeof item.code !== 'number' || !Number.isInteger(item.code) || item.code !== expectedCode) {
            return null;
        }
    }

    return {
        r: item.r,
        g: item.g,
        b: item.b,
        code: expectedCode,
    };
}

export function sanitizeHistoryList(list, maxItems = MAX_HISTORY_ITEMS) {
    if (!Array.isArray(list)) {
        return [];
    }

    const limit = typeof maxItems === 'number' && Number.isFinite(maxItems)
        ? Math.max(0, Math.floor(maxItems))
        : MAX_HISTORY_ITEMS;

    const seen = new Set();
    const result = [];

    for (const rawItem of list) {
        if (result.length >= limit) {
            break;
        }
        const item = sanitizeHistoryItem(rawItem);
        if (!item || seen.has(item.code)) {
            continue;
        }
        seen.add(item.code);
        result.push(item);
    }

    return result;
}
