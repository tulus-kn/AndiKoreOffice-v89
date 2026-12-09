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
    return /^id/i.test(l) ? 'id' : 'alalc';
  }
  function css() {
    if (document.getElementById('zs-css')) return;
    var s = el('style');
    s.id = 'zs-css';
    s.textContent = [
      '.zs-ov{position:fixed;left:0;top:0;right:0;bottom:0;z-index:9999;display:flex;align-items:flex-end;background:rgba(15,23,42,.4);opacity:0;transition:opacity .2s ease}',
      '.zs-ov.on{opacity:1}',
      '.zs-box{box-sizing:border-box;width:100%;max-height:94%;display:flex;flex-direction:column;background:#fff;color:#1d2433;border-radius:16px 16px 0 0;transform:translateY(32px);transition:transform .24s ease;font-size:14px}',
      '.zs-ov.on .zs-box{transform:none}',
      '.zs-h{display:flex;justify-content:space-between;align-items:center;padding:14px 16px 8px;font-weight:600;font-size:16px}',
      '.zs-x{border:0;background:none;font-size:24px;line-height:1;cursor:pointer;color:#667085;padding:0 4px}',
      '.zs-bd{overflow-y:auto;padding:0 16px 8px}',
      '.zs-pv{background:#f4f7fb;border:1px solid #e1e7ef;border-radius:12px;padding:10px 12px;margin:2px 0 12px;line-height:1.45}',
      '.zs-pv small{display:block;color:#667085;font-size:11px;margin-bottom:3px;text-transform:uppercase;letter-spacing:.04em}',
      '.zs-sec{margin:14px 0 6px;font-weight:600;font-size:13px;color:#344054}',
      '.zs-seg{display:flex;gap:3px;background:#eceff4;border-radius:10px;padding:3px}',
      '.zs-seg button{flex:1;border:0;background:none;border-radius:8px;padding:8px 6px;font-size:13px;color:#475467;cursor:pointer}',
      '.zs-seg button.on{background:#fff;color:#1a73e8;font-weight:600;box-shadow:0 1px 2px rgba(16,24,40,.15)}',
      '.zs-f{margin:10px 0}',
      '.zs-l{font-size:12px;color:#667085;margin-bottom:4px}',
      '.zs-in{box-sizing:border-box;width:100%;height:40px;border:1px solid #d0d5dd;border-radius:10px;padding:0 12px;font-size:15px;background:#fff;color:#1d2433;outline:none}',
      '.zs-in:focus{border-color:#1a73e8}',
      '.zs-in.zs-warn{border-color:#f59e0b;background:#fffaf0}',
      '.zs-ar{box-sizing:border-box;width:100%;height:32px;border:0;border-bottom:1px dashed #d0d5dd;background:transparent;padding:0 4px;margin-top:2px;direction:rtl;text-align:right;font-family:Amiri,serif;font-size:17px;color:#667085;outline:none}',
      '.zs-g{display:grid;grid-template-columns:1fr 1fr;gap:0 10px}',
      '.zs-note{background:#fff7e6;border:1px solid #f5d28b;border-radius:10px;padding:8px 10px;margin:10px 0;font-size:13px;color:#7a4b00}',
      '.zs-ck{display:flex;gap:8px;align-items:flex-start;margin:14px 0 4px;font-size:14px}',
      '.zs-ck input{margin-top:3px;width:18px;height:18px}',
      '.zs-ft{padding:10px 16px 14px;border-top:1px solid #eaecf0}',
      '.zs-m{color:#b3261e;font-size:12px;min-height:16px;margin-bottom:6px}',
      '.zs-row{display:flex;gap:8px}',
      '.zs-b{height:42px;padding:0 16px;border:1px solid #d0d5dd;border-radius:10px;background:#fff;color:#1d2433;font-size:14px;cursor:pointer}',
      '.zs-p{flex:1;background:#1a73e8;color:#fff;border-color:#1a73e8;font-weight:600}',
      '.zs-b[disabled]{opacity:.4;cursor:default}'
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
    var last = t[t.length - 1];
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
        s.gu = r.guess;
      }
      mark(k);
    });
    gate();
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
      add.forEach(function (a) { var e = Object.assign({}, dict[a[0]]); e[scheme] = a[1]; dict[a[0]] = e; });
    });
    saveDict();
  }
  function doSave() {
    learn();
    var r = P.send(collect());
    if (!r.ok) { say(r.errors.join('; ')); return; }
    closeDlg();
    say('Terkirim ke ZenRef. Item muncul beberapa detik setelah tab ZenRef terbuka.');
  }
  function show(h) {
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
    F.pub.ar = B.publisher ? B.publisher.name : '';
    F.city.ar = B.publisher ? B.publisher.city : '';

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
    bd.appendChild(seg([['id', 'Indonesia'], ['alalc', 'ALA-LC']], scheme, function (v) {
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
    bd.appendChild(field('city'));

    bd.appendChild(el('div', 'zs-sec', 'Rincian'));
    var g = el('div', 'zs-g');
    [['ed', 'Edisi (angka)', B.edition && B.edition.no ? String(B.edition.no) : ''], ['vol', 'Jumlah juz', B.volumes],
     ['yg', 'Tahun masehi', B.yearG], ['yh', 'Tahun hijriah (ke Extra)', B.yearH], ['dh', 'Wafat penulis (H)', B.author ? B.author.deathH : '']].forEach(function (r) {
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
