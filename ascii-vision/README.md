# ASCII Vision Desktop

<p align="center">
  <strong>v2.0 — Convert any image to beautiful ASCII Art</strong>
</p>

<p align="center">
  🖼️ Upload → ⚙️ Configure → 🎨 Convert → 💾 Export
</p>

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [Usage Guide](#usage-guide)
  - [Opening an Image](#1-opening-an-image)
  - [Character Set Selection](#2-character-set-selection)
  - [Resolution Control](#3-resolution-control)
  - [Color Modes](#4-color-modes)
  - [Image Adjustments](#5-image-adjustments)
  - [Exporting Results](#6-exporting-results)
  - [Copy to Clipboard](#7-copy-to-clipboard)
  - [Batch Conversion](#8-batch-conversion)
  - [Theme Selection](#9-theme-selection)
  - [Keyboard Shortcuts](#10-keyboard-shortcuts)
- [Architecture](#architecture)
- [Module Documentation](#module-documentation)
- [PRD Compliance Matrix](#prd-compliance-matrix)
- [Future Roadmap](#future-roadmap)

---

## Overview

**ASCII Vision Desktop** is a browser-based application that converts images into ASCII art. All processing happens **100% locally** — no data is uploaded to any server. The application supports multiple color modes, export formats, batch processing, and customizable themes.

### Target Users
- 🧑‍💻 **Developers** — Generate ASCII art for README files and terminal banners
- 🎨 **Digital Artists** — Create colorful ASCII art with multiple color modes
- 📱 **Content Creators** — Generate unique visual content
- 🕹️ **Retro Computing Enthusiasts** — Terminal-themed aesthetic with CRT effects

---

## Features

| Feature | Status | Description |
|---------|--------|-------------|
| 📂 Open Image | ✅ | File dialog + drag & drop |
| 🔄 ASCII Conversion | ✅ | Full pipeline with aspect ratio correction |
| 🔤 Charset Presets | ✅ | Standard, Dense, Minimal, Custom |
| 📐 Resolution Control | ✅ | 20–500 char width with presets |
| 🎨 Color Modes | ✅ | Grayscale, Original Color, ANSI, Retro Green |
| ⚡ Real-time Preview | ✅ | Debounced (150ms) live conversion |
| 💾 Export | ✅ | TXT, HTML, PNG, SVG, JSON |
| 📋 Copy to Clipboard | ✅ | Plain text with fallback |
| 📦 Batch Processing | ✅ | Up to 100 images, progress tracking |
| 🎭 Themes | ✅ | Dark, Light, Hacker, Retro Terminal |
| 🖥️ CRT Scanline Effect | ✅ | Retro monitor simulation |
| ⌨️ Keyboard Shortcuts | ✅ | Full keyboard navigation |
| 🔍 Zoom In/Out | ✅ | Adjustable ASCII font size |
| 🌗 Brightness/Contrast | ✅ | Image adjustment controls |
| 🔄 Invert Mode | ✅ | Invert brightness mapping |
| 💾 Auto-save Settings | ✅ | All preferences persisted in localStorage |

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Markup** | HTML5 | Application structure and layout |
| **Styling** | CSS3 (Custom Properties) | Theming system with 4 themes |
| **Logic** | Vanilla JavaScript (ES6+) | All application logic, no framework |
| **Font** | Google Fonts (Fira Code + Inter) | Monospace for ASCII, UI for controls |
| **Storage** | localStorage | User preferences and preset persistence |
| **Server** | Python HTTP Server (dev) | Local development server |

### Why Vanilla JS?
- **Zero dependencies** — No build tools, no npm, no bundler required
- **Instant startup** — Just open `index.html` or serve via HTTP
- **Offline-first** — Works completely without internet (fonts load from cache after first visit)
- **Lightweight** — Total app size < 100KB (excluding fonts)

---

## Project Structure

```
ascii-vision/
├── index.html                 # Main application entry point
├── README.md                  # This documentation
├── css/
│   ├── styles.css             # Core layout & component styles
│   └── themes.css             # Theme definitions (Dark, Light, Hacker, Retro)
├── js/
│   ├── config.js              # ConfigStore — localStorage persistence
│   ├── imageProcessor.js      # Image loading, resize, pixel analysis
│   ├── asciiConverter.js      # ASCII conversion engine + format generators
│   ├── exportManager.js       # File export + clipboard operations
│   └── app.js                 # Main controller — event binding & UI state
└── assets/                    # (Reserved for future assets)
```

### Module Dependency Graph

```
app.js (Main Controller)
├── config.js (ConfigStore)
│   └── localStorage
├── imageProcessor.js (ImageProcessor)
│   └── Canvas API
├── asciiConverter.js (AsciiConverter)
│   └── imageProcessor.js (for getBrightness)
└── exportManager.js (ExportManager)
    └── Blob API + Clipboard API
```

---

## Quick Start

### Option 1: Direct File Open
Simply open `ascii-vision/index.html` in your browser.

### Option 2: Local HTTP Server (Recommended)
```bash
# Navigate to the project directory
cd ascii-vision

# Start Python HTTP server
python -m http.server 8080

# Open in browser
# http://localhost:8080
```

### Option 3: Node.js Server
```bash
# Using npx (no install needed)
npx serve ascii-vision -p 8080
```

### Option 4: VS Code Live Server
1. Install "Live Server" extension in VS Code
2. Right-click `index.html` → "Open with Live Server"

---

## Usage Guide

### 1. Opening an Image

**Method A: File Dialog**
- Click the **📂 Open** button in the toolbar
- Or click the upload zone in the left settings panel
- Keyboard: `Ctrl + O`

**Method B: Drag & Drop**
- Drag an image file from your file explorer
- Drop it on the upload zone or anywhere on the application window
- A visual overlay will indicate the drop zone

**Supported Formats:**
| Format | Extension | Notes |
|--------|-----------|-------|
| JPEG | .jpg, .jpeg | Most common photo format |
| PNG | .png | Supports transparency |
| WebP | .webp | Modern web format |
| BMP | .bmp | Uncompressed bitmap |
| GIF | .gif | First frame used |
| TIFF | .tiff, .tif | Common in design workflows |
| SVG | .svg | Vector graphics |

**Limits:**
- Maximum file size: **20 MB**
- Clear error messages for unsupported formats

### 2. Character Set Selection

Choose from preset character sets or create your own:

| Preset | Characters | Best For |
|--------|-----------|----------|
| **Standard** | `@%#*+=-:.` | General purpose |
| **Dense** | `@$B%8&WM#*oahkbdpqwmZO0QLCJ...` | High detail images |
| **Minimal** | `@#*.` | Simple, bold output |
| **Custom** | User-defined | Any characters you want |

**Custom Charset:**
1. Click "Custom" preset button
2. Type your characters in the text area
3. Characters are ordered from **darkest** (left) to **brightest** (right)
4. The last character is used for the brightest areas (white space)

### 3. Resolution Control

Control the output width (number of characters per line):

| Preset | Width | Description |
|--------|-------|-------------|
| Low | 40 chars | Fast, blocky |
| Medium | 80 chars | Terminal-width |
| High | 150 chars | Good detail |
| Ultra | 300 chars | Maximum detail |

**Custom Width:** Use the slider (20–500 characters) or type directly.

**Font Size:** Adjust the display font size (3–16px) for better readability.

> **Tip:** Lower width + larger font = bold poster effect. Higher width + smaller font = detailed reproduction.

### 4. Color Modes

| Mode | Description | Use Case |
|------|-------------|----------|
| **Grayscale** | Black & white based on brightness | Clean, classic ASCII art |
| **Original Color** | Preserves original image colors | Best color reproduction |
| **ANSI Terminal** | Boosted colors for terminal feel | Terminal screenshots |
| **Retro Green** | Green phosphor monitor style | Hacker/retro aesthetic |

### 5. Image Adjustments

Fine-tune the conversion with these controls:

- **Brightness** (-100 to +100) — Lighten or darken the source image
- **Contrast** (-100 to +100) — Increase or decrease contrast
- **Invert** — Swap the brightness mapping (light ↔ dark)

### 6. Exporting Results

Click **💾 Export** or press `Ctrl + E`:

| Format | Extension | Description |
|--------|-----------|-------------|
| **Text File** | .txt | Plain ASCII text |
| **HTML** | .html | Full webpage with inline colors |
| **PNG Image** | .png | Rasterized ASCII art image |
| **SVG Vector** | .svg | Scalable vector (no quality loss) |
| **JSON Data** | .json | Structured data with color map |

**Export Details:**
- **TXT** — Pure text, copy-paste friendly for terminals and READMEs
- **HTML** — Standalone webpage, openable in any browser
- **PNG** — High-quality image with character-perfect rendering
- **SVG** — Infinitely scalable, perfect for printing
- **JSON** — Full metadata including per-character color data

### 7. Copy to Clipboard

- Click **📋 Copy** in the toolbar
- Keyboard: `Ctrl + C` (when no text is selected)
- Copies the plain ASCII text to clipboard
- Works with native Clipboard API + fallback for older browsers

### 8. Batch Conversion

Process multiple images at once:

1. Click **📦 Batch** or press `Ctrl + B`
2. Drag & drop multiple images or click to browse
3. Review the file list (remove unwanted files with ✕)
4. Click **Start Conversion**
5. Monitor progress with the progress bar
6. Click **Download** to get all results as a combined text file

**Limits:**
- Maximum 100 files per batch
- Each file max 20 MB
- Cancellable mid-process

### 9. Theme Selection

Click **🎨 Theme** or press `Ctrl + T`:

| Theme | Description |
|-------|-------------|
| **Dark** | Default dark theme with indigo accents |
| **Light** | Clean light theme for bright environments |
| **Hacker** | Green-on-black terminal aesthetic with glow effects |
| **Retro Terminal** | Amber CRT monitor with auto scanline effect |

**CRT Scanline Effect:**
- Toggle the scanline overlay independently
- Automatically enabled for Retro Terminal theme
- Simulates classic CRT monitor scan lines

### 10. Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl + O` | Open image file |
| `Ctrl + B` | Open batch converter |
| `Ctrl + E` | Open export dialog |
| `Ctrl + C` | Copy ASCII to clipboard |
| `Ctrl + T` | Open theme selector |
| `Ctrl + +` | Zoom in (increase font size) |
| `Ctrl + -` | Zoom out (decrease font size) |
| `Escape` | Close any open modal |

---

## Architecture

### Conversion Pipeline

```
[Open File]
    │
    ▼
ImageLoader.loadImage(file)
    │  → Validates format & size
    │  → Creates Image object from FileReader/DataURL
    ▼
ImageProcessor.processImage(image, width, options)
    │  → Resize with aspect ratio correction (char aspect 0.5)
    │  → Extract pixel data via Canvas getImageData
    │  → Calculate brightness (luminosity: 0.299R + 0.587G + 0.114B)
    │  → Apply brightness/contrast adjustments
    │  → Apply invert if enabled
    ▼
pixels[][] = { brightness, r, g, b }
    │
    ▼
AsciiConverter.convert(pixels, charset, colorMode)
    │  → Map brightness (0-255) → charset index
    │  → Generate plain text lines
    │  → Generate colored HTML spans per color mode
    │  → Build color map for export
    ▼
AsciiResult = { asciiText, colorMap, html, width, height }
    │
    ├──→ UI Renderer (display in <pre> element)
    └──→ ExportManager (TXT/HTML/PNG/SVG/JSON)
```

### Brightness → Character Mapping

```
Brightness:  0 ████████████████████████████████████ 255
Character:   @  #  %  *  +  =  -  :  .  [space]
             ▲ darkest              brightest ▲
```

The brightness value (0–255) is linearly mapped to a character index:
```
index = round((brightness / 255) * (charset.length - 1))
```

### Color Mode Processing

| Mode | Algorithm |
|------|-----------|
| Grayscale | `rgb(brightness, brightness, brightness)` |
| Original | `rgb(pixel.r, pixel.g, pixel.b)` — direct from source |
| ANSI | Boosted saturation + color enhancement (×1.3) |
| Retro | `rgb(0, brightness × 0.8, 0)` — green channel only |

### Aspect Ratio Correction

ASCII characters are taller than wide (roughly 2:1). The converter compensates:
```
targetHeight = round(targetWidth × (imgHeight / imgWidth) × 0.5)
```
This ensures the ASCII output has correct proportions.

---

## Module Documentation

### `config.js` — ConfigStore

Manages all user preferences via localStorage.

```javascript
ConfigStore.load()                    // Load full config
ConfigStore.save(config)              // Save full config
ConfigStore.get(key)                  // Get single value
ConfigStore.set(key, value)           // Set single value
ConfigStore.getCharset(preset, custom)// Get charset string by preset name
ConfigStore.CHARSETS                  // Built-in charset definitions
ConfigStore.defaultConfig             // Default configuration object
```

**Storage Key:** `ascii-vision-config`
**Location:**
- Windows: `%LOCALSTORAGE%/ascii-vision-config`
- macOS/Linux: Browser localStorage

### `imageProcessor.js` — ImageProcessor

Handles all image-related operations.

```javascript
ImageProcessor.validateFile(file)         // Validate format & size
ImageProcessor.loadImage(file)            // Load → Image object (async)
ImageProcessor.processImage(img, w, opts) // Full processing pipeline
ImageProcessor.renderPreview(img, canvas) // Render to display canvas
ImageProcessor.getBrightness(r, g, b)     // Luminosity calculation
ImageProcessor.formatFileSize(bytes)      // Human-readable file size
```

### `asciiConverter.js` — AsciiConverter

Core conversion engine and format generators.

```javascript
AsciiConverter.convert(pixels, charset, colorMode)  // Main conversion
AsciiConverter.brightnessToChar(brightness, charset) // Single char mapping
AsciiConverter.toAnsiTerminal(pixels, charset)       // ANSI escape codes
AsciiConverter.toFullHtml(pixels, charset, mode, title) // Standalone HTML
AsciiConverter.toJson(pixels, charset, mode, metadata)  // JSON export
AsciiConverter.toSvg(pixels, charset, mode, fontSize)   // SVG export
```

### `exportManager.js` — ExportManager

Handles all file exports and clipboard operations.

```javascript
ExportManager.exportTxt(text, filename)          // Download as .txt
ExportManager.exportHtml(html, filename)         // Download as .html
ExportManager.exportPng(result, mode, fontSize)  // Download as .png
ExportManager.exportSvg(svg, filename)           // Download as .svg
ExportManager.exportJson(json, filename)         // Download as .json
ExportManager.copyToClipboard(text)              // Copy plain text
ExportManager.copyHtmlToClipboard(html, text)    // Copy rich text
ExportManager.exportBatchText(results)           // Batch download
```

### `app.js` — Main Controller

Wires everything together. Single IIFE that:
1. Initializes all DOM references
2. Loads saved configuration
3. Binds all event listeners
4. Manages application state
5. Orchestrates the conversion pipeline

---

## PRD Compliance Matrix

| PRD Requirement | Status | Notes |
|----------------|--------|-------|
| 5.1 Open File (native dialog) | ✅ | Browser file dialog |
| 5.1 Supported formats | ✅ | JPG, PNG, WEBP, BMP, GIF, TIFF, SVG |
| 5.1 File validation | ✅ | Size (20MB) + format check |
| 5.2 ASCII Conversion pipeline | ✅ | Resize → Grayscale → Brightness → Mapping → Render |
| 5.3 Character Set Selection | ✅ | Standard, Dense, Minimal, Custom |
| 5.4 Resolution Control | ✅ | Slider 20-500 + presets |
| 5.5 Color ASCII Mode | ✅ | Grayscale, Original, ANSI, Retro |
| 5.6 Real-time Preview | ✅ | Debounced 150ms |
| 5.7 Export TXT | ✅ | Plain text download |
| 5.7 Export HTML | ✅ | Standalone HTML with inline colors |
| 5.7 Export PNG | ✅ | Canvas-rendered PNG |
| 5.7 Export SVG | ✅ | Vector text SVG |
| 5.7 Export JSON | ✅ | Structured data with color map |
| 5.8 Copy to Clipboard | ✅ | Native Clipboard API + fallback |
| 5.9 Batch Conversion | ✅ | Up to 100 files, progress bar, cancel |
| 5.10 Drag & Drop | ✅ | Zone-based + window-wide drop |
| 8. Light/Dark Theme | ✅ | Light + Dark |
| 8. Hacker Theme | ✅ | Green phosphor with glow |
| 8. Retro Terminal Theme | ✅ | Amber CRT with scanlines |
| 8. Keyboard Shortcuts | ✅ | Ctrl+O/B/E/C/T/+/- |
| 8. Font size control | ✅ | 3-24px zoom |
| Auto-save settings | ✅ | localStorage persistence |

---

## Future Roadmap

### Version 2.0 (Planned)
- 🎬 Video to ASCII (frame-by-frame)
- 📹 Webcam to ASCII (real-time)
- 🖼️ GIF to ASCII (multi-frame animation)
- 📺 Live Stream ASCII output
- 🤖 AI-powered edge detection for better character mapping
- 🎭 AI Face Detection with enhanced resolution on faces
- 🌸 AI Anime Mode for illustration optimization

### Version 3.0 (Future)
- 🎨 AI Style Transfer
- 🧊 3D ASCII Renderer
- 🖥️ CLI mode for script integration
- 🔌 Plugin system

---

## License

MIT License

---

<p align="center">
  <strong>ASCII Vision Desktop</strong> — Made with ❤️ and vanilla JavaScript
</p>