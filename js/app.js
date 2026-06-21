/* ========================================
   ASCII Vision Desktop - Main Application
   Controller that ties all modules together
   ======================================== */

(function () {
    'use strict';

    // ==========================================
    // State
    // ==========================================
    let currentImage = null;       // Image object
    let currentImageData = null;   // { fileName, fileSize, width, height }
    let currentPixels = null;      // Processed pixel data
    let currentAsciiResult = null; // Last conversion result
    let debounceTimer = null;
    let batchFiles = [];           // Array of { file, status, result }
    let batchCancelled = false;
    let fontSize = 7;

    // ==========================================
    // DOM References
    // ==========================================
    const $ = (sel) => document.querySelector(sel);
    const $$ = (sel) => document.querySelectorAll(sel);

    const dom = {
        // Toolbar
        btnOpen: $('#btnOpen'),
        btnBatch: $('#btnBatch'),
        btnExport: $('#btnExport'),
        btnCopy: $('#btnCopy'),
        btnTheme: $('#btnTheme'),
        btnZoomIn: $('#btnZoomIn'),
        btnZoomOut: $('#btnZoomOut'),
        statusText: $('#statusText'),

        // Left Panel
        leftPanel: $('#leftPanel'),
        collapseLeft: $('#collapseLeft'),
        uploadZone: $('#uploadZone'),
        fileInput: $('#fileInput'),
        fileInfo: $('#fileInfo'),
        fileName: $('#fileName'),
        fileSize: $('#fileSize'),
        fileDimensions: $('#fileDimensions'),

        // Charset
        presetBtns: $$('.preset-btn'),
        customCharsetWrapper: $('#customCharsetWrapper'),
        customCharset: $('#customCharset'),

        // Resolution
        resBtns: $$('.res-btn'),
        widthSlider: $('#widthSlider'),
        widthValue: $('#widthValue'),
        fontSizeSlider: $('#fontSizeSlider'),
        fontSizeValue: $('#fontSizeValue'),

        // Color Mode
        colorBtns: $$('.color-btn'),

        // Adjustments
        brightnessSlider: $('#brightnessSlider'),
        brightnessValue: $('#brightnessValue'),
        contrastSlider: $('#contrastSlider'),
        contrastValue: $('#contrastValue'),
        invertToggle: $('#invertToggle'),

        // Center Panel
        previewContainer: $('#previewContainer'),
        emptyState: $('#emptyState'),
        originalCanvas: $('#originalCanvas'),
        imageDimensions: $('#imageDimensions'),

        // Right Panel
        asciiContainer: $('#asciiContainer'),
        asciiEmptyState: $('#asciiEmptyState'),
        asciiOutput: $('#asciiOutput'),
        charCount: $('#charCount'),
        btnWrapToggle: $('#btnWrapToggle'),

        // Batch Modal
        batchModal: $('#batchModal'),
        batchClose: $('#batchClose'),
        batchUploadZone: $('#batchUploadZone'),
        batchFileInput: $('#batchFileInput'),
        batchFileList: $('#batchFileList'),
        batchProgress: $('#batchProgress'),
        progressFill: $('#progressFill'),
        progressText: $('#progressText'),
        batchClear: $('#batchClear'),
        batchStart: $('#batchStart'),
        batchCancel: $('#batchCancel'),
        batchDownload: $('#batchDownload'),

        // Export Modal
        exportModal: $('#exportModal'),
        exportClose: $('#exportClose'),
        exportBtns: $$('.export-btn'),

        // Theme Modal
        themeModal: $('#themeModal'),
        themeClose: $('#themeClose'),
        themeBtns: $$('.theme-btn'),
        scanlineToggle: $('#scanlineToggle'),

        // Toast
        toast: $('#toast'),
        toastIcon: $('#toastIcon'),
        toastMessage: $('#toastMessage')
    };

    // ==========================================
    // Initialize
    // ==========================================
    function init() {
        // Splash loader
        const splash = document.getElementById('splashLoader');
        if (splash) {
            setTimeout(() => {
                splash.classList.add('hidden');
                setTimeout(() => splash.remove(), 600);
            }, 1800);
        }

        loadSavedConfig();
        bindEvents();
        applyTheme(ConfigStore.get('theme'));
        setStatus('Ready');
    }

    function loadSavedConfig() {
        const config = ConfigStore.load();

        // Theme
        dom.scanlineToggle.checked = config.scanlineEffect;
        if (config.scanlineEffect) {
            document.body.classList.add('crt-effect');
        }

        // Charset
        setActivePreset(config.charset);
        if (config.charset === 'custom') {
            dom.customCharsetWrapper.style.display = 'block';
            dom.customCharset.value = config.customCharset;
        }

        // Resolution
        dom.widthSlider.value = config.width;
        dom.widthValue.textContent = config.width;
        setActiveResBtn(config.width);

        // Font size
        fontSize = config.fontSize;
        dom.fontSizeSlider.value = config.fontSize;
        dom.fontSizeValue.textContent = config.fontSize;

        // Color mode
        setActiveColorBtn(config.colorMode);

        // Adjustments
        dom.brightnessSlider.value = config.brightness;
        dom.brightnessValue.textContent = config.brightness;
        dom.contrastSlider.value = config.contrast;
        dom.contrastValue.textContent = config.contrast;
        dom.invertToggle.checked = config.invert;

        // Word wrap
        if (config.wordWrap) {
            dom.asciiOutput.classList.add('word-wrap');
        }
    }

    // ==========================================
    // Event Binding
    // ==========================================
    function bindEvents() {
        // Toolbar buttons
        dom.btnOpen.addEventListener('click', () => dom.fileInput.click());
        dom.btnBatch.addEventListener('click', () => openModal(dom.batchModal));
        dom.btnExport.addEventListener('click', () => openModal(dom.exportModal));
        dom.btnCopy.addEventListener('click', handleCopy);
        dom.btnTheme.addEventListener('click', () => openModal(dom.themeModal));
        dom.btnZoomIn.addEventListener('click', () => changeFontSize(1));
        dom.btnZoomOut.addEventListener('click', () => changeFontSize(-1));

        // Panel collapse
        dom.collapseLeft.addEventListener('click', () => {
            const collapsed = dom.leftPanel.classList.toggle('collapsed');
            dom.collapseLeft.innerHTML = collapsed
                ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>'
                : '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>';
        });

        // Upload zone
        dom.uploadZone.addEventListener('click', () => dom.fileInput.click());
        dom.fileInput.addEventListener('change', handleFileSelect);

        // Drag & Drop on upload zone
        dom.uploadZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dom.uploadZone.classList.add('drag-over');
        });
        dom.uploadZone.addEventListener('dragleave', () => {
            dom.uploadZone.classList.remove('drag-over');
        });
        dom.uploadZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dom.uploadZone.classList.remove('drag-over');
            const files = e.dataTransfer.files;
            if (files.length > 0) loadImageFile(files[0]);
        });

        // Drag & Drop on main window
        document.addEventListener('dragover', (e) => {
            e.preventDefault();
            showDropOverlay();
        });
        document.addEventListener('dragleave', (e) => {
            if (e.relatedTarget === null) hideDropOverlay();
        });
        document.addEventListener('drop', (e) => {
            e.preventDefault();
            hideDropOverlay();
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                if (dom.batchModal.style.display !== 'none') {
                    handleBatchFileDrop(files);
                } else {
                    loadImageFile(files[0]);
                }
            }
        });

        // Charset presets
        dom.presetBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const charset = btn.dataset.charset;
                setActivePreset(charset);
                ConfigStore.set('charset', charset);
                if (charset === 'custom') {
                    dom.customCharsetWrapper.style.display = 'block';
                } else {
                    dom.customCharsetWrapper.style.display = 'none';
                }
                triggerConversion();
            });
        });

        dom.customCharset.addEventListener('input', () => {
            ConfigStore.set('customCharset', dom.customCharset.value);
            triggerConversion();
        });

        // Resolution presets
        dom.resBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const width = parseInt(btn.dataset.width);
                dom.widthSlider.value = width;
                dom.widthValue.textContent = width;
                setActiveResBtn(width);
                ConfigStore.set('width', width);
                triggerConversion();
            });
        });

        dom.widthSlider.addEventListener('input', () => {
            const val = dom.widthSlider.value;
            dom.widthValue.textContent = val;
            setActiveResBtn(parseInt(val));
        });
        dom.widthSlider.addEventListener('change', () => {
            ConfigStore.set('width', parseInt(dom.widthSlider.value));
            triggerConversion();
        });

        // Font size
        dom.fontSizeSlider.addEventListener('input', () => {
            fontSize = parseInt(dom.fontSizeSlider.value);
            dom.fontSizeValue.textContent = fontSize;
            ConfigStore.set('fontSize', fontSize);
            updateAsciiFontSize();
        });

        // Color modes
        dom.colorBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                setActiveColorBtn(btn.dataset.mode);
                ConfigStore.set('colorMode', btn.dataset.mode);
                triggerConversion();
            });
        });

        // Adjustments
        dom.brightnessSlider.addEventListener('input', () => {
            dom.brightnessValue.textContent = dom.brightnessSlider.value;
        });
        dom.brightnessSlider.addEventListener('change', () => {
            ConfigStore.set('brightness', parseInt(dom.brightnessSlider.value));
            triggerConversion();
        });

        dom.contrastSlider.addEventListener('input', () => {
            dom.contrastValue.textContent = dom.contrastSlider.value;
        });
        dom.contrastSlider.addEventListener('change', () => {
            ConfigStore.set('contrast', parseInt(dom.contrastSlider.value));
            triggerConversion();
        });

        dom.invertToggle.addEventListener('change', () => {
            ConfigStore.set('invert', dom.invertToggle.checked);
            triggerConversion();
        });

        // Word wrap toggle
        dom.btnWrapToggle.addEventListener('click', () => {
            dom.asciiOutput.classList.toggle('word-wrap');
            ConfigStore.set('wordWrap', dom.asciiOutput.classList.contains('word-wrap'));
        });

        // Batch modal
        dom.batchClose.addEventListener('click', () => closeModal(dom.batchModal));
        dom.batchUploadZone.addEventListener('click', () => dom.batchFileInput.click());
        dom.batchFileInput.addEventListener('change', (e) => handleBatchFileDrop(e.target.files));
        dom.batchClear.addEventListener('click', clearBatch);
        dom.batchStart.addEventListener('click', startBatchConversion);
        dom.batchCancel.addEventListener('click', () => { batchCancelled = true; });
        dom.batchDownload.addEventListener('click', downloadBatchResults);

        // Export modal
        dom.exportClose.addEventListener('click', () => closeModal(dom.exportModal));
        dom.exportBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                handleExport(btn.dataset.format);
                closeModal(dom.exportModal);
            });
        });

        // Theme modal
        dom.themeClose.addEventListener('click', () => closeModal(dom.themeModal));
        dom.themeBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                applyTheme(btn.dataset.theme);
                ConfigStore.set('theme', btn.dataset.theme);
                setActiveThemeBtn(btn.dataset.theme);
            });
        });
        dom.scanlineToggle.addEventListener('change', () => {
            const active = dom.scanlineToggle.checked;
            ConfigStore.set('scanlineEffect', active);
            document.body.classList.toggle('crt-effect', active);
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', handleKeyboard);

        // Modal overlay click to close
        [dom.batchModal, dom.exportModal, dom.themeModal].forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) closeModal(modal);
            });
        });
    }

    // ==========================================
    // Keyboard Shortcuts
    // ==========================================
    function handleKeyboard(e) {
        if (e.ctrlKey || e.metaKey) {
            switch (e.key.toLowerCase()) {
                case 'o':
                    e.preventDefault();
                    dom.fileInput.click();
                    break;
                case 'b':
                    e.preventDefault();
                    openModal(dom.batchModal);
                    break;
                case 'e':
                    e.preventDefault();
                    openModal(dom.exportModal);
                    break;
                case 'c':
                    if (!window.getSelection().toString()) {
                        e.preventDefault();
                        handleCopy();
                    }
                    break;
                case 't':
                    e.preventDefault();
                    openModal(dom.themeModal);
                    break;
                case '=':
                case '+':
                    e.preventDefault();
                    changeFontSize(1);
                    break;
                case '-':
                    e.preventDefault();
                    changeFontSize(-1);
                    break;
            }
        }
        // Escape to close modals
        if (e.key === 'Escape') {
            [dom.batchModal, dom.exportModal, dom.themeModal].forEach(modal => {
                if (modal.style.display !== 'none') closeModal(modal);
            });
        }
    }

    // ==========================================
    // Image Loading
    // ==========================================
    function handleFileSelect(e) {
        const files = e.target.files;
        if (files.length > 0) loadImageFile(files[0]);
    }

    async function loadImageFile(file) {
        setStatus('Loading...');
        try {
            const loaded = await ImageProcessor.loadImage(file);
            currentImage = loaded.image;
            currentImageData = {
                fileName: loaded.fileName,
                fileSize: loaded.fileSize,
                width: loaded.width,
                height: loaded.height
            };

            // Update UI
            dom.fileName.textContent = loaded.fileName;
            dom.fileSize.textContent = ImageProcessor.formatFileSize(loaded.fileSize);
            dom.fileDimensions.textContent = `${loaded.width} x ${loaded.height} px`;
            dom.fileInfo.style.display = 'block';
            dom.imageDimensions.textContent = `${loaded.width}x${loaded.height}`;

            // Render preview
            ImageProcessor.renderPreview(loaded.image, dom.originalCanvas, dom.previewContainer);
            dom.emptyState.style.display = 'none';
            dom.originalCanvas.style.display = 'block';

            setStatus(`Loaded: ${loaded.fileName}`);
            triggerConversion();
        } catch (err) {
            setStatus('Error: ' + err.message);
            showToast('Error loading image: ' + err.message, 'error');
        }
    }

    // ==========================================
    // ASCII Conversion Pipeline
    // ==========================================
    function triggerConversion() {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            convertCurrentImage();
        }, 150);
    }

    function convertCurrentImage() {
        if (!currentImage) return;

        const startTime = performance.now();
        setStatus('Converting...');

        const config = ConfigStore.load();
        const width = parseInt(dom.widthSlider.value);
        const charset = ConfigStore.getCharset(config.charset, dom.customCharset.value);
        const colorMode = config.colorMode;
        const brightness = parseInt(dom.brightnessSlider.value);
        const contrast = parseInt(dom.contrastSlider.value);
        const invert = dom.invertToggle.checked;

        // Process image
        const processed = ImageProcessor.processImage(currentImage, width, {
            brightness,
            contrast,
            invert
        });
        currentPixels = processed.pixels;

        // Convert to ASCII
        const result = AsciiConverter.convert(processed.pixels, charset, colorMode);
        currentAsciiResult = result;

        // Display result
        renderAsciiResult(result);
        updateAsciiFontSize();

        const elapsed = (performance.now() - startTime).toFixed(0);
        dom.charCount.textContent = `${result.width}x${result.height} | ${result.charCount.toLocaleString()} chars`;
        setStatus(`Done in ${elapsed}ms`);
    }

    function renderAsciiResult(result) {
        if (!result || !result.html) return;

        dom.asciiEmptyState.style.display = 'none';
        dom.asciiOutput.style.display = 'block';

        // Use innerHTML for colored output
        dom.asciiOutput.innerHTML = result.html;
    }

    function updateAsciiFontSize() {
        dom.asciiOutput.style.fontSize = fontSize + 'px';
        dom.asciiOutput.style.lineHeight = (fontSize * 1.0) + 'px';
    }

    function changeFontSize(delta) {
        fontSize = Math.max(3, Math.min(24, fontSize + delta));
        dom.fontSizeSlider.value = fontSize;
        dom.fontSizeValue.textContent = fontSize;
        ConfigStore.set('fontSize', fontSize);
        updateAsciiFontSize();
    }

    // ==========================================
    // Export
    // ==========================================
    function handleExport(format) {
        if (!currentAsciiResult) {
            showToast('No ASCII result to export', 'error');
            return;
        }

        const config = ConfigStore.load();
        const charset = ConfigStore.getCharset(config.charset, dom.customCharset.value);
        const baseName = currentImageData ? currentImageData.fileName.replace(/\.[^.]+$/, '') : 'ascii-art';

        switch (format) {
            case 'txt':
                ExportManager.exportTxt(currentAsciiResult.asciiText, baseName + '.txt');
                break;
            case 'html': {
                const html = AsciiConverter.toFullHtml(currentPixels, charset, config.colorMode, baseName);
                ExportManager.exportHtml(html, baseName + '.html');
                break;
            }
            case 'png':
                ExportManager.exportPng(currentAsciiResult, config.colorMode, fontSize, baseName + '.png');
                break;
            case 'svg': {
                const svg = AsciiConverter.toSvg(currentPixels, charset, config.colorMode, fontSize, baseName);
                ExportManager.exportSvg(svg, baseName + '.svg');
                break;
            }
            case 'json': {
                const json = AsciiConverter.toJson(currentPixels, charset, config.colorMode, {
                    sourceFile: currentImageData ? currentImageData.fileName : 'unknown'
                });
                ExportManager.exportJson(json, baseName + '.json');
                break;
            }
        }

        showToast(`Exported as ${format.toUpperCase()}`);
    }

    // ==========================================
    // Clipboard
    // ==========================================
    async function handleCopy() {
        if (!currentAsciiResult) {
            showToast('No ASCII result to copy', 'error');
            return;
        }

        const success = await ExportManager.copyToClipboard(currentAsciiResult.asciiText);
        if (success) {
            showToast('Copied to clipboard!');
        } else {
            showToast('Failed to copy to clipboard', 'error');
        }
    }

    // ==========================================
    // Batch Processing
    // ==========================================
    function handleBatchFileDrop(fileList) {
        const validFiles = [];
        for (const file of fileList) {
            const validation = ImageProcessor.validateFile(file);
            if (validation.valid) {
                validFiles.push({ file, status: 'pending', result: null });
            }
        }

        batchFiles = batchFiles.concat(validFiles);
        if (batchFiles.length > 100) {
            batchFiles = batchFiles.slice(0, 100);
            showToast('Maximum 100 files per batch', 'warning');
        }
        renderBatchFileList();
    }

    function renderBatchFileList() {
        dom.batchFileList.innerHTML = '';
        batchFiles.forEach((item, index) => {
            const div = document.createElement('div');
            div.className = `batch-file-item ${item.status}`;
            div.innerHTML = `
                <span class="file-name">${item.file.name}</span>
                <span class="file-size">${ImageProcessor.formatFileSize(item.file.size)}</span>
                <button class="file-remove" data-index="${index}">✕</button>
            `;
            dom.batchFileList.appendChild(div);

            div.querySelector('.file-remove').addEventListener('click', () => {
                batchFiles.splice(index, 1);
                renderBatchFileList();
            });
        });
    }

    function clearBatch() {
        batchFiles = [];
        dom.batchFileList.innerHTML = '';
        dom.batchProgress.style.display = 'none';
        dom.batchStart.style.display = '';
        dom.batchCancel.style.display = 'none';
        dom.batchDownload.style.display = 'none';
    }

    async function startBatchConversion() {
        if (batchFiles.length === 0) {
            showToast('No files to process', 'error');
            return;
        }

        batchCancelled = false;
        dom.batchStart.style.display = 'none';
        dom.batchCancel.style.display = '';
        dom.batchDownload.style.display = 'none';
        dom.batchProgress.style.display = 'block';

        const config = ConfigStore.load();
        const charset = ConfigStore.getCharset(config.charset, dom.customCharset.value);
        const width = parseInt(dom.widthSlider.value);

        let completed = 0;
        const total = batchFiles.length;

        for (let i = 0; i < batchFiles.length; i++) {
            if (batchCancelled) break;

            const item = batchFiles[i];
            item.status = 'processing';
            renderBatchFileList();

            try {
                const loaded = await ImageProcessor.loadImage(item.file);
                const processed = ImageProcessor.processImage(loaded.image, width, {
                    brightness: config.brightness,
                    contrast: config.contrast,
                    invert: config.invert
                });
                const result = AsciiConverter.convert(processed.pixels, charset, config.colorMode);

                item.result = result;
                item.filename = loaded.fileName;
                item.status = 'completed';
            } catch (err) {
                item.status = 'error';
                item.error = err.message;
            }

            completed++;
            const percent = Math.round((completed / total) * 100);
            dom.progressFill.style.width = percent + '%';
            dom.progressText.textContent = `Processing ${completed}/${total} (${percent}%)`;

            renderBatchFileList();
            // Small delay to allow UI to update
            await new Promise(r => setTimeout(r, 10));
        }

        dom.batchCancel.style.display = 'none';
        const successCount = batchFiles.filter(f => f.status === 'completed').length;
        dom.progressText.textContent = `Done: ${successCount}/${total} converted successfully`;

        if (successCount > 0) {
            dom.batchDownload.style.display = '';
        }

        showToast(`Batch conversion complete: ${successCount}/${total}`);
    }

    function downloadBatchResults() {
        const results = batchFiles
            .filter(f => f.status === 'completed' && f.result)
            .map(f => ({
                filename: f.filename || f.file.name,
                asciiText: f.result.asciiText
            }));

        if (results.length === 0) {
            showToast('No results to download', 'error');
            return;
        }

        ExportManager.exportBatchText(results);
        showToast('Downloaded batch results');
    }

    // ==========================================
    // Theme Management
    // ==========================================
    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        setActiveThemeBtn(theme);

        // Apply CRT effect for retro theme automatically
        if (theme === 'retro') {
            document.body.classList.add('crt-effect');
            dom.scanlineToggle.checked = true;
        } else if (!dom.scanlineToggle.checked) {
            document.body.classList.remove('crt-effect');
        }
    }

    function setActiveThemeBtn(theme) {
        dom.themeBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.theme === theme);
        });
    }

    // ==========================================
    // UI Helpers
    // ==========================================
    function setActivePreset(charset) {
        dom.presetBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.charset === charset);
        });
    }

    function setActiveResBtn(width) {
        dom.resBtns.forEach(btn => {
            btn.classList.toggle('active', parseInt(btn.dataset.width) === width);
        });
    }

    function setActiveColorBtn(mode) {
        dom.colorBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === mode);
        });
    }

    function setStatus(text) {
        dom.statusText.innerHTML = '<span class="status-dot"></span> ' + text;
    }

    function showToast(message, type = 'success') {
        const svgCheck = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
        const svgError = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
        const svgWarn = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';
        dom.toastIcon.innerHTML = type === 'error' ? svgError : type === 'warning' ? svgWarn : svgCheck;
        dom.toastIcon.style.color = type === 'error' ? 'var(--danger)' : type === 'warning' ? 'var(--warning)' : 'var(--success)';
        dom.toastMessage.textContent = message;
        dom.toast.style.display = 'flex';
        dom.toast.style.animation = 'none';
        dom.toast.offsetHeight; // Force reflow
        dom.toast.style.animation = 'toastSlideUp 0.3s ease';

        clearTimeout(dom.toast._timer);
        dom.toast._timer = setTimeout(() => {
            dom.toast.style.display = 'none';
        }, 2500);
    }

    function openModal(modal) {
        modal.style.display = 'flex';
    }

    function closeModal(modal) {
        modal.style.display = 'none';
    }

    // Drop overlay
    let dropOverlay = null;
    let dropCounter = 0;

    function showDropOverlay() {
        dropCounter++;
        if (!dropOverlay) {
            dropOverlay = document.createElement('div');
            dropOverlay.className = 'drop-overlay';
            dropOverlay.innerHTML = '<div class="drop-overlay-text">Drop image here</div>';
            document.body.appendChild(dropOverlay);
        }
    }

    function hideDropOverlay() {
        dropCounter--;
        if (dropCounter <= 0) {
            dropCounter = 0;
            if (dropOverlay) {
                dropOverlay.remove();
                dropOverlay = null;
            }
        }
    }

    // ==========================================
    // Start the application
    // ==========================================
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();