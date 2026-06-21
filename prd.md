# Product Requirements Document (PRD)

## Project Name

ASCII Vision Desktop

## Version

2.0 (Desktop / C++ Edition)

## Author

Product Team

## Date

21 Juni 2026

## Catatan Versi

Dokumen ini adalah adaptasi dari PRD ASCII Vision v1.0 (web) menjadi aplikasi **desktop native berbasis C++**. Perubahan utama mencakup penghapusan arsitektur client-server berbasis HTTP API, penggantian stack web dengan stack native, dan penyesuaian Non-Functional Requirements agar relevan dengan konteks aplikasi single-user di desktop.

---

# 1. Executive Summary

ASCII Vision Desktop adalah aplikasi desktop native yang mengubah gambar menjadi ASCII Art menggunakan kumpulan karakter teks seperti:

```
@#%*+=-:.
```

Aplikasi berjalan sepenuhnya secara lokal di komputer pengguna (Windows, macOS, Linux) tanpa bergantung pada koneksi internet atau server backend. Pengguna dapat mengunggah gambar, mengatur tingkat detail, memilih karakter set, mengubah warna output, dan mengekspor hasil dalam berbagai format — semuanya diproses langsung di mesin lokal untuk performa maksimal dan privasi penuh.

Target pengguna meliputi:

* Desainer
* Programmer
* Digital artist
* Content creator
* Komunitas retro computing
* Pengguna umum yang menginginkan tool offline tanpa upload data ke cloud

---

# 2. Problem Statement

Saat ini banyak pengguna ingin mengubah gambar menjadi ASCII Art untuk:

* Profil media sosial
* Banner terminal Linux
* README GitHub
* NFT / Digital Art
* Konten kreatif
* Wallpaper teks

Sebagian besar tools yang ada (terutama versi web):

* Membutuhkan upload gambar ke server pihak ketiga (masalah privasi)
* Tidak mendukung output berwarna
* Performa terbatas oleh koneksi internet dan beban server
* Tidak mendukung batch processing dalam jumlah besar
* Kurang fleksibel dalam pengaturan karakter
* Tidak bisa dipakai secara offline

Versi desktop hadir untuk mengatasi masalah privasi, latensi jaringan, dan keterbatasan performa di atas dengan memproses semuanya secara lokal.

---

# 3. Product Goals

### Primary Goals

* Mengubah gambar menjadi ASCII Art dengan kualitas tinggi, diproses 100% secara lokal
* Mendukung output monokrom dan berwarna
* Mendukung ekspor ke berbagai format
* Performa tinggi memanfaatkan CPU/GPU lokal tanpa latensi jaringan
* Berjalan ringan di spesifikasi hardware menengah ke bawah
* Tidak memerlukan koneksi internet untuk fitur inti

### Success Metrics

| Metric                              | Target            |
| ------------------------------------ | ------------------ |
| Waktu konversi (gambar 1080p)        | < 1 detik           |
| Tingkat keberhasilan konversi        | > 99%               |
| User Satisfaction                    | > 4.5/5             |
| Retensi pengguna                     | > 30%               |
| Waktu startup aplikasi               | < 2 detik           |
| Penggunaan RAM saat idle             | < 150 MB            |
| Crash rate                           | < 0.1% per sesi     |

---

# 4. User Personas

## Persona 1 – Developer

Kebutuhan:

* ASCII untuk README GitHub
* ASCII untuk terminal banner
* Tool CLI-friendly atau bisa dipanggil dari script

Pain Point:

* Sulit membuat ASCII berkualitas tinggi
* Tidak mau bergantung pada layanan web yang bisa down atau rate-limited

---

## Persona 2 – Digital Artist

Kebutuhan:

* ASCII berwarna
* Export PNG dan SVG
* Performa cepat untuk iterasi desain berulang

Pain Point:

* Tool yang tersedia terlalu sederhana
* Upload-download bolak-balik ke web app memakan waktu

---

## Persona 3 – Content Creator

Kebutuhan:

