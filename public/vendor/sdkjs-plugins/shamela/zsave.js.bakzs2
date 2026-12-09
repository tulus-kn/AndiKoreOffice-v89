// ZSAVE1: tombol ZenRef di plugin Syamilah (tab Baca) + dialog tinjau -> kotak surat ZenRef (P3a). Belum diuji.
(function () {
  'use strict';
  var DK = 'oo-web-local-translit-words';
  var T = window.ZrTranslit, C = window.ZrCard, P = window.ZrPayload;
  var FS = [
    { k: 'title', lab: 'Judul' }, { k: 'fam', lab: 'Nama keluarga / nisbah' }, { k: 'giv', lab: 'Nama depan' },
    { k: 'editor', lab: 'Muhaqqiq' }, { k: 'pub', lab: 'Penerbit' }, { k: 'city', lab: 'Kota' }
  ];
  var dict = {}, scheme = 'id', F = {}, B = null, bk = '', authorId = '', edType = 'editor', ov = null, UV = {}, PI = {}, ui = {};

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
      '.zs-ov{position:fixed;left:0;top:0;right:0;bottom:0;z-index:9999;display:flex;align-items:flex-end;background:rgba(0,0,0,.35);opacity:0;transition:opacity .2s ease}',
      '.zs-ov.on{opacity:1}',
      '.zs-box{box-sizing:border-box;width:100%;max-height:94%;overflow-y:auto;background:#fff;color:#222;border-radius:12px 12px 0 0;padding:12px;transform:translateY(28px);transition:transform .22s ease;font-size:13px}',
      '.zs-ov.on .zs-box{transform:none}',
      '.zs-h{display:flex;justify-content:space-between;align-items:center;font-weight:600;font-size:15px;margin-bottom:8px}',
      '.zs-x{border:0;background:none;font-size:22px;cursor:pointer;color:inherit}',
      '.zs-l{margin:8px 0 3px;font-weight:600}',
      '.zs-box input[type=text]{box-sizing:border-box;width:100%;padding:6px 8px;margin-bottom:4px;border:1px solid #bbb;border-radius:6px;font-size:13px;background:#fff;color:#222}',
      '.zs-ar{direction:rtl;text-align:right;font-family:Amiri,serif !important;font-size:16px !important}',
      '.zs-w{display:block;background:#fff4e5;border:1px solid #f0c27a;border-radius:6px;padding:6px 8px;margin:6px 0}',
      '.zs-ur{display:flex;gap:6px;align-items:center;margin:4px 0}',
      '.zs-ur span{min-width:70px;direction:rtl;font-family:Amiri,serif;font-size:16px}',
      '.zs-ur input{flex:1;margin-bottom:0 !important}',
      '.zs-b{padding:6px 10px;border:1px solid #bbb;border-radius:6px;background:#f5f5f5;color:#222;cursor:pointer;font-size:13px}',
      '.zs-p{background:#1a73e8;color:#fff;border-color:#1a73e8;flex:1}',
      '.zs-b[disabled]{opacity:.45;cursor:default}',
      '.zs-ddb{width:100%;text-align:left}',
      '.zs-dd{position:relative}',
      '.zs-dl{position:absolute;left:0;right:0;top:100%;z-index:5;background:#fff;border:1px solid #bbb;border-radius:6px;max-height:160px;overflow-y:auto;opacity:0;transform:translateY(-4px);pointer-events:none;transition:opacity .15s ease,transform .15s ease}',
      '.zs-dd.open .zs-dl{opacity:1;transform:none;pointer-events:auto}',
      '.zs-di{padding:7px 8px;cursor:pointer}',
      '.zs-g{display:grid;grid-template-columns:1fr 1fr;gap:0 8px}',
      '.zs-row{display:flex;gap:8px;margin-top:10px}',
      '.zs-m{color:#b3261e;font-size:12px;margin-top:6px;min-height:14px}'
    ].join('');
    document.head.appendChild(s);
  }
  function closeDD() {
    var o = document.querySelectorAll('.zs-dd.open');
    for (var i = 0; i < o.length; i++) o[i].classList.remove('open');
  }
  function dd(opts, val, cb, rtl) {
    var w = el('div', 'zs-dd'), b = el('button', 'zs-b zs-ddb' + (rtl ? ' zs-ar' : ''), ''), l = el('div', 'zs-dl');
    b.type = 'button';
    opts.forEach(function (o) { if (o[0] === val) b.textContent = o[1]; });
    opts.forEach(function (o) {
      var i = el('div', 'zs-di' + (rtl ? ' zs-ar' : ''), o[1]);
      i.onclick = function () { b.textContent = o[1]; w.classList.remove('open'); cb(o[0]); };
      l.appendChild(i);
    });
    b.onclick = function (e) { e.stopPropagation(); var was = w.classList.contains('open'); closeDD(); if (!was) w.classList.add('open'); };
    w.appendChild(b);
    w.appendChild(l);
    return w;
  }
  function chk(label, cb) {
    var w = el('label', 'zs-w'), i = document.createElement('input');
    i.type = 'checkbox';
    i.onchange = cb;
    w.appendChild(i);
    w.appendChild(document.createTextNode(' ' + label));
    return { w: w, i: i };
  }
  function closeDlg() {
    if (!ov) return;
    var o = ov;
    ov = null;
    o.classList.remove('on');
    setTimeout(function () { if (o.parentNode) o.parentNode.removeChild(o); }, 240);
  }
  function pv(k) { return PI[k] ? PI[k].value.trim() : ''; }
  function collect() {
    var g = function (k) { return String(F[k].lat || '').trim(); };
    var fam = g('fam'), giv = g('giv'), A = [];
    if (fam || giv) A.push(fam && giv ? { family: fam, given: giv } : { literal: fam || giv });
    return {
      title: g('title'), authors: A, editors: g('editor') ? [{ literal: g('editor') }] : [], editorType: edType,
      publisher: g('pub'), place: g('city'), edition: pv('ed'), volumes: pv('vol'), yearG: pv('yg'), yearH: pv('yh'), deathH: pv('dh'),
      url: 'https://shamela.ws/book/' + bk, bookId: bk, authorId: authorId,
      arabic: { title: F.title.ar, author: B && B.author ? B.author.name : '', editor: F.editor.ar, publisher: F.pub.ar, place: F.city.ar }
    };
  }
  function gate() {
    if (!ui.s) return;
    var miss = [], r = P.build(collect());
    if (!r.ok) miss = miss.concat(r.errors);
    FS.forEach(function (f) { if (F[f.k].unk && F[f.k].unk.length) miss.push('kata baru di ' + f.lab.toLowerCase()); });
    if (!ui.cn.checked) miss.push('centang pemeriksaan nama');
    if (ui.cp && !ui.cp.checked) miss.push('konfirmasi kitab belum dicetak');
    ui.s.disabled = miss.length > 0;
    ui.m.textContent = miss.join(' \u00B7 ');
  }
  function drawUnknown(order, unk) {
    var box = ui.u;
    box.innerHTML = '';
    if (!order.length) return;
    box.appendChild(el('div', 'zs-l', 'Kata baru (' + order.length + '): isi ejaan latinnya'));
    order.forEach(function (key) {
      var w = unk[key], r = el('div', 'zs-ur'), a = el('span', '', w), i = el('input'), b = el('button', 'zs-b', 'Simpan kata');
      i.type = 'text';
      i.value = UV[key] || '';
      i.placeholder = T.convert(w, scheme, { dict: dict, noCase: true }).text;
      i.oninput = function () { UV[key] = i.value; };
      b.type = 'button';
      b.onclick = function () {
        var v = i.value.replace(/\s+/g, ' ').trim();
        if (!v) { say('Isi ejaan dulu'); return; }
        var e = Object.assign({}, dict[key]);
        e[scheme] = v;
        dict[key] = e;
        delete UV[key];
        saveDict();
        refresh();
      };
      r.appendChild(a);
      r.appendChild(i);
      r.appendChild(b);
      box.appendChild(r);
    });
  }
  function refresh() {
    var unk = {}, order = [];
    FS.forEach(function (f) {
      var s = F[f.k], r = T.convert(s.ar, scheme, { dict: dict });
      if (!s.dirty) { s.lat = r.text; s.lati.value = r.text; }
      s.unk = s.dirty ? [] : r.unknown;
      s.unk.forEach(function (w) { var key = T.key(w); if (!unk[key]) { unk[key] = w; order.push(key); } });
    });
    drawUnknown(order, unk);
    gate();
  }
  function doSave() {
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
    var cands = [];
    [B.author && B.author.name, au && au.name].forEach(function (n) { if (n && cands.indexOf(n) < 0) cands.push(n); });
    dict = loadDict();
    scheme = defScheme();
    F = {}; UV = {}; PI = {}; ui = {}; edType = 'editor';
    FS.forEach(function (f) { F[f.k] = { ar: '', lat: '', dirty: false, unk: [] }; });
    F.title.ar = B.title || '';
    F.editor.ar = B.editor || '';
    F.pub.ar = B.publisher ? B.publisher.name : '';
    F.city.ar = B.publisher ? B.publisher.city : '';
    function split(n) {
      var t = String(n || '').split(' ').filter(Boolean);
      F.fam.ar = t.length ? t[t.length - 1] : '';
      F.giv.ar = t.slice(0, -1).join(' ');
    }
    split(cands[0]);

    css();
    ov = el('div', 'zs-ov');
    var box = el('div', 'zs-box');
    ov.appendChild(box);
    ov.onclick = function (e) { if (e.target === ov) closeDlg(); };
    box.onclick = closeDD;
    var hd = el('div', 'zs-h');
    hd.appendChild(el('span', '', 'Simpan ke ZenRef (kitab ' + bk + ')'));
    var x = el('button', 'zs-x', '\u00D7');
    x.type = 'button';
    x.onclick = closeDlg;
    hd.appendChild(x);
    box.appendChild(hd);

    if (B.printed === false) {
      var cp = chk('Kartu menandai kitab ini belum dicetak. Tetap simpan sebagai buku.', gate);
      ui.cp = cp.i;
      box.appendChild(cp.w);
    }
    if (!B.yearG && B.yearH) box.appendChild(el('div', 'zs-w', 'Hanya ada tahun hijriah (' + B.yearH + '). Tidak dikonversi otomatis; isi tahun masehi di bawah bila perlu.'));

    box.appendChild(el('div', 'zs-l', 'Ejaan latin'));
    box.appendChild(dd([['id', 'Indonesia'], ['alalc', 'ALA-LC']], scheme, function (v) { scheme = v; refresh(); }));
    if (cands.length > 1) {
      box.appendChild(el('div', 'zs-l', 'Sumber nama penulis'));
      box.appendChild(dd(cands.map(function (n, i) { return [String(i), n]; }), '0', function (v) {
        split(cands[+v]);
        F.fam.dirty = false; F.giv.dirty = false;
        F.fam.ari.value = F.fam.ar;
        F.giv.ari.value = F.giv.ar;
        refresh();
      }, true));
    }
    box.appendChild(el('div', 'zs-w', 'Penulis: kolom keluarga diisi nisbah (mis. al-Bukhari), nama depan diisi bagian awal nama. Hapus nasab yang tidak perlu di kolom Arab.'));

    FS.forEach(function (f) {
      var s = F[f.k];
      box.appendChild(el('div', 'zs-l', f.lab));
      s.ari = el('input', 'zs-ar');
      s.ari.type = 'text';
      s.ari.value = s.ar;
      s.ari.oninput = function () { s.ar = s.ari.value; s.dirty = false; refresh(); };
      s.lati = el('input');
      s.lati.type = 'text';
      s.lati.setAttribute('dir', 'ltr');
      s.lati.oninput = function () { s.lat = s.lati.value; s.dirty = true; s.unk = []; refresh2(); };
      box.appendChild(s.ari);
      box.appendChild(s.lati);
    });
    function refresh2() { drawUnknownFromState(); gate(); }
    function drawUnknownFromState() { refresh(); }

    box.appendChild(el('div', 'zs-l', 'Muhaqqiq dicatat sebagai'));
    box.appendChild(dd([['editor', 'Editor (tampil: ed.)'], ['contributor', 'Kontributor']], 'editor', function (v) { edType = v; gate(); }));

    var g = el('div', 'zs-g');
    [['ed', 'Edisi (angka)', B.edition && B.edition.no ? String(B.edition.no) : ''], ['vol', 'Jumlah juz', B.volumes],
     ['yg', 'Tahun masehi', B.yearG], ['yh', 'Tahun hijriah (ke Extra)', B.yearH], ['dh', 'Wafat penulis (H)', B.author ? B.author.deathH : '']].forEach(function (r) {
      var c = el('div'), i = el('input');
      c.appendChild(el('div', 'zs-l', r[1]));
      i.type = 'text';
      i.value = r[2] || '';
      i.oninput = gate;
      PI[r[0]] = i;
      c.appendChild(i);
      g.appendChild(c);
    });
    box.appendChild(g);

    ui.u = el('div');
    box.appendChild(ui.u);
    var cn = chk('Pemisahan nama sudah saya periksa', gate);
    ui.cn = cn.i;
    box.appendChild(cn.w);
    ui.m = el('div', 'zs-m');
    box.appendChild(ui.m);
    var row = el('div', 'zs-row'), cancel = el('button', 'zs-b', 'Batal');
    cancel.type = 'button';
    cancel.onclick = closeDlg;
    ui.s = el('button', 'zs-b zs-p', 'Simpan ke ZenRef');
    ui.s.type = 'button';
    ui.s.onclick = doSave;
    row.appendChild(cancel);
    row.appendChild(ui.s);
    box.appendChild(row);

    document.body.appendChild(ov);
    refresh();
    void ov.offsetWidth;
    ov.classList.add('on');
  }
  function openDlg() {
    var x = window.__zsx;
    if (!x || !T || !C || !P) { say('Modul ZenRef belum termuat'); return; }
    var inp = document.getElementById('bkid');
    bk = inp ? String(inp.value || '').trim() : '';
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
    b.onclick = openDlg;
    fn.parentNode.insertBefore(b, fn.nextSibling);
    return true;
  }
  var n = 0, tm = setInterval(function () { if (addBtn() || ++n > 100) clearInterval(tm); }, 100);
})();
