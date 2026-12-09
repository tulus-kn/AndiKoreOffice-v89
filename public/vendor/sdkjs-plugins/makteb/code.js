// MKT4
(function (window) {
  var API = 'https://api.makteb.org/mcp';
  var UA = 'Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36';
  var GAP = 1200;
  var cache = {}, chain = Promise.resolve(), lastT = 0, TK = null;
  var S = { slug: '', title: '', author: '', vols: [], vol: null, toc: [], note: '', off: null, cur: 1, last: 0, P: {}, tocdd: null };
  var SR = { trad: '', rows: [] };
  function el(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function ndn(s) { return String(s || '').replace(/[\u064b-\u0652\u0670\s]/g, ''); }
  function stopTick() { if (TK) { clearInterval(TK); TK = null; } }
  function msg(t) { stopTick(); el('msg').textContent = t || ''; }
  function tick(t) {
    stopTick();
    var s0 = Date.now();
    el('msg').textContent = t + '...';
    TK = setInterval(function () { el('msg').textContent = t + '... ' + Math.round((Date.now() - s0) / 1000) + ' dtk'; }, 1000);
  }
  function errtxt(e) {
    var m = String((e && e.message) || e);
    if (m === '429') return 'Server Makteb membatasi permintaan (429). Tunggu beberapa menit, lalu coba lagi';
    if (m === 'timeout') return 'Error: server lama merespons, coba lagi';
    return 'Error: ' + m;
  }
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
  function once(name, args) {
    var h = http(), p;
    var body = { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: name, arguments: args } };
    if (h) {
      p = h.request({ url: API, method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json, text/event-stream', 'User-Agent': UA }, data: body, connectTimeout: 10000, readTimeout: 30000 }).then(function (r) {
        if (r && r.status === 429) throw new Error('429');
        if (!r || r.status < 200 || r.status >= 300) throw new Error('http ' + (r && r.status));
        return typeof r.data === 'string' ? JSON.parse(r.data) : r.data;
      });
    } else {
      p = fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) {
        if (r.status === 429) throw new Error('429');
        if (!r.ok) throw new Error('http ' + r.status);
        return r.json();
      });
    }
    var t0 = Date.now();
    return wait(p, 35000).then(function (d) {
      if (d && d.error) {
        var m = String(d.error.message || 'error');
        throw new Error(/too many/i.test(m) ? '429' : m);
      }
      var c = d && d.result && d.result.content && d.result.content[0];
      if (!c) throw new Error('balasan kosong');
      console.log('MKT1 ok', name, Date.now() - t0, 'ms');
      return String(c.text || '');
    }, function (e) {
      console.log('MKT1 err', name, e.message, Date.now() - t0, 'ms');
      throw e;
    });
  }
  function call(name, args) {
    var k = name + JSON.stringify(args);
    if (cache[k]) return Promise.resolve(cache[k]);
    var run = function () {
      var w = Math.max(0, lastT + GAP - Date.now());
      return new Promise(function (ok) { setTimeout(ok, w); }).then(function () { lastT = Date.now(); return once(name, args); });
    };
    var q = chain.then(run, run);
    chain = q.then(function () { }, function () { });
    return q.then(function (t) { cache[k] = t; return t; });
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
      d.textContent = it.t; if (it.pad) d.style[ar ? 'paddingRight' : 'paddingLeft'] = (20 + it.pad * 12) + 'px';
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
  function showView(on) {
    el('view').classList.toggle('on', on);
    el('res').style.display = on ? 'none' : 'block';
    el('top').style.display = on ? 'none' : 'block';
    closeDD();
  }
  function parseSearch(t) {
    var re = /- \*\*\[(.+?)\]\((.+?)\)\*\* \((.*?)\)\s*\n\s*- Author: (.*?)\s*\n\s*- Slug: `([^`]+)`(?: \| Public: `([^`]+)`)?/g, m, o = [];
    while ((m = re.exec(t))) o.push({ en: m[1], ar: m[3], author: m[4], slug: m[5], pub: m[6] || m[5] });
    return o;
  }
  function parseToc(t) {
    var vols = [], vm = t.match(/Total \d+ Volumes? \(([^)]*)\)/);
    if (vm) vols = vm[1].split(/\s*,\s*/).filter(Boolean);
    var ch = [], L = t.split('\n'), i, m;
    for (i = 0; i < L.length; i++) {
      m = L[i].match(/^\d+\. \*\*(.+?)\*\*\s+\(Unit #(\d+)\)/);
      if (m) ch.push({ t: m[1].replace(/\s+/g, ' ').trim(), k: parseInt(m[2], 10), pad: 0 });
    }
    var tm = t.match(/and (\d+) more chapters/);
    return { vols: vols, ch: ch, trunc: tm ? parseInt(tm[1], 10) : 0 };
  }
  function parsePassages(t) {
    var re = /\*\*\[Vol\. (\d+) Page (\d+)\] Passage #(\d+)\*\*:?/g, m, o = [], prev = null;
    while ((m = re.exec(t))) {
      if (prev) prev.text = t.substring(prev.s, m.index);
      prev = { vol: m[1], page: m[2], k: parseInt(m[3], 10), s: re.lastIndex, text: '' };
      o.push(prev);
    }
    if (prev) prev.text = t.substring(prev.s);
    o.forEach(function (p) { p.text = p.text.replace(/\n-{3,}[\s\S]*$/, '').replace(/^\s+|\s+$/g, ''); });
    return o;
  }
  function doSearch() {
    var q = el('q').value.trim();
    if (!q) return;
    el('res').innerHTML = '';
    tick('Mencari');
    showView(false);
    var a = { query: q, limit: 30 };
    if (SR.trad) a.tradition = SR.trad;
    call('search_catalog', a).then(function (t) {
      SR.rows = parseSearch(t);
      renderRes();
      msg(SR.rows.length ? ('Menampilkan ' + SR.rows.length + ' kitab' + (SR.rows.length >= 30 ? ' (maksimum 30, persempit kata kunci)' : '')) : 'Tidak ada kitab');
    }).catch(function (e) { msg(errtxt(e)); });
  }
  function renderRes() {
    var box = el('res');
    box.innerHTML = '';
    SR.rows.forEach(function (r) {
      var c = document.createElement('div');
      c.className = 'cd n';
      c.innerHTML = '<span class="rb">' + esc(r.en) + '</span><span class="au">' + esc(r.author) + '</span><span class="rh">' + esc(r.ar) + '</span>';
      c.onclick = function () { openBook(r); };
      box.appendChild(c);
    });
  }
  var AID = null, AIDP = null, PAGE = 'https://makteb.org/book/';
  function hget(u) {
    var p = http().request({ url: u, method: 'GET', headers: { 'User-Agent': UA }, responseType: 'text', connectTimeout: 10000, readTimeout: 30000 }).then(function (r) {
      if (!r || r.status < 200 || r.status >= 300) throw new Error('http ' + (r && r.status));
      return typeof r.data === 'string' ? r.data : JSON.stringify(r.data);
    });
    return wait(p, 35000);
  }
  function hpost(u, body, id) {
    var p = http().request({ url: u, method: 'POST', headers: { 'User-Agent': UA, 'Next-Action': id, 'Content-Type': 'text/plain;charset=UTF-8', 'Accept': 'text/x-component' }, data: body, responseType: 'text', connectTimeout: 10000, readTimeout: 40000 }).then(function (r) {
      if (!r || r.status < 200 || r.status >= 300) throw new Error('http ' + (r && r.status));
      return typeof r.data === 'string' ? r.data : JSON.stringify(r.data);
    });
    return wait(p, 45000);
  }
  function getAid() {
    if (AID) return Promise.resolve(AID);
    return hget(PAGE + S.pub).then(function (h) {
      var js = [], re = /src="([^"]+\.js[^"]*)"/g, m, i = 0;
      while ((m = re.exec(h))) js.push(m[1]);
      js.sort(function (a, b) { return (b.indexOf('%5Bslug%5D') >= 0) - (a.indexOf('%5Bslug%5D') >= 0); });
      function next() {
        if (i >= js.length) throw new Error('ID aksi daftar bab tidak ketemu');
        var s = js[i++];
        return hget(s.charAt(0) === '/' ? 'https://makteb.org' + s : s).then(function (t) {
          var m2, re2 = /"([0-9a-f]{32,64})",[a-z]\.callServer,void 0,[a-z]\.findSourceMapURL,"(fetchTocAction|fetchPageRangeAction)"/g; while ((m2 = re2.exec(t))) { if (m2[2] === 'fetchTocAction') AID = m2[1]; else AIDP = m2[1]; }
          if (AID && AIDP) return AID;
          return next();
        }, function () { return next(); });
      }
      return next();
    });
  }
  function parseRsc(t) {
    var i = t.indexOf('\n1:'), out = [];
    if (i < 0) return out;
    var line = t.substring(i + 3), j = line.indexOf('\n');
    if (j >= 0) line = line.substring(0, j);
    var d = JSON.parse(line), L = (d && d.chapters) || [];
    L.forEach(function (c) {
      if (c && typeof c.pageIndex === 'number' && c.title) out.push({ t: String(c.title).replace(/\s+/g, ' ').trim(), k: c.pageIndex, pad: Math.max(0, (c.level || 1) - 1) });
    });
    return out;
  }
  function fullToc(vol) {
    if (!http()) return Promise.reject(new Error('tanpa HTTP native'));
    var tried = false;
    function go() {
      return getAid().then(function (id) {
        return hpost(PAGE + S.pub, JSON.stringify([S.pub, vol || null]), id);
      }).then(function (t) {
        var ch = parseRsc(t);
        if (!ch.length) throw new Error('daftar bab kosong');
        return ch;
      }).catch(function (e) {
        if (tried) throw e;
        tried = true; AID = null;
        return go();
      });
    }
    return go();
  }
  function loadToc(vol) {
    var a = { slug: S.slug };
    if (vol) a.volume = vol;
    return call('get_table_of_contents', a).then(parseToc);
  }
  function applyToc(p) {
    S.toc = p.ch;
    S.note = p.trunc ? (' | daftar isi dipotong server, ' + p.trunc + ' bab lainnya tidak tampil') : '';
    var items = p.ch.map(function (c, i) { return { v: i, t: c.t, pad: c.pad || 0 }; });
    if (!items.length) items = [{ v: 0, t: '(tanpa daftar isi)' }];
    S.tocdd = mkdd('ddt', items, function (v) {
      var c = S.toc[v];
      if (!c) return;
      if (S.off === null) { msg('Posisi bab belum bisa dihitung untuk jilid ini'); return; }
      show(c.k + S.off);
    }, true);
    S.tocdd.set(0);
  }
  function openBook(r) {
    S.slug = r.slug; S.pub = r.pub || r.slug; S.title = r.en; S.author = r.author; S.vols = []; S.vol = null;
    tick('Membuka kitab');
    loadToc(null).then(function (p0) { return fullToc(p0.vols.length ? p0.vols[0] : null).then(function (ch) { return { vols: p0.vols, ch: ch, trunc: 0 }; }, function () { return p0; }); }).then(function (p) {
      S.vols = p.vols;
      S.vol = S.vols.length ? S.vols[0] : null;
      applyToc(p);
      var vr = el('vrow');
      if (S.vols.length > 1) {
        vr.style.display = 'flex';
        mkdd('ddj', S.vols.map(function (v) { return { v: v, t: v }; }), function (v) {
          tick('Membuka ' + v);
          fullToc(v).then(function (ch) { return { ch: ch, trunc: 0 }; }, function () { return loadToc(v); }).then(function (p2) { S.vol = v; applyToc(p2); startVolume(); }).catch(function (e) { msg(errtxt(e)); });
        }, false).set(S.vol);
      } else {
        vr.style.display = 'none';
      }
      showView(true);
      startVolume();
    }).catch(function (e) { msg(errtxt(e)); });
  }
  function missing(a) {
    var hi = a + 9;
    if (S.last && S.last < hi) hi = S.last;
    for (var k = a; k <= hi; k++) if (!S.P[k]) return k;
    return 0;
  }
  function fetchR(k, n) {
    var args = { slug: S.slug, range: k + '-' + (k + n - 1) };
    if (S.vol) args.volume = S.vol;
    return call('read_book_pages', args).then(function (t) { return { ps: parsePassages(t), n: n }; }, function (e) {
      if (/targetSlug/.test(e.message)) {
        if (n > 1) return fetchR(k, n === 20 ? 10 : (n === 10 ? 5 : 1));
        return { ps: [], n: 1 };
      }
      throw e;
    });
  }
  var SBAD = 0, GAPS = 600, lastS = 0;
  function rsc(str) {
    var raw = new TextEncoder().encode(str), dec = new TextDecoder('utf-8'), pos = 0, rows = {};
    while (pos < raw.length) {
      var s = pos;
      while (pos < raw.length && raw[pos] !== 58) pos++;
      if (pos >= raw.length) break;
      var k = dec.decode(raw.subarray(s, pos));
      if (!/^[0-9a-f]+$/.test(k)) break;
      pos++;
      if (raw[pos] === 84) {
        var c = pos + 1;
        while (c < raw.length && raw[c] !== 44) c++;
        var n = parseInt(dec.decode(raw.subarray(pos + 1, c)), 16);
        rows[k] = dec.decode(raw.subarray(c + 1, c + 1 + n));
        pos = c + 1 + n;
      } else {
        var e = pos;
        while (e < raw.length && raw[e] !== 10) e++;
        var t = dec.decode(raw.subarray(pos, e));
        try { rows[k] = JSON.parse(t); } catch (x) { rows[k] = t; }
        pos = e + 1;
      }
    }
    return rows;
  }
  function siteRead(st) {
    function go(tried) {
      return getAid().then(function () {
        var w = Math.max(0, lastS + GAPS - Date.now());
        return new Promise(function (ok) { setTimeout(ok, w); });
      }).then(function () {
        lastS = Date.now();
        return hpost(PAGE + S.pub, JSON.stringify([S.pub, st + '-' + (st + 9), S.vol || null]), AIDP);
      }).then(function (t) {
        var rows = rsc(t), d = rows['1'];
        if (!d || typeof d !== 'object' || !d.units) throw new Error('balasan aksi baca tidak terbaca');
        var out = [];
        d.units.forEach(function (u) {
          var tx = u.text;
          if (typeof tx === 'string' && /^\$[0-9a-f]+$/.test(tx)) tx = rows[tx.substring(1)];
          out.push({ vol: String(u.vol), page: String(u.page), k: Number(u.index), text: String(tx || '').replace(/^\s+|\s+$/g, '') });
        });
        return { ps: out, total: Number(d.totalUnits) || 0 };
      }).catch(function (e) {
        if (tried) throw e;
        AID = null; AIDP = null;
        return go(true);
      });
    }
    return go(false);
  }
  function ensure(a) {
    var k = missing(a);
    if (!k) return Promise.resolve();
    if (!http() || Date.now() < SBAD) return ensureMcp(a);
    var st = 10 * Math.floor((k - 1) / 10) + 1;
    return siteRead(st).then(function (r) {
      r.ps.forEach(function (x) { S.P[x.k] = x; });
      if (r.total) S.last = r.total; else if (!r.ps.length) S.last = k - 1;
      var k2 = missing(a);
      return (k2 && k2 !== k) ? ensure(a) : undefined;
    }, function (e) {
      console.log('MKT3 situs gagal', e.message);
      SBAD = Date.now() + 120000;
      return ensureMcp(a);
    });
  }
  function ensureMcp(a) {
    var k = missing(a);
    if (!k) return Promise.resolve();
    return fetchR(k, 20).then(function (r) {
      var mx = 0;
      r.ps.forEach(function (p) { S.P[p.k] = p; if (p.k > mx) mx = p.k; });
      if (r.ps.length < r.n) S.last = mx || (k - 1);
    });
  }
  function calibrate() {
    S.off = null;
    var ks = Object.keys(S.P).map(Number).sort(function (a, b) { return a - b; });
    for (var n = 0; n < S.toc.length && n < 6; n++) {
      var c = S.toc[n];
      var t = ndn(c.t.replace(/^(\([^)]*\)|[\d\u0660-\u0669]+\s*-)\s*/, '')).slice(0, 16);
      if (t.length < 6) continue;
      for (var i = 0; i < ks.length; i++) {
        if (ndn(S.P[ks[i]].text).indexOf(t) >= 0) { S.off = ks[i] - c.k; return; }
      }
    }
  }
  function calibOld() {
    S.off = null;
    var c = S.toc[0];
    if (!c) return;
    var t = ndn(c.t.replace(/^(\([^)]*\)|[\d\u0660-\u0669]+\s*-)\s*/, '')).slice(0, 16);
    if (t.length < 6) return;
    var ks = Object.keys(S.P).map(Number).sort(function (a, b) { return a - b; });
    for (var i = 0; i < ks.length; i++) {
      if (ndn(S.P[ks[i]].text).indexOf(t) >= 0) { S.off = ks[i] - c.u; return; }
    }
  }
  function startVolume() {
    FT++; S.P = {}; S.last = 0; S.off = null; S.cur = 1;
    tick('Memuat halaman');
    ensure(1).then(function () { return ensure(11); }).then(function () { calibrate(); show(1); }).catch(function (e) { msg(errtxt(e)); });
  }
  function show(a) {
    a = Math.max(1, a);
    tick('Memuat halaman');
    ensure(a).then(function () {
      var ps = [];
      for (var k = a; k < a + 10; k++) if (S.P[k]) ps.push(S.P[k]);
      if (!ps.length) { msg('Akhir jilid' + (S.vols.length > 1 ? ', pilih jilid lain' : '')); return; }
      S.cur = a;
      var box = el('ptxt');
      box.innerHTML = '';
      ps.forEach(function (p) {
        var d = document.createElement('div');
        d.className = 'ps';
        d.setAttribute('data-k', p.k);
        d.textContent = p.text;
        box.appendChild(d);
      });
      el('vbody').scrollTop = 0;
      var f = ps[0], l = ps[ps.length - 1];
      el('phead').textContent = S.title + ' | ' + S.author + ' | juz ' + f.vol + ' hlm. ' + f.page + (l.page !== f.page ? ('-' + l.page) : '') + S.note;
      var ix = 0;
      if (S.off !== null) for (var i = 0; i < S.toc.length; i++) if (S.toc[i].k + S.off <= a) ix = i;
      if (S.tocdd) S.tocdd.set(ix);
      msg('');
    }).catch(function (e) { msg(errtxt(e)); });
  }
  var FT = 0;
  function locate(t, nq) {
    var s = '', ix = [], i, ch;
    for (i = 0; i < t.length; i++) {
      ch = t.charAt(i);
      if (!/[\u064b-\u0652\u0670\s]/.test(ch)) { s += ch; ix.push(i); }
    }
    var p = s.indexOf(nq);
    return p < 0 ? -1 : ix[p];
  }
  function addHit(p, pos) {
    var d = document.createElement('div');
    d.className = 'hit';
    d.style.cssText = 'padding:8px 0;border-bottom:.571429px solid var(--dv);cursor:pointer';
    d.innerHTML = '<div style="font-size:11px;color:var(--mut);direction:ltr;text-align:left">hlm. ' + esc(p.page) + ' | unit ' + p.k + '</div><div>' + esc(p.text.substr(Math.max(0, pos - 40), 150)) + '</div>';
    d.onclick = function () { show(p.k); };
    el('ptxt').appendChild(d);
  }
  function findText() {
    var q = el('fq').value.trim(), nq = ndn(q);
    if (nq.length < 2) { msg('Kata terlalu pendek'); return; }
    if (!S.slug) return;
    var my = ++FT, n = 0;
    el('ptxt').innerHTML = '';
    el('phead').textContent = S.title + ' | ' + (S.vol || '') + ' | hasil cari: ' + q;
    function step(a) {
      if (my !== FT) return;
      msg('Mencari "' + q + '": unit ' + a + (S.last ? ' dari ' + S.last : '') + ', ' + n + ' hasil');
      ensure(a).then(function () {
        if (my !== FT) return;
        for (var k = a; k < a + 10; k++) {
          var p = S.P[k];
          if (!p || n >= 50) continue;
          var pos = locate(p.text, nq);
          if (pos >= 0) { n++; addHit(p, pos); }
        }
        if (n >= 50 || !S.P[a] || (S.last && a + 10 > S.last)) {
          msg(n ? ('Selesai: ' + n + ' hasil' + (n >= 50 ? ' (maksimum 50)' : '') + ', ketuk untuk membuka') : 'Tidak ketemu di jilid ini');
          return;
        }
        step(a + 10);
      }).catch(function (e) { if (my === FT) msg(errtxt(e)); });
    }
    step(1);
  }
  function curPassage() {
    var p = null;
    try {
      var s = window.getSelection(), n = s && s.anchorNode;
      if (n && String(s.toString()).trim()) {
        if (n.nodeType === 3) n = n.parentNode;
        var d = n.closest && n.closest('.ps');
        if (d) p = S.P[d.getAttribute('data-k')];
      }
    } catch (e) { }
    if (!p) {
      var d0 = document.querySelector('.ps');
      if (d0) p = S.P[d0.getAttribute('data-k')];
    }
    return p;
  }
  function chosen() {
    var s = '';
    try { s = String(window.getSelection().toString() || '').trim(); } catch (e) { }
    if (s) return s;
    var a = document.querySelectorAll('.ps'), o = [];
    for (var i = 0; i < a.length; i++) o.push(a[i].textContent);
    return o.join('\n');
  }
  function insert() {
    var t = chosen();
    if (!t) { msg('Belum ada teks'); return; }
    var h = t.split('\n').filter(function (l) { return l.trim(); }).map(function (l) {
      return '<p dir="rtl" style="text-align:right;direction:rtl;font-family:Amiri">' + esc(l) + '</p>';
    }).join('');
    window.Asc.plugin.executeMethod('PasteHtml', [h]);
  }
  function footnote() {
    var p = curPassage();
    if (!p) { msg('Belum ada halaman'); return; }
    var au = String(S.author).replace(/\s*\(d\.[^)]*\)/, '');
    var txt = au + ', ' + S.title + ', juz ' + p.vol + ', hlm. ' + p.page + '.';
    window.Asc.scope = { text: txt };
    window.Asc.plugin.callCommand(function () {
      try {
        var fn = Api.GetDocument().AddFootnote();
        if (!fn) return false;
        fn.AddText(Asc.scope.text);
        var fo = 1;
        try { var el0 = fn.GetElement(0); if (el0 && el0.SetFontFamily) { el0.SetFontFamily('Amiri'); } else { fo = 2; } } catch (e5) { fo = 2; }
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
    mkdd('ddv', [{ v: '', t: 'Semua tradisi' }, { v: 'sunni', t: 'Sunni' }, { v: 'shia', t: 'Syiah' }], function (v) { SR.trad = v; }, false).set('');
    el('go').onclick = doSearch;
    el('q').onkeydown = function (e) { if (e.key === 'Enter') doSearch(); };
    el('back').onclick = function () { FT++; showView(false); };
    el('prev').onclick = function () { if (S.cur > 1) show(S.cur - 10); };
    el('next').onclick = function () {
      if (S.last && S.cur + 10 > S.last) { msg('Akhir jilid' + (S.vols.length > 1 ? ', pilih jilid lain' : '')); return; }
      show(S.cur + 10);
    };
    el('ins').onclick = insert;
    var fr = document.createElement('div');
    fr.className = 'row';
    fr.innerHTML = '<input class="field" id="fq" type="search" placeholder="Cari kata di jilid ini"><button type="button" id="fgo">Cari</button>';
    el('phead').parentNode.insertBefore(fr, el('phead'));
    el('fgo').onclick = findText;
    el('fq').onkeydown = function (e) { if (e.key === 'Enter') findText(); };
    el('fn').onclick = footnote;
    document.addEventListener('click', closeDD);
    if (!http()) msg('Peringatan: HTTP native tidak ditemukan, API Makteb kemungkinan diblokir CORS');
    console.log('MKT1 init', !!http());
  };
  window.Asc.plugin.button = function () { window.Asc.plugin.executeCommand('close', ''); };
})(window);
