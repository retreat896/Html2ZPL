import { v4 as uuidv4 } from 'uuid';
import { getEditorCoordinates } from './zplMath';
import { TextObject } from '../registry/items/Text';
import { TextAreaObject } from '../registry/items/TextArea';
import { BarcodeObject } from '../registry/items/Barcode';
import { LineObject } from '../registry/items/Line';
import { GraphicObject } from '../registry/items/Graphic';

const toInt = (value, fallback = 0) => {
    const parsed = Number.parseInt(value, 10);
    return Number.isFinite(parsed) ? parsed : fallback;
};

const getCommandParams = (value, command) => {
    const match = value.match(new RegExp(`\\${command}([^\\^\\r\\n]*)`, 'i'));
    return match ? match[1].replace(/^,/, '').split(',').map((part) => part.trim()) : null;
};

const getFieldOrigin = (block) => {
    return getCommandParams(block, '^FO') || getCommandParams(block, '^FT');
};

const normalizeGraphicColor = (color) => {
    const normalized = String(color ?? '').trim().toUpperCase();
    if (normalized === 'W') return 'W';
    if (normalized === 'B' || normalized === 'K') return 'B';
    return '';
};

const isFilledGraphic = (width, height, thickness) =>
    thickness > 0 && thickness >= Math.min(width, height);

export const estimateBarcodeDimensions = (barcodeType, data, moduleWidth, barHeight, showText) => {
    const module = Math.max(1, toInt(moduleWidth, 1));
    const length = String(data || '').length;

    if (barcodeType === 'qrcode') {
        const side = (21 + 4 * Math.min(10, Math.ceil(length / 20))) * module;
        return { width: side, height: side };
    }
    if (barcodeType === 'datamatrix') {
        const side = (10 + 2 * Math.ceil(length / 3)) * module;
        return { width: side, height: side };
    }
    if (barcodeType === 'code39') {
        const width = (length + 2) * 16 * module;
        return { width, height: toInt(barHeight, 60) + (showText ? 30 : 0) };
    }

    const width = (11 * (length + 3) + 2) * module;
    return { width, height: toInt(barHeight, 60) + (showText ? 30 : 0) };
};

const getTextObject = (block, z, labelSettings) => {
    const fo = getFieldOrigin(block);
    const fd = block.match(/\^FD([\s\S]*?)(?=\^FS|$)/i);
    const font = getCommandParams(block, '^A');
    if (/\^FB/i.test(block)) return null;
    if (!fo || fo.length < 2 || !fd) return null;

    const fontSpec = font?.[0] || '0N';
    const fontSize = toInt(font?.[1], 30);
    const fontWidth = toInt(font?.[2], 0);
    const text = fd[1].replace(/\^FS.*$/i, '').trimEnd();
    const dotWidth = fontSize * Math.max(text.length * 0.6, 1);

    return {
        obj: new TextObject(getEditorCoordinates({
            id: uuidv4(),
            type: 'text',
            x: toInt(fo[0]),
            y: toInt(fo[1]),
            width: dotWidth,
            height: fontSize,
            font: fontSpec.charAt(0),
            orientation: fontSpec.charAt(1) || 'N',
            fontSize,
            fontWidth,
            text,
        }, labelSettings)),
        z,
    };
};

const getTextAreaObject = (block, z, labelSettings) => {
    const fo = getFieldOrigin(block);
    const fd = block.match(/\^FD([\s\S]*?)(?=\^FS|$)/i);
    const font = getCommandParams(block, '^A');
    const fb = getCommandParams(block, '^FB');
    if (!fo || fo.length < 2 || !fd || !fb) return null;

    const fontSpec = font?.[0] || '0N';
    const fontSize = toInt(font?.[1], 30);
    const fontWidth = toInt(font?.[2], 0);
    const maxWidth = toInt(fb[0], 300);
    const maxLines = toInt(fb[1], 5);
    const lineSpacing = toInt(fb[2], 0);
    const alignment = ['L', 'R', 'C', 'J'].includes((fb[3] || 'L').toUpperCase()) ? fb[3].toUpperCase() : 'L';
    const hangingIndent = toInt(fb[4], 0);
    const text = fd[1].replace(/\^FS.*$/i, '').trimEnd();
    const lineHeight = fontSize + lineSpacing;
    const dotWidth = maxWidth;
    const dotHeight = Math.max(fontSize, lineHeight * maxLines);

    return {
        obj: new TextAreaObject(getEditorCoordinates({
            id: uuidv4(),
            type: 'text-area',
            x: toInt(fo[0]),
            y: toInt(fo[1]),
            width: dotWidth,
            height: dotHeight,
            maxWidth: dotWidth,
            maxLines,
            lineSpacing,
            alignment,
            hangingIndent,
            font: fontSpec.charAt(0),
            orientation: fontSpec.charAt(1) || 'N',
            fontSize,
            fontWidth,
            text,
        }, labelSettings)),
        z,
    };
};

