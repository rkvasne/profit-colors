import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
    MAX_PROFIT_CODE,
    MAX_HISTORY_ITEMS,
    resolveLanguage,
    clampChannel,
    isValidChannel,
    normalizeRgb,
    rgbToProfitCode,
    profitCodeToRgb,
    hexToRgb,
    rgbToHex,
    parseRgbString,
    clientToCanvasCoords,
    hsvToRgb,
    rgbToHsv,
    sanitizeHistoryItem,
    sanitizeHistoryList,
} from '../js/color-core.js';

describe('constants', () => {
    it('exports expected domain limits', () => {
        assert.equal(MAX_PROFIT_CODE, 16777215);
        assert.equal(MAX_HISTORY_ITEMS, 12);
    });
});

describe('resolveLanguage', () => {
    it('returns supported language codes as-is', () => {
        assert.equal(resolveLanguage('pt-BR'), 'pt-BR');
        assert.equal(resolveLanguage('en'), 'en');
        assert.equal(resolveLanguage('es', ['pt-BR', 'en', 'es'], 'pt-BR'), 'es');
    });

    it('falls back to pt-BR for unknown or tampered language values', () => {
        assert.equal(resolveLanguage('fr'), 'pt-BR');
        assert.equal(resolveLanguage('__proto__'), 'pt-BR');
        assert.equal(resolveLanguage('constructor'), 'pt-BR');
        assert.equal(resolveLanguage('toString'), 'pt-BR');
    });

    it('falls back to pt-BR for null, undefined, numbers, empty strings, and non-strings', () => {
        for (const invalid of [null, undefined, 123, '', '   ', true, {}, []]) {
            assert.equal(resolveLanguage(invalid), 'pt-BR', `Expected fallback for ${String(invalid)}`);
        }
    });
});

describe('clampChannel / isValidChannel / normalizeRgb', () => {
    it('clamps normal, boundary, out-of-range, decimal, and non-finite values', () => {
        assert.equal(clampChannel(0), 0);
        assert.equal(clampChannel(128), 128);
        assert.equal(clampChannel(255), 255);

        assert.equal(clampChannel(-1), 0);
        assert.equal(clampChannel(-999), 0);
        assert.equal(clampChannel(256), 255);
        assert.equal(clampChannel(10000), 255);

        assert.equal(clampChannel(12.4), 12);
        assert.equal(clampChannel(12.6), 13);
        assert.equal(clampChannel(254.9), 255);
        assert.equal(clampChannel(-0.4), 0);

        assert.equal(clampChannel(NaN), 0);
        assert.equal(clampChannel(Infinity), 0);
        assert.equal(clampChannel(-Infinity), 0);
        assert.equal(clampChannel('abc'), 0);
        assert.equal(clampChannel(undefined), 0);
        assert.equal(clampChannel(null), 0);
        assert.equal(clampChannel({}), 0);
    });

    it('validates integer channels strictly within [0..255]', () => {
        assert.equal(isValidChannel(0), true);
        assert.equal(isValidChannel(1), true);
        assert.equal(isValidChannel(128), true);
        assert.equal(isValidChannel(255), true);

        assert.equal(isValidChannel(-1), false);
        assert.equal(isValidChannel(256), false);
        assert.equal(isValidChannel(12.5), false);
        assert.equal(isValidChannel(NaN), false);
        assert.equal(isValidChannel(Infinity), false);
        assert.equal(isValidChannel(-Infinity), false);
        assert.equal(isValidChannel('128'), false);
        assert.equal(isValidChannel(null), false);
        assert.equal(isValidChannel(undefined), false);
        assert.equal(isValidChannel(true), false);
        assert.equal(isValidChannel({}), false);
    });

    it('normalizes RGB tuples with clamping and fallback', () => {
        assert.deepEqual(normalizeRgb(0, 128, 255), { r: 0, g: 128, b: 255 });
        assert.deepEqual(normalizeRgb(-10, 300, 127.6), { r: 0, g: 255, b: 128 });
        assert.deepEqual(normalizeRgb(NaN, Infinity, 'abc'), { r: 0, g: 0, b: 0 });
    });
});

