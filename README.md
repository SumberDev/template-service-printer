# Printer Waras: template website dan panel admin service printer

Template SvelteKit 2 (Svelte 5), Tailwind CSS v4, dan Three.js untuk bengkel service printer. Isinya website usaha untuk pelanggan, halaman masuk untuk staf, dan panel admin bengkel. Seluruhnya statis, tanpa server dan tanpa database. Data di dalamnya adalah **data contoh (dummy)** yang bisa diganti dengan data Anda.

Konsep desain: "Lembar uji cetak". Ruang pamer bengkel (dinding kunyit, lantai sogan) dengan printer 3D di atas alas bundar yang bereaksi pada pesanan pelanggan. Warna bagian berganti mengikuti empat kanal tinta K, C, M, Y. Motifnya tanda registrasi, tanda potong sudut, dan batang warna.

Isi template:

- Website pelanggan: alat pesanan dengan estimasi biaya dan durasi, layanan yang bisa digeser, daftar tarif, pesanan populer, galeri dengan jejak foto, ulasan, tanya jawab, lokasi.
- Halaman masuk, daftar, dan lupa kata sandi (tampilan saja).
- Panel admin: beranda bengkel dengan agenda dan grafik, serta halaman Unit masuk, Reset dan infus, Kontrak kantor, dan Stok tinta dan part (cari, urut, halaman, form modal, konfirmasi hapus).
- Mode terang dan gelap, dua bahasa (Indonesia bawaan, Inggris), format Rupiah.
- Font dan ikon tersimpan lokal, tanpa CDN, Content Security Policy ketat.

## Palet dan font

- Primer kunyit `oklch(0.76 0.155 82)`, aksen sogan `oklch(0.45 0.10 40)`. Kanal tinta teal, bata, sogan, kunyit.
- Judul Literata, isi Albert Sans. Semua token di `src/app.css`.

## Kebutuhan

- Node.js **20.19 atau lebih baru** (disarankan versi LTS terbaru) dan npm.

## Memulai

```bash
npm ci            # pasang dependency persis sesuai package-lock.json
npm run dev       # buka localhost:5173 di browser
```

Perintah lain:

| Perintah | Kegunaan |
| --- | --- |
| `npm run build` | Membuat situs statis siap unggah di folder `build/` |
| `npm run preview` | Mencoba hasil build secara lokal |
| `npm run check` | Pemeriksaan kode Svelte |

## Struktur singkat

```
src/app.css                 warna, font, bentuk (token desain)
src/lib/i18n/id.json        teks Bahasa Indonesia
src/lib/i18n/en.json        teks Bahasa Inggris
src/lib/landing/            bagian website pelanggan (Hero, Tarif, Galeri, Faq, dll.)
src/lib/components/         Button, Card, Badge, Input, Select, Modal, DataTable, dll.
src/lib/charts/             grafik SVG (gauge, batang, donat, heatmap)
src/lib/layout/             sidebar, navbar, logo, tombol tema dan bahasa
src/lib/three/scenes/       adegan 3D printer (printer.js)
src/lib/data/               tarif (pricing.js), data contoh (printer.js), foto
src/lib/config/nav.js       menu sidebar
src/routes/                 halaman (landing, auth, dashboard/...)
static/photos/              foto dan CREDITS.txt
```

## Kustomisasi

### Warna

Semua warna ada di `src/app.css`:

- `--color-primary-50 … 950` dan `--color-accent-50 … 950` di blok `@theme`: skala warna utama dan aksen (format `oklch`).
- Blok `:root` (mode terang) dan `.dark` (mode gelap): warna latar, permukaan, garis, teks, dan warna utama yang dipakai komponen.

Komponen memakai kelas seperti `bg-surface`, `text-fg`, `text-muted`, `bg-primary`, sehingga mengganti token cukup untuk mengubah seluruh tampilan, termasuk mode gelap.

### Font

Font dipasang dari paket `@fontsource-variable/*` dan dipanggil lewat `@font-face` di `src/app.css`. Untuk mengganti, pasang font lain
(`npm i -E @fontsource-variable/nama-font`), ubah blok `@font-face` di `src/app.css`, lalu ubah `--font-sans` / `--font-display`.

### Bahasa & teks

Semua teks antarmuka ada di `src/lib/i18n/id.json` dan `en.json` (struktur kuncinya harus sama). Di komponen, teks dipanggil dengan
`t('kunci.bertitik')`. Bahasa bawaan diatur oleh `DEFAULT_LOCALE` di `src/lib/i18n/index.svelte.js`.

### Menu & halaman

- Tambah halaman dasbor: buat folder baru di `src/routes/dashboard/<nama>/` berisi `+page.svelte`.
- Tambahkan ke menu di `src/lib/config/nav.js`, lalu tambahkan teks menunya di kedua file bahasa.
- Untuk link internal gunakan `link('/dashboard/<nama>')` dari `$lib/utils/paths.js` agar tetap benar bila situs dipasang di sub-folder.

### Data

Data contoh dibuat oleh `src/lib/data/printer.js`. Ganti dengan data dari API Anda (mis. di `+page.js` dengan `load`, atau di komponen dengan `fetch`).
Jika memanggil API di domain lain, tambahkan domain tersebut ke `connect-src` pada pengaturan `csp` di `svelte.config.js`.

### Visual 3D

Tarif dan paket ada di `src/lib/data/pricing.js`. Adegan 3D ada di `src/lib/three/scenes/printer.js` dan dipasang lewat komponen `ThreeCanvas`. Komponen ini memuat Three.js hanya setelah halaman siap,
membatasi resolusi, berhenti saat tidak terlihat, menghormati pengaturan "kurangi animasi", dan menampilkan gambar pengganti bila perangkat tidak mendukung WebGL.

## Build & deploy

```bash
npm run build
```

Isi folder `build/` bisa diunggah ke hosting statis apa pun (Nginx, Apache, Netlify, Vercel, Cloudflare Pages, GitHub Pages, dll.).

- Situs dipasang di **sub-folder** (mis. `domain-anda.com/situs/`)? Build dengan `BASE_PATH=/situs npm run build`.
- Setiap halaman sudah dibuat sebagai `nama-halaman/index.html`. Untuk alamat yang tidak dikenal, arahkan server ke `200.html`.

Contoh Nginx:

```nginx
location / {
    try_files $uri $uri/ /200.html;
}
```

## Catatan keamanan

Template ini menyertakan Content Security Policy (diatur di `svelte.config.js`, mode hash). Jika Anda menambahkan skrip, font, gambar, atau API dari domain lain,
tambahkan domain tersebut ke direktif yang sesuai. Jangan menyimpan kunci API rahasia di kode frontend.

`npm audit` saat ini melaporkan satu temuan "high" pada `@sveltejs/kit` 2.x yang **hanya berlaku untuk fitur eksperimental "remote functions"** di situs yang berjalan di server.
Template ini 100% statis dan tidak memakai fitur tersebut. Bila Anda kelak menjalankan SvelteKit sebagai server, perbarui ke `@sveltejs/kit` 3.1.1 atau lebih baru (butuh Node.js 22.17+).

## Lisensi

Lihat `LICENSE.txt`. Singkatnya: boleh dipakai untuk proyek pribadi maupun proyek klien, **tidak boleh** dijual ulang atau dibagikan ulang sebagai template.

© SumberDev
