/* ========================================
   ASCII Vision Desktop - Image Processor
   Handles image loading, resizing, grayscale
   conversion, and brightness calculation
   ======================================== */

const ImageProcessor = (() => {
    const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB
    const SUPPORTED_FORMATS = [
        'image/jpeg', 'image/png', 'image/webp',
        'image/bmp', 'image/gif', 'image/tiff',
        'image/svg+xml'
    ];

    /**
     * Validate a file before processing
     */
    function validateFile(file) {
        if (!file) return { valid: false, error: 'No file provided' };
        if (file.size > MAX_FILE_SIZE) {
            return { valid: false, error: `File too large (${(file.size / 1024 / 1024).toFixed(1)}MB). Max 20MB.` };
        }
        if (!SUPPORTED_FORMATS.includes(file.type) && !file.name.match(/\.(jpe?g|png|webp|bmp|gif|tiff?|svg)$/i)) {
            return { valid: false, error: `Unsupported format: ${file.type || 'unknown'}` };
        }
        return { valid: true };
    }

    /**
     * Load an image from a File object
     * Returns a Promise that resolves with { image, width, height, fileName, fileSize }
     */
    function loadImage(file) {
        return new Promise((resolve, reject) => {
            const validation = validateFile(file);
            if (!validation.valid) {
                reject(new Error(validation.error));
                return;
            }

            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    resolve({
                        image: img,
                        width: img.width,
                        height: img.height,
                        fileName: file.name,
                        fileSize: file.size,
                        dataUrl: e.target.result
                    });
                };
                img.onerror = () => reject(new Error('Failed to decode image'));
                img.src = e.target.result;
            };
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsDataURL(file);
        });
    }

    /**
     * Draw an image to a canvas and return the canvas with image data
     */
    function drawToCanvas(image, width, height) {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(image, 0, 0, width, height);
        return { canvas, ctx };
    }

    /**
     * Resize image maintaining aspect ratio, accounting for ASCII character aspect ratio
     * ASCII characters are typically ~2x taller than wide, so we halve the height
     */
    function resizeImage(image, targetWidth) {
        const aspectRatio = image.height / image.width;
        // Character aspect ratio correction: chars are ~2x taller than wide
        const charAspect = 0.5;
        const targetHeight = Math.round(targetWidth * aspectRatio * charAspect);

        const { canvas, ctx } = drawToCanvas(image, targetWidth, targetHeight);
        const imageData = ctx.getImageData(0, 0, targetWidth, targetHeight);

        return {
            canvas,
            ctx,
            imageData,
            width: targetWidth,
            height: targetHeight
        };
    }

    /**
     * Get pixel color at (x, y) from ImageData
     */
    function getPixelColor(imageData, x, y) {
        const idx = (y * imageData.width + x) * 4;
        return {
            r: imageData.data[idx],
            g: imageData.data[idx + 1],
            b: imageData.data[idx + 2],
            a: imageData.data[idx + 3]
        };
    }

    /**
     * Calculate grayscale brightness from RGB values
     * Uses luminosity method (weighted average)
     */
    function getBrightness(r, g, b) {
        return Math.round(0.299 * r + 0.587 * g + 0.114 * b);
    }

    /**
     * Apply brightness and contrast adjustments to a brightness value
     */
    function adjustBrightnessContrast(brightness, brightnessAdj, contrastAdj) {
        // Brightness adjustment
        let val = brightness + brightnessAdj;

        // Contrast adjustment
        const factor = (259 * (contrastAdj + 255)) / (255 * (259 - contrastAdj));
        val = factor * (val - 128) + 128;

        return Math.max(0, Math.min(255, Math.round(val)));
    }

    /**
     * Get ANSI 256 color code from RGB
     */
    function rgbToAnsi256(r, g, b) {
        // Simple 6x6x6 color cube mapping
        const ri = Math.round(r / 255 * 5);
        const gi = Math.round(g / 255 * 5);
        const bi = Math.round(b / 255 * 5);
        return 16 + 36 * ri + 6 * gi + bi;
    }

    /**
     * Convert RGB to nearest ANSI terminal color (basic 16)
     */
    function rgbToAnsiBasic(r, g, b) {
        const brightness = getBrightness(r, g, b);
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);

        if (max - min < 30) {
            // Grayscale
            if (brightness < 30) return 'black';
            if (brightness < 90) return 'darkgray';
            if (brightness < 160) return 'gray';
            if (brightness < 220) return 'lightgray';
            return 'white';
        }

        // Color detection
        if (r >= g && r >= b) {
            if (g > b + 50) return 'yellow';
            return 'red';
        }
        if (g >= r && g >= b) {
            if (r > b + 50) return 'yellow';
            return 'green';
        }
        if (b >= r && b >= g) {
            if (r > g + 50) return 'magenta';
            return 'blue';
        }
        return 'white';
    }

    /**
     * Process image: load, resize, get pixel data
     */
    function processImage(image, targetWidth, options = {}) {
        const { brightness = 0, contrast = 0, invert = false } = options;

        const resized = resizeImage(image, targetWidth);
        const { imageData, width, height } = resized;

        const pixels = [];
        for (let y = 0; y < height; y++) {
            const row = [];
            for (let x = 0; x < width; x++) {
                const color = getPixelColor(imageData, x, y);
                let bright = getBrightness(color.r, color.g, color.b);

                // Apply adjustments
                bright = adjustBrightnessContrast(bright, brightness, contrast);

                // Invert if needed
                if (invert) {
                    bright = 255 - bright;
                }

                row.push({
                    brightness: bright,
                    r: color.r,
                    g: color.g,
                    b: color.b
                });
            }
            pixels.push(row);
        }

        return {
            pixels,
            width,
            height,
            canvas: resized.canvas
        };
    }

    /**
     * Render image to a display canvas with proper sizing
     */
    function renderPreview(image, targetCanvas, container) {
        const maxW = container.clientWidth - 32;
        const maxH = container.clientHeight - 32;

        let w = image.width;
        let h = image.height;

        // Scale to fit
        if (w > maxW) {
            h = h * (maxW / w);
            w = maxW;
        }
        if (h > maxH) {
            w = w * (maxH / h);
            h = maxH;
        }

        targetCanvas.width = Math.round(w);
        targetCanvas.height = Math.round(h);
        targetCanvas.style.display = 'block';

        const ctx = targetCanvas.getContext('2d');
        ctx.drawImage(image, 0, 0, targetCanvas.width, targetCanvas.height);
    }

    /**
     * Format file size for display
     */
    function formatFileSize(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / 1024 / 1024).toFixed(1) + ' MB';
    }

    return {
        validateFile,
        loadImage,
        drawToCanvas,
        resizeImage,
        getPixelColor,
        getBrightness,
        adjustBrightnessContrast,
        rgbToAnsi256,
        rgbToAnsiBasic,
        processImage,
        renderPreview,
        formatFileSize,
        MAX_FILE_SIZE,
        SUPPORTED_FORMATS
    };
})();