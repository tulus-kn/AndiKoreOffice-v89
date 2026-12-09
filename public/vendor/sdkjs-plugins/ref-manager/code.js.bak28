// REFP2
// REFP3
(function (w) {
  var STYLE = "csl/chicago-notes-bibliography-16th-edition.csl";
  var S = {
    en: { a: "Author (Family, Given; separate several with ;)", t: "Title", y: "Year", p: "Page", c: "Citation language", ins: "Insert footnote citation", scan: "Scan", ref: "Refresh text", ok: "Citation inserted", fail: "Failed", need: "Fill author and title", nf: "No citations found", upd: "updated", found: "citation(s) found", noc: "citeproc not loaded" },
    id: { a: "Penulis (Keluarga, Nama; pisahkan beberapa dengan ;)", t: "Judul", y: "Tahun", p: "Halaman", c: "Bahasa sitasi", ins: "Sisipkan sitasi catatan kaki", scan: "Pindai", ref: "Segarkan teks", ok: "Sitasi disisipkan", fail: "Gagal", need: "Isi penulis dan judul", nf: "Tidak ada sitasi", upd: "diperbarui", found: "sitasi ditemukan", noc: "citeproc belum termuat" }
  };
  var L = "en";
  function T(k) { return (S[L] && S[L][k]) || S.en[k] || k; }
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
  function loadAll() {
    return Promise.all([getText(STYLE), getText("csl/locales-en-US.xml"), getText("csl/locales-id-ID.xml")]).then(function (a) {
      return { style: a[0], loc: { "en-US": a[1], "id-ID": a[2] } };
    });
  }
  function cslLang() {
    var v = "en-US";
    try { v = w.localStorage.getItem("ref-lang") || "en-US"; } catch (e) {}
    return v === "id-ID" ? "id-ID" : "en-US";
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
  function mkItem(d) {
    var key = [d.a, d.t, d.y].join("|").toLowerCase();
    var it = { id: "r" + hash(key), type: "book", title: d.t, author: authors(d.a) };
    if (/^[0-9]{4}$/.test(d.y || "")) it.issued = { "date-parts": [[parseInt(d.y, 10)]] };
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
  function render(cl, res) {
    var items = {};
    cl.forEach(function (k) { items[k.c.item.id] = k.c.item; });
    var sys = {
      retrieveLocale: function (l) { return res.loc[l] || res.loc["en-US"]; },
      retrieveItem: function (id) { return items[id]; }
    };
    var eng = new w.CSL.Engine(sys, res.style, cslLang(), true);
    try { eng.setOutputFormat("html"); } catch (e) {}
    var pre = [], out = [];
    cl.forEach(function (k, n) {
      var ci = { id: k.c.item.id };
      if (k.c.loc) { ci.locator = k.c.loc; ci.label = "page"; }
      var cit = { citationID: "c" + n, citationItems: [ci], properties: { noteIndex: k.i + 1 } };
      var r = eng.processCitationCluster(cit, pre.slice(), []);
      var ups = (r && r[1]) || [];
      for (var u = 0; u < ups.length; u++) out[ups[u][0]] = String(ups[u][1] || "");
      pre.push([cit.citationID, k.i + 1]);
    });
    return out;
  }
  function scan(cb) {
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
  function refresh(note) {
    scan(function (r) {
      var cl = [];
      (r || []).forEach(function (x) {
        if (!x || !x.tag) return;
        var c = parseTag(x.tag);
        if (c) cl.push({ i: x.i, tag: x.tag, c: c });
      });
      if (!cl.length) { msg(T("nf")); return; }
      loadAll().then(function (res) {
        var out = render(cl, res);
        var up = [], lines = [];
        cl.forEach(function (k, n) {
          if (typeof out[n] === "string" && out[n]) {
            var sg = segs(out[n]), pl = sg.map(function (s) { return s.t; }).join(""); if (!pl) return; up.push({ i: k.i, tag: k.tag, text: pl, segs: sg });
            lines.push((k.i + 1) + ". " + pl);
          }
        });
        el("out").textContent = lines.join("\n");
        w.Asc.scope = { updates: up };
        w.Asc.plugin.callCommand(function () {
          var out = { n: 0, err: [] };
          try {
            var ps = Api.GetDocument().GetFootnotesFirstParagraphs();
            var u = Asc.scope.updates;
            for (var k = 0; k < u.length; k++) {
              try {
                var cc = ps[u[k].i].GetAllContentControls();
                for (var j = 0; j < cc.length; j++) {
                  if (cc[j].GetTag() === u[k].tag) {
                    cc[j].RemoveAllElements(); var sg = u[k].segs || [], good = sg.length > 0; for (var q = 0; q < sg.length && good; q++) { var rn = Api.CreateRun(); rn.AddText(sg[q].t); if (sg[q].i) rn.SetItalic(true); if (sg[q].b) rn.SetBold(true); if (sg[q].sup) rn.SetVertAlign("superscript"); if (sg[q].sub) rn.SetVertAlign("subscript"); if (cc[j].AddElement(rn, cc[j].GetElementsCount()) === false) good = false; }
                    if (!good) { cc[j].RemoveAllElements(); cc[j].AddText(u[k].text); out.fb = (out.fb || 0) + 1; }
                    out.n++;
                    break;
                  }
                }
              } catch (e1) { out.err.push(u[k].i + ":" + e1); }
            }
          } catch (e) { out.err.push(String(e)); }
          return out;
        }, false, true, function (o) {
          console.log("REFP2 refresh", JSON.stringify(o));
          var s = (note ? note + " | " : "") + (o ? o.n : 0) + " " + T("upd");
          if (o && o.fb) s += " (plain:" + o.fb + ")"; if (o && o.err && o.err.length) s += " / " + o.err.join(" | ");
          msg(s);
        });
      }).catch(function (e) {
        msg("Error: " + (e && e.message ? e.message : e));
        console.log("REFP2 error", e && e.stack ? e.stack : e);
      });
    });
  }
  function insert() {
    var d = { a: el("a").value.trim(), t: el("t").value.trim(), y: el("y").value.trim(), p: el("p").value.trim() };
    if (!d.a || !d.t) { msg(T("need")); return; }
    var c = { item: mkItem(d), loc: d.p };
    w.Asc.scope = { tag: "REF2:" + JSON.stringify(c), text: fmt(d) };
    w.Asc.plugin.callCommand(function () {
      var out = { ok: false, steps: [] };
      try {
        var fn = Api.GetDocument().AddFootnote();
        out.steps.push("footnote:" + !!fn);
        if (!fn) return out;
        var p = fn.GetElement(0);
        out.steps.push("para:" + !!p);
        if (!p) return out;
        p.AddText(" ");
        out.steps.push("space");
        var sdt = p.AddInlineLvlSdt();
        out.steps.push("sdt:" + !!sdt);
        sdt.SetTag(Asc.scope.tag);
        sdt.AddText(Asc.scope.text);
        out.steps.push("filled");
        try { fn.MoveCursorToNoteReference(false); out.steps.push("cursor"); } catch (e1) { out.steps.push("cursor-err:" + e1); }
        out.ok = true;
      } catch (e) { out.steps.push("err:" + e); }
      return out;
    }, false, true, function (r) {
      console.log("REFP2 insert", JSON.stringify(r));
      if (r && r.ok) refresh(T("ok"));
      else msg(T("fail") + ": " + (r && r.steps ? r.steps.join(" > ") : "?"));
    });
  }
  function onScan() {
    scan(function (r) {
      r = r || [];
      var n = 0, lines = [];
      for (var k = 0; k < r.length; k++) {
        var x = r[k];
        if (x.err) { lines.push("ERR " + x.err); continue; }
        if (x.tag) n++;
        lines.push((x.i + 1) + ". " + (x.tag ? "[REF] " : "- ") + String(x.text).slice(0, 90));
      }
      el("out").textContent = lines.join("\n");
      msg(n ? n + " " + T("found") : T("nf"));
    });
  }
  function texts() {
    ["a", "t", "y", "p", "c"].forEach(function (k) { el("l_" + k).textContent = T(k); });
    el("ins").textContent = T("ins");
    el("scan").textContent = T("scan");
    el("ref").textContent = T("ref");
  }
  function theme(t) { document.documentElement.classList.toggle("dk", !!(t && t.type === "dark")); }
  w.Asc.plugin.onThemeChanged = theme;
  w.Asc.plugin.init = function () {
    try { L = String((w.Asc.plugin.info && w.Asc.plugin.info.lang) || "en").slice(0, 2).toLowerCase(); } catch (e) {}
    if (w.Asc.plugin.theme) theme(w.Asc.plugin.theme);
    texts();
    el("c").value = cslLang();
    el("c").onchange = function () {
      try { w.localStorage.setItem("ref-lang", el("c").value); } catch (e) {}
      refresh("");
    };
    el("ins").onclick = insert;
    el("scan").onclick = onScan;
    el("ref").onclick = function () { refresh(""); };
    if (typeof w.CSL === "undefined") msg(T("noc"));
    console.log("REFP2 init", L, typeof w.Asc.plugin.callCommand, typeof w.CSL);
  };
  w.Asc.plugin.button = function () {};
})(window);
