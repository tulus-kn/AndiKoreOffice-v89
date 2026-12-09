// SYT4 style-editor
(function (window) {
  var API = 'https://api.turath.io/';
  var cache = {}, names = {};
  var S = { bid: 0, hs: [], pg: 1, meta: null, text: '', tocdd: null };
  var SR = { q: '', rows: [], count: 0, page: 1, view: 'rel', F: {} };
  var VIEWS = [{ v: 'rel', t: 'Urutan: relevansi' }, { v: 'grp', t: 'Urutan: per kitab' }, { v: 'az', t: 'Urutan: nama kitab A-Z' }];
  var rt = null, TK = null;
  function el(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function dec(s) { return new DOMParser().parseFromString(String(s || '').replace(/</g, '&lt;'), 'text/html').body.textContent || ''; }
  function stopTick() { if (TK) { clearInterval(TK); TK = null; } }
  function msg(t) { stopTick(); el('msg').textContent = t || ''; }
  function tick(t) {
    stopTick();
    var s0 = Date.now();
    el('msg').textContent = t + '...';
    TK = setInterval(function () {
      el('msg').textContent = t + '... ' + Math.round((Date.now() - s0) / 1000) + ' dtk';
    }, 1000);
  }
  function errtxt(e) { return 'Error: ' + (e.message === 'timeout' ? 'server lama merespons, coba lagi' : e.message); }
  function http() {
    var list = [];
    try { list.push(window.top); } catch (e) { }
    var w = window;
    for (var i = 0; i < 6 && w; i++) {
      list.push(w);
      try { if (w === w.parent) break; w = w.parent; } catch (e2) { break; }
    }
    for (var j = 0; j < list.length; j++) {
      try {
        var c = list[j].Capacitor;
        if (c && c.Plugins && c.Plugins.CapacitorHttp) return c.Plugins.CapacitorHttp;
      } catch (e3) { }
    }
    return null;
  }
  function wait(p, ms) {
    return new Promise(function (ok, no) {
      var t = setTimeout(function () { no(new Error('timeout')); }, ms);
      p.then(function (v) { clearTimeout(t); ok(v); }, function (e) { clearTimeout(t); no(e); });
    });
  }
  function once(path) {
    var h = http(), p;
    if (h) {
      p = h.request({ url: API + path, method: 'GET', connectTimeout: 8000, readTimeout: 18000 }).then(function (r) {
        if (!r || r.status < 200 || r.status >= 300) throw new Error('http ' + (r && r.status));
        return typeof r.data === 'string' ? JSON.parse(r.data) : r.data;
      });
    } else {
      p = fetch(API + path).then(function (r) {
        if (!r.ok) throw new Error('http ' + r.status);
        return r.json();
      });
    }
    var t0 = Date.now();
    return wait(p, 20000).then(function (d) {
      console.log('SYT4 ok', path.substring(0, 40), Date.now() - t0, 'ms');
      return d;
    }, function (e) {
      console.log('SYT4 err', e.message, Date.now() - t0, 'ms');
      throw e;
    });
  }
  function get(path) {
    if (cache[path]) return Promise.resolve(cache[path]);
    return once(path).catch(function () { return once(path); }).then(function (d) { cache[path] = d; return d; });
  }
  function pm(m) {
    if (m && typeof m === 'object') return m;
    try { return JSON.parse(m); } catch (e) { return {}; }
  }
  function clean(html) {
    var s = String(html || '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|h\d)>/gi, '\n');
    var d = new DOMParser().parseFromString(s, 'text/html');
    return (d.body.textContent || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean).join('\n');
  }
  function hl(s) {
    var t = String(s || '').replace(/<em>/g, '\u0001').replace(/<\/em>/g, '\u0002').replace(/<[^>]*>/g, '');
    t = new DOMParser().parseFromString(t.replace(/</g, '&lt;'), 'text/html').body.textContent || '';
    return esc(t).replace(/\u0001/g, '<mark>').replace(/\u0002/g, '</mark>');
  }
  function closeDD() {
    var a = document.querySelectorAll('.dd.open');
    for (var i = 0; i < a.length; i++) a[i].classList.remove('open');
  }
  function mkdd(id, items, onPick, ar) {
    var root = el(id);
    root.innerHTML = '<button type="button" class="ddb"><span></span><svg class="chev" viewBox="0 0 12 12"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="ddl"></div>';
    var b = root.children[0], l = root.children[1], tx = b.children[0];
    function set(v) {
      var cur = String(v);
      for (var i = 0; i < l.children.length; i++) {
        var on = l.children[i].getAttribute('data-v') === cur;
        l.children[i].classList.toggle('sel', on);
        if (on) tx.textContent = items[i].t;
      }
    }
    items.forEach(function (it) {
      var d = document.createElement('div');
      d.className = 'di';
      d.setAttribute('data-v', String(it.v));
      d.textContent = it.t;
      if (it.pad) d.style[ar ? 'paddingRight' : 'paddingLeft'] = (20 + it.pad * 12) + 'px';
      d.onclick = function (e) { e.stopPropagation(); set(it.v); root.classList.remove('open'); onPick(it.v); };
      l.appendChild(d);
    });
    b.onclick = function (e) {
      e.stopPropagation();
      var o = !root.classList.contains('open');
      closeDD();
      if (o) {
        root.classList.add('open');
        var s = l.querySelector('.sel');
        if (s) l.scrollTop = Math.max(0, s.offsetTop - 60);
      }
    };
    return { set: set };
  }
  function bookName(id) {
    if (names[id]) return Promise.resolve(names[id]);
    return get('book?id=' + id).then(function (d) { names[id] = (d.meta && d.meta.name) || ('#' + id); return names[id]; });
  }
  function sched() { clearTimeout(rt); rt = setTimeout(function () { render(); chips(); }, 120); }
  function fetchNames() {
    var seen = {};
    SR.rows.forEach(function (r) {
      if (names[r.book_id] || seen[r.book_id]) return;
      seen[r.book_id] = 1;
      bookName(r.book_id).then(sched).catch(function () { });
    });
  }
  function showView(on) {
    el('view').classList.toggle('on', on);
    el('res').style.display = on ? 'none' : 'block';
    el('top').style.display = on ? 'none' : 'block';
    closeDD();
  }
  function chips() {
    var c = el('chips'), F = SR.F;
    c.innerHTML = '';
    var defs = [['cat', 'Kategori #' + F.cat], ['author', 'Penulis #' + F.author], ['book', 'Kitab: ' + (names[F.book] || F.bookName || F.book)]];
    defs.forEach(function (x) {
      if (!F[x[0]]) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.textContent = x[1] + ' \u00d7';
      b.onclick = function () { delete F[x[0]]; doSearch(false); };
      c.appendChild(b);
    });
  }
  function url(pg) {
    var u = 'search?q=' + encodeURIComponent(SR.q), F = SR.F;
    if (F.cat) u += '&cat=' + F.cat;
    if (F.author) u += '&author=' + F.author;
    if (F.book) u += '&book=' + F.book;
    if (pg > 1) u += '&page=' + pg;
    return u;
  }
  function doSearch(more) {
    if (!more) {
      var q = el('q').value.trim();
      if (!q) return;
      SR.q = q; SR.page = 1; SR.rows = []; SR.count = 0;
      el('res').innerHTML = '';
      chips();
    } else {
      SR.page++;
    }
    tick(more ? 'Memuat hasil' : 'Mencari');
    showView(false);
    get(url(SR.page)).then(function (d) {
      SR.count = d.count || 0;
      (d.data || []).forEach(function (r) { SR.rows.push(r); });
      msg(SR.rows.length ? ('Menampilkan ' + SR.rows.length + ' dari ' + SR.count + ' hasil') : 'Tidak ada hasil');
      render();
      fetchNames();
    }).catch(function (e) {
      if (more) SR.page--;
      msg(errtxt(e));
    });
  }
  function card(r) {
    var m = pm(r.meta), hd = dec((m.headings && m.headings[0]) || '');
    var c = document.createElement('div');
    c.className = 'cd';
    if (!r._s) { c.classList.add('n'); r._s = 1; }
    c.innerHTML = '<span class="rb">' + esc(names[r.book_id] || ('#' + r.book_id)) + '</span><span class="rh">' + esc(hd) + '</span><span class="rs">' + hl(r.snip || r.text || '') + '</span><div class="acts"></div>';
    c.onclick = function () { openBook(r.book_id, m.page_id || null); };
    var a = c.lastChild;
    function act(t, f) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = t;
      b.onclick = function (e) { e.stopPropagation(); f(); };
      a.appendChild(b);
    }
    if (!SR.F.book) act('Cari di kitab ini', function () { SR.F.book = r.book_id; SR.F.bookName = names[r.book_id] || ''; doSearch(false); });
    if (!SR.F.author) act('Penulis ini', function () { SR.F.author = r.author_id; doSearch(false); });
    if (!SR.F.cat) act('Kategori ini', function () { SR.F.cat = r.cat_id; doSearch(false); });
    return c;
  }
  function render() {
    var box = el('res'), st = box.scrollTop, rows = SR.rows.slice();
    box.innerHTML = '';
    if (!rows.length) return;
    if (SR.view === 'az') {
      rows.sort(function (a, b) { return String(names[a.book_id] || '').localeCompare(String(names[b.book_id] || ''), 'ar'); });
    }
    if (SR.view === 'grp') {
      var g = {}, o = [];
      rows.forEach(function (r) {
        if (!g[r.book_id]) { g[r.book_id] = []; o.push(r.book_id); }
        g[r.book_id].push(r);
      });
      o.forEach(function (id) {
        var h = document.createElement('div');
        h.className = 'gh';
        h.textContent = (names[id] || ('#' + id)) + ' (' + g[id].length + ')';
        box.appendChild(h);
        g[id].forEach(function (r) { box.appendChild(card(r)); });
      });
    } else {
      rows.forEach(function (r) { box.appendChild(card(r)); });
    }
    if (SR.rows.length < SR.count) {
      var mo = document.createElement('button');
      mo.type = 'button';
      mo.className = 'mo';
      mo.textContent = 'Muat lagi';
      mo.onclick = function () { doSearch(true); };
      box.appendChild(mo);
    }
    box.scrollTop = st;
  }
  function openBook(id, pg) {
    tick('Membuka kitab');
    get('book?id=' + id + '&include=indexes').then(function (d) {
      S.bid = id;
      S.hs = (d.indexes && d.indexes.headings) || [];
      var items = S.hs.map(function (h, i) { return { v: i, t: dec(h.title), pad: Math.max(0, (h.level || 1) - 1) }; });
      if (!items.length) items = [{ v: 0, t: '(tanpa daftar isi)' }];
      S.tocdd = mkdd('ddt', items, function (v) { var h = S.hs[v]; if (h) loadPage(h.page); }, true);
      showView(true);
      loadPage(pg || (S.hs[0] && S.hs[0].page) || 1);
    }).catch(function (e) { msg(errtxt(e)); });
  }
  function loadPage(pg) {
    tick('Memuat halaman');
    get('page?book_id=' + S.bid + '&pg=' + pg).then(function (d) {
      var m = pm(d.meta);
      S.pg = pg;
      S.meta = m;
      S.text = clean(d.text);
      el('ptxt').textContent = S.text;
      el('vbody').scrollTop = 0;
      el('phead').textContent = (m.book_name || '') + ' | ' + (m.author_name || '') + ' | juz ' + (m.vol || '-') + ' hlm. ' + (m.page || '-');
      var ix = 0;
      for (var i = 0; i < S.hs.length; i++) if (S.hs[i].page <= pg) ix = i;
      if (S.tocdd) S.tocdd.set(ix);
      msg('');
    }).catch(function (e) { msg(errtxt(e)); });
  }
  function chosen() {
    var s = '';
    try { s = String(window.getSelection().toString() || '').trim(); } catch (e) { }
    return s || S.text;
  }
  function insert() {
    var t = chosen();
    if (!t) { msg('Belum ada teks'); return; }
    var h = t.split('\n').map(function (l) {
      return '<p dir="rtl" style="text-align:right;direction:rtl;font-family:Amiri">' + esc(l) + '</p>';
    }).join('');
    window.Asc.plugin.executeMethod('PasteHtml', [h]);
  }
  function footnote() {
    var m = S.meta || {};
    var txt = (m.author_name || '') + ', ' + (m.book_name || '') + ', juz ' + (m.vol || '-') + ', hlm. ' + (m.page || '-') + '.';
    window.Asc.scope = { text: txt };
    window.Asc.plugin.callCommand(function () {
      try {
        var fn = Api.GetDocument().AddFootnote();
        if (!fn) return false;
        fn.AddText(Asc.scope.text); var fo = 1; try { var el0 = fn.GetElement(0); if (el0 && el0.SetFontFamily) { el0.SetFontFamily('Amiri'); } else { fo = 2; } } catch (e5) { fo = 2; }
        fn.MoveCursorToNoteReference(false);
        return fo;
      } catch (e) { return false; }
    }, false, true, function (ok) { msg(ok === 2 ? 'Footnote masuk, font Amiri belum terpasang' : (ok ? '' : 'Footnote gagal')); });
  }
  function sync() {
    try {
      var P = window.parent, cs = P.getComputedStyle(P.document.body), rs = document.documentElement.style;
      var M = [['--bg', '--background-normal'], ['--fg', '--text-normal'], ['--mut', '--text-secondary'], ['--bd', '--border-regular-control'], ['--dv', '--border-divider'], ['--hov', '--highlight-button-hover'], ['--sel', '--highlight-button-pressed'], ['--pri', '--background-primary-dialog-button'], ['--prih', '--highlight-primary-dialog-button-hover']];
      M.forEach(function (m) { var v = cs.getPropertyValue(m[1]).trim(); if (v) rs.setProperty(m[0], v); }); try { var pv = rs.getPropertyValue('--pri').trim(), mm = pv.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i), rgb = null; if (mm) { var hx = mm[1]; if (hx.length == 3) hx = hx.replace(/(.)/g, '$1$1'); rgb = [parseInt(hx.substr(0, 2), 16), parseInt(hx.substr(2, 2), 16), parseInt(hx.substr(4, 2), 16)]; } else { var m2 = pv.match(/[0-9.]+/g); if (m2 && m2.length >= 3) rgb = [+m2[0], +m2[1], +m2[2]]; } if (rgb) rs.setProperty('--prit', (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) > 160 ? '#1f2328' : '#fff'); } catch (e2) { }
    } catch (e) { }
  }
  function theme() { sync(); setTimeout(sync, 100); setTimeout(sync, 500); }
  window.Asc.plugin.onThemeChanged = theme;
  window.Asc.plugin.init = function () {
    theme();
    var vd = mkdd('ddv', VIEWS, function (v) { SR.view = v; render(); }, false);
    vd.set('rel');
    el('go').onclick = function () { doSearch(false); };
    el('q').onkeydown = function (e) { if (e.key === 'Enter') doSearch(false); };
    el('back').onclick = function () { showView(false); };
    el('prev').onclick = function () { if (S.pg > 1) loadPage(S.pg - 1); };
    el('next').onclick = function () { loadPage(S.pg + 1); };
    el('ins').onclick = insert;
    el('fn').onclick = footnote;
    document.addEventListener('click', closeDD);
    if (!http()) msg('Peringatan: HTTP native tidak ditemukan, memakai fetch (mungkin diblokir CORS)');
    console.log('SYT4 init', !!http());
  };
  window.Asc.plugin.button = function () { window.Asc.plugin.executeCommand('close', ''); };
})(window);