const getBarcodeObject = (block, z, labelSettings) => {
    const fo = getFieldOrigin(block);
    const fd = block.match(/\^FD([\s\S]*?)(?=\^FS|$)/i);
    if (!fo || fo.length < 2 || !fd) return null;

    const by = getCommandParams(block, '^BY');
    let moduleWidth = toInt(by?.[0], 2);
    let barcodeType = null;
    let barHeight = 60;
    let showText = true;
    let data = fd[1].replace(/\^FS.*$/i, '').trim();

    if (/\^BC/i.test(block)) {
        barcodeType = 'code128';
        const params = getCommandParams(block, '^BC') || [];
        barHeight = toInt(params[1], 60);
        showText = params[2] !== 'N';
    } else if (/\^B3/i.test(block)) {
        barcodeType = 'code39';
        const params = getCommandParams(block, '^B3') || [];
        barHeight = toInt(params[2], 60);
        showText = params[3] !== 'N';
    } else if (/\^BQ/i.test(block)) {
        barcodeType = 'qrcode';
        const params = getCommandParams(block, '^BQ') || [];
        moduleWidth = toInt(params[2], 2);
        data = data.replace(/^[A-Z]{2},/, '');
    } else if (/\^BX/i.test(block)) {
        barcodeType = 'datamatrix';
        const params = getCommandParams(block, '^BX') || [];
        moduleWidth = toInt(params[1], 2);
    }

    if (!barcodeType) return null;

    const dimensions = estimateBarcodeDimensions(barcodeType, data, moduleWidth, barHeight, showText);

    return {
        obj: new BarcodeObject(getEditorCoordinates({
            id: uuidv4(),
            type: 'barcode',
            x: toInt(fo[0]),
            y: toInt(fo[1]),
            width: dimensions.width,
            height: dimensions.height,
            data,
            barcodeType,
            moduleWidth,
            barHeight,
            showText,
        }, labelSettings)),
        z,
    };
};

const getGraphicObject = (block, z, labelSettings) => {
    const fo = getFieldOrigin(block);
    if (!fo || fo.length < 2) return null;

    const gb = getCommandParams(block, '^GB');
    const gd = getCommandParams(block, '^GD');
    const gc = getCommandParams(block, '^GC');
    const ge = getCommandParams(block, '^GE');

    if (gb) {
        const width = toInt(gb[0], 1);
        const height = toInt(gb[1], 1);
        const thickness = toInt(gb[2], 1);
        const color = normalizeGraphicColor(gb[3]);
        const rounding = toInt(gb[4], 0);
        const filled = isFilledGraphic(width, height, thickness);
        const editorThickness = filled ? Math.min(5, width, height) : thickness;
        const reverse = /\^FR/i.test(block);

        if (width === 0 || height === 0) {
            const isHorizontal = height === 0;
            return {
                obj: new LineObject(getEditorCoordinates({
                    id: uuidv4(),
                    type: 'line',
                    x: toInt(fo[0]),
                    y: toInt(fo[1]),
                    lineWidth: isHorizontal ? width : 0,
                    lineHeight: isHorizontal ? 0 : height,
                    thickness: editorThickness,
                    color,
                    slope: 'down',
                }, labelSettings)),
                z,
            };
        }

        return {
            obj: new GraphicObject(getEditorCoordinates({
                id: uuidv4(),
                type: 'graphic',
                x: toInt(fo[0]),
                y: toInt(fo[1]),
                shape: 'box',
                width,
                height,
                thickness: editorThickness,
                color,
                rounding,
                filled,
                reverse,
            }, labelSettings)),
            z,
        };
    }

    if (gd) {
        const width = toInt(gd[0], 1);
        const height = toInt(gd[1], 1);
        const thickness = toInt(gd[2], 1);
        const reverse = /\^FR/i.test(block);
        return {
            obj: new LineObject(getEditorCoordinates({
                id: uuidv4(),
                type: 'line',
                x: toInt(fo[0]),
                y: toInt(fo[1]),
                lineWidth: width,
                lineHeight: height,
                thickness,
                color: normalizeGraphicColor(gd[3]),
                slope: gd[4] === 'R' ? 'up' : 'down',
                reverse,
            }, labelSettings)),
            z,
        };
    }

    if (gc) {
        const diameter = toInt(gc[0], 1);
        const thickness = toInt(gc[1], 1);
        const reverse = /\^FR/i.test(block);
        return {
            obj: new GraphicObject(getEditorCoordinates({
                id: uuidv4(),
                type: 'graphic',
                x: toInt(fo[0]),
                y: toInt(fo[1]),
                shape: 'circle',
                width: diameter,
                height: diameter,
                thickness,
                color: normalizeGraphicColor(gc[2]),
                filled: thickness >= diameter,
                reverse,
            }, labelSettings)),
            z,
        };
    }

    if (ge) {
        const width = toInt(ge[0], 1);
        const height = toInt(ge[1], 1);
        const thickness = toInt(ge[2], 1);
        const reverse = /\^FR/i.test(block);
        return {
            obj: new GraphicObject(getEditorCoordinates({
                id: uuidv4(),
                type: 'graphic',
                x: toInt(fo[0]),
                y: toInt(fo[1]),
                shape: 'ellipse',
                width,
                height,
                thickness,
                color: normalizeGraphicColor(ge[3]),
                filled: thickness >= Math.min(width, height),
                reverse,
            }, labelSettings)),
            z,
        };
    }

    return null;
};