* Membuat konten unik
* Membagikan hasil ke media sosial
* Batch processing untuk banyak gambar sekaligus

Pain Point:

* Proses manual memakan waktu
* Privasi: tidak mau gambar pribadi diunggah ke server pihak ketiga

---

## Persona 4 – Retro Computing Enthusiast (baru)

Kebutuhan:

* Tampilan aplikasi bertema terminal/retro
* Bisa dijalankan di hardware lama/spesifikasi rendah
* Mendukung output untuk wallpaper dan terminal banner

Pain Point:

* Aplikasi web terlalu berat untuk hardware lama mereka
* Estetika aplikasi modern tidak sesuai selera retro

---

# 5. Functional Requirements

## 5.1 Upload Image (Open File)

### Description

Pengguna dapat membuka file gambar dari sistem file lokal melalui dialog native OS.

### Supported Formats

* JPG / JPEG
* PNG
* WEBP
* BMP
* GIF (frame pertama, frame berikutnya untuk fitur animasi di roadmap v2.0)
* TIFF (tambahan, umum di workflow desain)

### Acceptance Criteria

* Dialog open-file native muncul sesuai OS (Windows Explorer, macOS Finder, GTK file picker di Linux)
* Preview muncul instan setelah file dipilih
* Validasi ukuran dan format file sebelum diproses
* Pesan error jelas jika format tidak didukung atau file korup

---

## 5.2 ASCII Conversion

### Description

Mengubah gambar menjadi ASCII menggunakan pipeline pemrosesan gambar lokal.

### Flow

1. Resize image (menggunakan interpolasi bilinear/bicubic)
2. Convert grayscale
3. Hitung brightness pixel
4. Mapping brightness → karakter
5. Render output ke widget tampilan

### Example Mapping

| Brightness | Character |
| ---------- | --------- |
| 0          | @         |
| 32         | #         |
| 64         | %         |
| 96         | *         |
| 128        | +         |
| 160        | =         |
| 192        | -         |
| 224        | .         |
| 255        | Space     |

### Performance Note

Proses konversi dijalankan di thread terpisah dari UI thread (worker thread) agar antarmuka tetap responsif selama kalkulasi berlangsung, terutama untuk gambar beresolusi besar atau mode batch.

---

## 5.3 Character Set Selection

### Description

Pengguna dapat memilih karakter ASCII yang digunakan untuk mapping brightness.

### Presets

#### Standard

```
@%#*+=-:.
```

#### Dense

```
@$B%8&WM#*oahkbdpqwmZO0QLCJ
```

#### Minimal

```
@#*.
```

#### Custom

User dapat memasukkan karakter sendiri melalui text input, disimpan sebagai preset lokal (tersimpan di file konfigurasi/profile lokal).

---

## 5.4 Resolution Control

### Description

Mengatur jumlah karakter output melalui slider atau input angka.

### Options

* Low
* Medium
* High
* Ultra

### Custom Width

Range:

```
20 - 500 karakter
```

Slider terhubung langsung ke pipeline render lokal sehingga perubahan nilai langsung memicu re-kalkulasi (lihat 5.6 Real-Time Preview).

---

## 5.5 Color ASCII Mode

### Description

ASCII mengikuti warna asli gambar, dirender menggunakan rich-text/canvas rendering di widget GUI.

### Modes

* Grayscale
* Original Color
* Terminal ANSI Color (256-color atau truecolor escape codes, untuk ekspor ke terminal)
* Retro Green Screen

---

## 5.6 Real-Time Preview

### Description

Preview diperbarui otomatis saat pengaturan berubah, memanfaatkan kalkulasi lokal yang cepat tanpa round-trip jaringan.

### Acceptance Criteria

* Refresh < 300 ms untuk gambar standar (debounced agar tidak membebani CPU saat slider digeser cepat)
* Tidak ada freeze pada UI thread
* Preview side-by-side: gambar asli vs hasil ASCII

---

## 5.7 Export Feature

### Export Formats

#### Text

* TXT

#### Source Code / Markup

