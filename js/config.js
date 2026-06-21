/* ========================================
   ASCII Vision Desktop - Config Store
   Manages presets & settings via localStorage
   ======================================== */

const ConfigStore = (() => {
    const STORAGE_KEY = 'ascii-vision-config';

    const CHARSETS = {
        standard: '@%#*+=-:.',
        dense: '@$B%8&WM#*oahkbdpqwmZO0QLCJuyzcvunxrjft/\\|()1{}[]?-_+~<>i!lI;:,"^`\'. ',
        minimal: '@#*.',
        custom: ''
    };

    const COLOR_MODES = ['grayscale', 'original', 'ansi', 'retro'];
    const THEMES = ['dark', 'light', 'hacker', 'retro'];

    const defaultConfig = {
        theme: 'dark',
        charset: 'standard',
        customCharset: '@%#*+=-:.',
        width: 150,
        fontSize: 7,
        colorMode: 'grayscale',
        brightness: 0,
        contrast: 0,
        invert: false,
        scanlineEffect: false,
        wordWrap: false,
        customPresets: []
    };

    function load() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                const parsed = JSON.parse(saved);
                return { ...defaultConfig, ...parsed };
            }
        } catch (e) {
            console.warn('ConfigStore: Failed to load config, using defaults.', e);
        }
        return { ...defaultConfig };
    }

    function save(config) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
        } catch (e) {
            console.warn('ConfigStore: Failed to save config.', e);
        }
    }

    function get(key) {
        const config = load();
        return config[key] !== undefined ? config[key] : defaultConfig[key];
    }

    function set(key, value) {
        const config = load();
        config[key] = value;
        save(config);
        return config;
    }

    function getCharset(presetName, custom) {
        if (presetName === 'custom') {
            return custom || CHARSETS.standard;
        }
        return CHARSETS[presetName] || CHARSETS.standard;
    }

    function addCustomPreset(name, chars) {
        const config = load();
        const existing = config.customPresets.find(p => p.name === name);
        if (existing) {
            existing.chars = chars;
        } else {
            config.customPresets.push({ name, chars });
        }
        save(config);
        return config.customPresets;
    }

    function removeCustomPreset(name) {
        const config = load();
        config.customPresets = config.customPresets.filter(p => p.name !== name);
        save(config);
        return config.customPresets;
    }

    function reset() {
        localStorage.removeItem(STORAGE_KEY);
        return { ...defaultConfig };
    }

    return {
        CHARSETS,
        COLOR_MODES,
        THEMES,
        defaultConfig,
        load,
        save,
        get,
        set,
        getCharset,
        addCustomPreset,
        removeCustomPreset,
        reset
    };
})();