const parseCommentedObjects = (labelText, labelSettings) => {
    const objects = [];
    const segments = labelText.split('^FX ');

    segments.forEach((segment) => {
        let idMatch;
        let zMatch;
        let wMatch;
        let hMatch;
        let type;

        if (segment.startsWith('Text Area Object ID:')) {
            type = 'text-area';
            idMatch = segment.match(/ID:\s*([a-zA-Z0-9-]+)/);
            zMatch = segment.match(/Z:\s*(\d+)/);
            wMatch = segment.match(/W:\s*(\d+)/);
            hMatch = segment.match(/H:\s*(\d+)/);
            const fo = getFieldOrigin(segment);
            const a = getCommandParams(segment, '^A');
            const fb = getCommandParams(segment, '^FB');
            const fd = segment.match(/\^FD([\s\S]*?)(?=\^FS|$)/i);
            if (idMatch && fo && a && fd && fb) {
                const fontSpec = a[0] || '0N';
                const fontWidth = toInt(a[2], 0);
                const obj = getEditorCoordinates({
                    id: idMatch[1],
                    type,
                    x: toInt(fo[0]),
                    y: toInt(fo[1]),
                    width: toInt(wMatch?.[1]),
                    height: toInt(hMatch?.[1]),
                    maxWidth: toInt(fb[0], 300),
                    maxLines: toInt(fb[1], 5),
                    lineSpacing: toInt(fb[2], 0),
                    alignment: (fb[3] || 'L').toUpperCase(),
                    hangingIndent: toInt(fb[4], 0),
                    font: fontSpec.charAt(0),
                    orientation: fontSpec.charAt(1) || 'N',
                    fontSize: toInt(a[1], 30),
                    fontWidth,
                    text: fd[1].replace(/\^FS.*$/i, ''),
                }, labelSettings);
                objects.push({ obj: new TextAreaObject(obj), z: toInt(zMatch?.[1]) });
            }
        } else if (segment.startsWith('Text Object ID:')) {
            type = 'text';
            idMatch = segment.match(/ID:\s*([a-zA-Z0-9-]+)/);
            zMatch = segment.match(/Z:\s*(\d+)/);
            wMatch = segment.match(/W:\s*(\d+)/);
            hMatch = segment.match(/H:\s*(\d+)/);
            const fo = getFieldOrigin(segment);
            const a = getCommandParams(segment, '^A');
            const fd = segment.match(/\^FD([\s\S]*?)(?=\^FS|$)/i);
            if (idMatch && fo && a && fd) {
                const fontSpec = a[0] || '0N';
                const fontWidth = toInt(a[2], 0);
                const obj = getEditorCoordinates({
                    id: idMatch[1],
                    type,
                    x: toInt(fo[0]),
                    y: toInt(fo[1]),
                    width: toInt(wMatch?.[1]),
                    height: toInt(hMatch?.[1]),
                    font: fontSpec.charAt(0),
                    orientation: fontSpec.charAt(1) || 'N',
                    fontSize: toInt(a[1], 30),
                    fontWidth,
                    text: fd[1].replace(/\^FS.*$/i, ''),
                }, labelSettings);
                objects.push({ obj: new TextObject(obj), z: toInt(zMatch?.[1]) });
            }
        } else if (segment.startsWith('Barcode Object ID:')) {
            type = 'barcode';
            idMatch = segment.match(/ID:\s*([a-zA-Z0-9-]+)/);
            zMatch = segment.match(/Z:\s*(\d+)/);
            wMatch = segment.match(/W:\s*(\d+)/);
            hMatch = segment.match(/H:\s*(\d+)/);
            const fo = getFieldOrigin(segment);
            const fd = segment.match(/\^FD([\s\S]*?)(?=\^FS|$)/i);
            if (idMatch && fo && fd) {
                const by = getCommandParams(segment, '^BY');
                let barcodeType = null;
                let moduleWidth = toInt(by?.[0], 2);
                let barHeight = toInt(hMatch?.[1], 60);
                let showText = true;

                if (segment.includes('^BC')) {
                    barcodeType = 'code128';
                    const params = getCommandParams(segment, '^BC') || [];
                    barHeight = toInt(params[1], barHeight);
                    showText = params[2] !== 'N';
                } else if (segment.includes('^B3')) {
                    barcodeType = 'code39';
                    const params = getCommandParams(segment, '^B3') || [];
                    barHeight = toInt(params[2], barHeight);
                    showText = params[3] !== 'N';
                } else if (segment.includes('^BQ')) {
                    barcodeType = 'qrcode';
                    moduleWidth = toInt(getCommandParams(segment, '^BQ')?.[2], moduleWidth);
                } else if (segment.includes('^BX')) {
                    barcodeType = 'datamatrix';
                    moduleWidth = toInt(getCommandParams(segment, '^BX')?.[1], moduleWidth);
                }

                if (barcodeType) {
                    let data = fd[1].replace(/\^FS.*$/i, '');
                    if (barcodeType === 'qrcode') data = data.replace(/^[A-Z]{2},/, '');
                    const obj = getEditorCoordinates({
                        id: idMatch[1],
                        type,
                        x: toInt(fo[0]),
                        y: toInt(fo[1]),
                        width: toInt(wMatch?.[1]),
                        height: toInt(hMatch?.[1]),
                        data,
                        barcodeType,
                        moduleWidth,
                        barHeight,
                        showText,
                    }, labelSettings);
                    objects.push({ obj: new BarcodeObject(obj), z: toInt(zMatch?.[1]) });
                }
            }
        } else if (segment.startsWith('Line Object ID:')) {
            idMatch = segment.match(/ID:\s*([a-zA-Z0-9-]+)/);
            zMatch = segment.match(/Z:\s*(\d+)/);
            const fo = getFieldOrigin(segment);
            const gb = getCommandParams(segment, '^GB');
            const gd = getCommandParams(segment, '^GD');
            const params = gd || gb;
            if (idMatch && fo && params) {
                const width = toInt(params[0], 1);
                const height = toInt(params[1], 1);
                const reverse = /\^FR/i.test(segment);
                const obj = getEditorCoordinates({
                    id: idMatch[1],
                    type: 'line',
                    x: toInt(fo[0]),
                    y: toInt(fo[1]),
                    lineWidth: gd ? width : (width >= height ? width : 0),
                    lineHeight: gd ? height : (width >= height ? 0 : height),
                    thickness: toInt(params[2], 1),
                    color: normalizeGraphicColor(params[3]),
                    slope: gd?.[4] === 'R' ? 'up' : 'down',
                    reverse,
                }, labelSettings);
                objects.push({ obj: new LineObject(obj), z: toInt(zMatch?.[1]) });
            }
        } else if (segment.startsWith('Graphic Object ID:')) {
            idMatch = segment.match(/ID:\s*([a-zA-Z0-9-]+)/);
            zMatch = segment.match(/Z:\s*(\d+)/);
            const fo = getFieldOrigin(segment);
            const gb = getCommandParams(segment, '^GB');
            const gc = getCommandParams(segment, '^GC');
            const ge = getCommandParams(segment, '^GE');
            if (idMatch && fo) {
                let obj;
                if (gb) {
                    const width = toInt(gb[0], 1);
                    const height = toInt(gb[1], 1);
                    const thickness = toInt(gb[2], 1);
                    const filled = thickness >= Math.min(width, height);
                    obj = {
                        id: idMatch[1],
                        type: 'graphic',
                        x: toInt(fo[0]),
                        y: toInt(fo[1]),
                        shape: 'box',
                        width,
                        height,
                        thickness: filled ? Math.min(5, width, height) : thickness,
                        color: normalizeGraphicColor(gb[3]),
                        rounding: toInt(gb[4]),
                        filled,
                        reverse: /\^FR/i.test(segment),
                    };
                } else if (gc) {
                    const diameter = toInt(gc[0]);
                    obj = {
                        id: idMatch[1],
                        type: 'graphic',
                        x: toInt(fo[0]),
                        y: toInt(fo[1]),
                        shape: 'circle',
                        width: diameter,
                        height: diameter,
                        thickness: toInt(gc[1], 1),
                        color: gc[2] || 'B',
                    };
                } else if (ge) {
                    obj = {
                        id: idMatch[1],
                        type: 'graphic',
                        x: toInt(fo[0]),
                        y: toInt(fo[1]),
                        shape: 'ellipse',
                        width: toInt(ge[0]),
                        height: toInt(ge[1]),
                        thickness: toInt(ge[2], 1),
                        color: ge[3] || 'B',
                    };
                }
                if (obj) {
                    objects.push({
                        obj: new GraphicObject(getEditorCoordinates(obj, labelSettings)),
                        z: toInt(zMatch?.[1]),
                    });
                }
            }
        }
    });

    objects.sort((a, b) => a.z - b.z);
    return objects.map(({ obj }) => obj);
};