* HTML (dengan inline styling warna)
* CSS
* JSON (struktur karakter + metadata warna per posisi)

#### Image

* PNG
* JPG
* SVG (vector text, scalable tanpa kehilangan kualitas)

### Implementation Note

Export gambar (PNG/JPG/SVG) dirender langsung dari buffer lokal menggunakan library image-writing native, tanpa perlu round-trip ke server.

---

## 5.8 Copy to Clipboard

### Description

Satu klik untuk menyalin ASCII ke clipboard sistem operasi.

### Acceptance Criteria

* Tombol copy tersedia
* Mendukung clipboard API native per OS (Win32 Clipboard API, NSPasteboard di macOS, X11/Wayland clipboard di Linux)
* Notifikasi sukses (toast/snackbar singkat)
* Opsi: copy sebagai plain text atau dengan formatting warna (rich text/HTML)

---

## 5.9 Batch Conversion

### Description

Memproses banyak gambar sekaligus secara lokal, memanfaatkan multi-threading untuk paralelisasi.

### Acceptance Criteria

* Maksimum 100 gambar per batch
* Pemrosesan paralel menggunakan thread pool (memanfaatkan banyak core CPU)
* Progress bar per file dan progress keseluruhan
* Output disimpan sebagai folder hasil atau di-compress ke ZIP
* Bisa dijeda/dibatalkan di tengah proses

---

## 5.10 Drag & Drop

### Description

Upload melalui drag-and-drop file dari file explorer/finder langsung ke jendela aplikasi, didukung oleh event drag-drop native dari GUI framework.

---

# 6. AI Enhancement Features

## AI ASCII Optimizer

### Description

Algoritma lokal (heuristik berbasis edge-detection dan contrast-adaptive charset selection, atau model ML ringan via ONNX Runtime) memilih karakter terbaik agar hasil lebih mirip gambar asli.

### Mode

* Fast (heuristik ringan, real-time)
* Balanced (kombinasi heuristik + model ringan)
* Ultra Detail (model ML penuh, lebih lambat tapi presisi)

### Implementation Note

Karena berjalan di desktop, mode "Ultra Detail" dapat memanfaatkan GPU lokal (melalui ONNX Runtime dengan backend CUDA/DirectML/CoreML) jika tersedia, dengan fallback otomatis ke CPU.

---

## AI Face Detection

### Description

Mendeteksi wajah menggunakan model deteksi wajah lokal (mis. Haar Cascade atau model DNN ringan) dan meningkatkan kepadatan/resolusi karakter ASCII pada area wajah.

---

## AI Anime Mode

### Description

Optimasi khusus untuk:

* Anime
* Manga
* Illustration

Menggunakan preset charset dan parameter edge-detection yang disesuaikan untuk garis tegas khas ilustrasi.

### Catatan Privasi

Karena semua pemrosesan AI berjalan lokal, tidak ada gambar pengguna yang dikirim ke server eksternal — menjadi nilai jual utama dibanding versi web.

---

# 7. Non-Functional Requirements

## Performance

* Konversi gambar standar (≤ 1080p) < 1 detik
* Render preview < 300 ms
* Batch 100 gambar selesai dalam waktu wajar tergantung spesifikasi CPU (target: < 2 menit pada CPU 8-core kelas menengah)

## Resource Usage

* RAM idle < 150 MB
* RAM saat memproses gambar besar < 1 GB (gambar hingga 20 MB)
* Mendukung hardware menengah ke bawah (minimum dual-core, 4 GB RAM)

## Cross-Platform Compatibility

* Windows 10/11 (x64)
* macOS 12+ (Intel & Apple Silicon/ARM64, universal binary)
* Linux (Ubuntu 22.04+, distro berbasis Debian, AppImage untuk distribusi universal)

## Reliability

* Crash rate < 0.1% per sesi
* Auto-save pengaturan/preset terakhir agar tidak hilang saat aplikasi ditutup tidak sengaja

## Security

