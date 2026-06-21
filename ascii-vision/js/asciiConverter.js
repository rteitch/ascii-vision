/* ========================================
   ASCII Vision Desktop - ASCII Converter
   Core conversion engine: maps pixel
   brightness to ASCII characters
   ======================================== */

const AsciiConverter = (() => {

    /**
     * Convert processed pixel data to ASCII text
     * @param {Array} pixels - 2D array of {brightness, r, g, b}
     * @param {string} charset - Character set string (dark to bright)
     * @param {string} colorMode - 'grayscale' | 'original' | 'ansi' | 'retro'
     * @returns {{ asciiText: string, colorMap: Array, html: string, width: number, height: number }}
     */
    function convert(pixels, charset, colorMode) {
        if (!pixels || pixels.length === 0) {
            return { asciiText: '', colorMap: [], html: '', width: 0, height: 0 };
        }

        const height = pixels.length;
        const width = pixels[0].length;
        const lines = [];
        const colorLines = [];
        const htmlLines = [];

        // Ensure charset is not empty
        if (!charset || charset.length === 0) {
            charset = '@%#*+=-:.';
        }

        for (let y = 0; y < height; y++) {
            let line = '';
            let htmlLine = '';
            const colorRow = [];

            for (let x = 0; x < width; x++) {
                const pixel = pixels[y][x];
                const char = brightnessToChar(pixel.brightness, charset);
                line += char;

                // Store color info
                const colorInfo = {
                    char,
                    r: pixel.r,
                    g: pixel.g,
                    b: pixel.b,
                    brightness: pixel.brightness
                };
                colorRow.push(colorInfo);

                // Generate HTML span with color
                htmlLine += charToHtml(char, pixel, colorMode);
            }

            lines.push(line);
            colorLines.push(colorRow);
            htmlLines.push(htmlLine);
        }

        const asciiText = lines.join('\n');
        const html = htmlLines.join('<br>');

        return {
            asciiText,
            colorMap: colorLines,
            html,
            width,
            height,
            charCount: asciiText.length
        };
    }

    /**
     * Map a brightness value (0-255) to a character from the charset
     * Characters are ordered from darkest (index 0) to brightest (last index)
     */
    function brightnessToChar(brightness, charset) {
        // Map brightness 0-255 to charset index
        // 0 = darkest character, 255 = space (brightest)
        const len = charset.length;
        const idx = Math.round((brightness / 255) * (len - 1));
        return charset[idx] || ' ';
    }

    /**
     * Generate an HTML span for a single character with appropriate color
     */
    function charToHtml(char, pixel, colorMode) {
        // Escape HTML entities
        const escaped = escapeHtml(char);

        switch (colorMode) {
            case 'original':
                return `<span style="color:rgb(${pixel.r},${pixel.g},${pixel.b})">${escaped}</span>`;

            case 'ansi': {
                const ansiColor = pixelToAnsiColor(pixel.r, pixel.g, pixel.b);
                return `<span style="color:${ansiColor}">${escaped}</span>`;
            }

            case 'retro': {
                const green = Math.round(pixel.brightness * 0.8);
                return `<span style="color:rgb(0,${green},0)">${escaped}</span>`;
            }

            case 'grayscale':
            default: {
                const gray = pixel.brightness;
                return `<span style="color:rgb(${gray},${gray},${gray})">${escaped}</span>`;
            }
        }
    }

    /**
     * Map RGB to nearest ANSI color hex value
     */
    function pixelToAnsiColor(r, g, b) {
        const brightness = ImageProcessor.getBrightness(r, g, b);
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const saturation = max - min;

        if (saturation < 30) {
            // Grayscale mapping
            const v = Math.round(brightness);
            return `rgb(${v},${v},${v})`;
        }

        // Color boost for ANSI mode
        const boost = 1.3;
        const nr = Math.min(255, Math.round(r * boost));
        const ng = Math.min(255, Math.round(g * boost));
        const nb = Math.min(255, Math.round(b * boost));

        return `rgb(${nr},${ng},${nb})`;
    }

    /**
     * Generate ANSI terminal escape codes for colored ASCII output
     * Useful for export to terminal files
     */
    function toAnsiTerminal(pixels, charset) {
        if (!pixels || pixels.length === 0) return '';

        const height = pixels.length;
        const width = pixels[0].length;
        const lines = [];

        for (let y = 0; y < height; y++) {
            let line = '';
            for (let x = 0; x < width; x++) {
                const pixel = pixels[y][x];
                const char = brightnessToChar(pixel.brightness, charset);
                const r = Math.round(pixel.r / 255 * 5);
                const g = Math.round(pixel.g / 255 * 5);
                const b = Math.round(pixel.b / 255 * 5);
                const colorCode = 16 + 36 * r + 6 * g + b;
                line += `\x1b[38;5;${colorCode}m${char}`;
            }
            lines.push(line + '\x1b[0m');
        }

        return lines.join('\n');
    }

    /**
     * Generate colored ASCII as an HTML string for full-page export
     */
    function toFullHtml(pixels, charset, colorMode, title) {
        const result = convert(pixels, charset, colorMode);

        let bgColor = '#1a1a2e';
        let textColor = '#e8e8f0';

        switch (colorMode) {
            case 'retro':
                bgColor = '#001100';
                textColor = '#00ff00';
                break;
            case 'grayscale':
                bgColor = '#000000';
                textColor = '#ffffff';
                break;
        }

        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(title || 'ASCII Art - ASCII Vision')}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            background: ${bgColor};
            display: flex;
            justify-content: center;
            padding: 20px;
            overflow-x: auto;
        }
        pre {
            font-family: 'Fira Code', 'Consolas', 'Courier New', monospace;
            font-size: 7px;
            line-height: 1.0;
            letter-spacing: 0.5px;
            white-space: pre;
            color: ${textColor};
        }
    </style>
</head>
<body>
    <pre>${result.html}</pre>
</body>
</html>`;
    }

    /**
     * Generate JSON data for the ASCII result
     */
    function toJson(pixels, charset, colorMode, metadata) {
        const result = convert(pixels, charset, colorMode);

        return JSON.stringify({
            metadata: {
                generator: 'ASCII Vision Desktop v2.0',
                timestamp: new Date().toISOString(),
                width: result.width,
                height: result.height,
                charset: charset,
                colorMode: colorMode,
                ...metadata
            },
            ascii: result.asciiText,
            colorMap: result.colorMap.map(row =>
                row.map(cell => ({
                    char: cell.char,
                    color: { r: cell.r, g: cell.g, b: cell.b },
                    brightness: cell.brightness
                }))
            )
        }, null, 2);
    }

    /**
     * Generate SVG output
     */
    function toSvg(pixels, charset, colorMode, fontSize, title) {
        const result = convert(pixels, charset, colorMode);
        const charWidth = fontSize * 0.6;
        const lineHeight = fontSize;
        const svgWidth = result.width * charWidth;
        const svgHeight = result.height * lineHeight;

        let bgColor = '#000000';
        switch (colorMode) {
            case 'retro': bgColor = '#001100'; break;
            case 'grayscale': bgColor = '#000000'; break;
            default: bgColor = '#1a1a2e'; break;
        }

        let textElements = '';
        for (let y = 0; y < result.colorMap.length; y++) {
            for (let x = 0; x < result.colorMap[y].length; x++) {
                const cell = result.colorMap[y][x];
                if (cell.char === ' ') continue;

                let color;
                switch (colorMode) {
                    case 'original':
                        color = `rgb(${cell.r},${cell.g},${cell.b})`;
                        break;
                    case 'retro':
                        color = `rgb(0,${Math.round(cell.brightness * 0.8)},0)`;
                        break;
                    case 'ansi': {
                        const boost = 1.3;
                        color = `rgb(${Math.min(255, Math.round(cell.r * boost))},${Math.min(255, Math.round(cell.g * boost))},${Math.min(255, Math.round(cell.b * boost))})`;
                        break;
                    }
                    default: {
                        const g = cell.brightness;
                        color = `rgb(${g},${g},${g})`;
                        break;
                    }
                }

                const xPos = x * charWidth;
                const yPos = (y + 1) * lineHeight;
                const escaped = escapeHtml(cell.char);
                textElements += `<text x="${xPos.toFixed(1)}" y="${yPos.toFixed(1)}" fill="${color}" font-size="${fontSize}" font-family="monospace">${escaped}</text>\n`;
            }
        }

        return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${svgWidth}" height="${svgHeight}" viewBox="0 0 ${svgWidth} ${svgHeight}">
    <rect width="100%" height="100%" fill="${bgColor}"/>
    <g>
${textElements}    </g>
</svg>`;
    }

    /**
     * Escape HTML special characters
     */
    function escapeHtml(str) {
        const el = document.createElement('span');
        el.textContent = str;
        return el.innerHTML;
    }

    return {
        convert,
        brightnessToChar,
        toAnsiTerminal,
        toFullHtml,
        toJson,
        toSvg,
        escapeHtml
    };
})();