const parseRawObjects = (labelText, labelSettings) => {
    const objects = [];
    const fields = [...labelText.matchAll(/\^(?:FO|FT)[\s\S]*?(?=\^(?:FO|FT)|$)/gi)];

    fields.forEach((match, index) => {
        const matchIndex = match.index ?? 0;
        const preceding = labelText.slice(0, matchIndex);
        const lastReverseIndex = preceding.toUpperCase().lastIndexOf('^FR');
        const lastOriginIndex = Math.max(preceding.toUpperCase().lastIndexOf('^FO'), preceding.toUpperCase().lastIndexOf('^FT'));
        const reverse = lastReverseIndex >= 0 && lastReverseIndex > lastOriginIndex;
        const block = reverse ? `^FR${match[0]}` : match[0];
        const parsed = getBarcodeObject(block, index, labelSettings)
            || getGraphicObject(block, index, labelSettings)
            || getTextAreaObject(block, index, labelSettings)
            || getTextObject(block, index, labelSettings);
        if (parsed) objects.push(parsed);
    });

    return objects.sort((a, b) => a.z - b.z).map(({ obj }) => obj);
};

export const parseZPLLabels = (zplString, baseSettings) => {
    const normalized = zplString.replace(/\r\n?/g, '\n');
    const labelMatches = normalized.match(/\^XA[\s\S]*?(?=\^XZ|$)/gi);
    const labelTexts = labelMatches?.length
        ? labelMatches.map((text) => text.replace(/^\^XA/i, '').replace(/\^XZ\s*$/i, '').trim())
        : [normalized];

    return labelTexts.map((labelText, index) => {
        const pw = toInt(labelText.match(/\^PW(\d+)/i)?.[1], 0);
        const ll = toInt(labelText.match(/\^LL(\d+)/i)?.[1], 0);
        const settings = { ...baseSettings };

        if (pw > 0 && ll > 0) {
            const dotsPerUnit = settings.unit === 'inch'
                ? settings.dpmm * 25.4
                : settings.dpmm;
            settings.width = Number((pw / dotsPerUnit).toFixed(3));
            settings.height = Number((ll / dotsPerUnit).toFixed(3));
        }

        let objects = parseCommentedObjects(labelText, settings);
        if (objects.length === 0) objects = parseRawObjects(labelText, settings);

        return {
            name: labelTexts.length > 1 ? `Imported Label ${index + 1}` : 'Imported Label',
            settings,
            objects,
        };
    });
};

export const parseZPL = (zplString, labelSettings) =>
    parseZPLLabels(zplString, labelSettings).flatMap((label) => label.objects);
