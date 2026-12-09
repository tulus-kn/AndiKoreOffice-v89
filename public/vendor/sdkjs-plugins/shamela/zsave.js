// ZSAVE2: tombol ZenRef di plugin Syamilah (tab Baca) + dialog tinjau -> kotak surat ZenRef (P3a). Belum diuji.
(function () {
  'use strict';
  var DK = 'oo-web-local-translit-words';
  var T = window.ZrTranslit, T2 = window.ZrTranslit2, C = window.ZrCard, P = window.ZrPayload;
  var KEYS = ['title', 'fam', 'giv', 'lit', 'editor', 'pub', 'city'];
  var MODE = { title: 'title', fam: 'name', giv: 'name', lit: 'name', editor: 'name', pub: 'name', city: 'place' };
  var LAB = { title: 'Judul', fam: 'Nisbah / nama keluarga', giv: 'Nama depan', lit: 'Nama penulis', editor: 'Muhaqqiq', pub: 'Penerbit', city: 'Kota terbit' };
  var KUNYA = { '\u0627\u0628\u0648': 1, '\u0627\u0628\u064A': 1, '\u0627\u0628\u0646': 1, '\u0627\u0645': 1 };
  var dict = {}, scheme = 'id', nameMode = 'split', edType = 'editor', F = {}, B = null, bk = '', authorId = '', ov = null, PI = {}, ui = {};

  function el(t, c, h) {
    var e = document.createElement(t);
    if (c) e.className = c;
    if (h != null) e.textContent = h;
    return e;
  }
  function say(t) { try { window.__zsx.msg(t); } catch (e) {} }
  function loadDict() {
    try {
      var d = JSON.parse(window.localStorage.getItem(DK) || '{}');
      return d && typeof d === 'object' && !Array.isArray(d) ? d : {};
    } catch (e) { return {}; }
  }
  function saveDict() {
    try { window.localStorage.setItem(DK, JSON.stringify(dict)); } catch (e) { say('Kamus gagal disimpan'); }
  }
  function defScheme() {
    var l = '';
    try { l = window.localStorage.getItem('ref-lang') || ''; } catch (e) {}
    return 'skt'; // P4n: default ejaan SKB ts
  }
  function css() {
    if (document.getElementById('zs-css')) return;
    var s = el('style');
    s.id = 'zs-css';
    s.textContent = [
      '.zs-ov{position:fixed;left:0;top:0;right:0;bottom:0;z-index:9999;display:flex;align-items:flex-end;background:rgba(0,0,0,.35);opacity:0;transition:opacity .2s ease}',
      '.zs-ov.on{opacity:1}',
      '.zs-box{box-sizing:border-box;width:100%;max-height:94%;display:flex;flex-direction:column;background:var(--bg);color:var(--fg);font:12px AmiriAr,system-ui,sans-serif;border:.571429px solid var(--bd);border-radius:8px 8px 0 0;transform:translateY(32px);transition:transform .22s ease}',
      '.zs-ov.on .zs-box{transform:none}',
      '.zs-h{display:flex;justify-content:space-between;align-items:center;padding:8px 10px 6px;font-weight:600;font-size:13px}',
      '.zs-x{border:0;background:none;font:18px/1 system-ui,sans-serif;height:24px;width:24px;padding:0;cursor:pointer;color:var(--mut);border-radius:4px}',
      '.zs-x:hover{background:var(--hov)}',
      '.zs-bd{overflow-y:auto;padding:0 10px 6px}',
      '.zs-pv{background:var(--hov);border:.571429px solid var(--dv);border-radius:4px;padding:6px 8px;margin:2px 0 8px;line-height:1.4}',
      '.zs-pv small{display:block;color:var(--mut);font-size:10px;margin-bottom:2px;text-transform:uppercase;letter-spacing:.04em}',
      '.zs-sec{margin:10px 0 4px;font-weight:600;font-size:12px;color:var(--fg);border-bottom:.571429px solid var(--dv);padding-bottom:3px}',
      '.zs-seg{display:flex;gap:6px}',
      '.zs-seg button{flex:1;height:24px;padding:0 6px}',
      '.zs-seg button:hover{background:var(--hov)}',
      '.zs-seg button.on{background:var(--pri);border-color:var(--pri);color:#fff}',
      '.zs-f{margin:6px 0}',
      '.zs-l{font-size:11px;color:var(--mut);margin-bottom:2px}',
      '.zs-in{box-sizing:border-box;width:100%;height:24px;border:.571429px solid var(--bd);border-radius:4px;padding:1px 6px;font:12px AmiriAr,system-ui,sans-serif;background:var(--bg);color:var(--fg);outline:0}',
      '.zs-in:focus{border-color:var(--pri)}',
      '.zs-in.zs-warn{border-color:#d97706;background:rgba(245,158,11,.12)}',
      '.zs-gw{margin:4px 0 0;font-size:12px;line-height:1.9}',
      '.zs-gw mark{background:#fde047;color:#111;padding:1px 5px;border-radius:3px;margin:0 2px}',
      'select.zs-in option{background:var(--bg);color:var(--fg)}',
      '.zs-ar{box-sizing:border-box;width:100%;height:28px;border:0;border-bottom:.571429px dashed var(--bd);background:transparent;color:var(--fg);padding:0 4px;margin-top:1px;direction:rtl;text-align:right;font:16px AmiriAr,Amiri,serif;outline:0}',
      '.zs-g{display:grid;grid-template-columns:1fr 1fr;gap:0 8px}',
      '.zs-note{background:rgba(245,158,11,.12);border:.571429px solid #d97706;border-radius:4px;padding:6px 8px;margin:8px 0;font-size:12px;color:var(--fg)}',
      '.zs-ck{display:flex;gap:6px;align-items:center;margin:10px 0 2px;font-size:12px}',
      '.zs-ck input{margin:0;width:14px;height:14px}',
      '.zs-ft{padding:6px 10px 8px;border-top:.571429px solid var(--dv)}',
      '.zs-m{color:#d92d20;font-size:11px;min-height:14px;margin-bottom:4px}',
      '.zs-row{display:flex;gap:6px}',
      '.zs-b{height:24px;padding:0 10px;border:.571429px solid var(--bd);border-radius:4px;background:var(--bg);color:var(--fg);font:12px AmiriAr,system-ui,sans-serif;cursor:pointer}',
      '.zs-b:hover{background:var(--hov)}',
      '.zs-p{flex:1;background:var(--pri);color:#fff;border-color:var(--pri)}',
      '.zs-p:hover{background:var(--prih);border-color:var(--prih)}',
      '.zs-b[disabled]{opacity:.4;cursor:default}',
      '.zs-cb{position:relative}',
      '.zs-cb .zs-in{padding-right:26px}',
      '.zs-cbb{position:absolute;right:1px;top:1px;height:22px;width:24px;border:0;background:none;color:var(--mut);cursor:pointer;font:12px system-ui,sans-serif;padding:0;border-radius:3px}',
      '.zs-cbb:hover{background:var(--hov)}',
      '.zs-cl{position:absolute;left:0;right:0;top:26px;z-index:5;max-height:170px;overflow-y:auto;background:var(--bg);color:var(--fg);border:.571429px solid var(--bd);border-radius:4px;box-shadow:0 4px 12px rgba(0,0,0,.18)}',
      '.zs-co{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:2px 8px;cursor:pointer;font:12px AmiriAr,system-ui,sans-serif}',
      '.zs-co:hover,.zs-co.hl{background:var(--hov)}',
      '.zs-coa{font:15px AmiriAr,Amiri,serif;direction:rtl;color:var(--mut)}'
    ].join('');
    document.head.appendChild(s);
  }
  function seg(opts, val, cb) {
    var w = el('div', 'zs-seg'), bs = [];
    opts.forEach(function (o) {
      var b = el('button', o[0] === val ? 'on' : '', o[1]);
      b.type = 'button';
      b.onclick = function () {
        bs.forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        cb(o[0]);
      };
      bs.push(b);
      w.appendChild(b);
    });
    return w;
  }
  function closeDlg() {
    if (!ov) return;
    var o = ov;
    ov = null;
    o.classList.remove('on');
    setTimeout(function () { if (o.parentNode) o.parentNode.removeChild(o); }, 260);
  }
  function visible(k) {
    if (k === 'fam' || k === 'giv') return nameMode === 'split';
    if (k === 'lit') return nameMode === 'single';
    return true;
  }
    function splitPub(p) { // P4k
    var cl = function (x) { return String(x || '').replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\u061C\uFEFF\u00A0]/g, ' ').replace(/\s+/g, ' ').trim(); };
    var SEP = /\s+[-\u2013\u2014]\s+|\s*[\u060C,;\u061B\/]\s*/;
    var rx = /^(.*?)\s*[(\uFF08]([^)\uFF09]*)[)\uFF09]?\s*$/;
    var known = function (x) { if (/^(ناشرون|شركاه|وشركاه|وأولاده)$/.test(cl(x))) return false; // P4m
      try { return !!x && T2.convert(x, 'id', { dict: dict, mode: 'place' }).guess.length === 0; } catch (e) { return false; }
    };
    var names = [], city = '', m, seg, k, fnd;
    var add = function (v) { v = cl(v); if (v && names.indexOf(v) < 0) names.push(v); };
    var pick = function (x) {
      var sg = cl(x).split(SEP).map(cl).filter(Boolean), i;
      for (i = 0; i < sg.length; i++) if (known(sg[i])) return sg[i];
      return sg[0] || '';
    };
    var c = cl(p && p.city), n = cl(p && p.name);
    if (c) {
      if ((m = c.match(rx))) { add(m[1]); city = pick(m[2]); } else city = pick(c);
    }
    if (n) {
      if ((m = n.match(rx))) { add(m[1]); if (!city) city = pick(m[2]); }
      else {
        seg = n.split(/\s+[-\u2013\u2014]\s+/); k = seg.length; fnd = '';
        while (k > 1 && known(seg[k - 1])) { fnd = seg[k - 1]; k--; }
        add(seg.slice(0, k).join(' - '));
        if (!city) city = fnd;
      }
    }
    if (!names.length) add(n); if (!city && names.length) { var ws = names[names.length - 1].split(' '), lw = ws[ws.length - 1]; if (ws.length > 1 && lw.length > 3 && lw.charAt(0) === '\u0628' && known(lw.slice(1))) { city = lw.slice(1); names[names.length - 1] = ws.slice(0, -1).join(' '); } } // P4p
    return { n: names.join(' / '), c: city };
  }
  function unts(t) { // P4m
    return String(t).replace(/Ts/g, 'Th').replace(/ts/g, 'th').replace(/Dz/g, 'Dh').replace(/dz/g, 'dh');
  }
  function unskb(t) { // P4i
    return String(t).replace(/\u1E60/g, 'Th').replace(/\u1E61/g, 'th').replace(/\u017B/g, 'Dh').replace(/\u017C/g, 'dh').replace(/Sy/g, 'Sh').replace(/sy/g, 'sh').replace(/G/g, 'Gh').replace(/g/g, 'gh');
  }
  function trimNasab(a) {
    var c = 0, i;
    for (i = 0; i < a.length; i++) {
      if (T.key(a[i]) === '\u0628\u0646') { c++; if (c === 2) return a.slice(0, i); }
    }
    return a;
  }
  function autoAuthor(full, shortN) {
    var cl = function (v) { return String(v || '').replace(/\s*[\[\(][^\]\)]*[0-9\u0660-\u0669][^\]\)]*[\]\)]\s*/g, ' ').replace(/\s+/g, ' ').trim(); }; // P4f
    full = cl(full); shortN = cl(shortN);
    var t = String(full || '').split(' ').filter(Boolean), r = { mode: 'single', fam: '', giv: '', lit: '' };
    if (!t.length) { r.lit = shortN || ''; return r; }
    var last = t[t.length - 1]; if (t.length > 1 && /^(عبد|عبيد)$/.test(String(T.key(t[t.length - 2])).replace(/[ً-ْـ]/g, ''))) { r.giv = trimNasab(t).join(' '); r.lit = (KUNYA[T.key(t[0])] && shortN) ? shortN : r.giv; r.mode = 'single'; return r; } // P4m
    if (t.length > 1) { r.fam = last; r.giv = trimNasab(t.slice(0, -1)).join(' '); }
    r.lit = (KUNYA[T.key(t[0])] && shortN) ? shortN : trimNasab(t).join(' ');
    if (!KUNYA[T.key(t[0])] && t.length > 1 && /\u064A$/.test(last)) r.mode = 'split';
    return r;
  }
  function pv(k) { return PI[k] ? PI[k].value.trim() : ''; }
  function collect() {
    var g = function (k) { return String(F[k].lat || '').trim(); }, A = [];
    if (nameMode === 'split') {
      var fam = g('fam'), giv = g('giv');
      if (fam || giv) A.push(fam && giv ? { family: fam, given: giv } : { literal: fam || giv });
    } else if (g('lit')) A.push({ literal: g('lit') });
    return {
      title: g('title'), authors: A, editors: g('editor') ? [{ literal: g('editor') }] : [], editorType: edType,
      publisher: g('pub'), place: g('city'), edition: pv('ed'), volumes: pv('vol'), yearG: pv('yg'), yearH: pv('yh'), deathH: pv('dh'),
      url: 'https://shamela.ws/book/' + bk, bookId: bk, authorId: authorId,
      arabic: { title: F.title.ar, author: B && B.author ? B.author.name : '', editor: F.editor.ar, publisher: F.pub.ar, place: F.city.ar }
    };
  }
  function preview(d) {
    var a = d.authors[0], nm = a ? (a.family && a.given ? a.family + ', ' + a.given : (a.literal || '')) : '';
    var pub = d.place && d.publisher ? d.place + ': ' + d.publisher : (d.publisher || d.place || '');
    var s = [nm, d.title].filter(Boolean).join('. ');
    if (pub || d.yearG) s += (s ? '. ' : '') + [pub, d.yearG].filter(Boolean).join(', ');
    return s ? s + '.' : '\u2014';
  }
  function mark(k) {
    var s = F[k];
    s.lati.classList.toggle('zs-warn', !!(s.gu && s.gu.length));
    // ZGW-1: sorot kata yang ditebak
    var ws = (s.gu && s.gu.length && s.gw) ? s.gw : [];
    if (ws.length && !s.hl) {
      s.hl = document.createElement('div'); s.hl.className = 'zs-gw';
      var an = s.lati; if (an.parentNode && an.parentNode.classList && an.parentNode.classList.contains('zs-cb')) an = an.parentNode;
      if (an.parentNode) an.parentNode.insertBefore(s.hl, an.nextSibling);
    }
    if (s.hl) {
      s.hl.textContent = '';
      if (ws.length) {
        s.hl.appendChild(document.createTextNode('Ditebak: '));
        ws.forEach(function (x) { var m = document.createElement('mark'); m.textContent = x; s.hl.appendChild(m); });
      }
      s.hl.style.display = ws.length ? '' : 'none';
    }
  }
  function gate() {
    if (!ui.s) return;
    var d = collect(), miss = [], r = P.build(d), g = 0;
    if (!r.ok) miss = r.errors.slice();
    KEYS.forEach(function (k) { if (visible(k) && F[k].gu && F[k].gu.length) g += F[k].gu.length; });
    ui.gw.style.display = g ? '' : 'none';
    ui.gw.textContent = g ? 'Ejaan ' + g + ' kata ditebak karena teks tanpa harakat. Periksa kolom berbingkai oranye, lalu koreksi bila perlu.' : '';
    ui.pv.textContent = preview(d);
    if (!ui.cn.checked) miss.push('centang pemeriksaan');
    if (ui.cp && !ui.cp.checked) miss.push('konfirmasi kitab belum dicetak');
    ui.s.disabled = miss.length > 0;
    ui.m.textContent = miss.join(' \u00B7 ');
  }
  function refresh() {
    KEYS.forEach(function (k) {
      var s = F[k];
      if (!s.dirty) {
        var r = T2.convert(s.ar, scheme, { dict: dict, mode: MODE[k] });
        s.lat = r.text;
        s.lati.value = r.text;
        s.gu = r.guess; s.gw = (r.words || []).filter(function (x) { return x && x.how === 'guess'; }).map(function (x) { return String(x.out || ''); }).filter(Boolean);
      }
      mark(k);
    });
    gate();
  }
  function cityCombo() {
    var s = F.city, inp = s.lati, par = inp.parentNode, box = el('div', 'zs-cb'), btn = el('button', 'zs-cbb', '\u25BE'), lst = el('div', 'zs-cl');
    var all = null, cur = [], rows = [], hi = -1, isOpen = false;
    var nz = function (x) {
      var r = String(x || '').toLowerCase();
      try { r = r.normalize('NFD').replace(/[\u0300-\u036F]/g, ''); } catch (e) {}
      return r.replace(/[\u064B-\u0652\u0670\u0640]/g, '').replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627').replace(/[\u02BB\u02BC\u02BF\u2019']/g, '').replace(/\s+/g, ' ').trim();
    };
    var items = function () {
      if (!all) {
        all = [];
        try {
          (T2.places ? T2.places() : []).forEach(function (p) { p.q = nz(p.id + ' ' + p.alalc + ' ' + p.ar); all.push(p); });
        } catch (e) {}
        all.sort(function (a, b) { return a.id < b.id ? -1 : (a.id > b.id ? 1 : 0); });
      }
      return all;
    };
    var lab = function (p) { return scheme === 'id' ? p.id : (scheme === 'ar' ? p.ar : p.alalc); }; /* P4i */
    var close = function () { isOpen = false; hi = -1; lst.style.display = 'none'; };
    var paint = function () {
      rows.forEach(function (r, i) { r.className = 'zs-co' + (i === hi ? ' hl' : ''); });
      if (rows[hi] && rows[hi].scrollIntoView) rows[hi].scrollIntoView({ block: 'nearest' });
    };
    var pick = function (p) {
      s.ar = p.ar; s.ari.value = p.ar;
      s.lat = lab(p); s.lati.value = s.lat;
      s.dirty = false; s.gu = [];
      close(); mark('city'); refresh(); gate();
    };
    var show = function (q) {
      var n = nz(q), a = items(), r = [], i;
      for (i = 0; i < a.length && r.length < 500; i++) { if (!n || a[i].q.indexOf(n) >= 0) r.push(a[i]); }
      while (lst.firstChild) lst.removeChild(lst.firstChild);
      rows = []; cur = r; hi = -1;
      if (!r.length) { close(); return; }
      r.forEach(function (p) {
        var o = el('div', 'zs-co');
        o.appendChild(el('span', '', lab(p)));
        o.appendChild(el('span', 'zs-coa', p.ar));
        o.onmousedown = function (e) { e.preventDefault(); pick(p); };
        lst.appendChild(o);
        rows.push(o);
      });
      isOpen = true; lst.style.display = '';
    };
    btn.type = 'button';
    lst.style.display = 'none';
    par.insertBefore(box, inp);
    box.appendChild(inp); box.appendChild(btn); box.appendChild(lst);
    inp.addEventListener('input', function () { show(inp.value); });
    inp.addEventListener('keydown', function (e) {
      var k = e.key;
      if (k === 'ArrowDown' || k === 'ArrowUp') {
        if (!isOpen) show(inp.value);
        if (!rows.length) return;
        e.preventDefault();
        hi = k === 'ArrowDown' ? (hi + 1) % rows.length : (hi <= 0 ? rows.length - 1 : hi - 1);
        paint();
      } else if (k === 'Enter' && isOpen && hi >= 0) { e.preventDefault(); pick(cur[hi]); }
      else if (k === 'Escape' && isOpen) { e.stopPropagation(); close(); }
    });
    inp.addEventListener('blur', function () { setTimeout(close, 120); });
    btn.onmousedown = function (e) { e.preventDefault(); };
    btn.onclick = function () { if (isOpen) close(); else { show(''); inp.focus(); } };
  }
  function field(k) {
    var s = F[k], w = el('div', 'zs-f');
    w.appendChild(el('div', 'zs-l', LAB[k]));
    s.lati = el('input', 'zs-in');
    s.lati.type = 'text';
    s.lati.setAttribute('dir', 'ltr');
    s.ari = el('input', 'zs-ar');
    s.ari.type = 'text';
    s.ari.setAttribute('dir', 'rtl');
    s.ari.value = s.ar;
    s.lati.oninput = function () { s.lat = s.lati.value; s.dirty = true; s.gu = []; mark(k); gate(); };
    s.ari.oninput = function () { s.ar = s.ari.value; s.dirty = false; refresh(); };
    w.appendChild(s.lati);
    w.appendChild(s.ari);
    s.w = w;
    return w;
  }
  function learn() {
    KEYS.forEach(function (k) {
      var s = F[k];
      if (!s.dirty || !visible(k)) return;
      var r = T2.convert(s.ar, scheme, { dict: dict, mode: MODE[k] }), tk = String(s.lat || '').split(/\s+/).filter(Boolean), pos = 0, add = [];
      r.words.forEach(function (w) {
        var n = w.out.split(' ').length;
        if (w.how === 'guess' && n === 1 && tk[pos] && tk[pos] !== w.out) add.push([T.key(w.src), tk[pos].replace(/^Al-/, 'al-')]);
        pos += n;
      });
      if (pos !== tk.length) return;
      add.forEach(function (a) { var e = Object.assign({}, dict[a[0]]); e[(scheme === 'skb' || scheme === 'skt') ? 'alalc' : scheme] = scheme === 'skb' ? unskb(a[1]) : (scheme === 'skt' ? unskb(unts(a[1])) : a[1]); /* P4i */ dict[a[0]] = e; });
    });
    saveDict();
  }
  // ZCP-1: dialog pilih koleksi sebelum kirim ke ZenRef
  function pickColl(done) {
    var LSK = 'oo-web-local-ref-meta', LAST = 'oo-web-local-zr-last-coll';
    var cols = [];
    try {
      var mm = JSON.parse(window.localStorage.getItem(LSK) || '{}');
      cols = (mm.collections || []).filter(function (c) { return c && c.id && !c.deleted; });
    } catch (e) { cols = []; }
    if (!cols.length) { done(''); return; }
    var byId = {}, kids = {}, rows = [], sel = '', q = '', els = {}, closed = false, first = true;
    cols.forEach(function (c) { byId[c.id] = c; });
    cols.forEach(function (c) {
      var p = c.parent && byId[c.parent] ? c.parent : '';
      (kids[p] = kids[p] || []).push(c);
    });
    Object.keys(kids).forEach(function (k) {
      kids[k].sort(function (a, b) { return String(a.name).localeCompare(String(b.name)); });
    });
    (function walk(p, d) {
      (kids[p] || []).forEach(function (c) {
        rows.push({ id: c.id, name: String(c.name || ''), depth: d });
        walk(c.id, d + 1);
      });
    })('', 0);
    try { var lc = window.localStorage.getItem(LAST); if (lc && byId[lc]) sel = lc; } catch (e) {}
    function pathOf(id) {
      var s = [], g = 0;
      while (id && byId[id] && g++ < 20) { s.unshift(byId[id].name); id = byId[id].parent; }
      return s.length ? s.join(' \u203A ') : 'My Library';
    }
    if (!document.getElementById('zs-cp-css')) {
      var st = document.createElement('style');
      st.id = 'zs-cp-css';
      st.textContent = [
        '.zcp-ov{position:fixed;left:0;top:0;right:0;bottom:0;z-index:10000;display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box;background:rgba(0,0,0,0);transition:background .22s ease}',
        '.zcp-ov.on{background:rgba(0,0,0,0)}',
        '.zcp-box{box-sizing:border-box;width:100%;max-width:360px;max-height:80%;display:flex;flex-direction:column;background:var(--bg);color:var(--fg);font:12px AmiriAr,system-ui,sans-serif;border:.571429px solid var(--bd);border-radius:8px;box-shadow:0 8px 28px rgba(0,0,0,.3);opacity:0;transform:translateY(16px) scale(.96);transition:opacity .22s ease,transform .22s cubic-bezier(.2,.8,.2,1)}',
        '.zcp-ov.on .zcp-box{opacity:1;transform:none}',
        '.zcp-h{padding:10px 12px 6px;font-weight:600;font-size:13px}',
        '.zcp-s{padding:0 12px 6px}',
        '.zcp-list{flex:1;min-height:80px;overflow-y:auto;margin:0 6px;padding:2px 0}',
        '.zcp-r{display:flex;align-items:center;gap:6px;min-height:28px;padding-right:8px;border-radius:4px;cursor:pointer;transition:background .15s ease,color .15s ease}',
        '.zcp-r:hover{background:var(--hov)}',
        '.zcp-r.sel{background:var(--hov);color:var(--pri);font-weight:600}',
        '.zcp-i{display:flex;flex:none;opacity:.8}',
        '.zcp-n{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
        '.zcp-ck{display:flex;flex:none;opacity:0;transform:scale(.4);transition:opacity .18s ease,transform .22s cubic-bezier(.2,.8,.2,1)}',
        '.zcp-r.sel .zcp-ck{opacity:1;transform:none}',
        '.zcp-em{padding:12px;text-align:center;color:var(--mut)}',
        '.zcp-ft{padding:6px 12px 10px;border-top:.571429px solid var(--dv)}',
        '.zcp-pth{font-size:11px;color:var(--mut);margin-bottom:6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
        '.zcp-row{display:flex;gap:6px}',
        '@keyframes zcpIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}'
      ].join('');
      document.head.appendChild(st);
    }
    var FOLDER = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';
    var CHECK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg>';
    var ov = document.createElement('div'); ov.className = 'zcp-ov';
    var box = document.createElement('div'); box.className = 'zcp-box';
    var hd = document.createElement('div'); hd.className = 'zcp-h'; hd.textContent = 'Simpan ke koleksi';
    var sw = document.createElement('div'); sw.className = 'zcp-s';
    var sin = document.createElement('input'); sin.type = 'text'; sin.className = 'zs-in'; sin.placeholder = 'Cari koleksi';
    sw.appendChild(sin);
    var list = document.createElement('div'); list.className = 'zcp-list';
    var ft = document.createElement('div'); ft.className = 'zcp-ft';
    var pth = document.createElement('div'); pth.className = 'zcp-pth';
    var rw = document.createElement('div'); rw.className = 'zcp-row';
    var bc = document.createElement('button'); bc.type = 'button'; bc.className = 'zs-b'; bc.textContent = 'Batal';
    var bo = document.createElement('button'); bo.type = 'button'; bo.className = 'zs-b zs-p'; bo.textContent = 'Simpan';
    rw.appendChild(bc); rw.appendChild(bo); ft.appendChild(pth); ft.appendChild(rw);
    box.appendChild(hd); box.appendChild(sw); box.appendChild(list); box.appendChild(ft); ov.appendChild(box);
    function mark() {
      Object.keys(els).forEach(function (k) { els[k].className = 'zcp-r' + (k === sel ? ' sel' : ''); });
      pth.textContent = 'Simpan di: ' + pathOf(sel);
    }
    function confirmPick() {
      try { window.localStorage.setItem(LAST, sel); } catch (e) {}
      close();
      done(sel);
    }
    function render() {
      list.innerHTML = ''; els = {};
      var show = null;
      if (q) {
        show = {};
        rows.forEach(function (r) {
          if (r.name.toLowerCase().indexOf(q) >= 0) {
            var i = r.id, g = 0;
            while (i && byId[i] && g++ < 20) { show[i] = 1; i = byId[i].parent; }
          }
        });
      }
      var all = (q ? [] : [{ id: '', name: 'My Library', depth: 0, root: true }]).concat(rows.filter(function (r) { return !show || show[r.id]; }));
      if (!all.length) {
        var em = document.createElement('div'); em.className = 'zcp-em'; em.textContent = 'Tidak ada koleksi yang cocok';
        list.appendChild(em);
      }
      all.forEach(function (r, n) {
        var d = document.createElement('div');
        d.style.paddingLeft = (8 + (r.depth + (r.root ? 0 : 1)) * 16) + 'px';
        if (first) d.style.animation = 'zcpIn .24s ease ' + (Math.min(n, 12) * 16) + 'ms both';
        var ic = document.createElement('span'); ic.className = 'zcp-i'; ic.innerHTML = FOLDER;
        var nm = document.createElement('span'); nm.className = 'zcp-n'; nm.textContent = r.name;
        var ck = document.createElement('span'); ck.className = 'zcp-ck'; ck.innerHTML = CHECK;
        d.appendChild(ic); d.appendChild(nm); d.appendChild(ck);
        d.onclick = function () { sel = r.id; mark(); };
        d.ondblclick = confirmPick;
        els[r.id] = d;
        list.appendChild(d);
      });
      first = false;
      mark();
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
      else if (e.key === 'Enter' && e.target !== sin) { e.preventDefault(); e.stopPropagation(); confirmPick(); }
    }
    function close() {
      if (closed) return;
      closed = true;
      ov.className = 'zcp-ov';
      document.removeEventListener('keydown', onKey, true);
      setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); }, 260);
    }
    sin.oninput = function () { q = sin.value.replace(/^\s+|\s+$/g, '').toLowerCase(); render(); };
    bc.onclick = close;
    bo.onclick = confirmPick;
    ov.onclick = function (e) { if (e.target === ov) close(); };
    document.addEventListener('keydown', onKey, true);
    render();
    document.body.appendChild(ov);
    void ov.offsetWidth;
    ov.className = 'zcp-ov on';
  }
  function doSave() {
    pickColl(doSaveGo);
  }
  function doSaveGo(cid) {
    learn();
    var d = collect();
    d.collId = cid || '';
    var r = P.send(d);
    if (!r.ok) { say(r.errors.join('; ')); return; }
    closeDlg();
    var alive = 0; // ZALIVE-1: cek aplikasi ZenRef terbuka
    try { alive = Number(window.localStorage.getItem('oo-web-local-zr-alive') || 0); } catch (e9) { alive = 0; }
    if (!alive || Date.now() - alive > 15000) say('Kitab masuk antrean, tapi aplikasi ZenRef belum terbuka. Buka ZenRef dulu supaya tersimpan, baru tekan Footnote.');
    else say('Terkirim ke ZenRef. Tunggu beberapa detik, lalu tekan Footnote.');
  }
    function zWrap() { /* P4o */
    if (!ov) return;
    var all = ov.getElementsByTagName('*'), i, j, e, ok, c;
    for (i = 0; i < all.length; i++) {
      e = all[i];
      if (e.children.length < 2) continue;
      ok = true;
      for (j = 0; j < e.children.length; j++) {
        c = e.children[j];
        if (c.tagName !== 'BUTTON' || (c.className && String(c.className).indexOf('zs-p') >= 0)) { ok = false; break; }
      }
      if (!ok) continue;
      e.style.display = 'flex'; e.style.flexWrap = 'wrap'; e.style.gap = '4px';
      for (j = 0; j < e.children.length; j++) {
        c = e.children[j];
        c.style.flex = '1 1 auto'; c.style.whiteSpace = 'nowrap'; c.style.height = 'auto'; c.style.minHeight = '28px'; c.style.padding = '4px 8px';
      }
    }
  }
  function show(h) { show0(h); try { zFill(); } catch (e) {} try { zWrap(); new MutationObserver(function () { zWrap(); }).observe(ov, { childList: true, subtree: true }); } catch (e) {} } // P4g
    function zDeath() { // P4i
    var nm = B && B.author && B.author.name ? String(B.author.name) : '';
    var m = nm.match(/[\[(]\s*\u062A\s*(?:\u0646\u062D\u0648\s*)?([0-9\u0660-\u0669]{2,4})/);
    return m ? m[1].replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 1632); }) : '';
  }
  function zFill() { // P4g
    var nm = B && B.author && B.author.name ? String(B.author.name) : '';
    var m = nm.match(/[\[(]\s*\u062A\s*(?:\u0646\u062D\u0648\s*)?([0-9\u0660-\u0669]{2,4})/);
    if (!m || !ov) return;
    var y = m[1].replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 1632); });
    var all = ov.getElementsByTagName('*'), i, inp, ins, nx;
    for (i = 0; i < all.length; i++) {
      if (all[i].textContent.trim() !== 'Wafat penulis (H)') continue;
      inp = all[i].querySelector('input');
      nx = all[i].nextElementSibling;
      if (!inp && nx && nx.tagName === 'INPUT') inp = nx;
      if (!inp && all[i].parentNode) { ins = all[i].parentNode.querySelectorAll('input'); if (ins.length === 1) inp = ins[0]; }
      if (inp) {
        if (!inp.value) {
          inp.value = y;
          inp.dispatchEvent(new Event('input', { bubbles: true }));
          inp.dispatchEvent(new Event('change', { bubbles: true }));
        }
        return;
      }
    }
  }
  function show0(h) {
    h = String(h == null ? '' : h);
    var txt = C.fromHtml(h);
    if (!txt) { say('Kartu kitab tidak ditemukan (respons ' + h.length + ' byte)'); return; }
    B = C.parse(txt);
    var au = null, m = /"author":(\{[^}]*\})/.exec(h);
    if (m) { try { au = JSON.parse(m[1]); } catch (e) { au = null; } }
    var am = au && /\/author\/(\d+)/.exec(String(au.url || au['@id'] || ''));
    authorId = am ? am[1] : '';
    if (!authorId) {
      try {
        var d = new DOMParser().parseFromString(h, 'text/html'), a = d.querySelector('a[href*="/author/"]');
        var mm = a && /\/author\/(\d+)/.exec(a.getAttribute('href') || '');
        if (mm) authorId = mm[1];
      } catch (e2) {}
    }
    dict = loadDict();
    scheme = defScheme();
    edType = 'editor';
    F = {}; PI = {}; ui = {};
    KEYS.forEach(function (k) { F[k] = { ar: '', lat: '', dirty: false, gu: [] }; });
    var A = autoAuthor(B.author && B.author.name, au && au.name);
    nameMode = A.mode;
    F.title.ar = B.title || '';
    F.fam.ar = A.fam; F.giv.ar = A.giv; F.lit.ar = A.lit;
    F.editor.ar = B.editor || '';
    var PC = splitPub(B.publisher); F.pub.ar = PC.n; // P4g
    F.city.ar = PC.c;

    css();
    ov = el('div', 'zs-ov');
    var box = el('div', 'zs-box');
    ov.appendChild(box);
    ov.onclick = function (e) { if (e.target === ov) closeDlg(); };
    var hd = el('div', 'zs-h');
    hd.appendChild(el('span', '', 'Simpan ke ZenRef \u00B7 kitab ' + bk));
    var x = el('button', 'zs-x', '\u00D7');
    x.type = 'button';
    x.onclick = closeDlg;
    hd.appendChild(x);
    box.appendChild(hd);
    var bd = el('div', 'zs-bd');
    box.appendChild(bd);

    var pvb = el('div', 'zs-pv');
    pvb.appendChild(el('small', '', 'Pratinjau ringkas'));
    ui.pv = el('div');
    pvb.appendChild(ui.pv);
    bd.appendChild(pvb);

    if (B.printed === false) {
      var cp = el('label', 'zs-note');
      ui.cp = document.createElement('input');
      ui.cp.type = 'checkbox';
      ui.cp.onchange = gate;
      cp.appendChild(ui.cp);
      cp.appendChild(document.createTextNode(' Kartu menandai kitab ini belum dicetak. Tetap simpan sebagai buku.'));
      bd.appendChild(cp);
    }
    if (!B.yearG && B.yearH) bd.appendChild(el('div', 'zs-note', 'Hanya ada tahun hijriah (' + B.yearH + '). Tidak dikonversi otomatis; isi tahun masehi bila perlu.'));

    bd.appendChild(el('div', 'zs-sec', 'Ejaan latin'));
    bd.appendChild(seg([['id', 'Indonesia'], ['skb', 'SKB 1987'], ['skt', 'SKB ts'], ['alalc', 'ALA-LC'], ['ar', 'Arab']], scheme, function (v) {
      scheme = v;
      KEYS.forEach(function (k) { F[k].dirty = false; });
      refresh();
    }));

    bd.appendChild(el('div', 'zs-sec', 'Judul'));
    bd.appendChild(field('title'));

    bd.appendChild(el('div', 'zs-sec', 'Penulis'));
    bd.appendChild(seg([['split', 'Nisbah + nama depan'], ['single', 'Satu kolom']], nameMode, function (v) {
      nameMode = v;
      ['fam', 'giv', 'lit'].forEach(function (k) { F[k].w.style.display = visible(k) ? '' : 'none'; });
      gate();
    }));
    ['fam', 'giv', 'lit'].forEach(function (k) {
      var w = field(k);
      w.style.display = visible(k) ? '' : 'none';
      bd.appendChild(w);
    });

    bd.appendChild(el('div', 'zs-sec', 'Penerbitan'));
    bd.appendChild(field('editor'));
    bd.appendChild(seg([['editor', 'Editor (tampil: ed.)'], ['contributor', 'Kontributor']], 'editor', function (v) { edType = v; gate(); }));
    bd.appendChild(field('pub'));
    bd.appendChild(field('city')); cityCombo();

    bd.appendChild(el('div', 'zs-sec', 'Rincian'));
    var g = el('div', 'zs-g');
    [['ed', 'Edisi (angka)', B.edition && B.edition.no ? String(B.edition.no) : ''], ['vol', 'Jumlah juz', B.volumes],
     ['yg', 'Tahun masehi', B.yearG], ['yh', 'Tahun hijriah (ke Extra)', B.yearH], ['dh', 'Wafat penulis (H)', B.author ? (B.author.deathH || zDeath()) : '']].forEach(function (r) {
      var c = el('div', 'zs-f'), i = el('input', 'zs-in');
      c.appendChild(el('div', 'zs-l', r[1]));
      i.type = 'text';
      i.value = r[2] || '';
      i.oninput = gate;
      PI[r[0]] = i;
      c.appendChild(i);
      g.appendChild(c);
    });
    bd.appendChild(g);

    ui.gw = el('div', 'zs-note');
    bd.appendChild(ui.gw);
    var ck = el('label', 'zs-ck');
    ui.cn = document.createElement('input');
    ui.cn.type = 'checkbox';
    ui.cn.onchange = gate;
    ck.appendChild(ui.cn);
    ck.appendChild(el('span', '', 'Saya sudah memeriksa ejaan dan pemisahan nama'));
    bd.appendChild(ck);

    var ft = el('div', 'zs-ft');
    ui.m = el('div', 'zs-m');
    ft.appendChild(ui.m);
    var row = el('div', 'zs-row'), cancel = el('button', 'zs-b', 'Batal');
    cancel.type = 'button';
    cancel.onclick = closeDlg;
    ui.s = el('button', 'zs-b zs-p', 'Simpan ke ZenRef');
    ui.s.type = 'button';
    ui.s.onclick = doSave;
    row.appendChild(cancel);
    row.appendChild(ui.s);
    ft.appendChild(row);
    box.appendChild(ft);

    document.body.appendChild(ov);
    refresh();
    void ov.offsetWidth;
    ov.classList.add('on');
  }
  function openDlg(id) {
    var x = window.__zsx;
    if (!x || !T || !T2 || !C || !P) { say('Modul ZenRef belum termuat'); return; }
    var inp = document.getElementById('bkid');
    bk = id ? String(id).trim() : (inp ? String(inp.value || '').trim() : '');
    if (!/^\d+$/.test(bk)) { say('Isi ID kitab (angka) dulu'); return; }
    say('Mengambil kartu kitab');
    x.srv('GET', 'book/' + bk).then(function (h) { say(''); show(h); }).catch(function (e) { say('Gagal: ' + ((e && e.message) || e)); });
  }
  function addBtn() {
    var fn = document.getElementById('fn');
    if (!fn || !window.__zsx) return false;
    if (document.getElementById('zs')) return true;
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'zs';
    b.textContent = 'ZenRef';
    b.className = fn.className;
    b.setAttribute('style', fn.getAttribute('style') || '');
    b.onclick = function () { openDlg(); };
    fn.parentNode.insertBefore(b, fn.nextSibling);
    return true;
  }
  if (window.__zsx) window.__zsx.dlg = function (id) { openDlg(id); }; // P4c
  var n = 0, tm = setInterval(function () { if (addBtn() || ++n > 100) clearInterval(tm); }, 100);
})();
