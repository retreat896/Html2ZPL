import { describe, expect, it } from 'vitest';
import { getFileKind } from './fileFormatUtils';

describe('getFileKind', () => {
    it('detects ZPL text files', () => {
        expect(getFileKind({ name: 'label.zpl', type: 'text/plain' })).toBe('zpl');
        expect(getFileKind({ name: 'label.txt', type: 'text/plain' })).toBe('zpl');
    });

    it('detects PNG and other image files', () => {
        expect(getFileKind({ name: 'label.png', type: 'image/png' })).toBe('image');
        expect(getFileKind({ name: 'label.jpg', type: 'image/jpeg' })).toBe('image');
        expect(getFileKind({ name: 'label.webp', type: 'image/webp' })).toBe('image');
    });

    it('detects PDF files by MIME type or extension', () => {
        expect(getFileKind({ name: 'label.pdf', type: 'application/pdf' })).toBe('pdf');
        expect(getFileKind({ name: 'label.PDF', type: '' })).toBe('pdf');
    });
});
