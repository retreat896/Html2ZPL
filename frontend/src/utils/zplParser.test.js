import { describe, expect, it } from 'vitest';
import { estimateBarcodeDimensions, parseZPLLabels } from './zplParser';
import { convertDotsToPixels, getZplCoordinates } from './zplMath';
import { GraphicObject } from '../registry/items/Graphic';

const settings = { width: 4, height: 6, unit: 'inch', dpmm: 8 };

describe('parseZPLLabels', () => {
    it('imports raw text, barcode, and graphic fields', () => {
        const zpl = [
            '^XA',
            '^PW406',
            '^LL1218',
            '^FO100,200^A0N,30,30^FDHello World^FS',
            '^FO300,400^BY2^BCN,60,Y,N,N^FD123456^FS',
            '^FO500,600^GB200,100,4,B,0^FS',
            '^FO700,800^GB300,0,3,B,0^FS',
            '^XZ',
        ].join('\n');

        const [label] = parseZPLLabels(zpl, settings);

        expect(label.settings.width).toBeCloseTo(406 / (8 * 25.4), 3);
        expect(label.settings.height).toBeCloseTo(1218 / (8 * 25.4), 3);
        expect(label.objects.map((object) => object.type)).toEqual(['text', 'barcode', 'graphic', 'line']);
        expect(label.objects[0].text).toBe('Hello World');
        expect(label.objects[1].data).toBe('123456');
        expect(label.objects[1].barcodeType).toBe('code128');
        expect(label.objects[2].shape).toBe('box');
    });

    it('imports multiple labels and ignores labels with no recognized fields', () => {
        const zpl = [
            '^XA',
            '^FO100,100^A0N,20^FDFirst^FS',
            '^XZ',
            '^XA',
            '^FO200,200^A0N,20^FDSecond^FS',
            '^XZ',
            '^XA',
            '^MMT^PW406^XZ',
        ].join('\n');

        const labels = parseZPLLabels(zpl, settings);

        expect(labels).toHaveLength(3);
        expect(labels[0].objects).toHaveLength(1);
        expect(labels[1].objects).toHaveLength(1);
        expect(labels[2].objects).toHaveLength(0);
        expect(labels[0].objects[0].text).toBe('First');
        expect(labels[1].objects[0].text).toBe('Second');
    });

    it('preserves font height, graphic dimensions, and barcode geometry from raw ZPL', () => {
        const zpl = [
            '^XA',
            '^PW812',
            '^LL1218',
            '^FO48,48^A0N,48,42^FDIntershipping, Inc.^FS',
            '^FO24,24^GB100,100,5,B,0^FS',
            '^FO48,365^BY3^BCN,120,Y,N,N^FD12345678^FS',
            '^FO48,600^GB300,0,3,B,0^FS',
            '^FO48,650^GB0,300,3,B,0^FS',
            '^XZ',
        ].join('\n');

        const [label] = parseZPLLabels(zpl, settings);
        const text = label.objects.find((object) => object.type === 'text');
        const box = label.objects.find((object) => object.type === 'graphic');
        const barcode = label.objects.find((object) => object.type === 'barcode');
        const horizontal = label.objects.find((object) => object.type === 'line' && object.lineWidth > 0);
        const vertical = label.objects.find((object) => object.type === 'line' && object.lineHeight > 0);

        expect(text).toMatchObject({
            x: convertDotsToPixels(48, 8, 'inch'),
            y: convertDotsToPixels(48, 8, 'inch'),
            font: '0',
            orientation: 'N',
            fontSize: convertDotsToPixels(48, 8, 'inch'),
            fontWidth: convertDotsToPixels(42, 8, 'inch'),
            text: 'Intershipping, Inc.',
        });
        expect(text.fontSize).toBeGreaterThan(20);
        expect(box).toMatchObject({
            shape: 'box',
            width: convertDotsToPixels(100, 8, 'inch'),
            height: convertDotsToPixels(100, 8, 'inch'),
            thickness: convertDotsToPixels(5, 8, 'inch'),
            filled: false,
        });
        expect(barcode).toMatchObject({
            x: convertDotsToPixels(48, 8, 'inch'),
            y: convertDotsToPixels(365, 8, 'inch'),
            barcodeType: 'code128',
            moduleWidth: 3,
            barHeight: convertDotsToPixels(120, 8, 'inch'),
            showText: true,
        });
        expect(barcode.width).toBe(convertDotsToPixels(369, 8, 'inch'));
        expect(barcode.height).toBe(convertDotsToPixels(150, 8, 'inch'));
        expect(horizontal).toMatchObject({
            lineWidth: convertDotsToPixels(300, 8, 'inch'),
            lineHeight: 0,
            thickness: convertDotsToPixels(3, 8, 'inch'),
        });
        expect(vertical).toMatchObject({
            lineWidth: 0,
            lineHeight: convertDotsToPixels(300, 8, 'inch'),
            thickness: convertDotsToPixels(3, 8, 'inch'),
        });
    });

    it('distinguishes filled boxes from bordered boxes', () => {
        const zpl = [
            '^XA',
            '^FO24,24^GB100,100,100,B,0^FS',
            '^FO200,200^GB100,100,5,B,0^FS',
            '            ^FO400,400^GB500,100,100,B,0^FS',
            '^XZ',
        ].join('\n');

        const [label] = parseZPLLabels(zpl, settings);
        const filled = label.objects.find((object) => object.x === convertDotsToPixels(24, 8, 'inch'));
        const bordered = label.objects.find((object) => object.x === convertDotsToPixels(200, 8, 'inch'));
        const rectangular = label.objects.find((object) => object.x === convertDotsToPixels(400, 8, 'inch'));

        expect(filled).toMatchObject({ shape: 'box', filled: true });
        expect(bordered).toMatchObject({ shape: 'box', filled: false });
        expect(rectangular).toMatchObject({ shape: 'box', filled: true });
    });

    it('normalizes graphic colors and parses reverse-print fields', () => {
        const zpl = [
            '^XA',
            '^FR^FO24,24^GB100,100,5,W,0^FS',
            '^FO200,200^GC100,5,K^FS',
            '^XZ',
        ].join('\n');

        const [label] = parseZPLLabels(zpl, settings);
        const reversed = label.objects.find((object) => object.x === convertDotsToPixels(24, 8, 'inch'));
        const normalized = label.objects.find((object) => object.x === convertDotsToPixels(200, 8, 'inch'));

        expect(reversed).toMatchObject({ shape: 'box', color: 'W', reverse: true });
        expect(normalized).toMatchObject({ shape: 'circle', color: 'B', reverse: false });
    });

    it('leaves missing graphic colors blank and exports fill without changing thickness', () => {
        const zpl = [
            '^XA',
            '^FO24,24^GB100,100,5,,0^FS',
            '^XZ',
        ].join('\n');

        const [label] = parseZPLLabels(zpl, settings);
        const box = label.objects[0];

        expect(box).toMatchObject({
            shape: 'box',
            color: '',
            filled: false,
            thickness: convertDotsToPixels(5, 8, 'inch'),
        });
        box.filled = true;
        box.reverse = true;
        const exported = box.toZPL(0);
        expect(exported).toContain(`^GB${box.width},${box.height},${Math.min(box.width, box.height)}`);
        expect(exported).not.toContain(`^GB${box.width},${box.height},${box.thickness}`);
        expect(exported).toContain('^FR');
    });

    it('renders default-filled and reverse-filled overlapping boxes like ZPL', () => {
        const zpl = [
            '^XA',
            '^FO50,50^GB100,100,100^FS',
            '^FO75,75^FR^GB100,100,100^FS',
            '^XZ',
        ].join('\n');

        const [label] = parseZPLLabels(zpl, settings);
        const first = label.objects[0];
        const second = label.objects[1];

        expect(first).toMatchObject({
            shape: 'box',
            width: convertDotsToPixels(100, 8, 'inch'),
            height: convertDotsToPixels(100, 8, 'inch'),
            color: '',
            filled: true,
            reverse: false,
        });
        expect(second).toMatchObject({
            shape: 'box',
            width: convertDotsToPixels(100, 8, 'inch'),
            height: convertDotsToPixels(100, 8, 'inch'),
            color: '',
            filled: true,
            reverse: true,
        });
        const firstExport = new GraphicObject(getZplCoordinates(first, settings));
        const secondExport = new GraphicObject(getZplCoordinates(second, settings));
        expect(firstExport.toZPL(0)).toContain('^GB100,100,100');
        expect(secondExport.toZPL(1)).toContain('^FR');
        expect(secondExport.toZPL(1)).toContain('^GB100,100,100');
    });

    it('exports overlapping graphics as one ordered ZPL graphics sequence', () => {
        const zpl = [
            '^XA',
            '^FO50,50^GB100,100,100^FS',
            '^FO75,75^FR^GB100,100,100^FS',
            '^XZ',
        ].join('\n');

        const [label] = parseZPLLabels(zpl, settings);
        const convertedObjects = label.objects.map((object, index) =>
            new GraphicObject(getZplCoordinates(object, settings)).toZPL(index)
        );

        expect(convertedObjects).toHaveLength(2);
        expect(convertedObjects[0]).toContain('^FO');
        expect(convertedObjects[0]).toContain('^GB100,100,100');
        expect(convertedObjects[1]).toContain('^FR');
        expect(convertedObjects[1]).toContain('^GB100,100,100');
    });

    it('calculates Code 128, Code 39, QR, and Data Matrix dimensions', () => {
        expect(estimateBarcodeDimensions('code128', '12345678', 3, 120, true)).toEqual({
            width: 369,
            height: 150,
        });
        expect(estimateBarcodeDimensions('code39', 'ABC', 2, 80, false).width).toBe(5 * 16 * 2);
        expect(estimateBarcodeDimensions('qrcode', 'QA', 6, 0, false)).toEqual({
            width: 25 * 6,
            height: 25 * 6,
        });
        expect(estimateBarcodeDimensions('datamatrix', 'ABC', 4, 0, false)).toEqual({
            width: 12 * 4,
            height: 12 * 4,
        });
    });
});
