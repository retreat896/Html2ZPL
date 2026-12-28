import { describe, expect, it } from 'vitest';
import { calculateSnappedFontSize } from './resizeUtils';

describe('calculateSnappedFontSize', () => {
    it('uses the nearest grid font size when it fits the proposed box', () => {
        expect(calculateSnappedFontSize({
            desiredFontSize: 27,
            baseFontSize: 30,
            contentWidth: 300,
            contentHeight: 30,
            boxWidth: 300,
            boxHeight: 30,
            gridSize: 10,
        })).toBe(30);
    });

    it('falls back to the largest grid font size that fits the box', () => {
        expect(calculateSnappedFontSize({
            desiredFontSize: 27,
            baseFontSize: 30,
            contentWidth: 300,
            contentHeight: 30,
            boxWidth: 250,
            boxHeight: 30,
            gridSize: 10,
        })).toBe(20);
    });

    it('never returns below the minimum font size', () => {
        expect(calculateSnappedFontSize({
            desiredFontSize: 4,
            baseFontSize: 30,
            contentWidth: 300,
            contentHeight: 30,
            boxWidth: 10,
            boxHeight: 10,
            gridSize: 10,
        })).toBe(5);
    });
});
