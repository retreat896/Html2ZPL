import React from 'react';
import LabelObject from '../../classes/LabelObject';
import { snap } from '../../utils/resizeUtils';

// --- Logic ---
export class GraphicObject extends LabelObject {
    constructor(props = {}) {
        super('graphic', props);
        this.shape = props.shape || 'box'; // box, circle, line, ellipse
        this.width = props.width || 100;
        this.height = props.height || 100;
        this.thickness = props.thickness || 1;
        this.color = props.color ?? ''; // Blank means ZPL supplied no explicit color
        this.rounding = props.rounding || 0; // 0-8, for box
        this.lineOrientation = props.lineOrientation || 'L'; // L=Left, R=Right, for line
        this.filled = props.filled || false;
        this.reverse = props.reverse || false;
    }

    toZPL(index) {
        let command = '';
        const color = this.color;
        const reversePrefix = this.reverse ? '^FR' : '';
        const exportThickness = this.filled
            ? Math.max(this.width, this.height)
            : this.thickness;

        switch (this.shape) {
            case 'box':
                // ^GBw,h,t,c,r
                if (color) {
                    command = `^GB${this.width},${this.height},${exportThickness},${color},${this.rounding}`;
                } else if (this.rounding > 0) {
                    command = `^GB${this.width},${this.height},${exportThickness},,${this.rounding}`;
                } else {
                    command = `^GB${this.width},${this.height},${exportThickness}`;
                }
                break;
            case 'circle':
                // ^GCd,t,c
                command = color
                    ? `^GC${this.width},${this.filled ? this.width : this.thickness},${color}`
                    : `^GC${this.width},${this.filled ? this.width : this.thickness}`;
                break;
            case 'ellipse':
                // ^GEw,h,t,c
                command = color
                    ? `^GE${this.width},${this.height},${this.filled ? Math.max(this.width, this.height) : this.thickness},${color}`
                    : `^GE${this.width},${this.height},${this.filled ? Math.max(this.width, this.height) : this.thickness}`;
                break;
            case 'line':
                // ^GDw,h,t,c,o
                command = color
                    ? `^GD${this.width},${this.height},${this.thickness},${color},${this.lineOrientation}`
                    : `^GD${this.width},${this.height},${this.thickness},,${this.lineOrientation}`;
                break;
            default:
                command = color
                    ? `^GB${this.width},${this.height},${this.thickness},${color},0`
                    : `^GB${this.width},${this.height},${this.thickness}`;
        }

        return `^FX Graphic Object ID: ${this.id} Z:${index}\n^FO${this.x},${this.y}${reversePrefix}${command}^FS`;
    }

    getProps() {
        return {
            shape: this.shape,
            width: this.width,
            height: this.height,
            thickness: this.thickness,
            color: this.color,
            rounding: this.rounding,
            lineOrientation: this.lineOrientation,
            filled: this.filled,
            reverse: this.reverse,
        };
    }

    resize(handle, delta, settings, initialProps) {
        const { dx, dy } = delta;
        const { snapToGrid, gridSize, confineToLabel, bleed, labelDim } = settings;

        let newProps = {};

        // Calculate new dimensions based on handle
        let newWidth = initialProps.width;
        let newHeight = initialProps.height;
        let newX = initialProps.x;
        let newY = initialProps.y;

        if (handle === 'br') {
            newWidth = Math.max(10, initialProps.width + dx);
            newHeight = Math.max(10, initialProps.height + dy);
        } else if (handle === 'tl') {
            newWidth = Math.max(10, initialProps.width - dx);
            newHeight = Math.max(10, initialProps.height - dy);
        }

        // Enforce 1:1 aspect ratio for circles
        if (this.shape === 'circle') {
            const size = Math.max(newWidth, newHeight);
            newWidth = size;
            newHeight = size;
        }

        // Confinement Logic
        if (confineToLabel) {
            const minX = -bleed;
            const minY = -bleed;
            const maxX = labelDim.width + bleed;
            const maxY = labelDim.height + bleed;

            if (handle === 'br') {
                // Constrain Width
                if (initialProps.x + newWidth > maxX) {
                    newWidth = maxX - initialProps.x;
                }
                // Constrain Height
                if (initialProps.y + newHeight > maxY) {
                    newHeight = maxY - initialProps.y;
                }

                // Re-enforce aspect ratio if it was clamped
                if (this.shape === 'circle') {
                    const size = Math.min(newWidth, newHeight);
                    newWidth = size;
                    newHeight = size;
                }
            } else if (handle === 'tl') {
                const brX = initialProps.x + initialProps.width;
                const brY = initialProps.y + initialProps.height;

                // Check Left constraint
                if (brX - newWidth < minX) {
                    newWidth = brX - minX;
                }
                // Check Top constraint
                if (brY - newHeight < minY) {
                    newHeight = brY - minY;
                }

                // Re-enforce aspect ratio
                if (this.shape === 'circle') {
                    const size = Math.min(newWidth, newHeight);
                    newWidth = size;
                    newHeight = size;
                }

                newX = brX - newWidth;
                newY = brY - newHeight;
            }
        } else {
            // Unconfined TL position update
            if (handle === 'tl') {
                const brX = initialProps.x + initialProps.width;
                const brY = initialProps.y + initialProps.height;
                newX = brX - newWidth;
                newY = brY - newHeight;
            }
        }

        // Grid Snapping
        if (snapToGrid) {
            if (handle === 'tl') {
                // Snap position
                newX = snap(newX, gridSize);
                newY = snap(newY, gridSize);

                // Recalculate size based on snapped position to maintain BR anchor
                const brX = initialProps.x + initialProps.width;
                const brY = initialProps.y + initialProps.height;

                newWidth = brX - newX;
                newHeight = brY - newY;
            } else {
                newWidth = snap(newWidth, gridSize);
                newHeight = snap(newHeight, gridSize);
            }

            // Re-enforce circle constraint after snapping
            if (this.shape === 'circle') {
                const size = Math.max(newWidth, newHeight);
                newWidth = size;
                newHeight = size;

                if (handle === 'tl') {
                    const brX = initialProps.x + initialProps.width;
                    const brY = initialProps.y + initialProps.height;
                    newX = brX - newWidth;
                    newY = brY - newHeight;
                }
            }
        }

        // Final Minimum Size Check
        newWidth = Math.max(10, newWidth);
        newHeight = Math.max(10, newHeight);

        if (this.shape === 'circle') {
            newWidth = Math.max(newWidth, newHeight);
            newHeight = newWidth;
            if (handle === 'tl') {
                const brX = initialProps.x + initialProps.width;
                const brY = initialProps.y + initialProps.height;
                newX = brX - newWidth;
                newY = brY - newHeight;
            }
        }

        newProps.width = newWidth;
        newProps.height = newHeight;

        if (handle === 'tl') {
            newProps.x = newX;
            newProps.y = newY;
        }

        return newProps;
    }