describe('rgbToProfitCode', () => {
    it('converts boundary and primary RGB colors to Profit codes', () => {
        assert.equal(rgbToProfitCode(0, 0, 0), 0);
        assert.equal(rgbToProfitCode(255, 0, 0), 255);
        assert.equal(rgbToProfitCode(0, 255, 0), 65280);
        assert.equal(rgbToProfitCode(0, 0, 255), 16711680);
        assert.equal(rgbToProfitCode(255, 255, 255), 16777215);
    });

    it('converts Profit brand colors accurately', () => {
        assert.equal(rgbToProfitCode(0, 227, 150), 9888512);
        assert.equal(rgbToProfitCode(46, 147, 250), 16421678);
        assert.equal(rgbToProfitCode(255, 69, 96), 6309375);
    });

    it('clamps out-of-range and invalid channels', () => {
        assert.equal(rgbToProfitCode(-50, 300, 128), rgbToProfitCode(0, 255, 128));
        assert.equal(rgbToProfitCode(999, 999, 999), MAX_PROFIT_CODE);
        assert.equal(rgbToProfitCode(NaN, Infinity, -1), 0);
    });
});

describe('profitCodeToRgb', () => {
    it('converts extreme Profit codes and valid numeric strings', () => {
        assert.deepEqual(profitCodeToRgb(0), { r: 0, g: 0, b: 0 });
        assert.deepEqual(profitCodeToRgb(255), { r: 255, g: 0, b: 0 });
        assert.deepEqual(profitCodeToRgb(65280), { r: 0, g: 255, b: 0 });
        assert.deepEqual(profitCodeToRgb(16711680), { r: 0, g: 0, b: 255 });
        assert.deepEqual(profitCodeToRgb(16777215), { r: 255, g: 255, b: 255 });

        assert.deepEqual(profitCodeToRgb('0'), { r: 0, g: 0, b: 0 });
        assert.deepEqual(profitCodeToRgb(' 16777215 '), { r: 255, g: 255, b: 255 });
        assert.deepEqual(profitCodeToRgb('9888512'), { r: 0, g: 227, b: 150 });
    });

    it('round-trips exactly rgb -> profit -> rgb and profit -> rgb -> profit', () => {
        const rgbSamples = [
            { r: 0, g: 0, b: 0 },
            { r: 1, g: 0, b: 0 },
            { r: 0, g: 1, b: 0 },
            { r: 0, g: 0, b: 1 },
            { r: 255, g: 0, b: 0 },
            { r: 0, g: 255, b: 0 },
            { r: 0, g: 0, b: 255 },
            { r: 255, g: 255, b: 0 },
            { r: 0, g: 255, b: 255 },
            { r: 255, g: 0, b: 255 },
            { r: 255, g: 255, b: 255 },
            { r: 0, g: 227, b: 150 },
            { r: 46, g: 147, b: 250 },
            { r: 255, g: 69, b: 96 },
            { r: 113, g: 89, b: 193 },
            { r: 11, g: 15, b: 25 },
            { r: 21, g: 26, b: 37 },
            { r: 128, g: 128, b: 128 },
            { r: 64, g: 192, b: 32 },
            { r: 17, g: 34, b: 51 },
            { r: 123, g: 45, b: 67 },
            { r: 200, g: 100, b: 50 },
            { r: 254, g: 253, b: 252 },
            { r: 13, g: 137, b: 241 },
        ];

        for (const rgb of rgbSamples) {
            const code = rgbToProfitCode(rgb.r, rgb.g, rgb.b);
            assert.deepEqual(profitCodeToRgb(code), rgb);
        }

        const codeSamples = [
            0, 1, 2, 16, 127, 128, 255, 256, 257, 4096, 32768, 65280, 65535,
            65536, 100000, 524288, 1234567, 4194304, 6309375, 8388608, 9888512,
            12345678, 16421678, 16711680, 16776960, 16777214, 16777215,
        ];

        for (const code of codeSamples) {
            const rgb = profitCodeToRgb(code);
            assert.ok(rgb !== null, `Expected valid RGB for code ${code}`);
            assert.equal(rgbToProfitCode(rgb.r, rgb.g, rgb.b), code);
        }
    });

    it('rejects out-of-range, non-integer, malformed, and non-numeric inputs with null', () => {
        const invalidInputs = [
            -1,
            16777216,
            1.5,
            NaN,
            Infinity,
            -Infinity,
            'abc',
            '',
            '  ',
            '12.3',
            '0xFF',
            null,
            undefined,
            true,
            {},
        ];

        for (const input of invalidInputs) {
            assert.equal(profitCodeToRgb(input), null, `Expected null for ${String(input)}`);
        }
    });
});

