# ZenOffice

**Android 上のワンストップ・ワークスペース。ドキュメント、スプレッドシート、プレゼンテーション、PDF、参考文献、ノートをひとつに。**

[English](README.md) · [Bahasa Indonesia](README.id.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [Bahasa Melayu](README.ms.md) · [العربية](README.ar.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Türkçe](README.tr.md)

ZenOffice は、ONLYOFFICE エディタ、Zotero 互換の文献管理ツール、Markdown ノートをひとつのアプリにまとめました。アラビア語やイスラーム関連の資料を使って執筆する人のための追加ツールも備えています。

個人で少しずつ作っているプロジェクトです。お役に立てば幸いです。

## スクリーンショット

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

## ZenOffice を選ぶ理由

スマートフォンでレポートや論文、学習ノートを書くとき、ワープロ、PDF ビューア、文献管理ツール、ノートアプリの間を行き来することになりがちです。ZenOffice ならそのすべてがひとつの場所にそろいます。

- **書く**：使い慣れた ONLYOFFICE エディタが端末上で動きます。
- **読んで印を付ける**：アプリを離れずに PDF を扱えます。
- **引用する**：Zotero のデータモデルに沿った内蔵の文献管理ツールから引用でき、必要なら zotero.org と同期できます。
- **メモを取る**：Obsidian 風のレイアウトで Markdown ノートを書けます。
- **アラビア語・イスラーム関連の資料を扱う**：Maktabah Syamilah、Turath、Makteb、Bahits Qurani、Muthalaah の各パネルを、ドキュメントのすぐ横で使えます。

ドキュメントは端末内に保存されます。インターネットは、オンライン機能を使うときだけ利用されます。

## アプリの構成

| アプリ | できること |
| --- | --- |
| Word Processor | テキストドキュメントの作成と編集 |
| Spreadsheet | 表、数式、グラフ |
| Presentation | スライドとビジュアルなストーリーテリング |
| PDF Reader | PDF の閲覧、検索、マークアップ |
| ZenRef | 参考文献の収集と引用 |
| ZenMark | Obsidian 風の Markdown ノート |

## ドキュメント、スプレッドシート、プレゼンテーション

エディタは ONLYOFFICE をベースにしており、端末上で動作します。ZenOffice は、スマートフォンでの作業に必要な機能を追加しています。

- **タブ**：複数のファイルを開いたまま切り替えられます。
- **元のファイルへの上書き保存**：新規ドキュメントには Save As、ほかの形式へはエクスポートが使えます。
- **復元用コピー**：保存前にアプリが終了しても、次回起動時に作業内容の復元を提案します。
- **手動保存**：エディタの自動保存はオフです。保存したときだけファイルが変わるので、あなたが決めるまで元のファイルはそのままです。
- **前回の続きから**：ドキュメントを開き直すと、最後に編集したページへ移動するかどうかを尋ねます。
- **引用と参考文献リスト**（Word Processor）：資料の管理、引用の挿入、6 種類のスタイルからの選択と更新ができます。
- **ファイルや URL からのテキスト取得**（PDF を含む）。
- **共有**：さまざまな形式で共有でき、ほかのアプリから「Open with」や「Share」で送られたファイルも開けます。

## PDF Reader

ONLYOFFICE 内蔵の PDF エディタはオフにしてあります。代わりに、PDF.js と pdf-lib をベースにした ZenOffice 独自の PDF Reader を使います。

- ピンチとダブルタップによるズーム、ページのサムネイル、テキスト検索。
- テキストの選択とコピー。
- ハイライト、下線、取り消し線を PDF に保存。
- 新しい空白の PDF の作成。

## ZenRef：あなたの文献管理ツール

ZenRef は Zotero との互換性を保つように作られた文献管理ツールです。Zotero のアイテムタイプ、フィールド、作成者の役割に沿っており、citeproc を使って CSL スタイルで引用を整形します。Zotero を使ったことがあれば、ZenRef はすぐに馴染むでしょう。使ったことがなくても、単独で問題なく使えます。

### 収集

- 手動で、または DOI や ISBN から、あるいはそれらを含む PDF からアイテムを追加できます。
- Zotero Connector でブラウザから保存できます。
- RIS、BibTeX、CSL JSON をインポートできます。

### 整理

- 階層化されたコレクション、タグ、関連アイテム、ノート、ゴミ箱（Trash）。
- ファイルや Web リンクの添付、PDF のプレビュー、メタデータに基づく添付ファイル名の変更。
- 検索、並べ替え、表示列の選択、複数アイテムの一括編集。

### 引用と共有

- ZenRef パネルからドキュメントに引用や脚注を挿入し、参考文献リストを追加できます。
- スタイルを切り替えると、ドキュメント内の引用もそれに合わせて更新されます。
- Create Bibliography、Quick Copy、RTF Scan、レポート。
- CSL JSON、BibTeX、RIS へのエクスポート。

### 同期

Zotero にログインすると、ライブラリ、コレクション、ノート、関連アイテムを zotero.org と同期でき、PDF 添付ファイルもアップロードできます。

### Zotero Connector の使い方

1. ZenRef で **Tools → Install Browser Connector** を開き、ガイドに従います。
2. 拡張機能に対応した Android ブラウザを使います。
3. ブラウザから保存する間は、ZenOffice を起動したまま ZenRef タブを開いておきます。

## ZenMark：ノート

OpenMarkdown を搭載した Markdown ノートです。Obsidian 風のレイアウトで、タッチ操作に最適化されています。学習ノート、アウトライン、あとでドキュメントに移すかもしれない下書きにお使いください。

## アラビア語・イスラーム研究のためのツール

これらはエディタ内のパネルとして動作するので、アプリを切り替えずに調べて本文に取り込めます。オンライン図書館を読み込むものはインターネット接続が必要です。

> **言語に関する注意：** Maktabah Syamilah、Bahits Qurani、Turath、Makteb の各パネルは、現在のところインドネシア語のみです。アプリの言語設定にはまだ連動していません。

- **Maktabah Syamilah：** 書籍の検索と閲覧、脚注付きの引用箇所の挿入、ラテン文字転写付きでの ZenRef への書籍保存（既定は SKB 1987、ALA-LC も選択可）。
- **Turath** と **Makteb：** ほかのオンライン図書館の検索と閲覧。
- **Bahits Qurani：** 詩節、タフスィール（tafsir）、辞書、ムスハフ表示、イアーラブ（i‘rab）。
- **Muthalaah：** トピックごとの学習カードの保管、翻訳、引用付きでのドキュメントへの取り込み。

## その他の機能

- Mendeley プラグインと ONLYOFFICE Plugin Manager。
- 猫がいます。ただの遊び心です。

## ワークスペース

- Home、Files、Starred、Templates、Trash。削除したファイルは 30 日間 Trash に残ります。
- 最近使ったファイルのピン留め、リスト表示とグリッド表示、フォルダやサブフォルダを横断した検索。
- 6 種類のホームレイアウト：Classic、Icon rail、Start page、Two columns、Bento、Desktop style。
- Zen Light、Zen Dark、またはシステム設定に合わせる。
- 名前と写真がコメントとエディタのヘッダーに表示されます。
- 右から左へ書く言語に対応した 14 言語：English、Bahasa Indonesia、简体中文、繁體中文、Bahasa Melayu、العربية、Español、Français、Deutsch、Português、Русский、日本語、한국어、Türkçe。Maktabah Syamilah、Bahits Qurani、Turath、Makteb の各パネルは、現在のところインドネシア語のみです。

## 既知の制限

- **CSV ファイルを開くことにはまだ対応していません。**
- **印刷にはまだ対応していません。**
- **4 つのパネルはインドネシア語のみ：** Maktabah Syamilah、Bahits Qurani、Turath、Makteb。アプリのそのほかの部分は 14 言語に対応しています。
- ONLYOFFICE 内蔵の PDF エディタはオフです。ZenOffice の PDF Reader を使ってください。
- エディタの自動保存はオフです。作業内容は忘れずに保存してください。

## インストール

1. このリポジトリの **Releases** ページから APK をダウンロードします。
2. APK を開き、Android から求められたら、その提供元からのインストールを許可します。
3. 初回起動時に **All files access**（すべてのファイルへのアクセス）を許可すると、ZenOffice がファイルを開いたり保存したりできるようになります。

Android 5.1 以降が必要です。Android System WebView を最新の状態に保ってください。

## はじめに

1. **ファイルを開く、または作成する。** Home または Files から既存のドキュメント、スプレッドシート、プレゼンテーション、PDF を開くか、Templates から新規作成します。
2. **編集して保存する。** エディタで作業し、終わったら保存します。ファイルは保存したときだけ変更されます。
3. **参考文献を追加する。** ZenRef を開き、DOI、ISBN、PDF、または手入力でアイテムを追加します。すでにライブラリがある場合は、RIS、BibTeX、CSL JSON をインポートできます。
4. **引用する。** Word Processor で、ZenRef パネルから引用を挿入し、スタイルを選び、参考文献リストを追加します。
5. **自分好みにする。** ワークスペースの設定で、テーマ、ホームレイアウト、言語を選びます。

## 典型的な研究ワークフロー

各機能の組み合わせ方の一例です。

1. ZenRef で資料を集めます。DOI や ISBN から、PDF から、Zotero Connector を使ってブラウザから、またはファイルのインポートで追加します。
2. PDF Reader で PDF を読み、大事な箇所をハイライトします。マークは PDF に保存されます。
3. ZenMark にアイデアを書き留めます。
4. アラビア語の資料は、Maktabah Syamilah、Turath、Makteb で検索し、脚注付きで引用箇所を挿入するか、書籍を ZenRef に保存します。トピックごとのカードを Muthalaah に保管し、引用付きで下書きに取り込みます。
5. Word Processor で執筆し、ZenRef パネルから引用を挿入して、参考文献リストを追加します。
6. 投稿先が別のスタイルを求める場合は引用スタイルを変更します。引用もそれに合わせて更新されます。
7. 必要な形式で成果物をエクスポートまたは共有します。

## データとプライバシー

- ドキュメントは端末上で編集されます。
- ファイルは `Documents/ZenOffice`、またはファイルを開いた場所にあります。
- ZenRef のライブラリは、`Documents/ZenOffice` にある `zenref-library.json` というファイルです。コピーしておけば参考文献のバックアップになります。
- インターネットは、Zotero 同期、DOI や ISBN の検索、オンライン図書館、翻訳、プラグインなど、オンライン機能を使うときに利用されます。これらのサービスは送信された内容を受け取り、それぞれ独自のプライバシー規約があります。

## よくある質問とトラブルシューティング

**編集したのにファイルが変わっていません。なぜですか？**
エディタの自動保存はオフです。ファイルを保存すると変更が書き戻されます。

**保存する前にアプリが終了しました。作業内容は失われましたか？**
おそらく失われていません。ZenOffice は復元用コピーを保持しており、次回アプリを開いたときに復元を提案します。

**ZenOffice でファイルを開いたり保存したりできません。**
Android の設定で、ZenOffice に **All files access** が許可されているか確認してください。

**エディタの表示が崩れる、または読み込まれません。**
Android System WebView を更新してください。

**参考文献のバックアップはどうすればよいですか？**
`Documents/ZenOffice` から `zenref-library.json` をコピーしてください。zotero.org と同期するか、CSL JSON、BibTeX、RIS にエクスポートすることもできます。

**Zotero Connector から ZenRef に保存できません。**
拡張機能に対応した Android ブラウザを使っていること、ZenOffice が起動していること、ZenRef タブが開いていることを確認してください。

**ZenOffice はオフラインで使えますか？**
ドキュメントの編集は端末上で行われます。Zotero 同期、DOI や ISBN の検索、オンライン図書館、翻訳、プラグインなど、オンラインで調べる機能には接続が必要です。

**ZenRef は Zotero と同じものですか？**
いいえ。ZenRef は Zotero のデータモデルに沿っており、zotero.org と同期できますが、独立したプロジェクトです。

**Maktabah Syamilah、Bahits Qurani、Turath、Makteb のパネルがインドネシア語です。**
現時点では想定どおりの動作です。この 4 つのパネルは、アプリの 14 言語にはまだ翻訳されていません。

**印刷できますか？**
まだできません。印刷には対応していません。ファイルをエクスポートまたは共有して、別のアプリから印刷してください。

**フィードバックやバグ報告はどうすればよいですか？**
このリポジトリで issue を作成してください。

## Web アプリのビルド

```sh
npm install
npm run build
```

同梱のエディタアセットは大きいため、クローンには時間がかかります。これらのコマンドがビルドするのは Web アプリのみで、Android パッケージではありません。

## クレジット

ZenOffice は、先人たちの仕事の上に成り立っています。ありがとうございます。

- [onlyoffice-web-local](https://github.com/sweetwisdom/onlyoffice-web-local)（sweetwisdom 作）、ZenOffice の出発点となったプロジェクト
- [ONLYOFFICE](https://www.onlyoffice.com)、エディタ
- [se-office](https://github.com/Qihoo360/se-office)、エディタ Web SDK の出典
- [onlyoffice-x2t-wasm](https://github.com/cryptpad/onlyoffice-x2t-wasm)（CryptPad 作）、ファイル変換
- [Zotero](https://www.zotero.org)、ZenRef が準拠するデータモデル
- [OpenMarkdown](https://openmarkdown.ai/)、ZenMark の中核
- [PDF.js](https://mozilla.github.io/pdf.js/) と [pdf-lib](https://pdf-lib.js.org)、PDF Reader 用

## サポート

ZenOffice がお役に立てたなら、[Saweria で開発を支援](https://saweria.co/zenoffice)していただけます。

## ライセンス

AGPL-3.0。サードパーティのコンポーネントは、それぞれのライセンスに従います。

Zotero は Corporation for Digital Scholarship の登録商標です。ZenRef と ZenOffice は独立したプロジェクトであり、Zotero、ONLYOFFICE、Mendeley、Obsidian とは提携しておらず、これらの承認を受けたものでもありません。
