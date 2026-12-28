import { describe, expect, it } from 'vitest';
import { isEditableElement, isZPLClipboardText, readClipboardText } from './clipboardUtils';

describe('clipboardUtils', () => {
    it('reads trimmed plain text from a paste event', () => {
        const event = {
            clipboardData: {
                getData: (type) => type === 'text/plain' ? '  ^XA^FO10,10^FDTest^FS^XZ  ' : '',
            },
        };

        expect(readClipboardText(event)).toBe('^XA^FO10,10^FDTest^FS^XZ');
    });

    it('recognizes supported ZPL text', () => {
        expect(isZPLClipboardText('^XA^FO10,10^FDTest^FS^XZ')).toBe(true);
        expect(isZPLClipboardText('plain text')).toBe(false);
    });

    it('ignores paste targets that edit text', () => {
        expect(isEditableElement({ tagName: 'INPUT', isContentEditable: false })).toBe(true);
        expect(isEditableElement({ tagName: 'DIV', isContentEditable: true })).toBe(true);
        expect(isEditableElement({ tagName: 'DIV', isContentEditable: false })).toBe(false);
    });
});