describe('hexToRgb and rgbToHex', () => {
    it('parses valid 6-digit and 3-digit hex strings with or without #', () => {
        assert.deepEqual(hexToRgb('#7159c1'), { r: 113, g: 89, b: 193 });
        assert.deepEqual(hexToRgb('00e396'), { r: 0, g: 227, b: 150 });
        assert.deepEqual(hexToRgb('#000000'), { r: 0, g: 0, b: 0 });
        assert.deepEqual(hexToRgb('#FFFFFF'), { r: 255, g: 255, b: 255 });

        assert.deepEqual(hexToRgb('#f0a'), { r: 255, g: 0, b: 170 });
        assert.deepEqual(hexToRgb('FFF'), { r: 255, g: 255, b: 255 });
        assert.deepEqual(hexToRgb('#08c'), { r: 0, g: 136, b: 204 });
    });

    it('returns null for invalid hex strings and non-strings', () => {
        for (const invalid of ['#12', '#1234', '#1234567', '#gggggg', '', null, undefined, 123456]) {
            assert.equal(hexToRgb(invalid), null, `Expected null for ${String(invalid)}`);
        }
    });

    it('formats RGB to uppercase hex and round-trips rgb -> hex -> rgb', () => {
        assert.equal(rgbToHex(113, 89, 193), '#7159C1');
        assert.equal(rgbToHex(0, 227, 150), '#00E396');
        assert.equal(rgbToHex(0, 0, 0), '#000000');
        assert.equal(rgbToHex(255, 255, 255), '#FFFFFF');

        const samples = [
            { r: 0, g: 0, b: 0 },
            { r: 255, g: 255, b: 255 },
            { r: 0, g: 227, b: 150 },
            { r: 46, g: 147, b: 250 },
            { r: 255, g: 69, b: 96 },
            { r: 11, g: 15, b: 25 },
            { r: 171, g: 205, b: 239 },
        ];

        for (const rgb of samples) {
            assert.deepEqual(hexToRgb(rgbToHex(rgb.r, rgb.g, rgb.b)), rgb);
        }
    });

    it('clamps out-of-range channels in rgbToHex without bit overflow', () => {
        assert.equal(rgbToHex(256, 256, 256), '#FFFFFF');
        assert.equal(rgbToHex(-1, -1, -1), '#000000');
        assert.equal(rgbToHex(300, -10, 512), '#FF00FF');
        assert.equal(rgbToHex(NaN, Infinity, 15), '#00000F');
    });
});