* Validasi file upload (format & ukuran) sebelum diproses
* Maksimum file 20 MB per gambar
* Tidak ada koneksi jaringan keluar untuk fitur inti (privasi penuh) — koneksi jaringan hanya untuk fitur opsional seperti auto-update atau download model AI tambahan
* Sandboxing proses parsing file gambar untuk mencegah eksploitasi dari file yang dimanipulasi (malformed image files)

## Offline-First

* Seluruh fitur inti (5.1–5.10) berfungsi penuh tanpa koneksi internet
* Hanya fitur update aplikasi dan unduh model AI tambahan yang membutuhkan internet

---

# 8. UI/UX Requirements

## Layout

### Left Panel

* Upload / Open File
* Settings (charset, resolusi, mode warna)

### Center

* Preview gambar asli

### Right Panel

* ASCII Result (dengan scroll & zoom)

### Layout terpisah dari window utama (opsional)

* Mendukung multi-window untuk membandingkan beberapa hasil konversi sekaligus

---

## Theme

* Light Mode
* Dark Mode
* Hacker Theme
* Retro Terminal Theme (termasuk efek scanline/CRT opsional untuk nuansa nostalgia)

Tema diimplementasikan melalui stylesheet aplikasi (mis. QSS pada Qt) dan dapat di-switch tanpa restart aplikasi.

## Aksesibilitas

* Dukungan keyboard shortcut untuk aksi utama (open, export, copy, convert)
* Skala UI menyesuaikan DPI tinggi (HiDPI/Retina support)
* Font ASCII output dapat diatur ukurannya untuk keterbacaan

---

# 9. System Architecture (menggantikan REST API Requirements)

Karena aplikasi berjalan sepenuhnya lokal, tidak ada lagi REST API berbasis HTTP. Sebagai gantinya, arsitektur menggunakan modul internal dengan interface fungsi/class yang jelas.

## 9.1 Modul Utama

```
ImageLoader      -> Membaca & decode file gambar (stb_image / wrapper OpenCV)
ImageProcessor    -> Resize, grayscale, brightness calculation
AsciiConverter    -> Mapping brightness -> karakter, menghasilkan AsciiResult
ColorMapper       -> Menentukan warna per karakter (grayscale/original/ANSI/retro)
AiOptimizer       -> (opsional) inferensi model ONNX untuk charset optimal & face detection
ExportManager      -> Menulis hasil ke TXT/HTML/CSS/JSON/PNG/JPG/SVG
ClipboardManager   -> Interaksi clipboard native per OS
BatchProcessor      -> Mengelola thread pool untuk batch conversion
ConfigStore         -> Menyimpan preset & pengaturan pengguna secara lokal (file JSON/SQLite)
```

## 9.2 Contoh Interface Internal (pengganti endpoint `/api/convert`)

```cpp
struct ConvertOptions {
    int width;
    bool colorEnabled;
    std::string charsetPreset; // "standard" | "dense" | "minimal" | "custom"
    std::string customCharset;
    ColorMode colorMode;       // Grayscale | OriginalColor | AnsiTerminal | RetroGreen
};

struct AsciiResult {
    std::string asciiText;
    std::vector<PixelColor> colorMap; // kosong jika mode grayscale
};

AsciiResult ConvertImageToAscii(const ImageBuffer& image, const ConvertOptions& options);
```

## 9.3 Alur Data (menggantikan request/response JSON)

```
[Open File] -> ImageLoader -> ImageBuffer (in-memory)
ImageBuffer + ConvertOptions -> AsciiConverter -> AsciiResult
AsciiResult -> UI Renderer (preview) dan/atau ExportManager (file output)
```

## 9.4 Konfigurasi & Penyimpanan Lokal

* Preset charset custom, tema terakhir, dan pengaturan default disimpan di file konfigurasi lokal:
  * Windows: `%APPDATA%/ASCIIVision/config.json`
  * macOS: `~/Library/Application Support/ASCIIVision/config.json`
  * Linux: `~/.config/ASCIIVision/config.json`

---

# 10. Technology Stack

## GUI Framework

