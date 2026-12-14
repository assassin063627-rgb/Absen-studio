# Studio Absen

Editor film animasi 3D (voxel) untuk seri **Absen**, berjalan di browser dan bisa dipasang sebagai aplikasi (PWA). Satu berkas HTML berbasis three.js r128.

## Isi
| Jalur | Fungsi |
|---|---|
| `voxel-sma/film/ed_*.js` | Sumber editor (dirangkai urut nama oleh `build.py`) |
| `voxel-sma/film/pemutar.js` | Mesin pemutar film (kamera, kurva, bibir, wajah, transisi) |
| `voxel-sma/film/studio.html` | Hasil build editor |
| `voxel-sma/film/app/` | PWA: `index.html`, `sw.js`, manifest, ikon, `render_hd.js` |
| `voxel-sma/film/render_hd.js` | Render HD lewat Playwright + ffmpeg |
| `voxel-sma/film/suara/` | Suara dialog (mp3) |
| `voxel-sma/gabung`, `voxel-sma/sekolah` | Dasar adegan sekolah dan karakter |
| `voxel-sma/pemetaan-naskah.md` | Pemetaan naskah ke fitur |

## Build
```bash
cd voxel-sma/film
python3 build.py editor --cepat   # menghasilkan studio.html
python3 build_app.py              # menghasilkan app/ dan out/studio-absen-app.zip
```
`build_app.py` memerlukan three.js (`node_modules/three`). `build.py` memerlukan `gabung/` dan `sekolah/`; model karakter (`glb/`, `wajah/`) tidak disertakan karena besar.

## Render HD
```bash
node voxel-sma/film/render_hd.js --proyek proyek.json --keluar hasil --tinggi 1080
```
Memerlukan Playwright dan ffmpeg. Paket render juga bisa diunduh dari tab Render HD di editor.

## GitHub Pages
Editor diterbitkan otomatis oleh `.github/workflows/pages.yml` setiap `studio.html`, `app/`, atau `suara/` berubah di `main`.

| Alamat | Isi |
|---|---|
| `/` dan `/app/` | Aplikasi PWA (editor), bisa dipasang ke beranda dan jalan offline |
| `/editor.html` | Editor versi web biasa (butuh internet, tidak bisa dipasang) |
| `/app/offline.html` | Satu berkas offline lengkap (4,8 MB) |
| `/render_hd.js` | Skrip render HD |

Pengaktifan satu kali: di GitHub buka **Settings → Pages → Build and deployment → Source: GitHub Actions**, lalu jalankan workflow dari tab **Actions** (atau dorong perubahan ke `main`). Setelah `python3 build.py editor --cepat` dan `python3 build_app.py`, commit `studio.html` dan `app/` agar situs ikut diperbarui.
