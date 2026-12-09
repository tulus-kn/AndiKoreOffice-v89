# ZenOffice

[English](README.md) · [Bahasa Indonesia](README.id.md) · [العربية](README.ar.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Français](README.fr.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Bahasa Melayu](README.ms.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md)

**Android’de belgeler, hesap tabloları, sunumlar, PDF’ler, kaynaklar ve notlar için tek bir çalışma alanı.**

@@SW@@

ZenOffice, ONLYOFFICE düzenleyicilerini, Zotero uyumlu bir kaynak yöneticisini ve bir Markdown defterini tek bir uygulamada birleştirir; ayrıca Arapça ve İslami kaynaklarla yazanlar için ek araçlar sunar.

Bu, adım adım geliştirdiğim kişisel bir proje. Umarım sana faydalı olur.

## Ekran Görüntüleri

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

## Neden ZenOffice

Telefonda bir makale, tez ya da ders notu yazmak genellikle kelime işlemci, PDF okuyucu, kaynak yöneticisi ve not uygulaması arasında gidip gelmek demektir. ZenOffice bunların hepsini tek bir yerde toplar:

- Cihazında çalışan tanıdık ONLYOFFICE düzenleyicileriyle **yaz**.
- Uygulamadan çıkmadan PDF’leri **oku ve işaretle**.
- Zotero’nun veri modelini izleyen yerleşik bir kaynak yöneticisinden **atıf yap**; istersen zotero.org ile eşitle.
- Obsidian tarzı bir düzenle Markdown ile **not al**.
- Maktabah Syamilah, Turath, Makteb, Bahits Qurani ve Muthalaah panelleriyle, belgenin hemen yanında **Arapça ve İslami kaynaklarla çalış**.

Belgelerin cihazında kalır. İnternet yalnızca çevrimiçi bir özellik istediğinde kullanılır.

## İçerik

| Uygulama | Ne yapar |
| --- | --- |
| Word Processor | Metin belgelerini yazma ve düzenleme |
| Spreadsheet | Tablolar, formüller ve grafikler |
| Presentation | Slaytlar ve görsel anlatım |
| PDF Reader | PDF’leri okuma, arama ve işaretleme |
| ZenRef | Kaynak toplama ve atıf yapma |
| ZenMark | Obsidian tarzı Markdown notları |

## Belgeler, hesap tabloları ve sunumlar

Düzenleyiciler ONLYOFFICE üzerine kuruludur ve cihazında çalışır. ZenOffice, telefon üzerindeki bir iş akışının ihtiyaç duyduğu şeyleri ekler:

- Birkaç dosyayı açık tutup aralarında geçiş yapmak için **sekmeler**.
- **Özgün dosyaya kaydetme**; yeni belgeler için Farklı Kaydet ve diğer biçimlere dışa aktarma.
- **Kurtarma kopyaları.** Uygulama sen kaydetmeden kapanırsa, bir sonraki açılışta çalışmanı kurtarmayı önerir.
- **Elle kaydetme.** Düzenleyicinin otomatik kaydı kapalıdır; dosyan yalnızca sen kaydedince değişir. Böylece sen karar verene kadar özgün dosya olduğu gibi kalır.
- **Kaldığın yerden devam et.** Bir belgeyi yeniden açtığında, en son düzenlediğin sayfaya gitmeyi öneren bir istem görürsün.
- Word Processor’da **atıflar ve kaynakça**: kaynakları yönet, atıf ekle, altı stil arasından seç ve güncelle.
- PDF dahil, **dosyadan ya da URL’den metin**.
- Seçebileceğin biçimlerde **paylaşma**; diğer uygulamalardan gönderilen dosyaları “Birlikte aç” ya da “Paylaş” ile açma.

## PDF Reader

ONLYOFFICE’in yerleşik PDF düzenleyicisi kapalıdır. ZenOffice bunun yerine PDF.js ve pdf-lib üzerine kurulu kendi PDF Reader’ını kullanır.

- İki parmakla ve çift dokunuşla yakınlaştırma, sayfa küçük resimleri ve metin arama.
- Metin seçme ve kopyalama.
- PDF’e kaydedilen vurgulama, altını çizme ve üstünü çizme.
- Yeni bir boş PDF oluşturma.

