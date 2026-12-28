import { parseZPLLabels } from './zplParser';

const ZPL_CLIPBOARD_PATTERN = /(?:\^XA|\^FO|\^A.|\^B(?:C|3|Q|X)|\^GB|\^GD|\^GC|\^GE)/i;

export const copyTextToClipboard = async (text) => {
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
        throw new Error('Clipboard access is unavailable');
    }

    await navigator.clipboard.writeText(text);
};

export const readClipboardText = (event) =>
    event?.clipboardData?.getData('text/plain')?.trim() || '';

export const isEditableElement = (element) =>
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(element?.tagName) || !!element?.isContentEditable;

export const isZPLClipboardText = (text) =>
    typeof text === 'string' && ZPL_CLIPBOARD_PATTERN.test(text);

export const parseZPLClipboardText = (text, labelSettings) =>
    parseZPLLabels(text, labelSettings)
        .filter((label) => label.objects.length > 0);
