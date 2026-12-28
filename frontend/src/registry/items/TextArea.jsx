import React from 'react';
import LabelObject from '../../classes/LabelObject';
import { useProject } from '../../context/ProjectContext';

const LABEL_FONT_WEIGHT = 700;
const DEFAULT_FONT_SIZE = 30;
const ZPL_FONT_0_WIDTH_FACTOR = 1.04;

const measureTextBlockWidth = (text, fontSize, maxWidth, fontFamily) => {
    if (typeof document === 'undefined') return Math.min(maxWidth, text.length * fontSize * 0.6);

    const context = document.createElement('canvas').getContext('2d');
    context.font = `${LABEL_FONT_WEIGHT} ${fontSize}px ${fontFamily}`;
    const words = text.replace(/\\&/g, '\n').replace(/\r\n?/g, '\n').split(/\n/);
    let longestWidth = 0;

    words.forEach((paragraph) => {
        let line = '';
        paragraph.split(/\s+/).filter(Boolean).forEach((word) => {
            const candidate = line ? `${line} ${word}` : word;
            if (line && context.measureText(candidate).width > maxWidth) {
                longestWidth = Math.max(longestWidth, context.measureText(line).width);
                line = word;
            } else {
                line = candidate;
            }
        });
        longestWidth = Math.max(longestWidth, context.measureText(line).width);
    });

    return Math.max(1, Math.min(maxWidth, Math.ceil(longestWidth)));
};

const wrapTextBlock = ({ text, fontSize, maxWidth, maxLines, fontFamily, fontWidth, hangingIndent }) => {
    if (typeof document === 'undefined') return text.replace(/\\&/g, '\n').split('\n');

    const context = document.createElement('canvas').getContext('2d');
    context.font = `${LABEL_FONT_WEIGHT} ${fontSize}px ${fontFamily}`;
    const horizontalScale = fontWidth > 0 ? fontWidth / Math.max(fontSize, 1) : 1;
    const measure = (value) => context.measureText(value).width * horizontalScale * ZPL_FONT_0_WIDTH_FACTOR;
    const lines = [];

    text.replace(/\\&/g, '\n').replace(/\r\n?/g, '\n').split('\n').forEach((paragraph) => {
        if (!paragraph) {
            lines.push('');
            return;
        }

        const words = paragraph.split(/\s+/).filter(Boolean);
        let line = '';

        words.forEach((word) => {
            const candidate = line ? `${line} ${word}` : word;
            const availableWidth = Math.max(1, maxWidth - (lines.length > 0 ? hangingIndent : 0));

            if (line && measure(candidate) > availableWidth) {
                lines.push(line);
                line = word;
                return;
            }

            line = candidate;
        });

        if (line) lines.push(line);
    });

    const limitedLines = lines.slice(0, Math.max(1, maxLines));
    if (lines.length > limitedLines.length) {
        limitedLines[limitedLines.length - 1] += ` ${lines.slice(limitedLines.length).join(' ')}`;
    }

    return limitedLines;
};

export class TextAreaObject extends LabelObject {
    constructor(props = {}) {
        super('text-area', props);
        this.text = props.text || 'New Text Block';
        this.font = props.font || '0';
        this.fontSize = props.fontSize || DEFAULT_FONT_SIZE;
        this.fontWidth = props.fontWidth || 0;
        this.orientation = props.orientation || 'N';
        this.width = props.width || props.maxWidth || 300;
        this.height = props.height || 150;
        this.maxWidth = props.maxWidth || this.width;
        this.maxLines = props.maxLines || 5;
        this.lineSpacing = props.lineSpacing || 0;
        this.alignment = props.alignment || 'L';
        this.hangingIndent = props.hangingIndent || 0;
    }

    static fromDrag({ rect }) {
        return {
            x: rect.x,
            y: rect.y,
            width: Math.max(1, rect.width),
            height: Math.max(1, rect.height),
            maxWidth: Math.max(1, rect.width),
        };
    }

