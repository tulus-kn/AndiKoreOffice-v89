# ZenOffice

**Satu ruang kerja di Android untuk dokumen, spreadsheet, presentasi, PDF, referensi, dan catatan.**

[English](README.md) · [Bahasa Indonesia](README.id.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [Bahasa Melayu](README.ms.md) · [العربية](README.ar.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Türkçe](README.tr.md)

ZenOffice menyatukan editor ONLYOFFICE, pengelola referensi yang kompatibel dengan Zotero, dan buku catatan Markdown dalam satu aplikasi, ditambah alat khusus bagi mereka yang menulis dengan sumber berbahasa Arab dan sumber keislaman.

Ini proyek pribadi yang kukerjakan sedikit demi sedikit. Semoga bermanfaat untukmu.

## Tangkapan Layar

<table>
<tr>
<td width="50%" align="center"><img src="docs/screenshots/home.jpg" alt="Home"><br><sub>Home</sub></td>
<td width="50%" align="center"><img src="docs/screenshots/word.jpg" alt="Word Processor"><br><sub>Word Processor</sub></td>
</tr>
<tr>
<td width="50%" align="center"><img src="docs/screenshots/spreadsheet.jpg" alt="Spreadsheet"><br><sub>Spreadsheet</sub></td>
<td width="50%" align="center"><img src="docs/screenshots/presentation.jpg" alt="Presentation"><br><sub>Presentation</sub></td>
</tr>
<tr>
<td width="50%" align="center"><img src="docs/screenshots/pdf.jpg" alt="PDF Reader"><br><sub>PDF Reader</sub></td>
<td width="50%" align="center"><img src="docs/screenshots/zenref.jpg" alt="ZenRef"><br><sub>ZenRef</sub></td>
</tr>
<tr>
<td width="50%" align="center"><img src="docs/screenshots/zenmark.jpg" alt="ZenMark"><br><sub>ZenMark</sub></td>
<td width="50%" align="center"><img src="docs/screenshots/templates.jpg" alt="Templates"><br><sub>Templates</sub></td>
</tr>
</table>

## Mengapa ZenOffice

Menulis makalah, skripsi, atau catatan belajar di ponsel biasanya berarti berpindah-pindah antara pengolah kata, pembaca PDF, pengelola referensi, dan aplikasi catatan. ZenOffice menyatukan semuanya:

- **Menulis** di editor ONLYOFFICE yang sudah familier dan berjalan di perangkatmu.
- **Membaca dan menandai** PDF tanpa keluar dari aplikasi.
- **Mengutip** dari pengelola referensi bawaan yang mengikuti model data Zotero, dan bisa disinkronkan dengan zotero.org bila kamu mau.
- **Mencatat** dalam Markdown dengan tata letak ala Obsidian.
- **Bekerja dengan sumber Arab dan keislaman** lewat panel Maktabah Syamilah, Turath, Makteb, Bahits Qurani, dan Muthalaah, tepat di samping dokumenmu.

Dokumenmu tetap berada di perangkatmu. Internet hanya dipakai saat kamu meminta fitur online.

## Isi aplikasi

| Aplikasi | Fungsinya |
| --- | --- |
| Word Processor | Menulis dan mengedit dokumen teks |
| Spreadsheet | Tabel, rumus, dan grafik |
| Presentation | Slide dan bercerita secara visual |
| PDF Reader | Membaca, mencari, dan menandai PDF |
| ZenRef | Mengumpulkan referensi dan mengutipnya |
| ZenMark | Catatan Markdown ala Obsidian |

## Dokumen, spreadsheet, dan presentasi

Editornya dibangun di atas ONLYOFFICE dan berjalan di perangkatmu. ZenOffice menambahkan hal-hal yang dibutuhkan saat bekerja di ponsel:

- **Tab** untuk membuka beberapa berkas sekaligus dan berpindah di antaranya.
- **Menyimpan kembali ke berkas asli**, dengan Save As untuk dokumen baru dan ekspor ke format lain.
- **Salinan pemulihan.** Jika aplikasi tertutup sebelum kamu menyimpan, aplikasi menawarkan pemulihan pekerjaanmu saat dibuka lagi.
- **Simpan manual.** Autosave editor dimatikan, jadi berkasmu hanya berubah saat kamu menyimpan. Berkas asli tetap utuh sampai kamu memutuskan.
- **Lanjutkan dari terakhir.** Saat membuka kembali dokumen, kamu mendapat tawaran untuk melompat ke halaman yang terakhir kamu edit.
- **Sitasi dan daftar pustaka** di Word Processor: kelola sumber, sisipkan sitasi, pilih dari enam gaya, dan perbarui.
- **Teks dari berkas atau URL**, termasuk PDF.
- **Bagikan** dalam pilihan format, dan buka berkas kiriman aplikasi lain lewat “Open with” atau “Share”.

## PDF Reader

Editor PDF bawaan ONLYOFFICE dimatikan. ZenOffice memakai PDF Reader buatannya sendiri, yang dibangun di atas PDF.js dan pdf-lib.

- Zoom cubit dan ketuk dua kali, thumbnail halaman, dan pencarian teks.
- Pilih dan salin teks.
- Sorot, garis bawahi, dan coret, tersimpan langsung ke dalam PDF.
- Buat PDF kosong baru.

## ZenRef: pengelola referensimu

ZenRef adalah pengelola referensi yang dibuat agar tetap kompatibel dengan Zotero. Ia mengikuti jenis item, bidang, dan peran pencipta di Zotero, dan memformat sitasi dengan gaya CSL melalui citeproc. Jika kamu sudah mengenal Zotero, ZenRef akan terasa akrab. Jika belum, ZenRef tetap bisa dipakai sendiri.

### Kumpulkan

- Tambahkan item secara manual, lewat DOI atau ISBN, atau dari PDF yang memuatnya.
- Simpan dari browser dengan Zotero Connector.
- Impor RIS, BibTeX, dan CSL JSON.

### Atur

- Koleksi bersarang, tag, item terkait, catatan, dan Trash.
- Lampirkan berkas dan tautan web, pratinjau PDF, dan ganti nama lampiran berdasarkan metadatanya.
- Cari, urutkan, pilih kolom, dan edit banyak item sekaligus.

### Kutip dan bagikan

- Sisipkan sitasi dan catatan kaki ke dokumenmu dari panel ZenRef, lalu tambahkan daftar pustaka.
- Ganti gaya dan sitasi di dokumen ikut berubah.
- Create Bibliography, Quick Copy, RTF Scan, dan laporan.
- Ekspor ke CSL JSON, BibTeX, atau RIS.

### Sinkronisasi

Masuk ke Zotero untuk menyinkronkan pustaka, koleksi, catatan, dan item terkait dengan zotero.org, serta mengunggah lampiran PDF.

### Memakai Zotero Connector

1. Buka **Tools → Install Browser Connector** di ZenRef dan ikuti panduannya.
2. Gunakan browser Android yang mendukung ekstensi.
3. Biarkan ZenOffice tetap berjalan dengan tab ZenRef terbuka selama kamu menyimpan dari browser.

## ZenMark: catatan

Catatan Markdown yang ditenagai OpenMarkdown, dengan tata letak ala Obsidian dan disesuaikan untuk layar sentuh. Pakai untuk catatan belajar, kerangka, dan draf yang nanti bisa kamu pindahkan ke dokumen.

## Alat untuk studi Arab dan Islam

Alat-alat ini bekerja sebagai panel di dalam editor, sehingga kamu bisa mencari sesuatu dan memasukkannya ke tulisan tanpa berpindah aplikasi. Yang membaca perpustakaan online memerlukan koneksi internet.

> **Catatan bahasa:** panel Maktabah Syamilah, Bahits Qurani, Turath, dan Makteb saat ini tersedia dalam bahasa Indonesia saja. Panel ini belum mengikuti pengaturan bahasa aplikasi.

- **Maktabah Syamilah:** cari dan baca kitab, sisipkan kutipan beserta catatan kaki, dan simpan kitab ke ZenRef dengan transliterasi Latin (SKB 1987 secara bawaan, ALA-LC juga tersedia).
- **Turath** dan **Makteb:** cari dan baca dari lebih banyak perpustakaan online.
- **Bahits Qurani:** ayat, tafsir, kamus, tampilan mushaf, dan i‘rab.
- **Muthalaah:** simpan kartu belajar per topik, terjemahkan, lalu tuangkan ke dokumenmu lengkap dengan sitasi.

## Ekstra lainnya

- Plugin Mendeley dan ONLYOFFICE Plugin Manager.
- Seekor kucing. Sekadar iseng.

## Ruang kerjamu

- Home, Files, Starred, Templates, dan Trash. Berkas yang dihapus tetap di Trash selama 30 hari.
- Berkas terbaru dengan penyematan, tampilan daftar atau kisi, dan pencarian di folder dan subfolder.
- Enam tata letak beranda: Classic, Icon rail, Start page, Two columns, Bento, dan Desktop style.
- Zen Light, Zen Dark, atau ikuti sistem.
- Nama dan fotomu muncul di komentar dan header editor.
- 14 bahasa dengan dukungan kanan-ke-kiri: English, Bahasa Indonesia, 简体中文, 繁體中文, Bahasa Melayu, العربية, Español, Français, Deutsch, Português, Русский, 日本語, 한국어, dan Türkçe. Panel Maktabah Syamilah, Bahits Qurani, Turath, dan Makteb saat ini hanya berbahasa Indonesia.

## Keterbatasan saat ini

- **Membuka file CSV belum didukung.**
- **Cetak (print) belum didukung.**
- **Empat panel hanya berbahasa Indonesia:** Maktabah Syamilah, Bahits Qurani, Turath, dan Makteb. Bagian aplikasi lainnya tersedia dalam 14 bahasa.
- Editor PDF bawaan ONLYOFFICE dimatikan. Gunakan PDF Reader ZenOffice.
- Autosave editor dimatikan, jadi simpan pekerjaanmu.

## Instalasi

1. Unduh APK dari halaman **Releases** repositori ini.
2. Buka berkasnya dan izinkan instalasi dari sumber tersebut jika Android menanyakan.
3. Saat pertama kali dibuka, izinkan **All files access** (akses ke semua berkas) agar ZenOffice bisa membuka dan menyimpan berkasmu.

Membutuhkan Android 5.1 atau lebih baru. Selalu perbarui Android System WebView.

## Mulai cepat

1. **Buka atau buat berkas.** Dari Home atau Files, buka dokumen, spreadsheet, presentasi, atau PDF yang ada, atau buat yang baru dari Templates.
2. **Edit dan simpan.** Bekerja di editor, lalu simpan saat selesai. Berkasmu hanya berubah saat kamu menyimpan.
3. **Tambahkan referensimu.** Buka ZenRef, lalu tambahkan item lewat DOI, ISBN, PDF, atau manual. Impor RIS, BibTeX, atau CSL JSON jika kamu sudah punya pustaka.
4. **Kutip.** Di Word Processor, sisipkan sitasi dari panel ZenRef, pilih gaya, dan tambahkan daftar pustaka.
5. **Sesuaikan.** Pilih tema, tata letak beranda, dan bahasa di pengaturan ruang kerjamu.

## Alur kerja riset yang umum

Salah satu cara menggabungkan semua bagiannya:

1. Kumpulkan sumber di ZenRef: lewat DOI atau ISBN, dari PDF, dari browser dengan Zotero Connector, atau dengan mengimpor berkas.
2. Baca PDF di PDF Reader dan sorot bagian penting. Tandanya tersimpan di dalam PDF.
3. Catat gagasan di ZenMark.
4. Untuk sumber Arab, cari di Maktabah Syamilah, Turath, atau Makteb, sisipkan kutipan beserta catatan kakinya, atau simpan kitabnya ke ZenRef. Simpan kartu topik di Muthalaah dan tuangkan ke draf beserta sitasinya.
5. Menulislah di Word Processor, sisipkan sitasi dari panel ZenRef, dan tambahkan daftar pustaka.
6. Ganti gaya sitasi jika jurnal atau kampusmu meminta gaya lain, dan sitasi ikut berubah.
7. Ekspor atau bagikan hasilnya dalam format yang kamu perlukan.

## Data dan privasi

- Dokumen diedit di perangkatmu.
- Berkasmu berada di `Documents/ZenOffice` atau di mana pun kamu membukanya.
- Pustaka ZenRef adalah berkas `zenref-library.json` di `Documents/ZenOffice`. Salin berkas itu untuk mencadangkan referensimu.
- Internet dipakai saat kamu meminta fitur online, seperti sinkronisasi Zotero, pencarian DOI atau ISBN, perpustakaan online, terjemahan, dan plugin. Layanan tersebut menerima apa yang kamu kirim dan memiliki ketentuan privasinya sendiri.

## FAQ dan pemecahan masalah

**Kenapa berkasku tidak berubah setelah diedit?**
Autosave editor dimatikan. Simpan berkas untuk menulis perubahan kembali.

**Aplikasi tertutup sebelum aku menyimpan. Apakah pekerjaanku hilang?**
Kemungkinan besar tidak. ZenOffice menyimpan salinan pemulihan dan menawarkan pemulihan saat aplikasi dibuka lagi.

**ZenOffice tidak bisa membuka atau menyimpan berkasku.**
Pastikan **All files access** sudah diizinkan untuk ZenOffice di pengaturan Android.

**Editor tampil rusak atau tidak mau dimuat.**
Perbarui Android System WebView.

**Bagaimana cara mencadangkan referensiku?**
Salin `zenref-library.json` dari `Documents/ZenOffice`. Kamu juga bisa menyinkronkan dengan zotero.org, atau mengekspor ke CSL JSON, BibTeX, atau RIS.

**Zotero Connector tidak menyimpan ke ZenRef.**
Pastikan kamu memakai browser Android yang mendukung ekstensi, ZenOffice sedang berjalan, dan tab ZenRef terbuka.

**Apakah ZenOffice bisa dipakai offline?**
Pengeditan dokumen berlangsung di perangkatmu. Fitur yang mencari secara online, seperti sinkronisasi Zotero, pencarian DOI atau ISBN, perpustakaan online, terjemahan, dan plugin, memerlukan koneksi.

**Panel Maktabah Syamilah, Bahits Qurani, Turath, atau Makteb berbahasa Indonesia.**
Memang begitu untuk saat ini. Keempat panel ini belum diterjemahkan ke 14 bahasa aplikasi.

**Bisakah aku mencetak?**
Belum. Fitur cetak belum didukung. Kamu bisa mengekspor atau membagikan berkasmu, lalu mencetaknya dari aplikasi lain.

**Apakah ZenRef sama dengan Zotero?**
Bukan. ZenRef mengikuti model data Zotero dan bisa disinkronkan dengan zotero.org, tetapi ZenRef proyek yang independen.

**Bagaimana cara memberi masukan atau melaporkan bug?**
Buka issue di repositori ini.

## Membangun aplikasi web

```sh
npm install
npm run build
```

Aset editor yang dibundel berukuran besar, jadi proses clone memakan waktu. Perintah ini hanya membangun aplikasi web, bukan paket Android.

## Kredit

ZenOffice berdiri di atas karya orang lain. Terima kasih.

- [onlyoffice-web-local](https://github.com/sweetwisdom/onlyoffice-web-local) oleh sweetwisdom, proyek tempat ZenOffice bermula
- [ONLYOFFICE](https://www.onlyoffice.com), editornya
- [se-office](https://github.com/Qihoo360/se-office), sumber SDK web editor
- [onlyoffice-x2t-wasm](https://github.com/cryptpad/onlyoffice-x2t-wasm) oleh CryptPad, konversi berkas
- [Zotero](https://www.zotero.org), yang model datanya diikuti ZenRef
- [OpenMarkdown](https://openmarkdown.ai/), jantung ZenMark
- [PDF.js](https://mozilla.github.io/pdf.js/) dan [pdf-lib](https://pdf-lib.js.org), untuk PDF Reader

## Dukungan

Jika ZenOffice membantumu, kamu bisa [mendukung pengembangannya di Saweria](https://saweria.co/zenoffice).

## Lisensi

AGPL-3.0. Komponen pihak ketiga tetap memakai lisensinya masing-masing.

Zotero adalah merek dagang terdaftar milik Corporation for Digital Scholarship. ZenRef dan ZenOffice adalah proyek independen, tidak berafiliasi dengan dan tidak didukung oleh Zotero, ONLYOFFICE, Mendeley, atau Obsidian.
