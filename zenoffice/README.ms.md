# ZenOffice

**Satu ruang kerja di Android untuk dokumen, hamparan, pembentangan, PDF, rujukan dan nota.**

[English](README.md) · [Bahasa Indonesia](README.id.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [Bahasa Melayu](README.ms.md) · [العربية](README.ar.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Türkçe](README.tr.md)

ZenOffice menggabungkan editor ONLYOFFICE, pengurus rujukan yang serasi dengan Zotero dan buku nota Markdown dalam satu aplikasi, dengan alat tambahan untuk mereka yang menulis menggunakan sumber Arab dan Islam.

Ini projek individu yang saya bangunkan sedikit demi sedikit. Semoga ia berguna untuk anda.

## Tangkapan Skrin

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

Menulis kertas kerja, tesis atau nota belajar di telefon biasanya bermakna berpindah-randah antara pemproses perkataan, pembaca PDF, pengurus rujukan dan aplikasi nota. ZenOffice menyatukan semuanya:

- **Menulis** dalam editor ONLYOFFICE yang biasa anda gunakan, berjalan terus pada peranti anda.
- **Membaca dan menanda** PDF tanpa meninggalkan aplikasi.
- **Memetik** daripada pengurus rujukan terbina dalam yang mengikut model data Zotero, dan boleh disegerakkan dengan zotero.org jika anda mahu.
- **Mencatat nota** dalam Markdown dengan reka letak gaya Obsidian.
- **Bekerja dengan sumber Arab dan Islam** melalui panel Maktabah Syamilah, Turath, Makteb, Bahits Qurani dan Muthalaah, betul-betul di sebelah dokumen anda.

Dokumen anda kekal pada peranti anda. Internet hanya digunakan apabila anda meminta ciri dalam talian.

## Apa yang ada di dalamnya

| Aplikasi | Fungsinya |
| --- | --- |
| Word Processor | Menulis dan menyunting dokumen teks |
| Spreadsheet | Jadual, formula dan carta |
| Presentation | Slaid dan penceritaan visual |
| PDF Reader | Membaca, mencari dan menanda PDF |
| ZenRef | Mengumpul rujukan dan memetiknya |
| ZenMark | Nota Markdown gaya Obsidian |

## Dokumen, hamparan dan pembentangan

Editor dibina di atas ONLYOFFICE dan berjalan pada peranti anda. ZenOffice menambah perkara yang diperlukan untuk kerja di telefon:

- **Tab** untuk membuka beberapa fail sekali gus dan beralih antaranya.
- **Menyimpan semula ke fail asal**, dengan Save As untuk dokumen baharu dan eksport ke format lain.
- **Salinan pemulihan.** Jika aplikasi tertutup sebelum anda menyimpan, ia menawarkan pemulihan kerja anda pada kali berikutnya.
- **Simpanan manual.** Autosimpan editor dimatikan, jadi fail anda hanya berubah apabila anda menyimpan. Fail asal kekal utuh sehingga anda membuat keputusan.
- **Sambung dari tempat terakhir.** Apabila membuka semula dokumen, anda akan ditawarkan untuk terus ke halaman yang terakhir anda sunting.
- **Petikan dan bibliografi** dalam Word Processor: urus sumber, sisipkan petikan, pilih daripada enam gaya dan kemas kininya.
- **Teks daripada fail atau URL**, termasuk PDF.
- **Kongsi** dalam pilihan format, dan buka fail yang dihantar daripada aplikasi lain melalui “Open with” atau “Share”.

## PDF Reader

Penyunting PDF terbina dalam ONLYOFFICE dimatikan. ZenOffice menggunakan PDF Reader buatannya sendiri, dibina di atas PDF.js dan pdf-lib.

- Zum cubit dan ketik dua kali, lakaran kecil halaman dan carian teks.
- Pilih dan salin teks.
- Serlah, garis bawah dan garis lorek, disimpan terus ke dalam PDF.
- Cipta PDF kosong baharu.

## ZenRef: pengurus rujukan anda

ZenRef ialah pengurus rujukan yang dibina supaya kekal serasi dengan Zotero. Ia mengikut jenis item, medan dan peranan pencipta Zotero, dan memformat petikan dengan gaya CSL melalui citeproc. Jika anda sudah biasa dengan Zotero, ZenRef akan terasa biasa. Jika belum, ZenRef tetap boleh digunakan secara bersendirian.

### Kumpul

- Tambah item secara manual, melalui DOI atau ISBN, atau daripada PDF yang mengandunginya.
- Simpan daripada pelayar anda dengan Zotero Connector.
- Import RIS, BibTeX dan CSL JSON.

### Susun

- Koleksi bersarang, teg, item berkaitan, nota dan Trash.
- Lampirkan fail dan pautan web, pratonton PDF dan namakan semula lampiran berdasarkan metadatanya.
- Cari, isih, pilih lajur dan sunting banyak item sekali gus.

### Petik dan kongsi

- Sisipkan petikan dan nota kaki ke dalam dokumen anda daripada panel ZenRef, kemudian tambah bibliografi.
- Tukar gaya dan petikan dalam dokumen turut berubah.
- Create Bibliography, Quick Copy, RTF Scan dan laporan.
- Eksport ke CSL JSON, BibTeX atau RIS.

### Segerak

Log masuk ke Zotero untuk menyegerakkan pustaka, koleksi, nota dan item berkaitan anda dengan zotero.org, serta memuat naik lampiran PDF.

### Menggunakan Zotero Connector

1. Buka **Tools → Install Browser Connector** dalam ZenRef dan ikut panduannya.
2. Gunakan pelayar Android yang menyokong sambungan (extension).
3. Biarkan ZenOffice berjalan dengan tab ZenRef terbuka semasa anda menyimpan daripada pelayar.

## ZenMark: nota

Nota Markdown yang dikuasakan oleh OpenMarkdown, dengan reka letak gaya Obsidian dan disesuaikan untuk sentuhan. Gunakannya untuk nota belajar, kerangka dan draf yang kemudian boleh anda alihkan ke dokumen.

## Alat untuk pengajian Arab dan Islam

Alat ini berfungsi sebagai panel di dalam editor, supaya anda boleh mencari sesuatu dan memasukkannya ke dalam teks tanpa bertukar aplikasi. Alat yang membaca perpustakaan dalam talian memerlukan sambungan internet.

> **Nota bahasa:** panel Maktabah Syamilah, Bahits Qurani, Turath dan Makteb buat masa ini hanya tersedia dalam bahasa Indonesia. Panel ini belum mengikut tetapan bahasa aplikasi.

- **Maktabah Syamilah:** cari dan baca kitab, sisipkan petikan berserta nota kaki, dan simpan kitab ke ZenRef dengan transliterasi Latin (SKB 1987 secara lalai, ALA-LC juga tersedia).
- **Turath** dan **Makteb:** cari dan baca daripada lebih banyak perpustakaan dalam talian.
- **Bahits Qurani:** ayat, tafsir, kamus, paparan mushaf dan i‘rab.
- **Muthalaah:** simpan kad belajar mengikut topik, terjemahkannya dan curahkan ke dalam dokumen anda berserta petikan.

## Ekstra lain

- Pemalam Mendeley dan ONLYOFFICE Plugin Manager.
- Seekor kucing. Sekadar suka-suka.

## Ruang kerja anda

- Home, Files, Starred, Templates dan Trash. Fail yang dipadam kekal dalam Trash selama 30 hari.
- Fail terkini dengan pin, paparan senarai atau grid, dan carian merentasi folder dan subfolder.
- Enam reka letak laman utama: Classic, Icon rail, Start page, Two columns, Bento dan Desktop style.
- Zen Light, Zen Dark atau ikut sistem.
- Nama dan foto anda muncul dalam komen dan pengepala editor.
- 14 bahasa, dengan sokongan kanan-ke-kiri: English, Bahasa Indonesia, 简体中文, 繁體中文, Bahasa Melayu, العربية, Español, Français, Deutsch, Português, Русский, 日本語, 한국어 dan Türkçe. Panel Maktabah Syamilah, Bahits Qurani, Turath dan Makteb buat masa ini hanya dalam bahasa Indonesia.

## Had semasa

- **Membuka fail CSV belum disokong.**
- **Cetakan (print) belum disokong.**
- **Empat panel hanya dalam bahasa Indonesia:** Maktabah Syamilah, Bahits Qurani, Turath dan Makteb. Bahagian aplikasi yang lain tersedia dalam 14 bahasa.
- Penyunting PDF terbina dalam ONLYOFFICE dimatikan. Gunakan PDF Reader ZenOffice.
- Autosimpan editor dimatikan, jadi simpan kerja anda.

## Pemasangan

1. Muat turun APK daripada halaman **Releases** repositori ini.
2. Buka fail itu dan benarkan pemasangan daripada sumber tersebut jika Android bertanya.
3. Pada pelancaran pertama, benarkan **All files access** (akses semua fail) supaya ZenOffice boleh membuka dan menyimpan fail anda.

Memerlukan Android 5.1 atau lebih baharu. Pastikan Android System WebView sentiasa dikemas kini.

## Bermula

1. **Buka atau cipta fail.** Daripada Home atau Files, buka dokumen, hamparan, pembentangan atau PDF sedia ada, atau cipta yang baharu daripada Templates.
2. **Sunting dan simpan.** Bekerja dalam editor, kemudian simpan apabila selesai. Fail anda hanya berubah apabila anda menyimpan.
3. **Tambah rujukan anda.** Buka ZenRef, kemudian tambah item melalui DOI, ISBN, PDF atau secara manual. Import RIS, BibTeX atau CSL JSON jika anda sudah mempunyai pustaka.
4. **Petik.** Dalam Word Processor, sisipkan petikan daripada panel ZenRef, pilih gaya dan tambah bibliografi.
5. **Peribadikan.** Pilih tema, reka letak laman utama dan bahasa dalam tetapan ruang kerja anda.

## Aliran kerja penyelidikan biasa

Satu cara untuk menggabungkan semua bahagian:

1. Kumpul sumber dalam ZenRef: melalui DOI atau ISBN, daripada PDF, daripada pelayar dengan Zotero Connector, atau dengan mengimport fail.
2. Baca PDF dalam PDF Reader dan serlahkan bahagian penting. Tanda itu disimpan dalam PDF.
3. Catat idea dalam ZenMark.
4. Untuk sumber Arab, cari dalam Maktabah Syamilah, Turath atau Makteb, sisipkan petikan berserta nota kakinya, atau simpan kitab ke ZenRef. Simpan kad topik dalam Muthalaah dan curahkan ke dalam draf anda berserta petikan.
5. Tulis dalam Word Processor, sisipkan petikan daripada panel ZenRef dan tambah bibliografi.
6. Tukar gaya petikan jika jurnal atau institusi anda meminta gaya lain, dan petikan akan turut berubah.
7. Eksport atau kongsi hasilnya dalam format yang anda perlukan.

## Data dan privasi

- Dokumen disunting pada peranti anda.
- Fail anda berada di `Documents/ZenOffice` atau di mana-mana tempat anda membukanya.
- Pustaka ZenRef ialah fail `zenref-library.json` dalam `Documents/ZenOffice`. Salin fail itu untuk membuat sandaran rujukan anda.
- Internet digunakan apabila anda meminta ciri dalam talian, seperti segerak Zotero, carian DOI atau ISBN, perpustakaan dalam talian, terjemahan dan pemalam. Perkhidmatan tersebut menerima apa yang anda hantar dan mempunyai terma privasi mereka sendiri.

## Soalan lazim dan penyelesaian masalah

**Mengapa fail saya tidak berubah selepas saya sunting?**
Autosimpan editor dimatikan. Simpan fail untuk menulis semula perubahan.

**Aplikasi tertutup sebelum saya sempat menyimpan. Adakah kerja saya hilang?**
Kemungkinan besar tidak. ZenOffice menyimpan salinan pemulihan dan menawarkan pemulihan kerja anda apabila aplikasi dibuka semula.

**ZenOffice tidak dapat membuka atau menyimpan fail saya.**
Semak bahawa **All files access** dibenarkan untuk ZenOffice dalam tetapan Android.

**Editor kelihatan rosak atau tidak mahu dimuatkan.**
Kemas kini Android System WebView.

**Bagaimana hendak membuat sandaran rujukan saya?**
Salin `zenref-library.json` daripada `Documents/ZenOffice`. Anda juga boleh menyegerak dengan zotero.org, atau mengeksport ke CSL JSON, BibTeX atau RIS.

**Zotero Connector tidak menyimpan ke ZenRef.**
Pastikan anda menggunakan pelayar Android yang menyokong sambungan, ZenOffice sedang berjalan dan tab ZenRef terbuka.

**Adakah ZenOffice berfungsi tanpa talian?**
Penyuntingan dokumen berlaku pada peranti anda. Ciri yang mencari secara dalam talian, seperti segerak Zotero, carian DOI atau ISBN, perpustakaan dalam talian, terjemahan dan pemalam, memerlukan sambungan.

**Panel Maktabah Syamilah, Bahits Qurani, Turath atau Makteb dalam bahasa Indonesia.**
Ya, itu dijangka buat masa ini. Keempat-empat panel ini belum diterjemahkan ke dalam 14 bahasa aplikasi.

**Bolehkah saya mencetak?**
Belum. Pencetakan belum disokong. Anda boleh mengeksport atau berkongsi fail anda, kemudian mencetaknya daripada aplikasi lain.

**Adakah ZenRef sama dengan Zotero?**
Tidak. ZenRef mengikut model data Zotero dan boleh disegerakkan dengan zotero.org, tetapi ia projek yang bebas.

**Bagaimana hendak memberi maklum balas atau melaporkan pepijat?**
Buka isu (issue) dalam repositori ini.

## Bina aplikasi web

```sh
npm install
npm run build
```

Aset editor yang dibundel bersaiz besar, jadi proses clone mengambil masa. Arahan ini hanya membina aplikasi web, bukan pakej Android.

## Penghargaan

ZenOffice berdiri di atas hasil kerja orang lain. Terima kasih.

- [onlyoffice-web-local](https://github.com/sweetwisdom/onlyoffice-web-local) oleh sweetwisdom, projek tempat ZenOffice bermula
- [ONLYOFFICE](https://www.onlyoffice.com), editornya
- [se-office](https://github.com/Qihoo360/se-office), sumber SDK web editor
- [onlyoffice-x2t-wasm](https://github.com/cryptpad/onlyoffice-x2t-wasm) oleh CryptPad, penukaran fail
- [Zotero](https://www.zotero.org), yang model datanya diikuti ZenRef
- [OpenMarkdown](https://openmarkdown.ai/), nadi ZenMark
- [PDF.js](https://mozilla.github.io/pdf.js/) dan [pdf-lib](https://pdf-lib.js.org), untuk PDF Reader

## Sokongan

Jika ZenOffice membantu anda, anda boleh [menyokong pembangunannya di Saweria](https://saweria.co/zenoffice).

## Lesen

AGPL-3.0. Komponen pihak ketiga mengekalkan lesen masing-masing.

Zotero ialah tanda dagangan berdaftar Corporation for Digital Scholarship. ZenRef dan ZenOffice ialah projek bebas, tidak bergabung dengan atau disokong oleh Zotero, ONLYOFFICE, Mendeley atau Obsidian.