    toZPL(index, templateValues = {}) {
        let content = this.text;

        if (this.isTemplate) {
            const userValue = templateValues[this.id];
            if (userValue !== undefined) {
                content = this.finalInput && this.finalInput.includes('${value}')
                    ? this.finalInput.replace('${value}', userValue)
                    : userValue;
            } else {
                content = this.previewText || this.text;
            }
        }

        content = content.replace(/\r\n?/g, '\n').replace(/\n/g, '\\&');
        const fontWidth = this.fontWidth > 0 ? `,${this.fontWidth}` : '';
        const maxWidth = Math.max(0, Math.min(9999, Math.round(this.maxWidth || this.width)));
        const maxLines = Math.max(1, Math.min(9999, Math.round(this.maxLines)));
        const lineSpacing = Math.max(-9999, Math.min(9999, Math.round(this.lineSpacing)));
        const alignment = ['L', 'R', 'C', 'J'].includes(this.alignment) ? this.alignment : 'L';
        const hangingIndent = Math.max(0, Math.min(9999, Math.round(this.hangingIndent)));

        return `^FX Text Area Object ID: ${this.id} Z:${index} W:${this.width} H:${this.height}\n^FO${this.x},${this.y}^A${this.font}${this.orientation},${this.fontSize}${fontWidth}^FB${maxWidth},${maxLines},${lineSpacing},${alignment},${hangingIndent}^FD${content}^FS`;
    }

    getProps() {
        return {
            text: this.text,
            font: this.font,
            fontSize: this.fontSize,
            fontWidth: this.fontWidth,
            orientation: this.orientation,
            maxWidth: this.maxWidth,
            maxLines: this.maxLines,
            lineSpacing: this.lineSpacing,
            alignment: this.alignment,
            hangingIndent: this.hangingIndent,
        };
    }

    resize(handle, delta, settings, initialProps) {
        const { dx, dy } = delta;
        const { snapToGrid, gridSize, confineToLabel, bleed, labelDim } = settings;
        const minSize = 10;
        const isVertical = ['R', 'B'].includes(this.orientation);
        let newProps = {};

        if (handle === 'br') {
            let width = Math.max(minSize, initialProps.width + dx);
            let height = Math.max(minSize, initialProps.height + dy);
            if (snapToGrid) {
                width = Math.round(width / gridSize) * gridSize;
                height = Math.round(height / gridSize) * gridSize;
            }
            if (confineToLabel) {
                width = Math.min(width, labelDim.width + bleed - initialProps.x);
                height = Math.min(height, labelDim.height + bleed - initialProps.y);
            }
            newProps = { width, height, maxWidth: isVertical ? height : width };
        } else if (handle === 'tl') {
            const brX = initialProps.x + initialProps.width;
            const brY = initialProps.y + initialProps.height;
            let x = initialProps.x + dx;
            let y = initialProps.y + dy;
            if (snapToGrid) {
                x = Math.round(x / gridSize) * gridSize;
                y = Math.round(y / gridSize) * gridSize;
            }
            if (confineToLabel) {
                x = Math.max(-bleed, x);
                y = Math.max(-bleed, y);
            }
            x = Math.min(x, brX - minSize);
            y = Math.min(y, brY - minSize);
            const width = brX - x;
            const height = brY - y;
            newProps = { x, y, width, height, maxWidth: isVertical ? height : width };
        }

        return newProps;
    }