* Qt 6 (Widgets atau QML/Quick untuk tampilan lebih modern dan animasi tema)

## Image Processing

* stb_image / stb_image_write (decode/encode ringan)
* OpenCV (operasi gambar lanjutan, dasar untuk AI Face Detection)

## AI Inference

* ONNX Runtime (C++) untuk model AI Optimizer, Face Detection, dan Anime Mode
* Fallback ke heuristik non-ML jika model tidak tersedia atau hardware tidak mendukung

## Batch & Concurrency

* `std::thread` / thread pool kustom, atau Intel TBB untuk paralelisasi batch processing

## Compression (Export Batch ke ZIP)

* miniz atau libzip

## Konfigurasi & Penyimpanan Lokal

* nlohmann/json untuk file konfigurasi
* SQLite (opsional) jika riwayat konversi/preset menjadi kompleks

## Build System & Tooling

* CMake (cross-platform build)
* vcpkg atau Conan untuk manajemen dependency
* Catch2 / GoogleTest untuk unit testing

## Packaging & Distribusi

* Windows: Qt Installer Framework / Inno Setup, code signing
* macOS: `.app` bundle + DMG, notarization
* Linux: AppImage, Flatpak, atau `.deb` package

## Auto-Update (opsional, satu-satunya fitur yang butuh jaringan)

* Sparkle (macOS), WinSparkle (Windows), atau mekanisme update kustom berbasis HTTPS ke server rilis Anthropic/internal

---

# 11. Future Roadmap

## Version 2.0

* Video to ASCII (decode lokal menggunakan FFmpeg)
* Webcam to ASCII (real-time, memanfaatkan capture device native)
* Live Stream ASCII (output ke virtual camera untuk dipakai di software streaming)
* ASCII Animation (rangkaian frame, export ke GIF/MP4)
* GIF to ASCII (multi-frame, bukan hanya frame pertama)

## Version 3.0

* AI Style Transfer (model ONNX tambahan)
* 3D ASCII Renderer (render objek 3D sederhana sebagai ASCII, memanfaatkan OpenGL/Vulkan)
* Terminal Wallpaper Generator
* NFT ASCII Generator
* Plugin/CLI mode untuk integrasi dengan workflow developer (dipanggil dari script/CI)

---

# 12. MVP Scope

Fitur wajib untuk rilis pertama (desktop):

* Open/Upload gambar (dialog native + drag & drop)
* Konversi ASCII (pipeline lokal, multi-threaded)
* Pilihan charset (Standard, Dense, Minimal, Custom)
* Pengaturan resolusi (slider + custom width)
* Real-time preview lokal
* Copy to clipboard
* Export TXT
* Export PNG
* Tema Light/Dark minimal (Hacker & Retro Terminal bisa menyusul post-MVP)
* Dukungan platform: Windows & Linux terlebih dahulu, macOS menyusul jika resource memungkinkan

Target pengembangan:

**6 minggu** (lebih lama dari versi web karena overhead setup cross-platform build, packaging, dan integrasi GUI native — termasuk waktu untuk testing di tiga OS)

---

# 13. Risiko & Mitigasi (baru, spesifik untuk desktop)

| Risiko | Mitigasi |
| ------ | -------- |
| Kompleksitas build cross-platform (Windows/macOS/Linux) | Gunakan CMake + vcpkg sejak awal, setup CI/CD multi-OS (GitHub Actions matrix build) |
| Ukuran installer membengkak karena Qt + OpenCV + ONNX Runtime | Pertimbangkan static linking selektif, atau pisahkan model AI sebagai download opsional saat first-run |
| Performa AI inference bervariasi tanpa GPU | Sediakan mode "Fast" berbasis heuristik sebagai fallback default, AI mode sebagai opsional |
| Code signing & notarization (macOS) menambah waktu rilis | Mulai proses sertifikat developer sejak awal siklus pengembangan |
| Maintenance tiga platform sekaligus menambah beban QA | Prioritaskan Windows & Linux untuk MVP, macOS menyusul di rilis berikutnya |