## ZenRef: kaynak yöneticin

ZenRef, Zotero ile uyumlu kalacak şekilde tasarlanmış bir kaynak yöneticisidir. Zotero’nun öğe türlerini, alanlarını ve katkıda bulunan rollerini izler; atıfları citeproc aracılığıyla CSL stilleriyle biçimlendirir. Zotero’yu zaten biliyorsan ZenRef sana tanıdık gelecektir. Bilmiyorsan da tek başına gayet iyi çalışır.

### Topla

- Öğeleri elle, DOI ya da ISBN ile veya bunlardan birini içeren bir PDF’ten ekle.
- Zotero Connector ile tarayıcından kaydet.
- RIS, BibTeX ve CSL JSON içe aktar.

### Düzenle

- İç içe koleksiyonlar, etiketler, ilişkili öğeler, notlar ve Çöp Kutusu.
- Dosya ve web bağlantısı ekle, PDF’leri önizle ve ekleri üst verilerine göre yeniden adlandır.
- Ara, sırala, sütunları seç ve birçok öğeyi aynı anda düzenle.

### Atıf yap ve paylaş

- ZenRef panelinden belgene atıf ve dipnot ekle, ardından bir kaynakça ekle.
- Stili değiştir; belgedeki atıflar da buna uyar.
- Kaynakça Oluştur, Hızlı Kopyala, RTF Scan ve raporlar.
- CSL JSON, BibTeX ya da RIS olarak dışa aktar.

### Eşitleme

Kitaplığını, koleksiyonlarını, notlarını ve ilişkili öğelerini zotero.org ile eşitlemek ve PDF eklerini yüklemek için Zotero’da oturum aç.

### Zotero Connector’ı kullanma

1. ZenRef’te **Araçlar → Tarayıcı Bağlayıcısını Yükle** seçeneğini aç ve kılavuzu izle.
2. Eklentileri destekleyen bir Android tarayıcısı kullan.
3. Tarayıcıdan kaydederken ZenOffice’i, ZenRef sekmesi açık şekilde çalışır durumda tut.

## ZenMark: notlar

OpenMarkdown ile çalışan, Obsidian tarzı bir düzene sahip ve dokunmatik kullanıma göre ayarlanmış Markdown notları. Ders notları, taslak planlar ve daha sonra bir belgeye aktarabileceğin yazılar için kullan.

## Arap ve İslam çalışmaları için araçlar

Bunlar düzenleyicinin içinde panel olarak çalışır; böylece uygulama değiştirmeden bir şeyi arayıp metnine ekleyebilirsin. Çevrimiçi kütüphaneleri okuyanlar için internet bağlantısı gerekir.

> **Dil notu:** Maktabah Syamilah, Bahits Qurani, Turath ve Makteb panelleri şimdilik Endonezce’dir. Henüz uygulamanın dil ayarını izlemiyorlar.

- **Maktabah Syamilah:** kitap ara ve oku, pasajları dipnotlarıyla ekle ve bir kitabı Latin harfli çeviriyazıyla ZenRef’e kaydet (varsayılan SKB 1987, ALA-LC de mevcut).
- **Turath** ve **Makteb:** daha fazla çevrimiçi kütüphanede ara ve oku.
- **Bahits Qurani:** ayetler, tefsir, sözlükler, mushaf görünümü ve i‘rab.
- **Muthalaah:** konuya göre çalışma kartları tut, bunları çevir ve atıflarıyla birlikte belgene aktar.

## Diğer ekstralar

- Mendeley eklentisi ve ONLYOFFICE Plugin Manager.
- Bir kedi. Sadece eğlence için.

## Çalışma alanın