    static get properties() {
        return [
            { name: 'isTemplate', type: 'boolean', label: 'Is Template' },
            { name: 'fieldLabel', type: 'text', label: 'Field Label (Description)', showIf: (obj) => obj.isTemplate },
            { name: 'previewText', type: 'text-area', label: 'Preview Input', showIf: (obj) => obj.isTemplate },
            { name: 'finalInput', type: 'text-area', label: 'Final Input Pattern (use ${value})', showIf: (obj) => obj.isTemplate },
            { name: 'text', type: 'text-area', label: 'Text', showIf: (obj) => !obj.isTemplate },
            { name: 'fontSize', type: 'number', label: 'Font Size', min: 5, step: 1 },
            { name: 'maxWidth', type: 'number', label: 'Max Width (dots)', min: 0, max: 9999, step: 1 },
            { name: 'maxLines', type: 'number', label: 'Max Lines', min: 1, max: 9999, step: 1 },
            { name: 'lineSpacing', type: 'number', label: 'Line Spacing (dots)', min: -9999, max: 9999, step: 1 },
            {
                name: 'alignment',
                type: 'select',
                label: 'Alignment',
                options: [
                    { value: 'L', label: 'Left' },
                    { value: 'R', label: 'Right' },
                    { value: 'C', label: 'Center' },
                    { value: 'J', label: 'Justified' },
                ],
            },
            { name: 'hangingIndent', type: 'number', label: 'Hanging Indent (dots)', min: 0, max: 9999, step: 1 },
            {
                name: 'orientation',
                type: 'select',
                label: 'Orientation',
                options: [
                    { value: 'N', label: 'Normal' },
                    { value: 'R', label: 'Rotated 90' },
                    { value: 'I', label: 'Inverted 180' },
                    { value: 'B', label: 'Bottom Up 270' },
                ],
            },
        ];
    }
}

export const TextAreaComponent = ({ object }) => {
    const { interactionMode, templateValues } = useProject();
    let displayText = object.text;

    if (object.isTemplate) {
        if (interactionMode === 'fill') {
            const userValue = templateValues[object.id];
            displayText = userValue !== undefined && userValue !== '' ? userValue : object.previewText || object.text;
        } else {
            displayText = object.previewText || object.text;
        }
    }

    const textAlign = object.alignment === 'R' ? 'right' : object.alignment === 'C' ? 'center' : 'left';
    const isVertical = ['R', 'B'].includes(object.orientation);
    const visualWidth = isVertical ? object.height : object.width;
    const visualHeight = isVertical ? object.width : object.height;
    const fontFamily = getComputedStyle(document.documentElement).getPropertyValue('--theme-label-font').trim() || 'sans-serif';
    const wrappedLines = wrapTextBlock({
        text: displayText,
        fontSize: object.fontSize,
        maxWidth: object.maxWidth || visualWidth,
        maxLines: object.maxLines,
        fontFamily,
        fontWidth: object.fontWidth,
        hangingIndent: object.hangingIndent,
    });
    const measuredBlockWidth = measureTextBlockWidth(wrappedLines.join('\n'), object.fontSize, visualWidth, fontFamily);
    const transform = {
        R: `translate(${visualHeight}px, 0px) rotate(90deg)`,
        I: `translate(${visualWidth}px, ${visualHeight}px) rotate(180deg)`,
        B: `translate(0px, ${measuredBlockWidth}px) rotate(270deg)`,
    }[object.orientation] || 'rotate(0deg)';

    return (
        <div
            className="text-black whitespace-pre-wrap select-none"
            style={{
                width: visualWidth,
                height: visualHeight,
                fontFamily: 'var(--theme-label-font)',
                fontWeight: LABEL_FONT_WEIGHT,
                fontSize: `${object.fontSize}px`,
                lineHeight: `${object.fontSize + object.lineSpacing}px`,
                textAlign,
                overflow: 'hidden',
                transform,
                transformOrigin: 'top left',
            }}
        >
            {wrappedLines.map((line, index) => (
                <div
                    key={`${index}-${line}`}
                    style={{
                        whiteSpace: 'pre',
                        paddingLeft: index > 0 ? object.hangingIndent : 0,
                    }}
                >
                    {line || '\u00a0'}
                </div>
            ))}
        </div>
    );
};

export default {
    type: 'text-area',
    name: 'Text Area',
    icon: 'fa-align-left',
    class: TextAreaObject,
    Component: TextAreaComponent,
};