describe('hsvToRgb and rgbToHsv', () => {
    it('converts primary colors accurately', () => {
        assert.deepEqual(hsvToRgb(0, 1, 1), { r: 255, g: 0, b: 0 });
        assert.deepEqual(hsvToRgb(120, 1, 1), { r: 0, g: 255, b: 0 });
        assert.deepEqual(hsvToRgb(240, 1, 1), { r: 0, g: 0, b: 255 });

        assert.deepEqual(rgbToHsv(255, 0, 0), { h: 0, s: 1, v: 1 });
        assert.deepEqual(rgbToHsv(0, 255, 0), { h: 120, s: 1, v: 1 });
        assert.deepEqual(rgbToHsv(0, 0, 255), { h: 240, s: 1, v: 1 });
    });

    it('handles gray, black, and white', () => {
        assert.deepEqual(hsvToRgb(0, 0, 0), { r: 0, g: 0, b: 0 });
        assert.deepEqual(hsvToRgb(0, 0, 1), { r: 255, g: 255, b: 255 });
        assert.deepEqual(hsvToRgb(180, 0, 0.5), { r: 128, g: 128, b: 128 });

        const black = rgbToHsv(0, 0, 0);
        assert.equal(black.s, 0);
        assert.equal(black.v, 0);

        const white = rgbToHsv(255, 255, 255);
        assert.equal(white.s, 0);
        assert.equal(white.v, 1);

        const gray = rgbToHsv(128, 128, 128);
        assert.equal(gray.s, 0);
        assert.ok(Math.abs(gray.v - 128 / 255) < 1e-6);
    });

    it('wraps negative hue angles and angles >= 360 degrees', () => {
        assert.deepEqual(hsvToRgb(-60, 1, 1), hsvToRgb(300, 1, 1));
        assert.deepEqual(hsvToRgb(-120, 1, 1), hsvToRgb(240, 1, 1));
        assert.deepEqual(hsvToRgb(360, 1, 1), hsvToRgb(0, 1, 1));
        assert.deepEqual(hsvToRgb(480, 1, 1), hsvToRgb(120, 1, 1));
        assert.deepEqual(hsvToRgb(720, 1, 1), hsvToRgb(0, 1, 1));
    });

    it('round-trips rgb -> hsv -> rgb within +-1 per channel', () => {
        const samples = [
            { r: 0, g: 0, b: 0 },
            { r: 255, g: 255, b: 255 },
            { r: 128, g: 128, b: 128 },
            { r: 255, g: 0, b: 0 },
            { r: 0, g: 255, b: 0 },
            { r: 0, g: 0, b: 255 },
            { r: 0, g: 227, b: 150 },
            { r: 46, g: 147, b: 250 },
            { r: 255, g: 69, b: 96 },
            { r: 113, g: 89, b: 193 },
            { r: 11, g: 15, b: 25 },
            { r: 200, g: 150, b: 50 },
            { r: 42, g: 199, b: 87 },
        ];

        for (const rgb of samples) {
            const { h, s, v } = rgbToHsv(rgb.r, rgb.g, rgb.b);
            const roundTrip = hsvToRgb(h, s, v);
            assert.ok(Math.abs(roundTrip.r - rgb.r) <= 1, `r mismatch for ${JSON.stringify(rgb)}`);
            assert.ok(Math.abs(roundTrip.g - rgb.g) <= 1, `g mismatch for ${JSON.stringify(rgb)}`);
            assert.ok(Math.abs(roundTrip.b - rgb.b) <= 1, `b mismatch for ${JSON.stringify(rgb)}`);
        }
    });
});

