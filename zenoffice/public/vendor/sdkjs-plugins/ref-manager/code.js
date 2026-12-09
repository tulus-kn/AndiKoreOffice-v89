// REFP2
// REFP3
// REFP3b
(function (w) {
  var STYLE = "csl/chicago-notes-bibliography-16th-edition.csl";
  var S = {
    en: { a: "Author (Family, Given; separate several with ;)", t: "Title", y: "Year", p: "Page", c: "Citation language", ins: "Insert citation", scan: "Scan", ref: "Refresh text", bib: "Bibliography", ok: "Citation inserted", fail: "Failed", need: "Fill author and title", nf: "No citations found", upd: "updated", found: "citation(s) found", noc: "citeproc not loaded" },
    id: { a: "Penulis (Keluarga, Nama; pisahkan beberapa dengan ;)", t: "Judul", y: "Tahun", p: "Halaman", c: "Bahasa sitasi", ins: "Sisipkan sitasi", scan: "Pindai", ref: "Segarkan teks", bib: "Daftar pustaka", ok: "Sitasi disisipkan", fail: "Gagal", need: "Isi penulis dan judul", nf: "Tidak ada sitasi", upd: "diperbarui", found: "sitasi ditemukan", noc: "citeproc belum termuat" }
  };
  var L = "en";
  S.en.mv = "{n} moved"; S.en.mvf = "{n} not moved"; // REF8b
  S.id.mv = "{n} dipindah"; S.id.mvf = "{n} gagal dipindah"; S.en.res = "Results"; S.id.res = "Hasil"; S.en.nores = "No results yet"; S.id.nores = "Belum ada hasil"; /* REF11-7e */
/* ZLANG-S */
  S["zh"] = {"a": "作者（姓，名；多位作者用 ; 分隔）", "t": "标题", "y": "年份", "p": "页码", "c": "引文语言", "ins": "插入引文", "scan": "扫描", "ref": "刷新文本", "bib": "参考文献", "ok": "引文已插入", "fail": "失败", "need": "请填写作者和标题", "nf": "未找到引文", "upd": "已更新", "found": "条引文已找到", "noc": "citeproc 未加载", "mv": "已移动 {n}", "mvf": "未移动 {n}", "res": "结果", "nores": "暂无结果"};
  S["zh-TW"] = {"a": "作者（姓，名；多位作者以 ; 分隔）", "t": "標題", "y": "年份", "p": "頁碼", "c": "引文語言", "ins": "插入引文", "scan": "掃描", "ref": "重新整理文字", "bib": "參考文獻", "ok": "引文已插入", "fail": "失敗", "need": "請填寫作者與標題", "nf": "找不到引文", "upd": "已更新", "found": "筆引文已找到", "noc": "citeproc 未載入", "mv": "已移動 {n}", "mvf": "未移動 {n}", "res": "結果", "nores": "尚無結果"};
  S["ms"] = {"a": "Pengarang (Keluarga, Nama; pisahkan beberapa dengan ;)", "t": "Tajuk", "y": "Tahun", "p": "Halaman", "c": "Bahasa petikan", "ins": "Sisip petikan", "scan": "Imbas", "ref": "Muat semula teks", "bib": "Bibliografi", "ok": "Petikan disisipkan", "fail": "Gagal", "need": "Isi pengarang dan tajuk", "nf": "Tiada petikan ditemui", "upd": "dikemas kini", "found": "petikan ditemui", "noc": "citeproc tidak dimuatkan", "mv": "{n} dipindahkan", "mvf": "{n} tidak dipindahkan", "res": "Hasil", "nores": "Belum ada hasil"};
  S["ar"] = {"a": "المؤلف (العائلة، الاسم؛ افصل بين عدة مؤلفين بـ ;)", "t": "العنوان", "y": "السنة", "p": "الصفحة", "c": "لغة الاستشهاد", "ins": "إدراج استشهاد", "scan": "فحص", "ref": "تحديث النص", "bib": "قائمة المراجع", "ok": "تم إدراج الاستشهاد", "fail": "فشل", "need": "أدخل المؤلف والعنوان", "nf": "لم يُعثر على استشهادات", "upd": "تم التحديث", "found": "استشهاد(ات) وُجدت", "noc": "لم يتم تحميل citeproc", "mv": "تم نقل {n}", "mvf": "لم يتم نقل {n}", "res": "النتائج", "nores": "لا توجد نتائج بعد"};
  S["es"] = {"a": "Autor (Apellido, Nombre; separe varios con ;)", "t": "Título", "y": "Año", "p": "Página", "c": "Idioma de la cita", "ins": "Insertar cita", "scan": "Escanear", "ref": "Actualizar texto", "bib": "Bibliografía", "ok": "Cita insertada", "fail": "Error", "need": "Rellene autor y título", "nf": "No se encontraron citas", "upd": "actualizado", "found": "cita(s) encontrada(s)", "noc": "citeproc no cargado", "mv": "{n} movido(s)", "mvf": "{n} no movido(s)", "res": "Resultados", "nores": "Aún no hay resultados"};
  S["fr"] = {"a": "Auteur (Nom, Prénom ; séparez-en plusieurs par ;)", "t": "Titre", "y": "Année", "p": "Page", "c": "Langue de la citation", "ins": "Insérer la citation", "scan": "Analyser", "ref": "Actualiser le texte", "bib": "Bibliographie", "ok": "Citation insérée", "fail": "Échec", "need": "Renseignez l’auteur et le titre", "nf": "Aucune citation trouvée", "upd": "mis à jour", "found": "citation(s) trouvée(s)", "noc": "citeproc non chargé", "mv": "{n} déplacé(s)", "mvf": "{n} non déplacé(s)", "res": "Résultats", "nores": "Aucun résultat pour le moment"};
  S["de"] = {"a": "Autor (Nachname, Vorname; mehrere mit ; trennen)", "t": "Titel", "y": "Jahr", "p": "Seite", "c": "Zitiersprache", "ins": "Zitat einfügen", "scan": "Scannen", "ref": "Text aktualisieren", "bib": "Literaturverzeichnis", "ok": "Zitat eingefügt", "fail": "Fehlgeschlagen", "need": "Autor und Titel ausfüllen", "nf": "Keine Zitate gefunden", "upd": "aktualisiert", "found": "Zitat(e) gefunden", "noc": "citeproc nicht geladen", "mv": "{n} verschoben", "mvf": "{n} nicht verschoben", "res": "Ergebnisse", "nores": "Noch keine Ergebnisse"};
  S["pt"] = {"a": "Autor (Sobrenome, Nome; separe vários com ;)", "t": "Título", "y": "Ano", "p": "Página", "c": "Idioma da citação", "ins": "Inserir citação", "scan": "Verificar", "ref": "Atualizar texto", "bib": "Bibliografia", "ok": "Citação inserida", "fail": "Falhou", "need": "Preencha autor e título", "nf": "Nenhuma citação encontrada", "upd": "atualizado(s)", "found": "citação(ões) encontrada(s)", "noc": "citeproc não carregado", "mv": "{n} movido(s)", "mvf": "{n} não movido(s)", "res": "Resultados", "nores": "Ainda sem resultados"};
  S["ru"] = {"a": "Автор (Фамилия, Имя; несколько авторов разделяйте ;)", "t": "Название", "y": "Год", "p": "Страница", "c": "Язык цитаты", "ins": "Вставить цитату", "scan": "Сканировать", "ref": "Обновить текст", "bib": "Библиография", "ok": "Цитата вставлена", "fail": "Ошибка", "need": "Укажите автора и название", "nf": "Цитаты не найдены", "upd": "обновлено", "found": "цитат найдено", "noc": "citeproc не загружен", "mv": "перемещено: {n}", "mvf": "не перемещено: {n}", "res": "Результаты", "nores": "Результатов пока нет"};
  S["ja"] = {"a": "著者（姓, 名；複数はセミコロン ; で区切る）", "t": "タイトル", "y": "年", "p": "ページ", "c": "引用言語", "ins": "引用を挿入", "scan": "スキャン", "ref": "テキストを更新", "bib": "参考文献", "ok": "引用を挿入しました", "fail": "失敗しました", "need": "著者とタイトルを入力してください", "nf": "引用が見つかりません", "upd": "更新済み", "found": "件の引用が見つかりました", "noc": "citeproc が読み込まれていません", "mv": "{n} 件移動", "mvf": "{n} 件未移動", "res": "結果", "nores": "まだ結果はありません"};
  S["ko"] = {"a": "저자(성, 이름; 여러 명은 ; 로 구분)", "t": "제목", "y": "연도", "p": "페이지", "c": "인용 언어", "ins": "인용 삽입", "scan": "스캔", "ref": "텍스트 새로 고침", "bib": "참고문헌", "ok": "인용이 삽입되었습니다", "fail": "실패", "need": "저자와 제목을 입력하세요", "nf": "인용을 찾을 수 없습니다", "upd": "업데이트됨", "found": "개의 인용을 찾았습니다", "noc": "citeproc가 로드되지 않았습니다", "mv": "{n}개 이동됨", "mvf": "{n}개 이동 안 됨", "res": "결과", "nores": "아직 결과가 없습니다"};
  S["tr"] = {"a": "Yazar (Soyadı, Adı; birden fazlasını ; ile ayırın)", "t": "Başlık", "y": "Yıl", "p": "Sayfa", "c": "Atıf dili", "ins": "Atıf ekle", "scan": "Tara", "ref": "Metni yenile", "bib": "Kaynakça", "ok": "Atıf eklendi", "fail": "Başarısız", "need": "Yazar ve başlığı doldurun", "nf": "Atıf bulunamadı", "upd": "güncellendi", "found": "atıf bulundu", "noc": "citeproc yüklenmedi", "mv": "{n} taşındı", "mvf": "{n} taşınmadı", "res": "Sonuçlar", "nores": "Henüz sonuç yok"};
  var BIBT = { "en-US": "Bibliography", "id-ID": "Daftar Pustaka" };
  function T(k) { return (S[L] && S[L][k]) || S.en[k] || k; }
  var SEL = null; // REF4c2
  function el(i) { return document.getElementById(i); }
  function msg(m) { el("msg").textContent = m || ""; }
  var cache = {};
  function getText(u) {
    if (cache[u]) return Promise.resolve(cache[u]);
    return fetch(u).then(function (r) {
      if (!r.ok) throw new Error(u + " " + r.status);
      return r.text();
    }).then(function (t) { cache[u] = t; return t; });
  }
  function loadAllOld() {
    return Promise.all([getText(STYLE), getText("csl/locales-en-US.xml"), getText("csl/locales-id-ID.xml")]).then(function (a) {
      return { style: a[0], loc: { "en-US": a[1], "id-ID": a[2] } };
    });
  }
  function cslLang() {
    var v = "en-US";
    try { v = w.localStorage.getItem("ref-lang") || "en-US"; } catch (e) {}
    return /^[a-z]{2,3}(-[A-Z]{2})?$/.test(v) ? v : "en-US";
  }
  function hash(s) {
    var h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  }
  function authors(a) {
    return String(a || "").split(";").map(function (x) { return x.trim(); }).filter(Boolean).map(function (n) {
      var i = n.indexOf(",");
      if (i < 0) return { literal: n };
      return { family: n.slice(0, i).trim(), given: n.slice(i + 1).trim() };
    });
  }
  // REF11-5a: item CSL lengkap dari item pustaka, memakai pemetaan skema Zotero (refmap.js)
  var TOZ = { "article-journal": "journalArticle", chapter: "bookSection" };
  var CORE_V = { title: 1, "container-title": 1, publisher: 1, volume: 1, issue: 1, page: 1, URL: 1 };
  function zres(zt, fl, id) {
    for (var k in zt.f) {
      if (!Object.prototype.hasOwnProperty.call(zt.f, k)) continue;
      if ((k === id || zt.f[k] === id) && fl[k]) return String(fl[k]).trim();
    }
    return "";
  }
  function dparts(s) {
    var m = /^(\d{4})(?:[\/-](\d{1,2}))?(?:[\/-](\d{1,2}))?/.exec(String(s || "").trim());
    if (!m) return null;
    var o = [parseInt(m[1], 10)];
    if (m[2]) { o.push(parseInt(m[2], 10)); if (m[3]) o.push(parseInt(m[3], 10)); }
    return o;
  }
  function fromSel(it, d) {
    var Z = w.ZENMAP, zid = TOZ[SEL.type] || SEL.type, zt = Z && Z.ty && Z.ty[zid];
    if (!zt) return false;
    var fl = SEL.fields || {}, cr = SEL.creators || {}, i, j, l;
    it.type = Z.types[zid] || "document";
    var k0 = Z.names[zt.cr[0]] || "contributor";
    if (k0 !== "author") { delete it.author; it[k0] = authors(d.a); }
    for (i = 1; i < zt.cr.length; i++) {
      l = authors(cr[zt.cr[i]]);
      if (!l.length) continue;
      var kk = Z.names[zt.cr[i]] || "contributor";
      it[kk] = (it[kk] || []).concat(l);
    }
    if (SEL.container) it["container-title"] = SEL.container;
    if (SEL.publisher) it.publisher = SEL.publisher;
    if (SEL.volume) it.volume = SEL.volume;
    if (SEL.issue) it.issue = SEL.issue;
    if (SEL.pages) it.page = String(SEL.pages).replace(/\s*[\u2013\u2014]\s*/g, "-");
    if (SEL.url) it.URL = SEL.url;
    for (var v in Z.date) {
      if (!Object.prototype.hasOwnProperty.call(Z.date, v)) continue;
      var ids = [].concat(Z.date[v]);
      for (j = 0; j < ids.length; j++) {
        var s = zres(zt, fl, ids[j]);
        if (!s && ids[j] === "date") s = SEL.year;
        var p = dparts(s);
        if (p) { it[v] = { "date-parts": [p] }; break; }
      }
    }
    for (var tv in Z.text) {
      if (!Object.prototype.hasOwnProperty.call(Z.text, tv)) continue;
      if (CORE_V[tv] || it[tv]) continue;
      var cands = [].concat(Z.text[tv]);
      for (j = 0; j < cands.length; j++) {
        var val = zres(zt, fl, cands[j]);
        if (val) { it[tv] = val; break; }
      }
    }
    if (!it.DOI && SEL.url) {
      var dm = /^https?:\/\/(?:dx\.)?doi\.org\/(10\.\d{4,9}\/\S+)$/i.exec(String(SEL.url).trim());
      if (dm) it.DOI = dm[1];
    }
    return true;
  }
  function mkItem(d) {
    var key = [d.a, d.t, d.y].join("|").toLowerCase();
    var it = { id: "r" + hash(key), type: "book", title: d.t, author: authors(d.a) };
    if (SEL && SEL.title === d.t && SEL.author === d.a && String(SEL.year || "") === (d.y || "")) {
      if (!fromSel(it, d)) {
        if (SEL.type) it.type = SEL.type;
        if (SEL.container) it["container-title"] = SEL.container;
        if (SEL.publisher) it.publisher = SEL.publisher;
        if (SEL.volume) it.volume = SEL.volume;
        if (SEL.issue) it.issue = SEL.issue;
        if (SEL.pages) it.page = SEL.pages;
        if (SEL.url) it.URL = SEL.url;
      }
    }
    if (!it.issued && /^[0-9]{4}$/.test(d.y || "")) it.issued = { "date-parts": [[parseInt(d.y, 10)]] };
    return it;
  }
  function fmt(d) {
    var s = (d.a || "") + ", " + (d.t || "");
    if (d.y) s += " (" + d.y + ")";
    if (d.p) s += ", " + d.p;
    return s + ".";
  }
  function parseTag(t) {
    try {
      if (t.indexOf("REF2:") === 0) {
        var c = JSON.parse(t.slice(5));
        if (c && c.item && c.item.id) return c;
      }
      if (t.indexOf("REF1:") === 0) {
        var d = JSON.parse(t.slice(5));
        return { item: mkItem(d), loc: d.p || "" };
      }
    } catch (e) {}
    return null;
  }
  function plain(s) {
    return String(s || "").replace(/<[^>]*>/g, "").replace(/&#38;|&amp;/g, "&").replace(/&#60;|&lt;/g, "<").replace(/&#62;|&gt;/g, ">").replace(/&quot;/g, "\"").replace(/&#160;|&nbsp;/g, " ");
  }
  function unent(s) {
    return String(s).replace(/&#38;|&amp;/g, "&").replace(/&#60;|&lt;/g, "<").replace(/&#62;|&gt;/g, ">").replace(/&quot;|&#34;/g, "\"").replace(/&#160;|&nbsp;/g, " ").replace(/&#39;|&apos;/g, "\u0027");
  }
  function segs(html) {
    var out = [], st = { i: 0, b: 0, sup: 0, sub: 0 }, re = /<(\/?)([a-zA-Z]+)[^>]*>|([^<]+)/g, m;
    while ((m = re.exec(html))) {
      if (m[3] !== undefined) {
        var tx = unent(m[3]);
        if (tx) out.push({ t: tx, i: st.i > 0, b: st.b > 0, sup: st.sup > 0, sub: st.sub > 0 });
        continue;
      }
      var tag = m[2].toLowerCase(), d = m[1] ? -1 : 1;
      if (tag === "i" || tag === "em") st.i = Math.max(0, st.i + d);
      else if (tag === "b" || tag === "strong") st.b = Math.max(0, st.b + d);
      else if (tag === "sup") st.sup = Math.max(0, st.sup + d);
      else if (tag === "sub") st.sub = Math.max(0, st.sub + d);
    }
    return out;
  }
  function trimSegs(sg) {
    if (!sg.length) return sg;
    sg[0].t = sg[0].t.replace(/^\s+/, "");
    sg[sg.length - 1].t = sg[sg.length - 1].t.replace(/\s+$/, "");
    return sg.filter(function (s) { return s.t; });
  }
  function bibEntries(eng) {
    try {
      var b = eng.makeBibliography();
      var list = (b && b[1]) || [];
      return list.map(function (x) { return trimSegs(segs(String(x).replace(/[\r\n]+/g, " ").replace(/<\/div>\s*<div class="csl-right-inline"/g, '</div> <div class="csl-right-inline"')) /* REF8c */); }).filter(function (s) { return s.length; });
    } catch (e) {
      console.log("REFP3b bib error", e);
      return [];
    }
  }
  function render(cl, res) {
    var items = {};
    cl.forEach(function (k) { (k.c.items || [{ item: k.c.item }]).forEach(function (z) { items[z.item.id] = z.item; }); });
    var sys = {
      retrieveLocale: function (l) { return res.loc[l] || res.loc["en-US"]; },
      retrieveItem: function (id) { return items[id]; }
    };
    var eng = new w.CSL.Engine(sys, res.style, cslLang(), true);
    try { eng.setOutputFormat("html"); } catch (e) {}
    var pre = [], out = [];
    cl.forEach(function (k, n) {
      var list = zrCluster(k.c);
      
      var cit = { citationID: "c" + n, citationItems: list, properties: { noteIndex: k.i + 1 } };
      var r = eng.processCitationCluster(cit, pre.slice(), []);
      var ups = (r && r[1]) || [];
      for (var u = 0; u < ups.length; u++) out[ups[u][0]] = String(ups[u][1] || "");
      pre.push([cit.citationID, k.i + 1]);
    });
    return { out: out, bib: bibEntries(eng) };
  }
  function scan(cb) { // REF5b
    w.Asc.plugin.callCommand(function () {
      var res = [];
      try {
        var ps = Api.GetDocument().GetFootnotesFirstParagraphs();
        for (var i = 0; i < ps.length; i++) {
          var tag = null, txt = "";
          try {
            var cc = ps[i].GetAllContentControls();
            for (var j = 0; j < cc.length; j++) {
              var tg = cc[j].GetTag();
              if (tg && /^REF[12]:/.test(tg)) { tag = tg; break; }
            }
          } catch (e1) { txt = "cc-err:" + e1 + " "; }
          try { txt += ps[i].GetText(); } catch (e2) {}
          res.push({ i: i, tag: tag, text: txt });
        }
      } catch (e) { res.push({ err: String(e) }); }
      return res;
    }, false, false, cb);
  }
  function scanFields(cb) {
    var done = false;
    var fin = function (r) { if (done) return; done = true; cb(Array.isArray(r) ? r : []); };
    setTimeout(function () { fin([]); }, 4000);
    try { w.Asc.plugin.executeMethod("GetAllAddinFields", [], fin); } catch (e) { fin([]); }
  }
  function zrItems(cit) { // ZREF-MULTI
    var a = cit.citationItems || [], out = [];
    for (var i = 0; i < a.length; i++) {
      var x = a[i];
      if (!x || !x.itemData) return null;
      if (!x.itemData.id) x.itemData.id = x.id;
      out.push({ item: x.itemData, src: x });
    }
    return out;
  }
  function zrCluster(c) {
    return (c.items || [{ item: c.item, src: { locator: c.loc } }]).map(function (z) {
      var s = z.src || {}, ci = { id: z.item.id };
      if (s.locator) { ci.locator = s.locator; ci.label = s.label || "page"; }
      ["prefix", "suffix", "suppress-author"].forEach(function (n) { if (s[n]) ci[n] = s[n]; });
      return ci;
    });
  }
  function parseField(f) {
    try {
      var v = String((f && (f.Value !== undefined ? f.Value : f.value)) || "");
      var p = v.indexOf("CSL_CITATION");
      if (p < 0) return null;
      var cit = JSON.parse(v.slice(p + 12).trim());
      var ci = cit && cit.citationItems && cit.citationItems[0];
      if (!ci || !ci.itemData) return null;
      var it = ci.itemData;
      if (!it.id) it.id = ci.id;
      var zl = zrItems(cit); if (!zl) return null; return { c: { item: it, loc: ci.locator || "", items: zl }, fid: (f.FieldId !== undefined ? f.FieldId : f.fieldId), val: v };
    } catch (e) { return null; }
  }
  function refresh(note, insBib) {
    var zrOnly = ZR.only, zrNoBib = ZR.noBib; ZR.only = ""; ZR.noBib = false;
    scan(function (r) {
      scanFields(function (fl) {
        var cl = [], used = {};
        (r || []).forEach(function (x) {
          if (!x || !x.tag) return;
          var c = parseTag(x.tag);
          if (c) cl.push({ kind: "cc", i: x.i, tag: x.tag, c: c });
        });
        fl.forEach(function (x) {
          var p = parseField(x);
          if (!p) return;
          var ct = String(x.Content !== undefined ? x.Content : x.content || "").trim(), pos = -1;
          if (ct) (r || []).forEach(function (y) {
            if (pos < 0 && y && !y.err && !y.tag && !used[y.i] && String(y.text).indexOf(ct) >= 0) pos = y.i;
          });
          if (pos >= 0) used[pos] = 1;
          cl.push({ kind: "f", i: pos, fid: p.fid, val: p.val, c: p.c });
        });
        cl.sort(function (a, b) { return (a.i < 0 ? 1e9 : a.i) - (b.i < 0 ? 1e9 : b.i); });
        if (!cl.length) { msg(T("nf")); return; }
        loadAll().then(function (res) {
          var rr = render(cl, res), out = rr.out;
          var legacy = [], fields = [], fup = [], lines = [];
          cl.forEach(function (k, n) {
            if (typeof out[n] !== "string" || !out[n]) return;
            var sg = segs(out[n]), pl = sg.map(function (s) { return s.t; }).join("");
            if (!pl) return;
            lines.push((lines.length + 1) + ". " + pl);
            if (zrOnly && (k.kind !== "f" || k.val.indexOf(zrOnly) < 0)) return;
            if (k.kind === "f") {
              fup.push({ FieldId: k.fid, Value: k.val, Content: pl });
              if (k.i >= 0) fields.push({ text: pl, segs: sg });
            } else legacy.push({ i: k.i, tag: k.tag, text: pl });
          });
          el("out").textContent = lines.join("\n");
          w.Asc.scope = { updates: legacy, fields: fields, bib: { title: BIBT[cslLang()] || "Bibliography", entries: zrNoBib ? [] : rr.bib, ins: !!insBib } };
          var go = function () {
            w.Asc.plugin.callCommand(function () {
              var out = { n: 0, it: 0, err: [] };
              try {
                var doc0 = Api.GetDocument();
                var ps = doc0.GetFootnotesFirstParagraphs();
                var u = Asc.scope.updates;
                for (var k = 0; k < u.length; k++) {
                  try {
                    var cc = ps[u[k].i].GetAllContentControls();
                    for (var j = 0; j < cc.length; j++) {
                      if (cc[j].GetTag() === u[k].tag) {
                        cc[j].RemoveAllElements();
                        cc[j].AddText(u[k].text);
                        out.n++;
                        break;
                      }
                    }
                  } catch (e1) { out.err.push(u[k].i + ":" + e1); }
                }
                var F = Asc.scope.fields;
                for (var a = 0; a < F.length; a++) {
                  out.n++;
                  for (var b = 0; b < ps.length; b++) {
                    try {
                      if (ps[b].GetText().indexOf(F[a].text) < 0) continue;
                      var whole = ps[b].Search(F[a].text);
                      if (whole && whole.length) { whole[0].SetItalic(false); whole[0].SetBold(false); }
                      for (var s = 0; s < F[a].segs.length; s++) {
                        var sg = F[a].segs[s];
                        if (!(sg.i || sg.b)) continue;
                        var rs = ps[b].Search(sg.t);
                        if (rs && rs.length) {
                          if (sg.i) rs[0].SetItalic(true);
                          if (sg.b) rs[0].SetBold(true);
                          out.it++;
                        }
                      }
                    } catch (e5) { out.err.push("it:" + e5); }
                  }
                }
              } catch (e) { out.err.push(String(e)); }
              try {
                var B = Asc.scope.bib;
                if (B && B.entries && B.entries.length) {
                  var doc = Api.GetDocument(), all = doc.GetAllContentControls(), tgt = null;
                  for (var z = 0; z < all.length; z++) {
                    try { if (all[z].GetTag() === "REFBIB") { tgt = all[z]; break; } } catch (e3) {}
                  }
                  if (tgt) {
                    var sdt = tgt || Api.CreateBlockLvlSdt();
                    if (tgt) tgt.RemoveAllElements(); else sdt.SetTag("REFBIB");
                    var mk = function (sg, head) {
                      var p = Api.CreateParagraph();
                      for (var q = 0; q < sg.length; q++) {
                        var rn = Api.CreateRun();
                        rn.AddText(sg[q].t);
                        if (sg[q].i) rn.SetItalic(true);
                        if (head || sg[q].b) rn.SetBold(true);
                        if (sg[q].sup) rn.SetVertAlign("superscript");
                        if (sg[q].sub) rn.SetVertAlign("subscript");
                        p.AddElement(rn);
                      }
                      if (!head) { var pr = p.GetParaPr(); pr.SetIndLeft(720); pr.SetIndFirstLine(-720); }
                      return p;
                    };
                    var idx = 0;
                    if (sdt.AddElement(mk([{ t: B.title }], true), idx++) === false) out.err.push("bib-head");
                    for (var e2 = 0; e2 < B.entries.length; e2++) {
                      if (sdt.AddElement(mk(B.entries[e2], false), idx++) === false) out.err.push("bib-add:" + e2);
                    }
                    if (!tgt) { if (doc.InsertContent([sdt], false) === false) out.err.push("bib-insert"); }
                    out.bib = tgt ? "updated" : "inserted";
                  }
                }
              } catch (e4) { out.err.push("bib:" + e4); }
              return out;
            }, false, true, function (o) {
              console.log("REF5b refresh", JSON.stringify(o));
              var s = (note ? note + " | " : "") + (o ? o.n : 0) + " " + T("upd");
              if (o && o.it) s += " (miring:" + o.it + ")";
              if (o && o.bib) s += " | bib: " + o.bib;
              setTimeout(function () { zbib(!!(o && o.bib === "updated"), fl, zrNoBib ? [] : rr.bib, insBib, s); }, 400); /* REF11-6c */
              if (o && o.err && o.err.length) s += " / " + o.err.join(" | ");
              msg(s);
            });
          };
          if (!fup.length) { go(); return; }
          var fired = false;
          var next = function () { if (fired) return; fired = true; go(); };
          setTimeout(next, 4000);
          try { w.Asc.plugin.executeMethod("UpdateAddinFields", [fup], next); } catch (e) { console.log("REF5b upd", e); next(); }
        }).catch(function (e) {
          msg("Error: " + (e && e.message ? e.message : e));
          console.log("REF5b error", e && e.stack ? e.stack : e);
        });
      });
    });
  }
  function zbib(legacy, fl, entries, ins, base) { // REF11-6b: field ZOTERO_BIBL satu paragraf per entri (PasteHtml di dalam field, cara plugin Zotero resmi 1.1.0)
    if (legacy || !entries || !entries.length) return;
    var ex = null;
    (fl || []).forEach(function (x) {
      var v = String((x && (x.Value !== undefined ? x.Value : x.value)) || "");
      if (!ex && v.indexOf("ZOTERO_BIBL") === 0) ex = x;
    });
    if (!ex && !ins) return;
    if (zbib.busy) { msg(base + " | bib: masih diproses"); return; }
    zbib.busy = true;
    var P = w.Asc.plugin;
    var val = ex ? String(ex.Value !== undefined ? ex.Value : ex.value) : 'ZOTERO_BIBL {"uncited":[],"omitted":[],"custom":[]} CSL_BIBLIOGRAPHY';
    var wrap = function (start, ms) {
      return new Promise(function (res) {
        var done = false;
        var fin = function (v) { if (!done) { done = true; clearTimeout(t); res(v); } };
        var t = setTimeout(function () { fin({ timeout: true }); }, ms || 6000);
        try { start(function (r) { fin({ r: r }); }); } catch (e) { fin({ err: String(e) }); }
      });
    };
    var X = function (name, args, ms) { return wrap(function (cb) { P.executeMethod(name, args || [], cb); }, ms); };
    var C = function (fn, ms) { return wrap(function (cb) { P.callCommand(fn, false, true, cb); }, ms); };
    var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    var J = function (v) { try { return JSON.stringify(v); } catch (e) { return String(v); } };
    var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };
    var html = entries.map(function (sg) {
      return "<p>" + sg.map(function (s) {
        var t = esc(s.t);
        if (s.sup) t = "<sup>" + t + "</sup>";
        if (s.sub) t = "<sub>" + t + "</sub>";
        if (s.b) t = "<b>" + t + "</b>";
        if (s.i) t = "<i>" + t + "</i>";
        return t;
      }).join("") + "</p>";
    }).join("");
    var fail = function (t) { console.log("REF11-6b gagal", t); msg(base + " | bib: " + t); };
    var run = async function () {
      var r, cur;
      if (ex) {
        var fid0 = String(ex.FieldId !== undefined ? ex.FieldId : ex.fieldId);
        msg(base + " | bib: memilih bibliografi lama..."); await X("SelectAddinField", [fid0]);
        cur = await X("GetCurrentAddinField");
        var cid = cur && cur.r ? (cur.r.FieldId !== undefined ? cur.r.FieldId : cur.r.fieldId) : null;
        if (cid !== null && cid !== undefined && String(cid) !== fid0) { fail("batal: bibliografi lama tidak terpilih, tidak ada yang dihapus"); return; }
        r = await C(function () {
          try { var g = Api.GetDocument().GetRangeBySelect(); return g ? String(g.GetText()).length : 0; } catch (e) { return -1; }
        });
        if (!(r.r > 0)) { fail("batal: seleksi bibliografi lama kosong, tidak ada yang dihapus"); return; }
        await X("RemoveSelectedContent");
      } else {
        w.Asc.scope = { title: BIBT[cslLang()] || "Bibliography" };
        r = await C(function () {
          try {
            var d = Api.GetDocument();
            if (d.GetCurrentFootEndnote()) return { err: "kursor di catatan kaki, pindahkan ke badan dokumen" };
            var p = d.GetCurrentParagraph();
            if (!p) return { err: "tidak ada paragraf di kursor" };
            if (String(p.GetText()).trim() !== "") { /* REF11-6d */
              var np = p.InsertParagraph("", "after", true);
              if (!np) return { err: "gagal membuat paragraf" };
              p = np;
            }
            var rn = Api.CreateRun();
            rn.AddText(Asc.scope.title);
            rn.SetBold(true);
            p.AddElement(rn);
            try { p.SetJc("center"); } catch (e1) { p.GetParaPr().SetJc("center"); }
            var n2 = p.InsertParagraph("", "after", true);
            if (!n2) return { err: "gagal membuat paragraf isi" };
            n2.GetRange().MoveCursorToPos(0);
            return { ok: 1 };
          } catch (e) { return { err: String(e) }; }
        });
        if (!r.r || r.r.err) { fail("batal: " + (r.r && r.r.err ? r.r.err : J(r))); return; }
        r = await C(function () {
          try { var q = Api.GetDocument().GetCurrentParagraph(); return !!q && String(q.GetText()).trim() === ""; } catch (e) { return false; }
        });
        if (r.r !== true) { fail("batal: kursor tidak di paragraf kosong"); return; }
      }
      msg(base + " | bib: membuat field..."); var a = await X("AddAddinField", [{ FieldId: "bib" + Date.now().toString(36), Value: val, Content: " " }]);
      if (a.timeout || a.err || !a.r) { fail("field gagal dibuat"); return; }
      var s2 = await C(function () {
        try { Api.GetDocument().MoveCursorLeft(1, true); return "ok"; } catch (e) { return "err:" + e; }
      });
      if (s2.r !== "ok") { fail("seleksi gagal: " + J(s2)); return; }
      msg(base + " | bib: menempel entri..."); var p2 = await X("PasteHtml", [html], 20000);
      if (p2.timeout || p2.err) { fail("PasteHtml " + (p2.timeout ? "timeout" : p2.err) + " (Ctrl+Z untuk membatalkan)"); return; }
      var f = null;
      for (var i = 0; i < 6 && !f; i++) {
        var g = await X("GetCurrentAddinField");
        f = g.r || null;
        if (!f) await sleep(150);
      }
      if (!f) { fail("field tidak ditemukan setelah paste (Ctrl+Z untuk membatalkan)"); return; }
      var fid = String(f.FieldId !== undefined ? f.FieldId : f.fieldId);
      await X("SelectAddinField", [fid]);
      w.Asc.scope = { title: BIBT[cslLang()] || "Bibliography" }; /* REF11-6g */
      var q = await C(function () {
        var o = { n: 0, empty: 0 };
        try {
          var g = Api.GetDocument().GetRangeBySelect();
          if (!g) return { nr: 1 };
          var ps = g.GetAllParagraphs();
          for (var i = 0; i < ps.length; i++) {
            if (String(ps[i].GetText()).trim() === "") { o.empty++; continue; }
            ps[i].SetIndLeft(720); ps[i].SetIndFirstLine(-720); o.n++;
          }
          try { /* REF11-6f: font entri ikut dokumen */
            var d0 = Api.GetDocument(), df = null, src = "";
            var prevP = function () { /* REF11-6g: paragraf badan terakhir sebelum judul */
              var all = d0.GetAllParagraphs(), T0 = Asc.scope.title, k0, j0;
              for (k0 = 0; k0 < all.length; k0++) {
                if (String(all[k0].GetText()).trim() === T0) {
                  for (j0 = k0 - 1; j0 >= 0; j0--) {
                    if (String(all[j0].GetText()).trim() !== "") return all[j0];
                  }
                  return null;
                }
              }
              return null;
            };
            var tries = [
              ["badan-range", function () { var p0 = prevP(); return p0 && p0.GetRange().GetTextPr().GetFontFamily(); }],
              ["badan-para", function () { var p1 = prevP(); return p1 && p1.GetTextPr().GetFontFamily(); }],
              ["normal", function () { return d0.GetStyle("Normal").GetTextPr().GetFontFamily(); }],
              ["default", function () { return d0.GetDefaultStyle("paragraph").GetTextPr().GetFontFamily(); }],
              ["tpr", function () { return d0.GetDefaultTextPr().GetFontFamily(); }]
            ];
            for (var t0 = 0; t0 < tries.length && !df; t0++) {
              try { var v0 = tries[t0][1](); if (v0 && typeof v0 === "string") { df = v0; src = tries[t0][0]; } } catch (e4) { o.fx = (o.fx || "") + tries[t0][0] + ":err "; }
            }
            if (df) { g.SetFontFamily(df); o.fb = src + "=" + df; } else { o.fb = "tidak terbaca"; }
          } catch (e6) { o.fe = String(e6); }
        } catch (e) { o.err = String(e); }
        return o;
      });
      var o = q.r || {};
      console.log("REF11-6b fmt", J(o));
      await X("MoveCursorOutsideField", [fid, false], 1500);
      msg(base + " | bib: field " + (o.n || 0) + "/" + entries.length + (o.empty ? " (kosong " + o.empty + ")" : "") + " | font: " + (o.fb || "-") + (o.fx ? " " + o.fx : "") + (o.err ? " / " + o.err : "") + (o.fe ? " / " + o.fe : ""));
    };
    run().catch(function (e) { fail(String(e)); }).then(function () { zbib.busy = false; });
  }
  function zkey(s) { // REF5e
    var C = "23456789ABCDEFGHIJKLMNPQRSTUVWXYZ", h = 5381, k = "";
    s = String(s);
    for (var i = 0; i < 8; i++) {
      for (var j = 0; j < s.length; j++) h = ((h << 5) + h + s.charCodeAt(j) + i) | 0;
      k += C.charAt((h >>> 0) % C.length);
    }
    return k;
  }
  function fixBase(cb) { // REF8d
    w.Asc.plugin.callCommand(function () {
      try {
        var d = Api.GetDocument(), g = d.GetRangeBySelect();
        if (!g) return "norange";
        g.SetVertAlign("baseline");
        return "ok";
      } catch (e) { return "err:" + e; }
    }, false, true, function (c) { console.log("REF8d", c); cb(); });
  }
  function convertOne(x, p, wantNote, cb) { // REF8b
    var cid0 = "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    var ct = String(x.Content !== undefined ? x.Content : x.content || "");
    var fld = [{ FieldId: "f" + cid0, Value: p.val, Content: ct }];
    var P = w.Asc.plugin;
    P.executeMethod("SelectAddinField", [p.fid], function (s) {
      if (!s) { cb(0); return; }
      P.callCommand(function () {
        try { return Api.GetDocument().GetCurrentFootEndnote() ? "n" : "b"; } catch (e) { return "err:" + e; }
      }, false, true, function (where) {
        console.log("REF8b where", where);
        if (where !== "n" && where !== "b") { cb(0); return; }
        if ((where === "n") === wantNote) { cb(2); return; }
        if (where === "n") {
          P.callCommand(function () {
            try {
              var d = Api.GetDocument(), c = d.GetCurrentFootEndnote();
              if (!c) return "nocur";
              if (!c.SelectNoteReference()) return "nosel";
              var g = d.GetRangeBySelect();
              if (!g) return "norange";
              g.Delete();
              return "ok";
            } catch (e) { return "err:" + e; }
          }, false, true, function (c) {
            console.log("REF8b del", c);
            if (c !== "ok") { cb(0); return; }
            P.executeMethod("AddAddinField", fld, function (r) { if (!r) { cb(0); return; } fixBase(function () { cb(1); }); });
          });
        } else {
          P.callCommand(function () {
            try {
              var d = Api.GetDocument(), g = d.GetRangeBySelect();
              if (!g) return "norange";
              g.Delete();
              var fn = d.AddFootnote(); Api.__zrFn = fn;
              return fn ? "ok" : "nofn";
            } catch (e) { return "err:" + e; }
          }, false, true, function (c) {
            console.log("REF8b body", c);
            if (c !== "ok") { cb(0); return; }
            P.executeMethod("AddAddinField", fld, function (r) {
              if (!r) { cb(0); return; }
              P.callCommand(function () {
                try { var fn = Api.__zrFn; Api.__zrFn = null; if (fn) fn.MoveCursorToNoteReference(false); return "ok"; } catch (e2) { return "err:" + e2; }
              }, false, true, function () { cb(1); });
            });
          });
        }
      });
    });
  }
  function fixAll(cb) { // REF8e
    scanFields(function (fl) {
      var ids = [], k = 0;
      for (var i = 0; i < fl.length; i++) { var q = parseField(fl[i]); if (q && q.fid) ids.push(q.fid); }
      var nx = function () {
        if (k >= ids.length) { cb(); return; }
        var id = ids[k++];
        w.Asc.plugin.executeMethod("SelectAddinField", [id], function (s) {
          if (!s) { nx(); return; }
          w.Asc.plugin.callCommand(function () {
            try {
              var d = Api.GetDocument();
              if (d.GetCurrentFootEndnote()) return "note";
              var g = d.GetRangeBySelect();
              if (!g) return "norange";
              var n = String(g.GetText()).length;
              g.SetVertAlign("baseline");
              return "ok:" + n;
            } catch (e) { return "err:" + e; }
          }, false, true, function (c) { console.log("REF8e", id, c); setTimeout(nx, 100); });
        });
      };
      nx();
    });
  }
  function convertAll(cb) { // REF8b
    loadIndex().then(function (ix) {
      var e = ix && ix.m[styleId()];
      if (!e) { cb(0, 0); return; }
      var wantNote = e[3] !== "i", done = {}, ok = 0, bad = 0;
      var step = function () {
        scanFields(function (fl) {
          var x = null, p = null, id = "";
          for (var i = 0; i < fl.length; i++) {
            var q = parseField(fl[i]);
            if (!q) continue;
            var m = /"citationID":"([^"]+)"/.exec(q.val);
            var k = m ? m[1] : "";
            if (!k || done[k]) continue;
            x = fl[i]; p = q; id = k; break;
          }
          if (!p) { if (wantNote) { cb(ok, bad); } else { fixAll(function () { cb(ok, bad); }); } return; }
          done[id] = 1;
          convertOne(x, p, wantNote, function (r) {
            if (r === 1) ok++; else if (r === 0) bad++;
            setTimeout(step, 200);
          });
        });
      };
      step();
    });
  }
  var ZR = { only: "", noBib: false }; // ZREF-PREF
  function zrOn(k) { try { return w.localStorage.getItem("oo-web-local-ref-auto-" + k) !== "0"; } catch (e) { return true; } }
  function zrAfter(cid) {
    ZR.only = zrOn("others") ? "" : cid;
    ZR.noBib = !zrOn("bib");
    refresh(T("ok"));
  }
  // ZCITE-PV
  function zrSegs(html) {
    var out = [];
    try {
      var d = document.createElement("div");
      d.innerHTML = String(html || "");
      var walk = function (n, i, b) {
        if (n.nodeType === 3) { if (n.nodeValue) out.push({ t: n.nodeValue, i: i, b: b }); return; }
        if (n.nodeType !== 1) return;
        var tg = n.tagName.toLowerCase(), st = n.style || {};
        var ni = i || tg === "i" || tg === "em" || st.fontStyle === "italic";
        var nb = b || tg === "b" || tg === "strong" || st.fontWeight === "bold";
        for (var k = 0; k < n.childNodes.length; k++) walk(n.childNodes[k], ni, nb);
      };
      walk(d, false, false);
    } catch (e) {}
    return out;
  }
  w.zrPreview = function (done) {
    var a = { id: "pv1", type: "book", title: "The Art of Scientific Writing", author: [{ family: "Miller", given: "Alan" }], publisher: "North Star Press", "publisher-place": "New York", issued: { "date-parts": [[2022]] } };
    var b = { id: "pv2", type: "article-journal", title: "Designing Better Research Workflows", author: [{ family: "Giannis", given: "Dara" }], "container-title": "Journal of Computational Biology", volume: "14", issue: "2", page: "101-118", issued: { "date-parts": [[2023]] } };
    loadAll().then(function (res) {
      var rr = render([{ c: { item: a }, i: 0 }, { c: { item: b }, i: 1 }], res); done(rr.bib, [zrSegs(rr.out[0]), zrSegs(rr.out[1])]);
    }).catch(function (e) { console.log("ZREF-PREF", e); done([]); });
  };
  function insert() { // REF8
    var d = { a: el("a").value.trim(), t: el("t").value.trim(), y: el("y").value.trim(), p: el("p").value.trim() };
    if (PICK.length < 1 && (!d.a || !d.t)) { msg(T("need")); return; }
    var many = PICK.length > 0 ? zrPicked(d.p) : null;
    var item = mkItem(d);
    var cid = "r" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    var ci = { id: item.id || cid, uris: ["http://zotero.org/users/local/zenref01/items/" + zkey(item.id || cid)], itemData: item };
    if (d.p) { ci.locator = d.p; ci.label = "page"; }
    var val = "ZOTERO_ITEM CSL_CITATION " + JSON.stringify({
      citationID: cid,
      properties: { noteIndex: 0 },
      citationItems: many ? many.ci : [ci],
      schema: "https://github.com/citation-style-language/schema/raw/master/csl-citation.json"
    });
    var fld = [{ FieldId: "f" + cid, Value: val, Content: many ? many.text : fmt(d) }];
    loadIndex().then(function (ix) {
      var e = ix && ix.m[styleId()];
      if (e && e[3] === "i") {
        w.Asc.plugin.executeMethod("AddAddinField", fld, function (r) {
          console.log("REF8 inline", JSON.stringify(r));
          if (r) zrAfter(cid); else msg(T("fail") + ": field");
        });
        return;
      }
      w.Asc.plugin.callCommand(function () {
        try { var fn = Api.GetDocument().AddFootnote(); Api.__zrFn = fn; return !!fn; } catch (e1) { return false; }
      }, false, true, function (ok) {
        if (!ok) { msg(T("fail") + ": footnote"); return; }
        w.Asc.plugin.executeMethod("AddAddinField", fld, function (r) {
          console.log("REF8 note", JSON.stringify(r));
          if (!r) { msg(T("fail") + ": field"); return; }
          w.Asc.plugin.callCommand(function () {
            try { var fn = Api.__zrFn; Api.__zrFn = null; if (!fn) return "nofn"; fn.MoveCursorToNoteReference(false); return "ok"; } catch (e2) { return "err:" + e2; }
          }, false, true, function (c) { console.log("REF8 cursor", c); zrAfter(cid); });
        });
      });
    });
  }
  function onScan() { // REF5b
    scan(function (r) {
      scanFields(function (fl) {
        r = r || [];
        var n = 0, lines = [];
        for (var k = 0; k < r.length; k++) {
          var x = r[k];
          if (x.err) { lines.push("ERR " + x.err); continue; }
          if (x.tag) n++;
          lines.push((lines.length + 1) + ". " + (x.tag ? "[REF] " : "- ") + String(x.text).slice(0, 90));
        }
        fl.forEach(function (f) {
          var p = parseField(f);
          if (p) { n++; lines.push("[FIELD] " + String(f.Content !== undefined ? f.Content : f.content || "").slice(0, 90)); }
        });
        el("out").textContent = lines.join("\n");
        msg(n ? n + " " + T("found") : T("nf"));
      });
    });
  }
  var EX = {}; // ZREF-EXP
  var ZT = {"en": {"zq": "Search by author, title or year", "zpre": "Prefix", "zsuf": "Suffix", "zom": "Omit author", "appendix": "Appendix", "book": "Book", "chapter": "Chapter", "column": "Column", "figure": "Figure", "folio": "Folio", "issue": "Issue", "line": "Line", "note": "Note", "page": "Page", "paragraph": "Paragraph", "part": "Part", "section": "Section", "verse": "Verse", "volume": "Volume"}, "id": {"zq": "Cari penulis, judul, atau tahun", "zpre": "Awalan", "zsuf": "Akhiran", "zom": "Sembunyikan penulis", "appendix": "Lampiran", "book": "Buku", "chapter": "Bab", "column": "Kolom", "figure": "Gambar", "folio": "Folio", "issue": "Nomor", "line": "Baris", "note": "Catatan", "page": "Halaman", "paragraph": "Paragraf", "part": "Bagian", "section": "Seksi", "verse": "Ayat", "volume": "Jilid"}, "zh": {"zq": "按作者、标题或年份搜索", "zpre": "前缀", "zsuf": "后缀", "zom": "省略作者", "appendix": "附录", "book": "册", "chapter": "章", "column": "栏", "figure": "图", "folio": "对开页", "issue": "期", "line": "行", "note": "注", "page": "页", "paragraph": "段落", "part": "部分", "section": "节", "verse": "节（诗句）", "volume": "卷"}, "zh-TW": {"zq": "依作者、標題或年份搜尋", "zpre": "前綴", "zsuf": "後綴", "zom": "省略作者", "appendix": "附錄", "book": "冊", "chapter": "章", "column": "欄", "figure": "圖", "folio": "對開頁", "issue": "期", "line": "行", "note": "註", "page": "頁", "paragraph": "段落", "part": "部分", "section": "節", "verse": "節（詩句）", "volume": "卷"}, "ms": {"zq": "Cari pengarang, tajuk atau tahun", "zpre": "Awalan", "zsuf": "Akhiran", "zom": "Tinggalkan pengarang", "appendix": "Lampiran", "book": "Buku", "chapter": "Bab", "column": "Lajur", "figure": "Rajah", "folio": "Folio", "issue": "Keluaran", "line": "Baris", "note": "Nota", "page": "Halaman", "paragraph": "Perenggan", "part": "Bahagian", "section": "Seksyen", "verse": "Ayat", "volume": "Jilid"}, "ar": {"zq": "ابحث بالمؤلف أو العنوان أو السنة", "zpre": "بادئة", "zsuf": "لاحقة", "zom": "حذف المؤلف", "appendix": "ملحق", "book": "كتاب", "chapter": "فصل", "column": "عمود", "figure": "شكل", "folio": "ورقة", "issue": "عدد", "line": "سطر", "note": "حاشية", "page": "صفحة", "paragraph": "فقرة", "part": "جزء", "section": "قسم", "verse": "آية", "volume": "مجلد"}, "es": {"zq": "Buscar por autor, título o año", "zpre": "Prefijo", "zsuf": "Sufijo", "zom": "Omitir autor", "appendix": "Apéndice", "book": "Libro", "chapter": "Capítulo", "column": "Columna", "figure": "Figura", "folio": "Folio", "issue": "Número", "line": "Línea", "note": "Nota", "page": "Página", "paragraph": "Párrafo", "part": "Parte", "section": "Sección", "verse": "Versículo", "volume": "Volumen"}, "fr": {"zq": "Rechercher par auteur, titre ou année", "zpre": "Préfixe", "zsuf": "Suffixe", "zom": "Omettre l’auteur", "appendix": "Annexe", "book": "Livre", "chapter": "Chapitre", "column": "Colonne", "figure": "Figure", "folio": "Folio", "issue": "Numéro", "line": "Ligne", "note": "Note", "page": "Page", "paragraph": "Paragraphe", "part": "Partie", "section": "Section", "verse": "Verset", "volume": "Volume"}, "de": {"zq": "Nach Autor, Titel oder Jahr suchen", "zpre": "Präfix", "zsuf": "Suffix", "zom": "Autor weglassen", "appendix": "Anhang", "book": "Buch", "chapter": "Kapitel", "column": "Spalte", "figure": "Abbildung", "folio": "Folio", "issue": "Heft", "line": "Zeile", "note": "Anmerkung", "page": "Seite", "paragraph": "Absatz", "part": "Teil", "section": "Abschnitt", "verse": "Vers", "volume": "Band"}, "pt": {"zq": "Pesquisar por autor, título ou ano", "zpre": "Prefixo", "zsuf": "Sufixo", "zom": "Omitir autor", "appendix": "Apêndice", "book": "Livro", "chapter": "Capítulo", "column": "Coluna", "figure": "Figura", "folio": "Fólio", "issue": "Número", "line": "Linha", "note": "Nota", "page": "Página", "paragraph": "Parágrafo", "part": "Parte", "section": "Seção", "verse": "Versículo", "volume": "Volume"}, "ru": {"zq": "Поиск по автору, названию или году", "zpre": "Префикс", "zsuf": "Суффикс", "zom": "Без автора", "appendix": "Приложение", "book": "Книга", "chapter": "Глава", "column": "Колонка", "figure": "Рисунок", "folio": "Лист", "issue": "Выпуск", "line": "Строка", "note": "Примечание", "page": "Страница", "paragraph": "Абзац", "part": "Часть", "section": "Раздел", "verse": "Стих", "volume": "Том"}, "ja": {"zq": "著者、タイトル、年で検索", "zpre": "接頭辞", "zsuf": "接尾辞", "zom": "著者を省略", "appendix": "付録", "book": "巻（Book）", "chapter": "章", "column": "段", "figure": "図", "folio": "フォリオ", "issue": "号", "line": "行", "note": "注", "page": "ページ", "paragraph": "段落", "part": "部", "section": "節", "verse": "節（詩句）", "volume": "巻"}, "ko": {"zq": "저자, 제목, 연도로 검색", "zpre": "접두어", "zsuf": "접미어", "zom": "저자 생략", "appendix": "부록", "book": "책", "chapter": "장", "column": "단", "figure": "그림", "folio": "폴리오", "issue": "호", "line": "행", "note": "주", "page": "쪽", "paragraph": "단락", "part": "부", "section": "절", "verse": "구절", "volume": "권"}, "tr": {"zq": "Yazar, başlık veya yıla göre ara", "zpre": "Önek", "zsuf": "Sonek", "zom": "Yazarı gizle", "appendix": "Ek", "book": "Kitap", "chapter": "Bölüm", "column": "Sütun", "figure": "Şekil", "folio": "Yaprak", "issue": "Sayı", "line": "Satır", "note": "Not", "page": "Sayfa", "paragraph": "Paragraf", "part": "Kısım", "section": "Kesim", "verse": "Ayet", "volume": "Cilt"}};
  var ZLOC = ["appendix", "book", "chapter", "column", "figure", "folio", "issue", "line", "note", "page", "paragraph", "part", "section", "verse", "volume"];
  function zt(k) {
    var c = L;
    try { if (c === "zh" && /tw|hk|hant/i.test(String(w.Asc.plugin.info.lang))) c = "zh-TW"; } catch (e) {}
    return (ZT[c] || ZT.en)[k] || ZT.en[k];
  }
  function zrExtra(c, id, page) {
    var e = EX[id] || {}, loc = String(e.locator || "").trim() || page;
    if (loc) { c.locator = loc; c.label = e.label || "page"; }
    if (e.prefix) c.prefix = e.prefix;
    if (e.suffix) c.suffix = e.suffix;
    if (e.omit) c["suppress-author"] = true;
  }
  function zrNode(tag, cls, text) {
    var n = document.createElement(tag);
    n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function zrDetail(r, x) {
    var e = EX[x.id] || (EX[x.id] = { label: "page" });
    if (L === "ar") el("lib").setAttribute("dir", "rtl");
    el("lib_q").placeholder = zt("zq");
    var tg = zrNode("button", "zx-tg"); tg.type = "button";
    var wrap = zrNode("div", "zx-wrap"), inner = zrNode("div", "zx-in"), grid = zrNode("div", "zx-grid");
    function input(key, ph) {
      var i = zrNode("input", "zx-i");
      i.placeholder = ph; i.value = e[key] || ""; i.autocomplete = "off";
      i.oninput = function () { e[key] = i.value; };
      return i;
    }
    var dd = zrNode("div", "zx-dd"), btn = zrNode("button", "zx-btn", zt(e.label)); btn.type = "button";
    btn.addEventListener("pointerdown", function () { btn._was = !!(ZLH && ZLH.owner === btn && ZLH.h.classList.contains("open")); }, true);
    btn.onclick = function () {
      zrLocPop(btn, e.label, function (k) { e.label = k; btn.textContent = zt(k); loc.placeholder = zt(k); });
    };
    dd.appendChild(btn);
    var loc = input("locator", zt(e.label));
    var om = zrNode("div", "zx-om" + (e.omit ? " on" : ""), zt("zom"));
    om.onclick = function () { e.omit = !e.omit; om.classList.toggle("on", e.omit); };
    [input("prefix", zt("zpre")), input("suffix", zt("zsuf")), dd, loc, om].forEach(function (n) { grid.appendChild(n); });
    inner.appendChild(grid); wrap.appendChild(inner);
    wrap.onclick = function (ev) { ev.stopPropagation(); };
    if (e.open) r.classList.add("zx-open");
    tg.onclick = function (ev) {
      ev.stopPropagation();
      e.open = !e.open;
      r.classList.toggle("zx-open", e.open);
      if (!e.open) { dd.classList.remove("open"); if (ZLH && ZLH.owner === btn) ZLH.h.classList.remove("open"); }
    };
    r.appendChild(tg); r.appendChild(wrap);
  }
  var ZF = { sel: false, year: "", coll: "", cset: null }; w.zrZF = ZF; // ZREF-TRAY
  function zrTray() {
    var tr = el("zt-tray"), chips = el("zt-chips"), cnt = el("zt-cnt");
    if (!tr || !chips || !cnt || !w.zrTx) return;
    chips.textContent = "";
    PICK.forEach(function (v) {
      var c = document.createElement("span"); c.className = "zt-chip";
      var t = document.createElement("span"); t.className = "zt-t"; t.dir = "auto";
      t.textContent = (v.author || v.title || "?") + (v.year ? ", " + v.year : "");
      var b = document.createElement("button"); b.type = "button"; b.className = "zt-x";
      b.innerHTML = '<svg width="9" height="9" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M1.5 1.5l7 7M8.5 1.5l-7 7"/></svg>';
      b.onclick = function (ev) {
        ev.stopPropagation();
        var k = PICK.indexOf(v);
        if (k >= 0) PICK.splice(k, 1);
        zrPickSync();
      };
      c.appendChild(t); c.appendChild(b); chips.appendChild(c);
    });
    cnt.textContent = w.zrTx("sel", PICK.length);
    el("zt-can").textContent = w.zrTx("can", 0);
    tr.dir = w.zrDir();
    tr.classList.toggle("show", PICK.length > 0);
  }
  function zrPickSync() {
    var one = PICK.length === 1 ? PICK[0] : null;
    SEL = one;
    el("a").value = one ? one.author || "" : "";
    el("t").value = one ? one.title || "" : "";
    el("y").value = one ? one.year || "" : "";
    el("p").value = "";
    if (w.zrDraw) w.zrDraw();
    zrTray();
  }
  w.zrClear = function () { PICK.length = 0; zrPickSync(); };
  var ZLH = null; // ZREF-LOC
  function zrLocPop(btn, cur, pick) {
    if (!ZLH) {
      var hh0 = document.createElement("div"); hh0.className = "dd zx-float";
      var pp = document.createElement("div"); pp.className = "ddp";
      hh0.appendChild(pp); document.body.appendChild(hh0);
      ZLH = { h: hh0, p: pp, owner: null };
      document.addEventListener("scroll", function (ev) { if (!pp.contains(ev.target)) hh0.classList.remove("open"); }, true);
      w.addEventListener("resize", function () { hh0.classList.remove("open"); });
      new MutationObserver(function () {
        var o = ZLH.owner;
        if (o && o.parentNode) o.parentNode.classList.toggle("open", hh0.classList.contains("open"));
      }).observe(hh0, { attributes: true, attributeFilter: ["class"] });
    }
    var H = ZLH;
    if (btn._was) { btn._was = false; H.h.classList.remove("open"); return; }
    if (H.owner && H.owner !== btn && H.owner.parentNode) H.owner.parentNode.classList.remove("open");
    H.owner = btn;
    H.p.textContent = "";
    H.p.dir = L === "ar" ? "rtl" : "ltr";
    ZLOC.forEach(function (k) {
      var o = document.createElement("div");
      o.className = "li" + (k === cur ? " on" : "");
      o.textContent = zt(k);
      o.onclick = function () { H.h.classList.remove("open"); pick(k); };
      H.p.appendChild(o);
    });
    var r = btn.getBoundingClientRect();
    H.h.style.left = r.left + "px"; H.h.style.top = r.top + "px";
    H.h.style.width = r.width + "px"; H.h.style.height = r.height + "px";
    var need = Math.min(H.p.scrollHeight, 220) + 12, below = (w.innerHeight || 600) - r.bottom;
    if (below < need && r.top > below) H.h.classList.add("up"); else H.h.classList.remove("up");
    var on = H.p.querySelector(".on");
    if (on) H.p.scrollTop = on.offsetTop - 40;
    H.h.classList.add("open");
  }
  var PICK = []; // ZREF-PICK
  function zrPicked(page) {
    var ci = [], tx = [];
    PICK.forEach(function (v) {
      var d = { a: v.author || "", t: v.title || "", y: String(v.year || ""), p: "" };
      SEL = v;
      var it = mkItem(d);
      ci.push({ id: it.id, uris: ["http://zotero.org/users/local/zenref01/items/" + zkey(it.id)], itemData: it });
      zrExtra(ci[ci.length - 1], v.id, PICK.length === 1 ? page : "");
      tx.push(fmt(d));
    });
    SEL = null;
    return { ci: ci, text: tx.join(" ") };
  }
  function fillLib() { // REF7
    var box = el("lib"), q = el("lib_q"), items = [];
    try { items = JSON.parse(w.localStorage.getItem("oo-web-local-ref-library") || "{}").items || []; } catch (e) {}
    function draw() {
      var ql = q.value.trim().toLowerCase(), n = 0;
      box.innerHTML = "";
      items.forEach(function (x) {
        var hay = [x.title, x.author, x.year].join(" ").toLowerCase();
        if (ql && hay.indexOf(ql) < 0) return;
        if (ZF.sel && !PICK.some(function (z) { return z.id === x.id; })) return;
        if (ZF.year && String(x.year || "") !== ZF.year) return;
        if (ZF.coll && !(ZF.cset && ZF.cset[x.id])) return;
        if (n++ >= 50) return;
        var r = document.createElement("div");
        r.className = "li zr-ck" + (PICK.some(function (z) { return z.id === x.id; }) ? " on" : "");
        var a = document.createElement("b"); a.textContent = x.title || "?";
        var b = document.createElement("span"); b.textContent = [x.author, x.year].filter(Boolean).join(" \u00b7 ");
        r.appendChild(a); r.appendChild(b); zrDetail(r, x);
        r.onclick = function () {
          var k = -1;
          PICK.forEach(function (z, i) { if (z.id === x.id) k = i; });
          if (k < 0) PICK.push(x); else PICK.splice(k, 1);
          var one = PICK.length === 1 ? PICK[0] : null;
          SEL = one;
          el("a").value = one ? one.author || "" : "";
          el("t").value = one ? one.title || "" : "";
          el("y").value = one ? one.year || "" : "";
          el("p").value = "";
          r.classList.toggle("on", k < 0);
          zrTray(); if (ZF.sel && w.zrDraw) w.zrDraw();
        };
        box.appendChild(r);
      });
    }
    q.oninput = draw; w.zrDraw = draw; w.zrItems = items; // ZREF-LIVE
    w.zrReload = function () {
      try { items = JSON.parse(w.localStorage.getItem("oo-web-local-ref-library") || "{}").items || []; } catch (e) { return; }
      w.zrItems = items;
      for (var i = PICK.length - 1; i >= 0; i--) {
        var f = null;
        items.forEach(function (x) { if (x.id === PICK[i].id) f = x; });
        if (f) PICK[i] = f; else PICK.splice(i, 1);
      }
      if (ZF.coll) {
        var mt = null;
        try { mt = JSON.parse(w.localStorage.getItem("oo-web-local-ref-meta") || "null"); } catch (e2) {}
        var set = {}, im = (mt && mt.items) || {};
        Object.keys(im).forEach(function (k) {
          var cc = im[k] && im[k].colls;
          if (cc && cc.indexOf(ZF.coll) >= 0) set[k] = 1;
        });
        ZF.cset = set;
      }
      var top = box.scrollTop;
      draw();
      box.scrollTop = top;
      zrTray();
    };
    if (!w.zrWatch) {
      w.zrWatch = true;
      var rd = function (k) { try { return w.localStorage.getItem(k) || ""; } catch (e3) { return ""; } };
      var lb = rd("oo-web-local-ref-library"), mb = rd("oo-web-local-ref-meta");
      var tick = function () {
        if (document.hidden) return;
        var a = rd("oo-web-local-ref-library"), m = rd("oo-web-local-ref-meta");
        if (a === lb && m === mb) return;
        lb = a; mb = m;
        if (w.zrReload) w.zrReload();
      };
      setInterval(tick, 2000);
      w.addEventListener("storage", tick);
      w.addEventListener("focus", tick);
      document.addEventListener("visibilitychange", tick);
    }
    draw();
  }
  var IX = null, IXP = null; // REF6
  var DEF_STYLE = "chicago-notes-bibliography";
  var POP = ["chicago-notes-bibliography", "chicago-author-date", "apa", "modern-language-association", "harvard-cite-them-right", "ieee", "vancouver", "american-medical-association", "turabian-9th-edition", "nature", "elsevier-harvard"];
  function styleId() {
    var v = DEF_STYLE;
    try { v = w.localStorage.getItem("ref-style") || DEF_STYLE; } catch (e) {}
    return v;
  }
  function loadIndex() {
    if (IXP) return IXP;
    IXP = getText("csl/index.json").then(function (t) {
      var d = JSON.parse(t), m = {};
      d.s.forEach(function (r) { m[r[0]] = r; });
      IX = { s: d.s, l: d.l, m: m };
      return IX;
    }).catch(function (e) { console.log("REF6 index", e); IXP = null; return null; });
    return IXP;
  }
  function styleFile(ix) {
    var id = styleId(), e = ix && ix.m[id];
    return e ? (e[2] || id) : DEF_STYLE;
  }
  function loadAll() {
    return loadIndex().then(function (ix) {
      var lang = cslLang(), sf = styleFile(ix);
      return Promise.all([
        getText("csl/styles/" + sf + ".csl"),
        getText("csl/locales/locales-en-US.xml"),
        lang === "en-US" ? "" : getText("csl/locales/locales-" + lang + ".xml").catch(function () { return ""; })
      ]).then(function (a) {
        var loc = { "en-US": a[1] };
        if (a[2]) loc[lang] = a[2];
        return { style: a[0], loc: loc };
      });
    });
  }
  function fillLocales(ix) {
    var s = el("c");
    if (!ix || !ix.l || !ix.l.length) return;
    var dn = null;
    try { dn = new Intl.DisplayNames([L || "en"], { type: "language" }); } catch (e) {}
    s.innerHTML = "";
    ix.l.forEach(function (c) {
      var o = document.createElement("option"), nm = "";
      try { nm = dn ? dn.of(c) : ""; } catch (e2) {}
      o.value = c;
      o.textContent = nm && nm !== c ? nm + " (" + c + ")" : c;
      s.appendChild(o);
    });
    s.value = cslLang();
  }
  function fillStyles(ix, q) {
    var s = el("st");
    if (!ix) return;
    var ql = String(q || "").trim().toLowerCase(), cur = styleId(), n = 0;
    s.innerHTML = "";
    var add = function (r, sel) {
      var o = document.createElement("option");
      o.value = r[0]; o.textContent = r[1];
      if (sel) o.selected = true;
      s.appendChild(o);
    };
    var ce = ix.m[cur] || ix.m[DEF_STYLE];
    if (ce) add(ce, true);
    var list = ql ? ix.s : POP.map(function (k) { return ix.m[k]; }).filter(Boolean);
    for (var i = 0; i < list.length && n < 60; i++) {
      var r = list[i];
      if (ce && r[0] === ce[0]) continue;
      if (ql && r[1].toLowerCase().indexOf(ql) < 0 && r[0].indexOf(ql) < 0) continue;
      add(r, false); n++;
    }
  }
  function initDD() { // REF9c
    var q = el("lib_q"), lib = el("lib");
    var dd0 = document.createElement("div");
    dd0.className = "dd";
    q.parentNode.insertBefore(dd0, q);
    dd0.appendChild(q); dd0.appendChild(lib);
    function closeAll(except) {
      var a = document.querySelectorAll(".dd.open");
      for (var i = 0; i < a.length; i++) if (a[i] !== except) a[i].classList.remove("open");
    }
    function openDD(dd, pop) {
      closeAll(dd);
      var r = dd.getBoundingClientRect(), hh = Math.min(pop.scrollHeight, 220) + 12;
      var below = (w.innerHeight || 600) - r.bottom;
      if (below < hh && r.top > below) dd.classList.add("up"); else dd.classList.remove("up");
      dd.classList.add("open");
    }
    q.addEventListener("focus", function () { openDD(dd0, lib); });
    q.addEventListener("input", function () { openDD(dd0, lib); });
    /* ZREF-STAY: daftar tetap terbuka saat item dicentang */
    document.addEventListener("pointerdown", function (e) {
      var a = document.querySelectorAll(".dd.open");
      for (var i = 0; i < a.length; i++) if (!a[i].contains(e.target)) a[i].classList.remove("open");
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeAll(null); });
    function enhance(sel) {
      if (!sel) return;
      var wrap = document.createElement("div");
      wrap.className = "dd sel";
      sel.parentNode.insertBefore(wrap, sel);
      wrap.appendChild(sel);
      sel.classList.add("nat");
      var btn = document.createElement("button");
      btn.type = "button"; btn.className = "ddb";
      var pop = document.createElement("div");
      pop.className = "ddp";
      wrap.appendChild(btn); wrap.appendChild(pop);
      function label() {
        var o = sel.options[sel.selectedIndex];
        btn.textContent = o ? o.textContent : "";
      }
      function build() {
        pop.innerHTML = "";
        for (var i = 0; i < sel.options.length; i++) (function (o) {
          var r = document.createElement("div");
          r.className = "li" + (o.value === sel.value ? " on" : "");
          r.textContent = o.textContent;
          r.onclick = function () {
            wrap.classList.remove("open");
            if (sel.value !== o.value) {
              sel.value = o.value;
              label();
              sel.dispatchEvent(new Event("change"));
            }
          };
          pop.appendChild(r);
        })(sel.options[i]);
      }
      btn.onclick = function () {
        if (wrap.classList.contains("open")) { wrap.classList.remove("open"); return; }
        build(); openDD(wrap, pop);
        var on = pop.querySelector(".on");
        if (on) pop.scrollTop = on.offsetTop - 40;
      };
      new MutationObserver(label).observe(sel, { childList: true, subtree: true });
      sel.addEventListener("change", label);
      label();
    }
    enhance(el("st")); enhance(el("c"));
  }
  function initStyles() {
    initDD();
    el("st_q").oninput = function () { fillStyles(IX, el("st_q").value); };
    el("st").onchange = function () {
      var v = el("st").value;
      if (!v || v === styleId()) return;
      try { w.localStorage.setItem("ref-style", v); } catch (e) {}
      fillStyles(IX, el("st_q").value);
      convertAll(function (ok, bad) {
        var n = "";
        if (ok) n = T("mv").replace("{n}", ok);
        if (bad) n += (n ? " | " : "") + T("mvf").replace("{n}", bad);
        refresh(n);
      });
    };
    loadIndex().then(function (ix) { fillLocales(ix); fillStyles(ix, ""); });
  }
  function texts() {
    ["a", "t", "y", "p", "c"].forEach(function (k) { el("l_" + k).textContent = T(k); });
    el("ins").textContent = T("ins");
    el("scan").textContent = T("scan");
    el("ref").textContent = T("ref");
    el("bib").textContent = T("bib"); el("res").textContent = T("res");
  }
  function theme(t) { // REF11-7c: nilai tema asli editor jadi variabel CSS
    var r = document.documentElement;
    r.classList.toggle("dk", !!(t && (t.type || t.Type) === "dark"));
    try {
      r.style.setProperty("--zr-bw", (1 / (w.devicePixelRatio || 1)) + "px");
      if (t) for (var k in t) {
        if (Object.prototype.hasOwnProperty.call(t, k) && /^(background|text|border|highlight|icon)-[a-z-]+$/.test(k)) r.style.setProperty("--" + k, String(t[k]));
      }
    } catch (e) { console.log("REF11-7c", e); }
  }
  w.Asc.plugin.onThemeChanged = theme;
  function zpop() { // REF11-7b: status dan daftar hasil jadi popup di kanan panel
    var m = el("msg"), o = el("out"), pop = null, bound = [], failed = false, last = { m: "", o: "" }, closedAt = 0;
    var th = function (k, d) { try { var t = w.Asc.plugin.theme; return (t && t[k]) || d; } catch (e) { return d; } };
    var unbind = function () {
      bound.forEach(function (b) { try { b[0].removeEventListener("pointerdown", b[1], true); } catch (e) {} });
      bound = [];
    };
    var close = function (clear) {
      var p = pop; pop = null; unbind();
      if (p) { p.style.opacity = "0"; setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, 160); }
      if (clear) { if (m.textContent) m.textContent = ""; if (o.textContent) o.textContent = ""; }
    };
    var fallback = function (e) {
      failed = true; console.log("REF11-7b gagal", e);
      m.style.display = ""; o.style.display = ""; close(false);
    };
    var render = function () {
      if (failed) return;
      var tm = m.textContent, to = o.textContent;
      if (!tm && !to) { close(false); return; } last = { m: tm, o: to };
      try {
        var fe = w.frameElement;
        if (!fe) throw new Error("frameElement kosong");
        var pd = fe.ownerDocument, pw = pd.defaultView, fresh = !pop;
        if (fresh) {
          pop = pd.createElement("div");
          pop.setAttribute("data-zenref-pop", "1");
          pd.body.appendChild(pop);
          var shut = function () { closedAt = Date.now(); close(true); };
          var x = w;
          for (var n = 0; n < 8; n++) {
            try { x.document.addEventListener("pointerdown", shut, true); bound.push([x.document, shut]); } catch (e1) {}
            if (x.parent === x) break;
            x = x.parent;
          }
        }
        var bw = (1 / (pw.devicePixelRatio || 1)) + "px";
        pop.style.cssText = "position:fixed;left:0;z-index:100000;box-sizing:border-box;max-width:360px;overflow:auto;padding:8px 10px;border-radius:4px;" +
          "font:12px/1.4 'Segoe UI',Arial,Helvetica,'Helvetica Neue',sans-serif;box-shadow:0 4px 15px rgba(0,0,0,.25);transition:opacity .16s ease,transform .16s ease;" +
          "background:" + th("background-normal", "#fff") + ";color:" + th("text-normal", "#1f2328") + ";border:" + bw + " solid " + th("border-regular-control", "#d5d8dd");
        while (pop.firstChild) pop.removeChild(pop.firstChild);
        if (tm) {
          var a = pd.createElement("div");
          a.style.cssText = "white-space:pre-wrap;word-break:break-word";
          a.textContent = tm; pop.appendChild(a);
        }
        if (to) {
          var b = pd.createElement("pre");
          b.style.cssText = "white-space:pre-wrap;word-break:break-word;font:11px/1.4 monospace;margin:" + (tm ? "8px" : "0") + " 0 0";
          b.textContent = to; pop.appendChild(b);
        }
        if (fresh) { pop.style.opacity = "0"; pop.style.transform = "translateX(-6px)"; }
        var r = fe.getBoundingClientRect(), vw = pw.innerWidth, vh = pw.innerHeight;
        var top = Math.max(8, r.top + 8);
        pop.style.top = top + "px";
        pop.style.maxHeight = Math.max(80, vh - top - 8) + "px";
        var wd = pop.offsetWidth, left = r.right + 8;
        if (left + wd > vw - 8) left = Math.max(8, r.left - 8 - wd);
        pop.style.left = left + "px";
        if (fresh) {
          pw.requestAnimationFrame(function () { if (pop) { pop.style.opacity = "1"; pop.style.transform = "none"; } });
        } else { pop.style.opacity = "1"; pop.style.transform = "none"; }
      } catch (e) { fallback(e); }
    };
    m.style.display = "none"; o.style.display = "none";
    var mo = new MutationObserver(render), cfg = { childList: true, characterData: true, subtree: true };
    mo.observe(m, cfg); mo.observe(o, cfg);
    zpop.show = function () { // REF11-7e: tombol Hasil menampilkan atau menutup popup
      if (failed) return;
      if (Date.now() - closedAt < 600) return;
      if (!last.m && !last.o) last = { m: T("nores"), o: "" };
      m.textContent = last.m; o.textContent = last.o;
    };
  }
  w.Asc.plugin.init = function () {
    try { zpop(); } catch (e0) { console.log("REF11-7b", e0); }
    try { L = String((w.Asc.plugin.info && w.Asc.plugin.info.lang) || "en").slice(0, 2).toLowerCase(); } catch (e) {} try { if (L === "zh" && /tw|hk|hant/i.test(String(w.Asc.plugin.info.lang))) L = "zh-TW"; } catch (e) {} /* ZLANG-1 */
    if (w.Asc.plugin.theme) theme(w.Asc.plugin.theme);
    texts();
    el("c").value = cslLang();
    fillLib();
    initStyles();
    el("c").onchange = function () {
      try { w.localStorage.setItem("ref-lang", el("c").value); } catch (e) {}
      refresh("");
    };
    el("ins").onclick = insert;
    el("scan").onclick = onScan;
    el("ref").onclick = function () { refresh(""); };
    el("bib").onclick = function () { refresh("", true); }; el("res").onclick = function () { if (zpop.show) zpop.show(); };
    if (typeof w.CSL === "undefined") msg(T("noc"));
    console.log("REFP2 init", L, typeof w.Asc.plugin.callCommand, typeof w.CSL);
  };
  w.Asc.plugin.button = function () { window.Asc.plugin.executeCommand('close', ''); };
})(window);
