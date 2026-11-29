# DES Vault 🔐

> Kalkulator **DES (Data Encryption Standard)** berbasis web dengan visualisasi step-by-step trace.  
> Dibangun dengan **Vite + React + Tailwind CSS v4**.

![DES Vault](https://img.shields.io/badge/DES-Vault-ffc93c?style=for-the-badge&labelColor=1a1033)

## ✨ Fitur

- **Enkripsi & Dekripsi** — Mode hex dan teks (UTF-8 + PKCS#7 padding)
- **Step-by-step Trace** — Lihat detail setiap tahap: key schedule, IP, 16 ronde Feistel, final permutation
- **Panduan DES** — Flowchart interaktif, tabel permutasi, 8 S-box, dan rumus
- **Test Vector** — Validasi otomatis dengan kunci & plaintext standar
- **Retro Pixel UI** — Tema pixel art dengan animasi floating title dan spinning vault dial
- **Responsive** — Mendukung mobile dan desktop

## 📁 Struktur Folder

```
kripto/
├── public/
│   └── vault.svg              # Favicon SVG
├── src/
│   ├── components/
│   │   ├── GuideModal.jsx      # Modal panduan DES (flowchart, tabel, S-box, rumus)
│   │   ├── TraceView.jsx       # Visualisasi step-by-step trace
│   │   └── VaultSvg.jsx        # Komponen SVG brankas pixel
│   ├── lib/
│   │   └── des.js              # Pure DES algorithm (tables, key schedule, Feistel, etc.)
│   ├── pages/
│   │   ├── LandingPage.jsx     # Halaman landing dengan floating title
│   │   └── VaultPage.jsx       # Halaman utama kalkulator DES
│   ├── App.jsx                 # Router setup
│   ├── index.css               # Tailwind + custom animations
│   └── main.jsx                # Entry point React
├── .gitignore
├── index.html                  # HTML template
├── package.json
├── vite.config.js              # Vite + React + Tailwind config
└── README.md
```

## 🚀 Quick Start

```bash
# Clone repository
git clone https://github.com/<username>/des-vault.git
cd des-vault

# Install dependencies
npm install

# Jalankan dev server
npm run dev
```

Buka `http://localhost:5173` di browser.

## 📦 Build untuk Production

```bash
npm run build
npm run preview
```

Output build akan ada di folder `dist/`.

## 🛠 Tech Stack

| Tech | Versi |
|------|-------|
| Vite | ^6.3 |
| React | ^19.1 |
| React Router | ^7.6 |
| Tailwind CSS | ^4.1 |

## 🎮 Cara Pakai

1. Buka halaman **Landing** → klik **START**
2. Pilih mode **Enkripsi** atau **Dekripsi**
3. Masukkan **kunci** (16 karakter hex = 64 bit)
4. Masukkan **plainteks/cipherteks** (hex atau teks)
5. Klik **KUNCI!** untuk proses
6. Klik **Lihat pembahasan** untuk trace detail
7. Klik tombol **?** untuk panduan DES lengkap

## 📤 Push ke GitHub

```bash
git init
git add .
git commit -m "feat: initial DES Vault web app"
git branch -M main
git remote add origin https://github.com/<username>/des-vault.git
git push -u origin main
```

## 📝 Lisensi

MIT © 2024