describe('sanitizeHistoryItem and sanitizeHistoryList', () => {
    it('accepts valid items and auto-computes missing code', () => {
        assert.deepEqual(
            sanitizeHistoryItem({ r: 0, g: 227, b: 150, code: 9888512 }),
            { r: 0, g: 227, b: 150, code: 9888512 }
        );

        assert.deepEqual(
            sanitizeHistoryItem({ r: 46, g: 147, b: 250 }),
            { r: 46, g: 147, b: 250, code: 16421678 }
        );
    });

    it('rejects out-of-range channels, non-integers, inconsistent code, and non-objects', () => {
        const invalidItems = [
            null,
            undefined,
            'not-an-object',
            42,
            {},
            { r: -1, g: 0, b: 0 },
            { r: 0, g: 256, b: 0 },
            { r: 0, g: 0, b: 999 },
            { r: 10.5, g: 20, b: 30 },
            { r: '10', g: 20, b: 30 },
            { r: NaN, g: 0, b: 0 },
            { r: Infinity, g: 0, b: 0 },
            { r: 255, g: 0, b: 0, code: 0 },
            { r: 0, g: 227, b: 150, code: 12345 },
            { r: 0, g: 227, b: 150, code: '9888512' },
        ];

        for (const item of invalidItems) {
            assert.equal(sanitizeHistoryItem(item), null, `Expected null for ${JSON.stringify(item)}`);
        }
    });

    it('sanitizes, deduplicates by code, and caps history list at MAX_HISTORY_ITEMS', () => {
        const list = [
            { r: 0, g: 227, b: 150, code: 9888512 },
            { r: -5, g: 0, b: 0 },
            { r: 0, g: 227, b: 150 }, // duplicate of first
            { r: 46, g: 147, b: 250, code: 999 }, // inconsistent code
            { r: 46, g: 147, b: 250 },
        ];

        assert.deepEqual(sanitizeHistoryList(list), [
            { r: 0, g: 227, b: 150, code: 9888512 },
            { r: 46, g: 147, b: 250, code: 16421678 },
        ]);

        const manyItems = Array.from({ length: MAX_HISTORY_ITEMS + 8 }, (_, i) => ({
            r: i,
            g: i * 2,
            b: i * 3,
        }));

        const sanitized = sanitizeHistoryList(manyItems);
        assert.equal(sanitized.length, MAX_HISTORY_ITEMS);
        assert.deepEqual(sanitized[0], { r: 0, g: 0, b: 0, code: 0 });
        assert.deepEqual(sanitized[MAX_HISTORY_ITEMS - 1], {
            r: 11,
            g: 22,
            b: 33,
            code: rgbToProfitCode(11, 22, 33),
        });
    });

    it('returns an empty array for non-array inputs', () => {
        for (const nonArray of [null, undefined, {}, '[]', 123, true]) {
            assert.deepEqual(sanitizeHistoryList(nonArray), []);
        }
    });

    it('preserves recency order (most recent at index 0) even after deduplication', () => {
        const newest = { r: 255, g: 69, b: 96, code: rgbToProfitCode(255, 69, 96) };
        const middle = { r: 46, g: 147, b: 250, code: rgbToProfitCode(46, 147, 250) };
        const oldest = { r: 0, g: 227, b: 150, code: rgbToProfitCode(0, 227, 150) };

        const listWithDuplicates = [
            newest,
            middle,
            { r: 255, g: 69, b: 96 }, // older duplicate of newest
            oldest,
            { r: 46, g: 147, b: 250 }, // older duplicate of middle
        ];

        assert.deepEqual(sanitizeHistoryList(listWithDuplicates), [newest, middle, oldest]);
    });
});

describe('parseRgbString', () => {
    it('parses comma-separated, space-separated, and rgb(...) formats with optional spaces', () => {
        assert.deepEqual(parseRgbString('255, 128, 0'), { r: 255, g: 128, b: 0 });
        assert.deepEqual(parseRgbString('255,128,0'), { r: 255, g: 128, b: 0 });
        assert.deepEqual(parseRgbString('255 128 0'), { r: 255, g: 128, b: 0 });
        assert.deepEqual(parseRgbString('  0   227   150  '), { r: 0, g: 227, b: 150 });
        assert.deepEqual(parseRgbString('rgb(255, 128, 0)'), { r: 255, g: 128, b: 0 });
        assert.deepEqual(parseRgbString('RGB(0, 0, 0)'), { r: 0, g: 0, b: 0 });
        assert.deepEqual(parseRgbString('  RgB (  46 , 147 , 250  )  '), { r: 46, g: 147, b: 250 });
        assert.deepEqual(parseRgbString('rgb(10 20 30)'), { r: 10, g: 20, b: 30 });
        assert.deepEqual(parseRgbString('255, 255, 255'), { r: 255, g: 255, b: 255 });
    });

    it('rejects unbalanced parentheses, out-of-range values, negatives, letters, empty, and non-strings', () => {
        const invalidInputs = [
            'rgb(255, 128, 0',
            '255, 128, 0)',
            '(255, 128, 0)',
            'rgb(255, 128, 0))',
            '256, 0, 0',
            '0, 300, 0',
            '0, 0, 999',
            '-1, 128, 0',
            'rgb(-10, 20, 30)',
            '255, abc, 0',
            'rgb(a, b, c)',
            'rgba(255, 128, 0, 1)',
            '255, 128',
            '255, 128, 0, 1',
            '',
            '   ',
            null,
            undefined,
            123,
            {},
            [255, 128, 0],
        ];

        for (const input of invalidInputs) {
            assert.equal(parseRgbString(input), null, `Expected null for ${JSON.stringify(input)}`);
        }
    });
});

