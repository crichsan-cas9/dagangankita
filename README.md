# DAGANGKU POS — React + TypeScript + esbuild + Google Sheets

Frontend DAGANGKU POS memakai React 19 dan TypeScript. Proses bundling dilakukan oleh **esbuild**, sedangkan Tailwind CSS v4 diproses melalui PostCSS. Project ini tidak menggunakan Vite, plugin Vite, maupun Vite environment types.

## 1. Konfigurasi koneksi dari dalam aplikasi

URL backend tidak perlu diedit di source code. Setelah aplikasi dibuka, tekan ikon roda gigi atau tombol **Atur URL** pada pesan koneksi, lalu masukkan URL Web App Google Apps Script yang berakhiran `/exec`. Tekan **Tes & Simpan URL**. Aplikasi akan menguji action `ping` sebelum memuat ulang.

URL disimpan di penyimpanan lokal browser pada perangkat tersebut. Jika aplikasi dibuka di HP/laptop lain, masukkan URL `/exec` yang sama sekali lagi pada perangkat tersebut. Dengan demikian semua perangkat terhubung ke spreadsheet yang sama.

## 2. Database Google Sheets

1. Buat atau buka Google Spreadsheet.
2. Pilih Extensions → Apps Script.
3. Tempel isi `google-apps-script/Code.gs`.
4. Jalankan `setup()` satu kali dari editor Apps Script.
5. Deploy → New deployment → Web app.
6. Execute as: Me; Who has access: Anyone.
7. Salin URL `/exec`; masukkan URL tersebut melalui menu Pengaturan Koneksi di aplikasi.

Jika backend sudah dideploy, setelah mengubah `Code.gs` pilih Deploy → Manage deployments → Edit → New version → Deploy.

## 3. Jalankan lokal

```bash
npm install
npm run dev
```

Server pengembangan tersedia di `http://localhost:3000`. Untuk build produksi:

```bash
npm run build
npm run preview
```

Build menghasilkan folder `dist/`.

## 4. Deploy ke Vercel

- Framework Preset: **Other**
- Build Command: `npm run build`
- Output Directory: `dist`
- Install Command: `npm install`
- Tidak perlu Environment Variable untuk URL Apps Script. URL diatur melalui menu Pengaturan Koneksi di aplikasi.

`vercel.json` mengatur fallback SPA agar route aplikasi tetap mengarah ke `index.html`.

## 5. Sinkronisasi dan batasan JSONP

Browser berkomunikasi langsung dengan Apps Script menggunakan JSONP (`doGet`, `action`, `payload`, `callback`). Tidak menggunakan Vercel API proxy atau `fetch POST`. Perangkat yang membuka deployment yang sama membaca dan menulis ke spreadsheet yang sama.

Payload JSONP dikirim melalui query string. Operasi rutin seperti produk, transaksi, pesanan, dan pengeluaran dirancang untuk payload kecil. Backup/restore database yang besar dapat melewati batas panjang URL; lakukan pengujian dengan ukuran data aktual dan gunakan backup bertahap bila diperlukan.

## 6. Struk dan printer

Fitur cetak menggunakan dialog print browser. Printer thermal 58 mm/80 mm yang sudah terpasang pada sistem operasi atau perangkat dapat dipilih dari dialog tersebut. Pemilihan printer Bluetooth/USB secara langsung dari aplikasi bukan bagian dari integrasi ini.

## 7. PWA

Manifest dan service worker dasar tersedia di `public/manifest.webmanifest` dan `public/sw.js`. Aplikasi tetap membutuhkan koneksi internet untuk sinkronisasi data Google Sheets.
