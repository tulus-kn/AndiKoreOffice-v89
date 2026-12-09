# ZenOffice

**문서, 스프레드시트, 프레젠테이션, PDF, 참고문헌, 노트를 한곳에서 다루는 Android 워크스페이스.**

[English](README.md) · [Bahasa Indonesia](README.id.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [Bahasa Melayu](README.ms.md) · [العربية](README.ar.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Türkçe](README.tr.md)

ZenOffice는 ONLYOFFICE 편집기, Zotero 호환 참고문헌 관리자, Markdown 노트를 하나의 앱에 담았으며, 아랍어 및 이슬람 자료로 글을 쓰는 사람들을 위한 추가 도구도 제공합니다.

저 혼자서 조금씩 만들어 가는 프로젝트입니다. 도움이 되면 좋겠습니다.

## 스크린샷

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

## 왜 ZenOffice인가

휴대폰으로 보고서나 논문, 학습 노트를 쓰다 보면 워드 프로세서, PDF 뷰어, 참고문헌 관리자, 노트 앱을 오가게 마련입니다. ZenOffice는 이 모든 것을 한곳에 모았습니다.

- **작성**: 익숙한 ONLYOFFICE 편집기가 기기에서 바로 실행됩니다.
- **읽고 표시하기**: 앱을 떠나지 않고 PDF를 읽고 표시할 수 있습니다.
- **인용**: Zotero의 데이터 모델을 따르는 내장 참고문헌 관리자에서 인용하고, 원하면 zotero.org와 동기화할 수 있습니다.
- **메모**: Obsidian 스타일 레이아웃으로 Markdown 노트를 작성합니다.
- **아랍어 및 이슬람 자료 활용**: Maktabah Syamilah, Turath, Makteb, Bahits Qurani, Muthalaah 패널을 문서 바로 옆에서 사용할 수 있습니다.

문서는 기기에 그대로 보관됩니다. 인터넷은 온라인 기능을 사용할 때만 쓰입니다.

## 구성

| 앱 | 기능 |
| --- | --- |
| Word Processor | 텍스트 문서 작성 및 편집 |
| Spreadsheet | 표, 수식, 차트 |
| Presentation | 슬라이드와 시각적 스토리텔링 |
| PDF Reader | PDF 읽기, 검색, 표시 |
| ZenRef | 참고문헌 수집 및 인용 |
| ZenMark | Obsidian 스타일 Markdown 노트 |

## 문서, 스프레드시트, 프레젠테이션

편집기는 ONLYOFFICE를 기반으로 하며 기기에서 실행됩니다. ZenOffice는 휴대폰 작업 흐름에 필요한 기능을 더했습니다.

- **탭**: 여러 파일을 열어 두고 전환할 수 있습니다.
- **원본 파일에 다시 저장**: 새 문서는 Save As로 저장하고, 다른 형식으로 내보낼 수도 있습니다.
- **복구 사본**: 저장하기 전에 앱이 종료되면, 다음에 앱을 열 때 작업 내용을 복구할지 묻습니다.
- **수동 저장**: 편집기 자동 저장은 꺼져 있어서 저장할 때만 파일이 바뀝니다. 직접 결정하기 전까지 원본은 그대로 유지됩니다.
- **이어서 작업**: 문서를 다시 열면 마지막으로 편집한 페이지로 이동할지 묻습니다.
- **인용 및 참고문헌 목록**(Word Processor): 출처를 관리하고, 인용을 삽입하고, 여섯 가지 스타일 중에서 고르고, 업데이트할 수 있습니다.
- **파일 또는 URL에서 텍스트 가져오기**(PDF 포함).
- **공유**: 다양한 형식으로 공유하고, 다른 앱에서 “Open with” 또는 “Share”로 보낸 파일을 열 수 있습니다.

## PDF Reader

ONLYOFFICE 내장 PDF 편집기는 꺼져 있습니다. 대신 PDF.js와 pdf-lib로 만든 ZenOffice 자체 PDF Reader를 사용합니다.

- 핀치 및 더블 탭 확대, 페이지 썸네일, 텍스트 검색.
- 텍스트 선택 및 복사.
- 형광펜, 밑줄, 취소선을 PDF에 저장.
- 새 빈 PDF 만들기.

## ZenRef: 나만의 참고문헌 관리자

ZenRef는 Zotero와의 호환성을 유지하도록 만든 참고문헌 관리자입니다. Zotero의 항목 유형, 필드, 저자 역할을 따르며, citeproc를 통해 CSL 스타일로 인용을 서식화합니다. Zotero를 이미 아신다면 ZenRef가 친숙하게 느껴질 것이고, 모르셔도 단독으로 잘 작동합니다.

### 수집

- 직접 입력하거나, DOI 또는 ISBN으로, 혹은 이를 포함한 PDF에서 항목을 추가합니다.
- Zotero Connector로 브라우저에서 저장합니다.
- RIS, BibTeX, CSL JSON을 가져옵니다.

### 정리

- 중첩 컬렉션, 태그, 관련 항목, 노트, 휴지통(Trash).
- 파일과 웹 링크를 첨부하고, PDF를 미리 보고, 메타데이터를 기준으로 첨부 파일 이름을 바꿉니다.
- 검색, 정렬, 열 선택, 여러 항목 일괄 편집.

### 인용 및 공유

- ZenRef 패널에서 문서에 인용과 각주를 삽입한 다음 참고문헌 목록을 추가합니다.
- 스타일을 바꾸면 문서의 인용도 함께 바뀝니다.
- Create Bibliography, Quick Copy, RTF Scan, 보고서.
- CSL JSON, BibTeX, RIS로 내보내기.

### 동기화

Zotero에 로그인하면 라이브러리, 컬렉션, 노트, 관련 항목을 zotero.org와 동기화하고 PDF 첨부 파일을 업로드할 수 있습니다.

### Zotero Connector 사용하기

1. ZenRef에서 **Tools → Install Browser Connector**를 열고 안내를 따릅니다.
2. 확장 프로그램을 지원하는 Android 브라우저를 사용합니다.
3. 브라우저에서 저장하는 동안 ZenOffice를 실행한 상태로 ZenRef 탭을 열어 둡니다.

## ZenMark: 노트

OpenMarkdown 기반의 Markdown 노트입니다. Obsidian 스타일 레이아웃에 터치 조작에 맞춰 다듬었습니다. 학습 노트, 개요, 나중에 문서로 옮길 초안에 활용하세요.

## 아랍어 및 이슬람 연구 도구

이 도구들은 편집기 안의 패널로 동작하므로, 앱을 바꾸지 않고도 자료를 찾아 본문에 넣을 수 있습니다. 온라인 도서관을 읽어 오는 기능은 인터넷 연결이 필요합니다.

> **언어 안내:** Maktabah Syamilah, Bahits Qurani, Turath, Makteb 패널은 현재 인도네시아어로만 제공됩니다. 아직 앱의 언어 설정을 따르지 않습니다.

- **Maktabah Syamilah:** 책 검색 및 읽기, 각주가 달린 구절 삽입, 라틴 문자 전사와 함께 책을 ZenRef에 저장(기본값은 SKB 1987, ALA-LC도 선택 가능).
- **Turath**와 **Makteb:** 더 많은 온라인 도서관에서 검색하고 읽습니다.
- **Bahits Qurani:** 구절, 타프시르(tafsir), 사전, 무스하프 보기, 이으랍(i‘rab).
- **Muthalaah:** 주제별로 학습 카드를 보관하고, 번역하고, 인용과 함께 문서에 옮겨 넣습니다.

## 추가 기능

- Mendeley 플러그인과 ONLYOFFICE Plugin Manager.
- 고양이 한 마리. 그냥 재미로 넣었습니다.

## 워크스페이스

- Home, Files, Starred, Templates, Trash. 삭제한 파일은 30일 동안 Trash에 보관됩니다.
- 고정 기능이 있는 최근 파일, 목록 또는 그리드 보기, 폴더와 하위 폴더를 아우르는 검색.
- 여섯 가지 홈 레이아웃: Classic, Icon rail, Start page, Two columns, Bento, Desktop style.
- Zen Light, Zen Dark 또는 시스템 설정 따르기.
- 이름과 사진이 댓글과 편집기 헤더에 표시됩니다.
- 오른쪽에서 왼쪽으로 쓰는 언어를 지원하는 14개 언어: English, Bahasa Indonesia, 简体中文, 繁體中文, Bahasa Melayu, العربية, Español, Français, Deutsch, Português, Русский, 日本語, 한국어, Türkçe. Maktabah Syamilah, Bahits Qurani, Turath, Makteb 패널은 현재 인도네시아어로만 제공됩니다.

## 알려진 제한 사항

- **CSV 파일 열기는 아직 지원되지 않습니다.**
- **인쇄는 아직 지원하지 않습니다.**
- **네 개의 패널은 인도네시아어로만 제공됩니다:** Maktabah Syamilah, Bahits Qurani, Turath, Makteb. 앱의 나머지 부분은 14개 언어로 제공됩니다.
- ONLYOFFICE 내장 PDF 편집기는 꺼져 있습니다. ZenOffice PDF Reader를 사용하세요.
- 편집기 자동 저장이 꺼져 있으니 작업 내용을 꼭 저장하세요.

## 설치

1. 이 저장소의 **Releases** 페이지에서 APK를 다운로드합니다.
2. APK를 열고, Android에서 물으면 해당 출처의 설치를 허용합니다.
3. 처음 실행할 때 **All files access**(모든 파일 액세스)를 허용해야 ZenOffice가 파일을 열고 저장할 수 있습니다.

Android 5.1 이상이 필요합니다. Android System WebView를 항상 최신 상태로 유지하세요.

## 시작하기

1. **파일을 열거나 만들기.** Home 또는 Files에서 기존 문서, 스프레드시트, 프레젠테이션, PDF를 열거나 Templates에서 새로 만듭니다.
2. **편집하고 저장하기.** 편집기에서 작업한 뒤 끝나면 저장합니다. 파일은 저장할 때만 바뀝니다.
3. **참고문헌 추가하기.** ZenRef를 열고 DOI, ISBN, PDF 또는 직접 입력으로 항목을 추가합니다. 이미 라이브러리가 있다면 RIS, BibTeX, CSL JSON을 가져오세요.
4. **인용하기.** Word Processor에서 ZenRef 패널의 인용을 삽입하고, 스타일을 고르고, 참고문헌 목록을 추가합니다.
5. **내 취향대로 설정하기.** 워크스페이스 설정에서 테마, 홈 레이아웃, 언어를 선택합니다.

## 일반적인 연구 워크플로

각 기능을 조합하는 한 가지 방법입니다.

1. ZenRef에서 자료를 모읍니다. DOI나 ISBN으로, PDF에서, Zotero Connector로 브라우저에서, 또는 파일 가져오기로 추가합니다.
2. PDF Reader에서 PDF를 읽고 중요한 부분을 형광펜으로 표시합니다. 표시는 PDF에 저장됩니다.
3. ZenMark에 아이디어를 적어 둡니다.
4. 아랍어 자료는 Maktabah Syamilah, Turath, Makteb에서 검색해 각주와 함께 구절을 삽입하거나, 책을 ZenRef에 저장합니다. 주제별 카드는 Muthalaah에 보관해 두었다가 인용과 함께 초안에 옮깁니다.
5. Word Processor에서 글을 쓰고, ZenRef 패널에서 인용을 삽입하고, 참고문헌 목록을 추가합니다.
6. 투고처에서 다른 스타일을 요구하면 인용 스타일을 바꾸세요. 인용도 함께 바뀝니다.
7. 필요한 형식으로 결과물을 내보내거나 공유합니다.

## 데이터와 개인정보

- 문서는 기기에서 편집됩니다.
- 파일은 `Documents/ZenOffice` 또는 파일을 연 위치에 있습니다.
- ZenRef 라이브러리는 `Documents/ZenOffice`에 있는 `zenref-library.json` 파일입니다. 이 파일을 복사해 두면 참고문헌을 백업할 수 있습니다.
- 인터넷은 Zotero 동기화, DOI 또는 ISBN 조회, 온라인 도서관, 번역, 플러그인 같은 온라인 기능을 사용할 때 쓰입니다. 이 서비스들은 사용자가 보낸 내용을 받으며, 각자의 개인정보 약관이 있습니다.

## FAQ 및 문제 해결

**편집했는데 파일이 바뀌지 않았어요. 왜 그런가요?**
편집기 자동 저장이 꺼져 있습니다. 파일을 저장해야 변경 사항이 반영됩니다.

**저장하기 전에 앱이 종료됐어요. 작업이 사라졌나요?**
아마 아닐 겁니다. ZenOffice는 복구 사본을 보관하며, 다음에 앱을 열 때 작업 내용을 복구할지 묻습니다.

**ZenOffice에서 파일을 열거나 저장할 수 없어요.**
Android 설정에서 ZenOffice에 **All files access**가 허용되어 있는지 확인하세요.

**편집기가 깨져 보이거나 로드되지 않아요.**
Android System WebView를 업데이트하세요.

**참고문헌은 어떻게 백업하나요?**
`Documents/ZenOffice`에서 `zenref-library.json`을 복사하세요. zotero.org와 동기화하거나 CSL JSON, BibTeX, RIS로 내보낼 수도 있습니다.

**Zotero Connector가 ZenRef에 저장하지 않아요.**
확장 프로그램을 지원하는 Android 브라우저를 쓰고 있는지, ZenOffice가 실행 중인지, ZenRef 탭이 열려 있는지 확인하세요.

**ZenOffice는 오프라인에서도 작동하나요?**
문서 편집은 기기에서 이루어집니다. Zotero 동기화, DOI 또는 ISBN 조회, 온라인 도서관, 번역, 플러그인처럼 온라인으로 조회하는 기능은 연결이 필요합니다.

**ZenRef는 Zotero와 같은 건가요?**
아닙니다. ZenRef는 Zotero의 데이터 모델을 따르고 zotero.org와 동기화할 수 있지만, 독립적인 프로젝트입니다.

**Maktabah Syamilah, Bahits Qurani, Turath, Makteb 패널이 인도네시아어로 나와요.**
현재로서는 정상입니다. 이 네 패널은 아직 앱의 14개 언어로 번역되지 않았습니다.

**인쇄할 수 있나요?**
아직은 안 됩니다. 인쇄는 지원하지 않습니다. 파일을 내보내거나 공유한 뒤 다른 앱에서 인쇄하세요.

**의견을 보내거나 버그를 신고하려면 어떻게 하나요?**
이 저장소에 issue를 등록해 주세요.

## 웹 앱 빌드

```sh
npm install
npm run build
```

번들된 편집기 에셋이 커서 클론하는 데 시간이 걸립니다. 이 명령은 웹 앱만 빌드하며 Android 패키지는 빌드하지 않습니다.

## 크레딧

ZenOffice는 다른 분들의 작업 위에 서 있습니다. 감사드립니다.

- [onlyoffice-web-local](https://github.com/sweetwisdom/onlyoffice-web-local) (sweetwisdom), ZenOffice의 출발점이 된 프로젝트
- [ONLYOFFICE](https://www.onlyoffice.com), 편집기
- [se-office](https://github.com/Qihoo360/se-office), 편집기 웹 SDK의 출처
- [onlyoffice-x2t-wasm](https://github.com/cryptpad/onlyoffice-x2t-wasm) (CryptPad), 파일 변환
- [Zotero](https://www.zotero.org), ZenRef가 따르는 데이터 모델
- [OpenMarkdown](https://openmarkdown.ai/), ZenMark의 핵심
- [PDF.js](https://mozilla.github.io/pdf.js/)와 [pdf-lib](https://pdf-lib.js.org), PDF Reader

## 후원

ZenOffice가 도움이 되었다면 [Saweria에서 개발을 후원](https://saweria.co/zenoffice)하실 수 있습니다.

## 라이선스

AGPL-3.0. 서드파티 구성 요소는 각자의 라이선스를 유지합니다.

Zotero는 Corporation for Digital Scholarship의 등록 상표입니다. ZenRef와 ZenOffice는 독립 프로젝트이며, Zotero, ONLYOFFICE, Mendeley, Obsidian과 제휴하거나 이들의 보증을 받은 것이 아닙니다.