describe('clientToCanvasCoords', () => {
    it('maps coordinates accurately on 1:1 canvas', () => {
        const rect = { left: 10, top: 20, width: 200, height: 100 };
        assert.deepEqual(clientToCanvasCoords(10, 20, rect, 200, 100), { x: 0, y: 0 });
        assert.deepEqual(clientToCanvasCoords(110, 70, rect, 200, 100), { x: 100, y: 50 });
        assert.deepEqual(clientToCanvasCoords(209.9, 119.9, rect, 200, 100), { x: 199, y: 99 });
    });

    it('scales coordinates when canvas is rendered at 0.5x and 2x CSS sizes', () => {
        // 0.5x CSS size (100x50 CSS -> 200x100 internal canvas)
        const halfRect = { left: 50, top: 40, width: 100, height: 50 };
        assert.deepEqual(clientToCanvasCoords(75, 50, halfRect, 200, 100), { x: 50, y: 20 });
        assert.deepEqual(clientToCanvasCoords(100, 65, halfRect, 200, 100), { x: 100, y: 50 });

        // 2x CSS size (400x200 CSS -> 200x100 internal canvas)
        const doubleRect = { left: 0, top: 0, width: 400, height: 200 };
        assert.deepEqual(clientToCanvasCoords(100, 50, doubleRect, 200, 100), { x: 50, y: 25 });
        assert.deepEqual(clientToCanvasCoords(398, 198, doubleRect, 200, 100), { x: 199, y: 99 });
    });

    it('clamps negative offsets and coordinates beyond rect.width/rect.height', () => {
        const rect = { left: 20, top: 30, width: 200, height: 100 };
        assert.deepEqual(clientToCanvasCoords(-100, -50, rect, 200, 100), { x: 0, y: 0 });
        assert.deepEqual(clientToCanvasCoords(19, 29, rect, 200, 100), { x: 0, y: 0 });
        assert.deepEqual(clientToCanvasCoords(220, 130, rect, 200, 100), { x: 199, y: 99 });
        assert.deepEqual(clientToCanvasCoords(999, 999, rect, 200, 100), { x: 199, y: 99 });
        assert.deepEqual(clientToCanvasCoords(NaN, NaN, rect, 200, 100), { x: 0, y: 0 });
    });

    it('returns { x: 0, y: 0 } for invalid or zero-sized rect/canvas dimensions', () => {
        assert.deepEqual(clientToCanvasCoords(10, 10, null, 200, 100), { x: 0, y: 0 });
        assert.deepEqual(clientToCanvasCoords(10, 10, undefined, 200, 100), { x: 0, y: 0 });
        assert.deepEqual(clientToCanvasCoords(10, 10, { left: 0, top: 0, width: 0, height: 100 }, 200, 100), { x: 0, y: 0 });
        assert.deepEqual(clientToCanvasCoords(10, 10, { left: 0, top: 0, width: 200, height: 0 }, 200, 100), { x: 0, y: 0 });
        assert.deepEqual(clientToCanvasCoords(10, 10, { left: 0, top: 0, width: -10, height: 100 }, 200, 100), { x: 0, y: 0 });
        assert.deepEqual(clientToCanvasCoords(10, 10, { left: 0, top: 0, width: 200, height: 100 }, 0, 100), { x: 0, y: 0 });
        assert.deepEqual(clientToCanvasCoords(10, 10, { left: 0, top: 0, width: 200, height: 100 }, 200, -5), { x: 0, y: 0 });
    });

    it('returns { x: 0, y: 0 } without coercing non-number client coordinates', () => {
        const rect = { left: -50, top: -50, width: 250, height: 250 };
        assert.deepEqual(clientToCanvasCoords(null, null, rect, 250, 250), { x: 0, y: 0 });
        assert.deepEqual(clientToCanvasCoords('', false, rect, 250, 250), { x: 0, y: 0 });
        assert.deepEqual(clientToCanvasCoords('100', true, rect, 250, 250), { x: 0, y: 0 });
    });
});
