# ZenOffice

**Android 上的一站式工作空間：文件、試算表、簡報、PDF、參考文獻與筆記。**

[English](README.md) · [Bahasa Indonesia](README.id.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [Bahasa Melayu](README.ms.md) · [العربية](README.ar.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Türkçe](README.tr.md)

ZenOffice 把 ONLYOFFICE 編輯器、相容 Zotero 的文獻管理工具與 Markdown 筆記本整合在同一個應用程式中，並為使用阿拉伯語與伊斯蘭文獻寫作的人提供額外工具。

這是我一個人一點一點做出來的專案。希望它對你有幫助。

## 螢幕截圖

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

## 為什麼選擇 ZenOffice

在手機上寫論文、畢業專題或學習筆記，通常得在文書處理器、PDF 閱讀器、文獻管理工具與筆記應用程式之間來回切換。ZenOffice 把這些都放在同一個地方：

- **寫作**：使用熟悉的 ONLYOFFICE 編輯器，在你的裝置上執行。
- **閱讀與標註**：不必離開應用程式就能處理 PDF。
- **引用**：使用內建文獻管理工具，遵循 Zotero 的資料模型，需要時可與 zotero.org 同步。
- **記筆記**：使用 Markdown，採用 Obsidian 風格的版面。
- **處理阿拉伯語與伊斯蘭文獻**：Maktabah Syamilah、Turath、Makteb、Bahits Qurani 與 Muthalaah 面板就在文件旁邊。

你的文件保留在你的裝置上。只有在你使用線上功能時才會連上網路。

## 應用程式組成

| 應用程式 | 功能 |
| --- | --- |
| Word Processor | 撰寫與編輯文字文件 |
| Spreadsheet | 表格、公式與圖表 |
| Presentation | 投影片與視覺化敘事 |
| PDF Reader | 閱讀、搜尋與標註 PDF |
| ZenRef | 收集參考文獻並加以引用 |
| ZenMark | Obsidian 風格的 Markdown 筆記 |

## 文件、試算表與簡報

編輯器以 ONLYOFFICE 為基礎，在你的裝置上執行。ZenOffice 加入了手機工作流程所需的功能：

- **分頁**：同時開啟多個檔案並在其間切換。
- **儲存回原始檔案**：新文件可使用 Save As，也能匯出成其他格式。
- **復原副本**：如果應用程式在你儲存之前關閉，下次開啟時會提示復原你的工作。
- **手動儲存**：編輯器的自動儲存已關閉，只有在你儲存時檔案才會改變。在你決定之前，原始檔案保持不動。
- **從上次中斷處繼續**：重新開啟文件時，會提示你跳到上次編輯的頁面。
- **引文與參考書目**（Word Processor）：管理來源、插入引文、從六種樣式中選擇並更新。
- **從檔案或 URL 取得文字**，包括 PDF。
- **分享**：可選擇多種格式，也能透過「Open with」或「Share」開啟其他應用程式傳來的檔案。

## PDF Reader

ONLYOFFICE 內建的 PDF 編輯器已關閉。ZenOffice 改用自己開發的 PDF Reader，以 PDF.js 與 pdf-lib 建構。

- 雙指縮放與連點兩下縮放、頁面縮圖與文字搜尋。
- 選取並複製文字。
- 螢光標示、底線與刪除線，直接儲存到 PDF 中。
- 建立新的空白 PDF。

## ZenRef：你的文獻管理工具

ZenRef 是一款刻意與 Zotero 保持相容的文獻管理工具。它遵循 Zotero 的項目類型、欄位與創作者角色，並透過 citeproc 以 CSL 樣式格式化引文。如果你已經熟悉 Zotero，ZenRef 會讓你感到親切；如果不熟悉，它也能獨立使用。

### 收集

- 手動新增項目、透過 DOI 或 ISBN 新增，或從含有它們的 PDF 新增。
- 使用 Zotero Connector 從瀏覽器儲存。
- 匯入 RIS、BibTeX 與 CSL JSON。

### 整理

- 巢狀收藏集、標籤、相關項目、筆記與垃圾桶（Trash）。
- 附加檔案與網頁連結、預覽 PDF，並依據中繼資料重新命名附件。
- 搜尋、排序、選擇欄位，並一次編輯多個項目。

### 引用與分享

- 從 ZenRef 面板把引文與註腳插入文件，再加入參考書目。
- 切換樣式後，文件中的引文會隨之更新。
- Create Bibliography、Quick Copy、RTF Scan 與報告。
- 匯出為 CSL JSON、BibTeX 或 RIS。

### 同步

登入 Zotero，即可與 zotero.org 同步你的文獻庫、收藏集、筆記與相關項目，並上傳 PDF 附件。

### 使用 Zotero Connector

1. 在 ZenRef 中開啟 **Tools → Install Browser Connector**，並依照指南操作。
2. 使用支援擴充功能的 Android 瀏覽器。
3. 從瀏覽器儲存時，請讓 ZenOffice 保持執行，並開啟 ZenRef 分頁。

## ZenMark：筆記

由 OpenMarkdown 驅動的 Markdown 筆記，採用 Obsidian 風格的版面，並針對觸控操作調整。可用於學習筆記、大綱與草稿，之後再移入文件。

## 阿拉伯語與伊斯蘭研究工具

這些工具以面板的形式出現在編輯器內，你不必切換應用程式就能查詢內容並放進文中。讀取線上圖書館的工具需要網路連線。

> **語言說明：** Maktabah Syamilah、Bahits Qurani、Turath 與 Makteb 面板目前僅提供印尼語，尚未跟隨應用程式的語言設定。

- **Maktabah Syamilah：** 搜尋與閱讀書籍，插入附註腳的段落，並將書籍連同拉丁字母轉寫儲存到 ZenRef（預設為 SKB 1987，也可選 ALA-LC）。
- **Turath** 與 **Makteb：** 搜尋並閱讀更多線上圖書館的內容。
- **Bahits Qurani：** 經文、經注（tafsir）、辭典、mushaf 檢視與 i‘rab（語法解析）。
- **Muthalaah：** 依主題保存學習卡片，翻譯後連同引文一併寫入文件。

## 其他附加功能

- Mendeley 外掛與 ONLYOFFICE Plugin Manager。
- 一隻貓。純粹好玩。

## 你的工作空間

- Home、Files、Starred、Templates 與 Trash。刪除的檔案會在垃圾桶保留 30 天。
- 最近使用的檔案支援釘選、清單或格狀檢視，並可在資料夾與子資料夾中搜尋。
- 六種首頁版面：Classic、Icon rail、Start page、Two columns、Bento 與 Desktop style。
- Zen Light、Zen Dark，或跟隨系統。
- 你的名稱與大頭貼會顯示在註解與編輯器標頭中。
- 14 種語言，支援由右至左的文字：English、Bahasa Indonesia、简体中文、繁體中文、Bahasa Melayu、العربية、Español、Français、Deutsch、Português、Русский、日本語、한국어 與 Türkçe。Maktabah Syamilah、Bahits Qurani、Turath 與 Makteb 面板目前僅提供印尼語。

## 已知限制

- **尚不支援開啟 CSV 檔案。**
- **目前不支援列印。**
- **四個面板僅提供印尼語：** Maktabah Syamilah、Bahits Qurani、Turath 與 Makteb。應用程式其餘部分提供 14 種語言。
- ONLYOFFICE 內建的 PDF 編輯器已關閉。請使用 ZenOffice 的 PDF Reader。
- 編輯器的自動儲存已關閉，請記得儲存你的工作。

## 安裝

1. 從本儲存庫的 **Releases** 頁面下載 APK。
2. 開啟後，如果 Android 詢問，請允許從該來源安裝。
3. 首次啟動時，請允許 **All files access**（所有檔案存取權），這樣 ZenOffice 才能開啟與儲存你的檔案。

需要 Android 5.1 或更新版本。請讓 Android System WebView 保持在最新版本。

## 快速上手

1. **開啟或建立檔案。** 在 Home 或 Files 中開啟現有的文件、試算表、簡報或 PDF，或從 Templates 建立新檔案。
2. **編輯並儲存。** 在編輯器中工作，完成後儲存。只有儲存時你的檔案才會改變。
3. **加入參考文獻。** 開啟 ZenRef，透過 DOI、ISBN、PDF 或手動新增項目。如果你已有文獻庫，可匯入 RIS、BibTeX 或 CSL JSON。
4. **引用。** 在 Word Processor 中，從 ZenRef 面板插入引文，選擇樣式並加入參考書目。
5. **個人化。** 在工作空間設定中選擇佈景主題、首頁版面與語言。

## 典型的研究工作流程

以下是各部分搭配使用的一種方式：

1. 在 ZenRef 中收集文獻：透過 DOI 或 ISBN、從 PDF、使用 Zotero Connector 從瀏覽器儲存，或匯入檔案。
2. 在 PDF Reader 中閱讀 PDF 並標示重點。標註會儲存在 PDF 中。
3. 在 ZenMark 中記下想法。
4. 對於阿拉伯語文獻，在 Maktabah Syamilah、Turath 或 Makteb 中搜尋，插入附註腳的段落，或把書籍儲存到 ZenRef。在 Muthalaah 中依主題保存卡片，並連同引文寫入草稿。
5. 在 Word Processor 中寫作，從 ZenRef 面板插入引文，並加入參考書目。
6. 如果期刊或學校要求其他樣式，切換引文樣式，引文會隨之更新。
7. 以你需要的格式匯出或分享成果。

## 資料與隱私

- 文件在你的裝置上編輯。
- 你的檔案位於 `Documents/ZenOffice`，或你開啟它們的位置。
- ZenRef 文獻庫是 `Documents/ZenOffice` 中的 `zenref-library.json` 檔案。複製它即可備份你的參考文獻。
- 只有在你使用線上功能時才會連上網路，例如 Zotero 同步、DOI 或 ISBN 查詢、線上圖書館、翻譯與外掛。這些服務會收到你傳送的內容，並有各自的隱私條款。

## 常見問題與疑難排解

**為什麼我編輯後檔案沒有改變？**
編輯器的自動儲存已關閉。請儲存檔案，變更才會寫回。

**應用程式在我儲存之前關閉了，我的工作會不見嗎？**
很可能不會。ZenOffice 會保留復原副本，並在下次開啟應用程式時提示復原。

**ZenOffice 無法開啟或儲存我的檔案。**
請確認已在 Android 設定中為 ZenOffice 允許 **All files access**。

**編輯器顯示異常或無法載入。**
請更新 Android System WebView。

**如何備份我的參考文獻？**
從 `Documents/ZenOffice` 複製 `zenref-library.json`。你也可以與 zotero.org 同步，或匯出為 CSL JSON、BibTeX 或 RIS。

**Zotero Connector 無法儲存到 ZenRef。**
請確認你使用的是支援擴充功能的 Android 瀏覽器、ZenOffice 正在執行，且 ZenRef 分頁已開啟。

**ZenOffice 可以離線使用嗎？**
文件編輯在你的裝置上進行。需要線上查詢的功能，例如 Zotero 同步、DOI 或 ISBN 查詢、線上圖書館、翻譯與外掛，需要網路連線。

**Maktabah Syamilah、Bahits Qurani、Turath 或 Makteb 面板是印尼語。**
目前確實如此。這四個面板尚未翻譯成應用程式支援的 14 種語言。

**可以列印嗎？**
目前不行，尚不支援列印。你可以匯出或分享檔案，再用其他應用程式列印。

**ZenRef 就是 Zotero 嗎？**
不是。ZenRef 遵循 Zotero 的資料模型，並可與 zotero.org 同步，但它是獨立的專案。

**如何提供意見或回報錯誤？**
請在本儲存庫開啟 issue。

## 建置 Web 應用程式

```sh
npm install
npm run build
```

打包的編輯器資源很大，所以複製（clone）需要一些時間。這些指令只會建置 Web 應用程式，不會建置 Android 安裝包。

## 致謝

ZenOffice 站在他人工作的肩膀上。謝謝你們。

- [onlyoffice-web-local](https://github.com/sweetwisdom/onlyoffice-web-local)，作者 sweetwisdom，ZenOffice 的起點專案
- [ONLYOFFICE](https://www.onlyoffice.com)，編輯器
- [se-office](https://github.com/Qihoo360/se-office)，編輯器 Web SDK 的來源
- [onlyoffice-x2t-wasm](https://github.com/cryptpad/onlyoffice-x2t-wasm)，作者 CryptPad，檔案轉換
- [Zotero](https://www.zotero.org)，ZenRef 遵循其資料模型
- [OpenMarkdown](https://openmarkdown.ai/)，ZenMark 的核心
- [PDF.js](https://mozilla.github.io/pdf.js/) 與 [pdf-lib](https://pdf-lib.js.org)，用於 PDF Reader

## 支持

如果 ZenOffice 對你有幫助，歡迎[在 Saweria 上支持它的開發](https://saweria.co/zenoffice)。

## 授權

AGPL-3.0。第三方元件保留各自的授權。

Zotero 是 Corporation for Digital Scholarship 的註冊商標。ZenRef 與 ZenOffice 是獨立專案，與 Zotero、ONLYOFFICE、Mendeley 或 Obsidian 沒有隸屬關係，也未獲得它們的認可。
