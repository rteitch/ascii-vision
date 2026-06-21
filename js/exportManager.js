/* ========================================
   ASCII Vision Desktop - Export Manager
   Handles file export in multiple formats
   and clipboard operations
   ======================================== */

const ExportManager = (() => {

    /**
     * Trigger a file download in the browser
     */
    function downloadFile(filename, content, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    /**
     * Export as plain text (.txt)
     */
    function exportTxt(asciiText, filename) {
        downloadFile(filename || 'ascii-art.txt', asciiText, 'text/plain;charset=utf-8');
    }

    /**
     * Export as HTML with inline colors (.html)
     */
    function exportHtml(htmlContent, filename) {
        downloadFile(filename || 'ascii-art.html', htmlContent, 'text/html;charset=utf-8');
    }

    /**
     * Export as PNG image (.png)
     * Renders the ASCII art to a canvas and exports it
     */
    function exportPng(result, colorMode, fontSize, filename) {
        const { asciiText, colorMap, width, height } = result;

        if (!colorMap || colorMap.length === 0) return;

        const charWidth = fontSize * 0.6;
        const lineHeight = fontSize;
        const canvasWidth = width * charWidth + 20;
        const canvasHeight = height * lineHeight + 20;

        const canvas = document.createElement('canvas');
        canvas.width = canvasWidth;
        canvas.height = canvasHeight;
        const ctx = canvas.getContext('2d');

        // Background
        let bgColor = '#000000';
        switch (colorMode) {
            case 'retro': bgColor = '#001100'; break;
            case 'grayscale': bgColor = '#000000'; break;
            default: bgColor = '#1a1a2e'; break;
        }
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);

        // Set font
        ctx.font = `${fontSize}px "Fira Code", "Consolas", "Courier New", monospace`;
        ctx.textBaseline = 'top';

        // Render each character
        for (let y = 0; y < colorMap.length; y++) {
            for (let x = 0; x < colorMap[y].length; x++) {
                const cell = colorMap[y][x];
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

                ctx.fillStyle = color;
                ctx.fillText(cell.char, 10 + x * charWidth, 10 + y * lineHeight);
            }
        }

        // Convert canvas to PNG and download
        canvas.toBlob((blob) => {
            if (!blob) return;
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename || 'ascii-art.png';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        }, 'image/png');
    }

    /**
     * Export as SVG (.svg)
     */
    function exportSvg(svgContent, filename) {
        downloadFile(filename || 'ascii-art.svg', svgContent, 'image/svg+xml;charset=utf-8');
    }

    /**
     * Export as JSON (.json)
     */
    function exportJson(jsonContent, filename) {
        downloadFile(filename || 'ascii-art.json', jsonContent, 'application/json;charset=utf-8');
    }

    /**
     * Copy ASCII text to clipboard
     */
    async function copyToClipboard(asciiText) {
        try {
            await navigator.clipboard.writeText(asciiText);
            return true;
        } catch (err) {
            // Fallback for older browsers
            try {
                const textarea = document.createElement('textarea');
                textarea.value = asciiText;
                textarea.style.position = 'fixed';
                textarea.style.opacity = '0';
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
                return true;
            } catch (fallbackErr) {
                console.error('Clipboard copy failed:', fallbackErr);
                return false;
            }
        }
    }

    /**
     * Copy HTML (rich text) to clipboard
     */
    async function copyHtmlToClipboard(htmlContent, plainText) {
        try {
            const htmlBlob = new Blob([htmlContent], { type: 'text/html' });
            const textBlob = new Blob([plainText], { type: 'text/plain' });
            const item = new ClipboardItem({
                'text/html': htmlBlob,
                'text/plain': textBlob
            });
            await navigator.clipboard.write([item]);
            return true;
        } catch (err) {
            // Fallback to plain text
            return copyToClipboard(plainText);
        }
    }

    /**
     * Export batch results as a ZIP-like download (individual files)
     * Since we can't easily create ZIP in vanilla JS without a library,
     * we'll create a combined text file or download individually
     */
    function exportBatchText(results) {
        const combined = results.map((r, i) => {
            return `=== ${r.filename} ===\n${r.asciiText}\n`;
        }).join('\n');

        downloadFile('ascii-batch-results.txt', combined, 'text/plain;charset=utf-8');
    }

    /**
     * Create a simple ZIP-like structure for batch export
     * Using a minimal ZIP implementation
     */
    function exportBatchZip(results) {
        // Minimal ZIP file creation
        const files = results.map(r => ({
            name: r.filename.replace(/\.[^.]+$/, '.txt'),
            content: r.asciiText
        }));

        // We'll use a simple approach: download as a single combined file
        // For true ZIP support, a library like JSZip would be needed
        const combined = files.map(f => {
            return `${'='.repeat(60)}\nFILE: ${f.name}\n${'='.repeat(60)}\n${f.content}\n\n`;
        }).join('');

        downloadFile('ascii-batch-results.txt', combined, 'text/plain;charset=utf-8');
    }

    return {
        downloadFile,
        exportTxt,
        exportHtml,
        exportPng,
        exportSvg,
        exportJson,
        copyToClipboard,
        copyHtmlToClipboard,
        exportBatchText,
        exportBatchZip
    };
})();