- Ana Sayfa, Dosyalar, Yıldızlılar, Şablonlar ve Çöp Kutusu. Silinen dosyalar Çöp Kutusu’nda 30 gün kalır.
- Sabitleme, liste veya ızgara görünümü ve klasörler ile alt klasörlerde arama içeren son dosyalar.
- Altı ana sayfa düzeni: Klasik, Simge çubuğu, Başlangıç sayfası, İki sütun, Bento ve Masaüstü stili.
- Zen Light, Zen Dark veya sistemi izle.
- Adın ve fotoğrafın yorumlarda ve düzenleyici başlığında görünür.
- Sağdan sola yazı desteğiyle 14 dil: İngilizce, Endonezce, Basitleştirilmiş Çince, Geleneksel Çince, Malayca, Arapça, İspanyolca, Fransızca, Almanca, Portekizce, Rusça, Japonca, Korece ve Türkçe. Maktabah Syamilah, Bahits Qurani, Turath ve Makteb panelleri şimdilik yalnızca Endonezce’dir.

## Bilinen sınırlamalar

- **CSV dosyalarını açma henüz desteklenmiyor.**
- **Yazdırma henüz desteklenmiyor.**
- **Dört panel yalnızca Endonezce:** Maktabah Syamilah, Bahits Qurani, Turath ve Makteb. Uygulamanın geri kalanı 14 dilde mevcuttur.
- ONLYOFFICE’in yerleşik PDF düzenleyicisi kapalıdır. ZenOffice PDF Reader’ı kullan.
- Düzenleyicinin otomatik kaydı kapalıdır, bu yüzden çalışmanı kaydetmeyi unutma.

## Kurulum

1. APK’yı bu deponun **Releases** sayfasından indir.
2. Aç ve Android sorarsa o kaynaktan yüklemeye izin ver.
3. İlk açılışta, ZenOffice’in dosyalarını açıp kaydedebilmesi için **Tüm dosyalara erişim** iznini ver.

Android 5.1 veya üzeri gerekir. Android System WebView’i güncel tut.

## Başlarken

1. **Bir dosya aç veya oluştur.** Ana Sayfa ya da Dosyalar’dan mevcut bir belgeyi, hesap tablosunu, sunumu veya PDF’i aç; ya da Şablonlar’dan yenisini oluştur.
2. **Düzenle ve kaydet.** Düzenleyicide çalış, işin bitince kaydet. Dosyan yalnızca kaydettiğinde değişir.
3. **Kaynaklarını ekle.** ZenRef’i aç, ardından öğeleri DOI, ISBN, bir PDF ile veya elle ekle. Zaten bir kitaplığın varsa RIS, BibTeX ya da CSL JSON içe aktar.
4. **Atıf yap.** Word Processor’da ZenRef panelinden bir atıf ekle, bir stil seç ve kaynakça ekle.
5. **Kendine göre ayarla.** Çalışma alanı ayarlarından bir tema, bir ana sayfa düzeni ve bir dil seç.

## Tipik bir araştırma iş akışı

Parçaların bir araya gelmesinin bir yolu şöyle:

1. ZenRef’te kaynak topla: DOI ya da ISBN ile, bir PDF’ten, Zotero Connector ile tarayıcıdan veya bir dosyayı içe aktararak.
2. PDF’leri PDF Reader’da oku ve önemli yerleri vurgula. İşaretler PDF’e kaydedilir.
3. Fikirlerini ZenMark’a not al.
4. Arapça kaynaklar için Maktabah Syamilah, Turath veya Makteb’de ara; pasajı dipnotuyla ekle ya da kitabı ZenRef’e kaydet. Muthalaah’ta konu kartları tut ve bunları atıflarıyla taslağına aktar.
5. Word Processor’da yaz, ZenRef panelinden atıf ekle ve bir kaynakça ekle.
6. Yayın yerin başka bir stil isterse atıf stilini değiştir; atıflar buna uyar.
7. Sonucu ihtiyacın olan biçimde dışa aktar veya paylaş.

## Verilerin ve gizlilik

- Belgeler cihazında düzenlenir.
- Dosyaların `Documents/ZenOffice` içinde ya da onları açtığın yerde durur.
- ZenRef kitaplığı, `Documents/ZenOffice` içindeki `zenref-library.json` dosyasıdır. Kaynaklarını yedeklemek için bu dosyayı kopyala.
- İnternet; Zotero eşitleme, DOI veya ISBN sorgulama, çevrimiçi kütüphaneler, çeviri ve eklentiler gibi çevrimiçi özellikleri istediğinde kullanılır. Bu hizmetler onlara gönderdiğin şeyleri alır ve kendi gizlilik koşulları vardır.

