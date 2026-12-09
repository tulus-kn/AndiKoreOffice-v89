# ZenOffice

**Android 上的一站式工作空间：文档、电子表格、演示文稿、PDF、参考文献和笔记。**

[English](README.md) · [Bahasa Indonesia](README.id.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [Bahasa Melayu](README.ms.md) · [العربية](README.ar.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Türkçe](README.tr.md)

ZenOffice 把 ONLYOFFICE 编辑器、兼容 Zotero 的文献管理器和 Markdown 笔记本整合进同一个应用，并为使用阿拉伯语和伊斯兰文献写作的人提供额外工具。

这是我一个人一点一点做出来的项目。希望它对你有用。

## 截图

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

## 为什么选择 ZenOffice

在手机上写论文、毕业设计或学习笔记，通常要在文字处理器、PDF 阅读器、文献管理器和笔记应用之间来回切换。ZenOffice 把这些都放在一个地方：

- **写作**：使用熟悉的 ONLYOFFICE 编辑器，在你的设备上运行。
- **阅读和标注**：无需离开应用即可处理 PDF。
- **引用**：使用内置文献管理器，遵循 Zotero 的数据模型，需要时可与 zotero.org 同步。
- **记笔记**：用 Markdown，采用 Obsidian 风格的布局。
- **处理阿拉伯语和伊斯兰文献**：Maktabah Syamilah、Turath、Makteb、Bahits Qurani 和 Muthalaah 面板就在文档旁边。

你的文档保存在你的设备上。只有当你使用在线功能时才会联网。

## 应用组成

| 应用 | 功能 |
| --- | --- |
| Word Processor | 撰写和编辑文本文档 |
| Spreadsheet | 表格、公式和图表 |
| Presentation | 幻灯片与视觉化叙事 |
| PDF Reader | 阅读、搜索和标注 PDF |
| ZenRef | 收集参考文献并引用 |
| ZenMark | Obsidian 风格的 Markdown 笔记 |

## 文档、电子表格和演示文稿

编辑器基于 ONLYOFFICE，在你的设备上运行。ZenOffice 增加了手机工作流所需的功能：

- **标签页**：同时打开多个文件并在它们之间切换。
- **保存回原文件**：新文档可另存为（Save As），也可导出为其他格式。
- **恢复副本**：如果应用在你保存之前关闭，下次打开时会提示恢复你的工作。
- **手动保存**：编辑器的自动保存已关闭，只有你保存时文件才会改变。在你决定之前，原文件保持不变。
- **接着上次继续**：重新打开文档时，会提示你跳转到上次编辑的页面。
- **引文和参考文献表**（Word Processor）：管理文献来源、插入引文、从六种样式中选择并更新。
- **从文件或 URL 获取文本**，包括 PDF。
- **分享**：可选多种格式，也可通过“Open with”或“Share”打开其他应用发来的文件。

## PDF Reader

ONLYOFFICE 内置的 PDF 编辑器已被关闭。ZenOffice 改用自己开发的 PDF Reader，基于 PDF.js 和 pdf-lib 构建。

- 双指缩放和双击缩放、页面缩略图和文本搜索。
- 选择并复制文本。
- 高亮、下划线和删除线，直接保存到 PDF 中。
- 新建空白 PDF。

## ZenRef：你的文献管理器

ZenRef 是一款与 Zotero 保持兼容的文献管理器。它遵循 Zotero 的条目类型、字段和创建者角色，并通过 citeproc 使用 CSL 样式格式化引文。如果你已经熟悉 Zotero，ZenRef 会让你感到亲切；如果不熟悉，它也可以独立使用。

### 收集

- 手动添加条目，通过 DOI 或 ISBN 添加，或从包含它们的 PDF 添加。
- 使用 Zotero Connector 从浏览器保存。
- 导入 RIS、BibTeX 和 CSL JSON。

### 整理

- 嵌套集合、标签、相关条目、笔记和回收站（Trash）。
- 附加文件和网页链接、预览 PDF，并根据元数据重命名附件。
- 搜索、排序、选择列，并批量编辑多个条目。

### 引用与分享

- 在 ZenRef 面板中把引文和脚注插入文档，然后添加参考文献表。
- 切换样式后，文档中的引文会随之更新。
- Create Bibliography、Quick Copy、RTF Scan 和报告。
- 导出为 CSL JSON、BibTeX 或 RIS。

### 同步

登录 Zotero，即可与 zotero.org 同步你的文献库、集合、笔记和相关条目，并上传 PDF 附件。

### 使用 Zotero Connector

1. 在 ZenRef 中打开 **Tools → Install Browser Connector** 并按照指南操作。
2. 使用支持扩展的 Android 浏览器。
3. 从浏览器保存时，请保持 ZenOffice 运行，并打开 ZenRef 标签页。

## ZenMark：笔记

由 OpenMarkdown 驱动的 Markdown 笔记，采用 Obsidian 风格的布局，并针对触摸操作做了优化。可用于学习笔记、提纲和草稿，之后再移入文档。

## 阿拉伯语和伊斯兰研究工具

这些工具以面板的形式出现在编辑器内，你无需切换应用就能查找内容并放入文中。读取在线图书馆的工具需要网络连接。

> **语言说明：** Maktabah Syamilah、Bahits Qurani、Turath 和 Makteb 面板目前仅提供印度尼西亚语，尚不跟随应用的语言设置。

- **Maktabah Syamilah：** 搜索和阅读书籍，插入带脚注的段落，并将书籍连同拉丁字母转写保存到 ZenRef（默认使用 SKB 1987，也可选 ALA-LC）。
- **Turath** 和 **Makteb：** 搜索并阅读更多在线图书馆的内容。
- **Bahits Qurani：** 经文、经注（tafsir）、词典、mushaf 视图和 i‘rab（语法解析）。
- **Muthalaah：** 按主题保存学习卡片，翻译后连同引文一起写入文档。

## 其他附加功能

- Mendeley 插件和 ONLYOFFICE Plugin Manager。
- 一只猫。只是好玩。

## 你的工作空间

- Home、Files、Starred、Templates 和 Trash。删除的文件会在回收站保留 30 天。
- 最近文件支持置顶、列表或网格视图，并可在文件夹和子文件夹中搜索。
- 六种主页布局：Classic、Icon rail、Start page、Two columns、Bento 和 Desktop style。
- Zen Light、Zen Dark，或跟随系统。
- 你的名字和头像会显示在批注和编辑器标题栏中。
- 14 种语言，支持从右到左的文字：English、Bahasa Indonesia、简体中文、繁體中文、Bahasa Melayu、العربية、Español、Français、Deutsch、Português、Русский、日本語、한국어 和 Türkçe。Maktabah Syamilah、Bahits Qurani、Turath 和 Makteb 面板目前仅提供印度尼西亚语。

## 已知限制

- **暂不支持打开 CSV 文件。**
- **暂不支持打印。**
- **四个面板仅提供印度尼西亚语：** Maktabah Syamilah、Bahits Qurani、Turath 和 Makteb。应用其余部分提供 14 种语言。
- ONLYOFFICE 内置的 PDF 编辑器已关闭。请使用 ZenOffice 的 PDF Reader。
- 编辑器的自动保存已关闭，请记得保存你的工作。

## 安装

1. 从本仓库的 **Releases** 页面下载 APK。
2. 打开它；如果 Android 询问，请允许从该来源安装。
3. 首次启动时，请允许 **All files access**（所有文件访问权限），这样 ZenOffice 才能打开和保存你的文件。

需要 Android 5.1 或更高版本。请保持 Android System WebView 为最新版本。

## 快速上手

1. **打开或新建文件。** 在 Home 或 Files 中打开现有的文档、电子表格、演示文稿或 PDF，或从 Templates 新建。
2. **编辑并保存。** 在编辑器中工作，完成后保存。只有保存时你的文件才会改变。
3. **添加参考文献。** 打开 ZenRef，通过 DOI、ISBN、PDF 或手动添加条目。如果你已有文献库，可导入 RIS、BibTeX 或 CSL JSON。
4. **引用。** 在 Word Processor 中，从 ZenRef 面板插入引文，选择样式并添加参考文献表。
5. **个性化。** 在工作空间设置中选择主题、主页布局和语言。

## 典型的研究工作流

下面是各部分配合使用的一种方式：

1. 在 ZenRef 中收集文献：通过 DOI 或 ISBN、从 PDF、用 Zotero Connector 从浏览器保存，或导入文件。
2. 在 PDF Reader 中阅读 PDF 并高亮重点。标注会保存在 PDF 中。
3. 在 ZenMark 中记下想法。
4. 对于阿拉伯语文献，在 Maktabah Syamilah、Turath 或 Makteb 中搜索，插入带脚注的段落，或把书保存到 ZenRef。在 Muthalaah 中按主题保存卡片，并连同引文写入草稿。
5. 在 Word Processor 中写作，从 ZenRef 面板插入引文，并添加参考文献表。
6. 如果期刊或学校要求其他样式，切换引文样式，引文会随之更新。
7. 以你需要的格式导出或分享成果。

## 数据与隐私

- 文档在你的设备上编辑。
- 你的文件位于 `Documents/ZenOffice`，或你打开它们的位置。
- ZenRef 文献库是 `Documents/ZenOffice` 中的 `zenref-library.json` 文件。复制它即可备份你的参考文献。
- 当你使用在线功能时才会联网，例如 Zotero 同步、DOI 或 ISBN 查询、在线图书馆、翻译和插件。这些服务会收到你发送的内容，并有各自的隐私条款。

## 常见问题与故障排除

**为什么我编辑后文件没有变化？**
编辑器的自动保存已关闭。请保存文件，更改才会写回。

**应用在我保存之前关闭了，我的工作丢了吗？**
很可能没有。ZenOffice 会保留恢复副本，并在下次打开应用时提示恢复。

**ZenOffice 无法打开或保存我的文件。**
请检查是否已在 Android 设置中为 ZenOffice 允许 **All files access**。

**编辑器显示异常或无法加载。**
请更新 Android System WebView。

**如何备份我的参考文献？**
从 `Documents/ZenOffice` 复制 `zenref-library.json`。你也可以与 zotero.org 同步，或导出为 CSL JSON、BibTeX 或 RIS。

**Zotero Connector 无法保存到 ZenRef。**
请确认你使用的是支持扩展的 Android 浏览器，ZenOffice 正在运行，并且 ZenRef 标签页已打开。

**ZenOffice 可以离线使用吗？**
文档编辑在你的设备上进行。需要在线查询的功能，例如 Zotero 同步、DOI 或 ISBN 查询、在线图书馆、翻译和插件，需要网络连接。

**Maktabah Syamilah、Bahits Qurani、Turath 或 Makteb 面板是印度尼西亚语。**
目前确实如此。这四个面板尚未翻译成应用支持的 14 种语言。

**可以打印吗？**
暂时不行，尚不支持打印。你可以导出或分享文件，然后用其他应用打印。

**ZenRef 就是 Zotero 吗？**
不是。ZenRef 遵循 Zotero 的数据模型，并可与 zotero.org 同步，但它是一个独立项目。

**如何反馈或报告问题？**
请在本仓库提交 issue。

## 构建 Web 应用

```sh
npm install
npm run build
```

打包的编辑器资源很大，所以克隆需要一些时间。这些命令只构建 Web 应用，不构建 Android 安装包。

## 致谢

ZenOffice 站在他人工作的肩膀上。谢谢你们。

- [onlyoffice-web-local](https://github.com/sweetwisdom/onlyoffice-web-local)，作者 sweetwisdom，ZenOffice 的起点项目
- [ONLYOFFICE](https://www.onlyoffice.com)，编辑器
- [se-office](https://github.com/Qihoo360/se-office)，编辑器 Web SDK 的来源
- [onlyoffice-x2t-wasm](https://github.com/cryptpad/onlyoffice-x2t-wasm)，作者 CryptPad，文件转换
- [Zotero](https://www.zotero.org)，ZenRef 遵循其数据模型
- [OpenMarkdown](https://openmarkdown.ai/)，ZenMark 的核心
- [PDF.js](https://mozilla.github.io/pdf.js/) 和 [pdf-lib](https://pdf-lib.js.org)，用于 PDF Reader

## 支持

如果 ZenOffice 对你有帮助，欢迎[在 Saweria 上支持它的开发](https://saweria.co/zenoffice)。

## 许可证

AGPL-3.0。第三方组件保留各自的许可证。

Zotero 是 Corporation for Digital Scholarship 的注册商标。ZenRef 和 ZenOffice 是独立项目，与 Zotero、ONLYOFFICE、Mendeley 或 Obsidian 无隶属关系，也未获得它们的认可。