    static get properties() {
        return [
            {
                name: 'shape',
                type: 'select',
                label: 'Shape',
                options: [
                    { value: 'box', label: 'Box' },
                    { value: 'circle', label: 'Circle' },
                    { value: 'ellipse', label: 'Ellipse' },
                    { value: 'line', label: 'Diagonal Line' },
                ],
            },
            {
                name: 'dimensions',
                type: 'row',
                fields: [
                    { name: 'width', type: 'number', label: 'Width', min: 1 },
                    { name: 'height', type: 'number', label: 'Height', min: 1 },
                ],
            },
            { name: 'thickness', type: 'number', label: 'Thickness', min: 1 },
            {
                name: 'color',
                type: 'select',
                label: 'Color',
                options: [
                    { value: '', label: 'None' },
                    { value: 'B', label: 'Black' },
                    { value: 'W', label: 'White' },
                ],
            },
            {
                name: 'filled',
                type: 'boolean',
                label: 'Filled',
                showIf: (obj) => obj.shape === 'box' || obj.shape === 'circle' || obj.shape === 'ellipse',
            },
            {
                name: 'reverse',
                type: 'boolean',
                label: 'Reverse Print',
            },
            {
                name: 'rounding',
                type: 'number',
                label: 'Rounding (0-8)',
                min: 0,
                max: 8,
                showIf: (obj) => obj.shape === 'box',
            },
            {
                name: 'lineOrientation',
                type: 'select',
                label: 'Line Orientation',
                options: [
                    { value: 'L', label: 'Left (TL-BR)' },
                    { value: 'R', label: 'Right (TR-BL)' },
                ],
                showIf: (obj) => obj.shape === 'line',
            },
        ];
    }
}

// --- Component ---
export const GraphicComponent = ({ object }) => {
    const { shape, width, height, thickness, color, rounding, lineOrientation, filled, reverse } = object;
    // ZPL defaults missing graphic colors to black. Reverse print flips that
    // effective field color to white.
    const effectiveColor = reverse
        ? (color === 'W' ? 'B' : color === 'B' ? 'W' : 'W')
        : (color === '' ? 'B' : color);
    const borderColor = effectiveColor === 'W' ? 'white' : effectiveColor === 'B' ? 'black' : null;
    
    const style = {
        width: `${width}px`,
        height: `${height}px`,
        boxSizing: 'border-box',
    };

    if (filled) {
        if (borderColor) style.backgroundColor = borderColor;
    } else if (borderColor) {
        style.border = `${thickness}px solid ${borderColor}`;
    }

    if (shape === 'box') {
        if (rounding > 0) {
            style.borderRadius = `${rounding * 4}px`; 
        }
    }

    if (shape === 'circle' || shape === 'ellipse') {
        style.borderRadius = '50%';
    }

    if (shape === 'line') {
        return (
            <div style={{ width: `${width}px`, height: `${height}px` }}>
                <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`}>
                    <line 
                        x1={lineOrientation === 'R' ? width : 0} 
                        y1="0" 
                        x2={lineOrientation === 'R' ? 0 : width} 
                        y2={height} 
                        stroke={borderColor} 
                        strokeWidth={thickness} 
                    />
                </svg>
            </div>
        );
    }

    return <div style={style} />;
};

// --- Definition ---
export default {
    type: 'graphic',
    name: 'Graphic',
    icon: 'fa-shapes',
    class: GraphicObject,
    Component: GraphicComponent
};