## SSS ve sorun giderme

**Düzenledikten sonra dosyam neden değişmedi?**
Düzenleyicinin otomatik kaydı kapalı. Değişikliklerin dosyaya yazılması için dosyayı kaydet.

**Uygulama ben kaydetmeden kapandı. Çalışmam kayboldu mu?**
Büyük olasılıkla hayır. ZenOffice kurtarma kopyaları tutar ve uygulamayı bir sonraki açışında çalışmanı kurtarmayı önerir.

**ZenOffice dosyalarımı açamıyor veya kaydedemiyor.**
Android ayarlarında ZenOffice için **Tüm dosyalara erişim** iznine izin verildiğini kontrol et.

**Düzenleyici bozuk görünüyor veya yüklenmiyor.**
Android System WebView’i güncelle.

**Kaynaklarımı nasıl yedeklerim?**
`Documents/ZenOffice` içindeki `zenref-library.json` dosyasını kopyala. Ayrıca zotero.org ile eşitleyebilir veya CSL JSON, BibTeX ya da RIS olarak dışa aktarabilirsin.

**Zotero Connector ZenRef’e kaydetmiyor.**
Eklentileri destekleyen bir Android tarayıcısı kullandığından, ZenOffice’in çalıştığından ve ZenRef sekmesinin açık olduğundan emin ol.

**ZenOffice çevrimdışı çalışır mı?**
Belge düzenleme cihazında gerçekleşir. Zotero eşitleme, DOI veya ISBN sorgulama, çevrimiçi kütüphaneler, çeviri ve eklentiler gibi çevrimiçi arama yapan özellikler için bağlantı gerekir.

**ZenRef, Zotero ile aynı şey mi?**
Hayır. ZenRef, Zotero’nun veri modelini izler ve zotero.org ile eşitlenebilir, ancak bağımsız bir projedir.

**Maktabah Syamilah, Bahits Qurani, Turath veya Makteb paneli Endonezce.**
Şimdilik bu beklenen bir durum. Bu dört panel henüz uygulamanın 14 diline çevrilmedi.

**Yazdırabilir miyim?**
Henüz hayır. Yazdırma desteklenmiyor. Dosyanı dışa aktarabilir veya paylaşıp başka bir uygulamadan yazdırabilirsin.

**Geri bildirimi nasıl iletirim ya da hata bildiririm?**
Bu depoda bir issue aç.

## Web uygulamasını derleme

```sh
npm install
npm run build
```

Birlikte gelen düzenleyici varlıkları büyüktür, bu yüzden klonlama biraz zaman alır. Bu komutlar yalnızca web uygulamasını derler, Android paketini değil.

## Teşekkürler

ZenOffice başkalarının emeği üzerinde duruyor. Teşekkürler.

- [onlyoffice-web-local](https://github.com/sweetwisdom/onlyoffice-web-local), sweetwisdom’dan; ZenOffice’in çıkış noktası olan proje
- [ONLYOFFICE](https://www.onlyoffice.com), düzenleyiciler
- [se-office](https://github.com/Qihoo360/se-office), düzenleyici web SDK’sının kaynağı
- [onlyoffice-x2t-wasm](https://github.com/cryptpad/onlyoffice-x2t-wasm), CryptPad’den; dosya dönüştürme
- [Zotero](https://www.zotero.org), ZenRef’in veri modelini izlediği proje
- [OpenMarkdown](https://openmarkdown.ai/), ZenMark’ın kalbi
- [PDF.js](https://mozilla.github.io/pdf.js/) ve [pdf-lib](https://pdf-lib.js.org), PDF Reader

## Destek

ZenOffice işine yarıyorsa, [geliştirmesine Saweria’dan destek olabilirsin](https://saweria.co/zenoffice).

## Lisans

AGPL-3.0. Üçüncü taraf bileşenler kendi lisanslarını korur.

Zotero, Corporation for Digital Scholarship’in tescilli ticari markasıdır. ZenRef ve ZenOffice bağımsız projelerdir; Zotero, ONLYOFFICE, Mendeley veya Obsidian ile bağlantılı değildir ve onlar tarafından onaylanmamıştır.
