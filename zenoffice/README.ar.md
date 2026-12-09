# ZenOffice

**مساحة عمل واحدة على Android للمستندات وجداول البيانات والعروض التقديمية وملفات PDF والمراجع والملاحظات.**

[English](README.md) · [Bahasa Indonesia](README.id.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [Bahasa Melayu](README.ms.md) · [العربية](README.ar.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Türkçe](README.tr.md)

يجمع ZenOffice محرّرات ONLYOFFICE ومدير مراجع متوافقًا مع Zotero ودفتر ملاحظات Markdown في تطبيق واحد، مع أدوات إضافية لمن يكتبون بالمصادر العربية والإسلامية.

هذا مشروع فردي أعمل عليه شيئًا فشيئًا. أرجو أن يكون مفيدًا لك.

## لقطات الشاشة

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

## لماذا ZenOffice

كتابة بحث أو رسالة علمية أو ملاحظات دراسية على الهاتف تعني عادةً التنقل بين معالج النصوص وقارئ PDF ومدير المراجع وتطبيق الملاحظات. يجمع ZenOffice هذا كله في مكان واحد:

- **اكتب** في محرّرات ONLYOFFICE المألوفة التي تعمل على جهازك.
- **اقرأ وضع العلامات** على ملفات PDF دون مغادرة التطبيق.
- **اقتبس** من مدير مراجع مدمج يتبع نموذج بيانات Zotero، ويمكنك مزامنته مع zotero.org إن شئت.
- **دوّن ملاحظاتك** بصيغة Markdown بتخطيط على طراز Obsidian.
- **اعمل مع المصادر العربية والإسلامية** عبر لوحات Maktabah Syamilah وTurath وMakteb وBahits Qurani وMuthalaah، بجوار مستندك مباشرة.

تبقى مستنداتك على جهازك. ولا يُستخدم الإنترنت إلا عندما تطلب ميزة تعمل عبر الإنترنت.

## محتويات التطبيق

| التطبيق | وظيفته |
| --- | --- |
| Word Processor | كتابة المستندات النصية وتحريرها |
| Spreadsheet | الجداول والصيغ والرسوم البيانية |
| Presentation | الشرائح والسرد البصري |
| PDF Reader | قراءة ملفات PDF والبحث فيها ووضع العلامات عليها |
| ZenRef | جمع المراجع والاقتباس منها |
| ZenMark | ملاحظات Markdown على طراز Obsidian |

## المستندات وجداول البيانات والعروض التقديمية

المحرّرات مبنية على ONLYOFFICE وتعمل على جهازك. ويضيف ZenOffice ما يحتاجه سير العمل على الهاتف:

- **علامات التبويب** لإبقاء عدة ملفات مفتوحة والتنقل بينها.
- **الحفظ في الملف الأصلي**، مع Save As للمستندات الجديدة والتصدير إلى صيغ أخرى.
- **نسخ الاسترداد.** إذا أُغلق التطبيق قبل أن تحفظ، فسيعرض عليك استرداد عملك عند فتحه في المرة التالية.
- **الحفظ اليدوي.** الحفظ التلقائي في المحرّر معطّل، فلا يتغير ملفك إلا عندما تحفظ. وبذلك يبقى الأصل كما هو إلى أن تقرر.
- **أكمل من حيث توقفت.** عند إعادة فتح مستند تظهر لك رسالة للانتقال إلى آخر صفحة حرّرتها.
- **الاقتباسات وقائمة المراجع** في Word Processor: أدِر المصادر، وأدرج الاقتباسات، واختر من ستة أنماط، وحدّثها.
- **نص من ملف أو رابط URL**، بما في ذلك PDF.
- **المشاركة** بعدة صيغ، وفتح الملفات المرسلة من تطبيقات أخرى عبر “Open with” أو “Share”.

## PDF Reader

محرّر PDF المدمج في ONLYOFFICE معطّل. ويستخدم ZenOffice بدلًا منه PDF Reader الخاص به، المبني على PDF.js وpdf-lib.

- التكبير بالقرص والنقر المزدوج، ومصغّرات الصفحات، والبحث في النص.
- تحديد النص ونسخه.
- التمييز والتسطير والشطب، وتُحفظ داخل ملف PDF.
- إنشاء ملف PDF فارغ جديد.

## ZenRef: مدير المراجع الخاص بك

ZenRef مدير مراجع صُمّم ليبقى متوافقًا مع Zotero. فهو يتبع أنواع العناصر والحقول وأدوار المؤلفين في Zotero، وينسّق الاقتباسات بأنماط CSL عبر citeproc. إذا كنت تعرف Zotero فسيبدو لك ZenRef مألوفًا، وإن لم تكن تعرفه فهو يعمل جيدًا بمفرده.

### الجمع

- أضف العناصر يدويًا، أو عبر DOI أو ISBN، أو من ملف PDF يحتوي على أحدهما.
- احفظ من المتصفح باستخدام Zotero Connector.
- استورد RIS وBibTeX وCSL JSON.

### التنظيم

- مجموعات متداخلة ووسوم وعناصر ذات صلة وملاحظات وسلة محذوفات (Trash).
- أرفق ملفات وروابط ويب، واعرض ملفات PDF، وأعد تسمية المرفقات من بياناتها الوصفية.
- ابحث ورتّب واختر الأعمدة وحرّر عناصر كثيرة دفعة واحدة.

### الاقتباس والمشاركة

- أدرج الاقتباسات والحواشي السفلية في مستندك من لوحة ZenRef، ثم أضف قائمة المراجع.
- بدّل النمط فتتبعه اقتباسات المستند.
- Create Bibliography وQuick Copy وRTF Scan والتقارير.
- صدّر إلى CSL JSON أو BibTeX أو RIS.

### المزامنة

سجّل الدخول إلى Zotero لمزامنة مكتبتك ومجموعاتك وملاحظاتك وعناصرك ذات الصلة مع zotero.org، ولرفع مرفقات PDF.

### استخدام Zotero Connector

1. افتح **Tools → Install Browser Connector** في ZenRef واتبع الدليل.
2. استخدم متصفح Android يدعم الإضافات.
3. أبقِ ZenOffice قيد التشغيل وعلامة تبويب ZenRef مفتوحة أثناء الحفظ من المتصفح.

## ZenMark: الملاحظات

ملاحظات Markdown مدعومة بـ OpenMarkdown، بتخطيط على طراز Obsidian ومهيّأة للمس. استخدمها للملاحظات الدراسية والمخططات والمسودات التي قد تنقلها لاحقًا إلى مستند.

## أدوات للدراسات العربية والإسلامية

تعمل هذه الأدوات كلوحات داخل المحرّر، فتستطيع البحث عن شيء وإدراجه في نصك دون تبديل التطبيقات. والأدوات التي تقرأ من المكتبات الإلكترونية تحتاج إلى اتصال بالإنترنت.

> **ملاحظة حول اللغة:** لوحات Maktabah Syamilah وBahits Qurani وTurath وMakteb متاحة حاليًا باللغة الإندونيسية فقط. ولا تتبع إعداد لغة التطبيق بعد.

- **Maktabah Syamilah:** ابحث في الكتب واقرأها، وأدرج المقاطع مع الحواشي السفلية، واحفظ كتابًا في ZenRef مع النقل الحرفي اللاتيني (SKB 1987 افتراضيًا، وALA-LC متاح أيضًا).
- **Turath** و**Makteb:** ابحث واقرأ من مكتبات إلكترونية أخرى.
- **Bahits Qurani:** الآيات والتفسير والمعاجم وعرض المصحف والإعراب (i‘rab).
- **Muthalaah:** احتفظ ببطاقات دراسية حسب الموضوع، وترجمها، وانقلها إلى مستندك مع الاقتباسات.

## ميزات إضافية

- إضافة Mendeley وONLYOFFICE Plugin Manager.
- قطة. للمرح فقط.

## مساحة عملك

- Home وFiles وStarred وTemplates وTrash. تبقى الملفات المحذوفة في سلة المحذوفات 30 يومًا.
- الملفات الأخيرة مع التثبيت، وعرض القائمة أو الشبكة، والبحث في المجلدات والمجلدات الفرعية.
- ستة تخطيطات للرئيسية: Classic وIcon rail وStart page وTwo columns وBento وDesktop style.
- Zen Light أو Zen Dark أو اتباع النظام.
- يظهر اسمك وصورتك في التعليقات وفي ترويسة المحرّر.
- 14 لغة، مع دعم الكتابة من اليمين إلى اليسار: English وBahasa Indonesia و简体中文 و繁體中文 وBahasa Melayu والعربية وEspañol وFrançais وDeutsch وPortuguês وРусский و日本語 و한국어 وTürkçe. ولوحات Maktabah Syamilah وBahits Qurani وTurath وMakteb متاحة حاليًا بالإندونيسية فقط.

## القيود المعروفة

- **فتح ملفات CSV غير مدعوم بعد.**
- **الطباعة غير مدعومة بعد.**
- **أربع لوحات بالإندونيسية فقط:** Maktabah Syamilah وBahits Qurani وTurath وMakteb. أما بقية التطبيق فمتاحة بـ 14 لغة.
- محرّر PDF المدمج في ONLYOFFICE معطّل. استخدم PDF Reader الخاص بـ ZenOffice.
- الحفظ التلقائي في المحرّر معطّل، فاحفظ عملك.

## التثبيت

1. نزّل ملف APK من صفحة **Releases** في هذا المستودع.
2. افتحه واسمح بالتثبيت من هذا المصدر إذا طلب Android ذلك.
3. عند التشغيل الأول، اسمح بـ **All files access** (الوصول إلى جميع الملفات) ليتمكن ZenOffice من فتح ملفاتك وحفظها.

يتطلب Android 5.1 أو أحدث. أبقِ Android System WebView محدّثًا.

## البدء

1. **افتح ملفًا أو أنشئه.** من Home أو Files، افتح مستندًا أو جدول بيانات أو عرضًا تقديميًا أو ملف PDF موجودًا، أو أنشئ ملفًا جديدًا من Templates.
2. **حرّر واحفظ.** اعمل في المحرّر ثم احفظ عند الانتهاء. لا يتغير ملفك إلا عندما تحفظ.
3. **أضف مراجعك.** افتح ZenRef ثم أضف العناصر عبر DOI أو ISBN أو ملف PDF أو يدويًا. استورد RIS أو BibTeX أو CSL JSON إذا كانت لديك مكتبة جاهزة.
4. **اقتبس.** في Word Processor، أدرج اقتباسًا من لوحة ZenRef، واختر نمطًا، وأضف قائمة المراجع.
5. **خصّصه لنفسك.** اختر السمة وتخطيط الرئيسية واللغة من إعدادات مساحة العمل.

## سير عمل بحثي نموذجي

هذه إحدى الطرق التي تتكامل بها الأجزاء:

1. اجمع المصادر في ZenRef: عبر DOI أو ISBN، أو من ملف PDF، أو من المتصفح باستخدام Zotero Connector، أو باستيراد ملف.
2. اقرأ ملفات PDF في PDF Reader وميّز ما يهمّك. تُحفظ العلامات داخل ملف PDF.
3. دوّن أفكارك في ZenMark.
4. للمصادر العربية، ابحث في Maktabah Syamilah أو Turath أو Makteb، وأدرج المقطع مع حاشيته، أو احفظ الكتاب في ZenRef. احتفظ ببطاقات المواضيع في Muthalaah وانقلها إلى مسودتك مع الاقتباسات.
5. اكتب في Word Processor، وأدرج الاقتباسات من لوحة ZenRef، وأضف قائمة المراجع.
6. غيّر نمط الاقتباس إذا طلبت الجهة التي ستنشر لها نمطًا آخر، وستتبعه الاقتباسات.
7. صدّر النتيجة أو شاركها بالصيغة التي تحتاجها.

## بياناتك والخصوصية

- تُحرَّر المستندات على جهازك.
- تُحفظ ملفاتك في `Documents/ZenOffice` أو في المكان الذي تفتحها منه.
- مكتبة ZenRef هي الملف `zenref-library.json` في `Documents/ZenOffice`. انسخه لعمل نسخة احتياطية من مراجعك.
- يُستخدم الإنترنت عندما تطلب ميزات عبر الإنترنت، مثل مزامنة Zotero والبحث عن DOI أو ISBN والمكتبات الإلكترونية والترجمة والإضافات. وتتلقى هذه الخدمات ما ترسله إليها ولها شروط خصوصية خاصة بها.

## الأسئلة الشائعة واستكشاف الأخطاء

**لماذا لم يتغير ملفي بعد أن حرّرته؟**
الحفظ التلقائي في المحرّر معطّل. احفظ الملف لتُكتب التغييرات فيه.

**أُغلق التطبيق قبل أن أحفظ. هل ضاع عملي؟**
على الأرجح لا. يحتفظ ZenOffice بنسخ استرداد ويعرض عليك استرداد عملك عند فتح التطبيق في المرة التالية.

**لا يستطيع ZenOffice فتح ملفاتي أو حفظها.**
تأكد من السماح بـ **All files access** لتطبيق ZenOffice في إعدادات Android.

**يبدو المحرّر معطوبًا أو لا يُحمَّل.**
حدّث Android System WebView.

**كيف أنسخ مراجعي احتياطيًا؟**
انسخ `zenref-library.json` من `Documents/ZenOffice`. ويمكنك أيضًا المزامنة مع zotero.org، أو التصدير إلى CSL JSON أو BibTeX أو RIS.

**لا يحفظ Zotero Connector في ZenRef.**
تأكد من أنك تستخدم متصفح Android يدعم الإضافات، وأن ZenOffice قيد التشغيل، وأن علامة تبويب ZenRef مفتوحة.

**هل يعمل ZenOffice دون اتصال بالإنترنت؟**
يجري تحرير المستندات على جهازك. أما الميزات التي تبحث عبر الإنترنت، مثل مزامنة Zotero والبحث عن DOI أو ISBN والمكتبات الإلكترونية والترجمة والإضافات، فتحتاج إلى اتصال.

**هل ZenRef هو نفسه Zotero؟**
لا. يتبع ZenRef نموذج بيانات Zotero ويمكنه المزامنة مع zotero.org، لكنه مشروع مستقل.

**لوحة Maktabah Syamilah أو Bahits Qurani أو Turath أو Makteb باللغة الإندونيسية.**
هذا متوقع حاليًا. لم تُترجم هذه اللوحات الأربع بعد إلى لغات التطبيق الـ 14.

**هل يمكنني الطباعة؟**
ليس بعد. الطباعة غير مدعومة. يمكنك تصدير ملفك أو مشاركته وطباعته من تطبيق آخر.

**كيف أرسل ملاحظاتي أو أبلّغ عن خطأ؟**
افتح issue في هذا المستودع.

## بناء تطبيق الويب

```sh
npm install
npm run build
```

أصول المحرّر المضمّنة كبيرة، لذا يستغرق الاستنساخ بعض الوقت. تبني هذه الأوامر تطبيق الويب فقط، وليس حزمة Android.

## شكر وتقدير

يقوم ZenOffice على جهود الآخرين. شكرًا لكم.

- [onlyoffice-web-local](https://github.com/sweetwisdom/onlyoffice-web-local) من sweetwisdom، المشروع الذي انطلق منه ZenOffice
- [ONLYOFFICE](https://www.onlyoffice.com)، المحرّرات
- [se-office](https://github.com/Qihoo360/se-office)، مصدر SDK الويب للمحرّر
- [onlyoffice-x2t-wasm](https://github.com/cryptpad/onlyoffice-x2t-wasm) من CryptPad، لتحويل الملفات
- [Zotero](https://www.zotero.org)، الذي يتبع ZenRef نموذج بياناته
- [OpenMarkdown](https://openmarkdown.ai/)، قلب ZenMark
- [PDF.js](https://mozilla.github.io/pdf.js/) و[pdf-lib](https://pdf-lib.js.org)، لـ PDF Reader

## الدعم

إذا كان ZenOffice مفيدًا لك، يمكنك [دعم تطويره عبر Saweria](https://saweria.co/zenoffice).

## الترخيص

AGPL-3.0. تحتفظ المكوّنات الخارجية بتراخيصها الخاصة.

Zotero علامة تجارية مسجّلة لـ Corporation for Digital Scholarship. ZenRef وZenOffice مشروعان مستقلان، ولا ينتميان إلى Zotero أو ONLYOFFICE أو Mendeley أو Obsidian ولا تؤيدهما هذه الجهات.
