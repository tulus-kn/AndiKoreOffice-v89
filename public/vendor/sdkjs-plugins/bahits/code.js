// BHQ9
(function (window) {
  var BASE = 'https://tafsir.app', REV = '?json_rev=20261013a';
  var UA = 'Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36';
  var D = { suwar: null, st: null, quran: null, nq: null, src: null };
  var ST = { tab: 1, s: 1, a: 1, a2: 0, src: "", wsrc: "", q: "", ref: "", rg: "", t: "", wd: "" };
  var cache = {}, chain = Promise.resolve(), lastT = 0, GAP = 500, TK = null, SN = 0, DD = {};
  var KM = { 'ishtiqaqi': 1, 'quran-roots': 1, 'mufradat-ragheb': 1, 'umdah-alhufadh': 1, 'basair-tamyeez': 1, 'lisan': 1, 'qamoos': 1, 'maqayees': 1, 'alsihah': 1 };
  function el(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function ar(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.charAt(d); }); }
  function norm(s) { return String(s || '').replace(/[\u0640\u064b-\u065f\u0670\u06d6-\u06ed]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim(); }
  function stopTick() { if (TK) { clearInterval(TK); TK = null; } }
  function msg(t) { stopTick(); el('msg').textContent = t || ""; }
  function tick(t) {
    stopTick();
    var s0 = Date.now();
    el('msg').textContent = t + '...';
    TK = setInterval(function () { el('msg').textContent = t + '... ' + Math.round((Date.now() - s0) / 1000) + ' dtk'; }, 1000);
  }
  function errtxt(e) {
    var m = String((e && e.message) || e);
    if (m === 'timeout') return 'Error: server lama merespons, coba lagi';
    return 'Error: ' + m;
  }
  function plain(h) {
    var s = String(h || "").replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|h\d|li)>/gi, '\n');
    var d = new DOMParser().parseFromString(s, 'text/html');
    return (d.body.textContent || "").split('\n').map(function (x) { return x.trim(); }).filter(Boolean).join('\n');
  }
  function parseRes(t) {
    var d;
    try { d = JSON.parse(t); } catch (e) { return plain(t); }
    if (d && d.error && !d.data) throw new Error(String(d.error));
    var x = (d && d.data !== undefined) ? d.data : d;
    return plain(typeof x === 'string' ? x : JSON.stringify(x, null, 1));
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
  function rget(u) {
    var h = http(), p;
    if (h) {
      p = h.request({ url: u, method: 'GET', headers: { 'User-Agent': UA }, responseType: 'text', connectTimeout: 10000, readTimeout: 40000 }).then(function (r) {
        if (!r || r.status < 200 || r.status >= 300) throw new Error('http ' + (r && r.status));
        return typeof r.data === 'string' ? r.data : JSON.stringify(r.data);
      });
    } else {
      p = fetch(u).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.text(); });
    }
    return wait(p, 60000);
  }
  function srv(path) {
    if (cache[path]) return Promise.resolve(cache[path]);
    var run = function () {
      var w = Math.max(0, lastT + GAP - Date.now());
      return new Promise(function (ok) { setTimeout(ok, w); }).then(function () {
        lastT = Date.now();
        var t0 = Date.now();
        return rget(BASE + path).then(function (t) { console.log('BHQ1 ok', path.slice(0, 70), Date.now() - t0, 'ms'); return t; }, function (e) { console.log('BHQ1 err', path.slice(0, 70), e.message); throw e; });
      });
    };
    var q = chain.then(run, run);
    chain = q.then(function () { }, function () { });
    return q.then(function (t) { cache[path] = t; return t; });
  }
  function q2(o) { return Object.keys(o).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(o[k]); }).join('&'); }
  function parseMeta(h) {
    var M = {}, g = "", re = /<h3[^>]*>([^<]*)<\/h3>|<a [^>]*data-src=([A-Za-z0-9_\-]+)[^>]*>([\s\S]*?)<\/a>/g, m, k, b, t, a;
    while ((m = re.exec(h))) {
      if (m[1] !== undefined) { g = m[1].trim(); continue; }
      k = m[2]; b = m[3];
      if (M[k]) continue;
      t = b.match(/class=src-title>([^<]*)</);
      a = b.match(/class=author>([^<]*)</);
      M[k] = { g: g, t: t ? t[1].trim() : "", a: a ? a[1].trim() : "" };
    }
    D.meta = M;
  }
  function cardFill(b, title, author) {
    b.classList.add('sc');
    b.textContent = "";
    var t = document.createElement('div');
    t.className = 'sct';
    t.textContent = title;
    b.appendChild(t);
    if (author) {
      var u = document.createElement('div');
      u.className = 'scs';
      u.textContent = author;
      b.appendChild(u);
    }
  }
  function listSrc(box, s, a) {
    var id = D.st[s - 1] + a, M = D.meta || {}, G = {}, order = [], seen = {};
    put(box, 'hd', 'Semua tafsir | ' + D.suwar[s - 1][1] + ' ' + s + ':' + a + '. Ketuk nama untuk membuka');
    function add(o) {
      if (!o || KM[o.k] || seen[o.k]) return;
      seen[o.k] = 1;
      var g = (M[o.k] && M[o.k].g) || '\u0623\u062e\u0631\u0649';
      if (!G[g]) { G[g] = []; order.push(g); }
      G[g].push(o);
    }
    Object.keys(M).forEach(function (k) { add(srcOf(k)); });
    D.src.forEach(add);
    order.forEach(function (g) {
      put(box, 'gh', g);
      var w = document.createElement('div');
      w.className = 'sg';
      G[g].forEach(function (o) {
        var m = M[o.k] || {}, has = true, b = document.createElement('button');
        if (o.kk && o.kk.length) has = (o.kf === -1) ? o.kk.indexOf(id) < 0 : o.kk.indexOf(id) >= 0;
        b.type = 'button';
        cardFill(b, m.t || o.t, m.a || o.a);
        if (!has) b.style.opacity = '.45';
        b.onclick = function () { ST.src = o.k; ST.bk = true; DD.t.set(o.k); showAyah(); };
        w.appendChild(b);
      });
      box.appendChild(w);
    });
    return order.length;
  }
  function loadSuwar() {
    if (D.suwar) return Promise.resolve();
    return srv('/').then(function (h) {
      delete cache['/'];
      var m = h.match(/suwar:(\[(?:\[\d+,"[^"]*"\],?)+\])/);
      if (!m) throw new Error('daftar surah tidak terbaca dari halaman');
      var L = JSON.parse(m[1]);
      if (L.length !== 114) throw new Error('daftar surah tidak lengkap');
      var st = [0];
      L.forEach(function (x, i) { st[i + 1] = st[i] + x[0]; });
      D.suwar = L; D.st = st; var pm = h.match(/mushaf_pgs:\[([\d,]+)\]/); D.pgs = pm ? pm[1].split(',').map(Number) : null;
      parseMeta(h);
      var bm = h.match(/books:\[((?:"[^"]*",?)+)\]/);
      D.bk = bm ? JSON.parse('[' + bm[1] + ']') : ['alsihah', 'basair-tamyeez', 'ishtiqaqi', 'lisan', 'maqayees', 'mufradat-ragheb', 'qamoos', 'quran-roots', 'umdah-alhufadh'];
    });
  }
  function loadSources() {
    if (D.src) return Promise.resolve();
    return srv('/sources/sources.json' + REV).then(function (t) {
      delete cache['/sources/sources.json' + REV];
      var d = JSON.parse(t), L = [];
      Object.keys(d).forEach(function (k) {
        var o = d[k] || {};
        L.push({ k: k, t: o.short_name || o['الاسم'] || k, n: o['الاسم'] || "", a: o['المؤلف'] || "", o: (typeof o.order === 'number') ? o.order : 9999, kk: Array.isArray(o.keys) ? o.keys : null, kf: o.keys_flag });
      });
      L.sort(function (x, y) { return x.o - y.o; });
      D.src = L;
    });
  }
  function loadQuran() {
    if (D.quran) return Promise.resolve();
    return loadSuwar().then(function () { return srv('/sources/quran.json' + REV); }).then(function (t) {
      delete cache['/sources/quran.json' + REV];
      var q = JSON.parse(t);
      if (!q || q.length !== 6236) throw new Error('quran.json tidak sesuai (' + (q && q.length) + ')');
      D.quran = q;
      D.nq = q.map(function (x) { return norm(x[1]); });
    });
  }
  function srcOf(k) {
    if (!k || !D.src) return null;
    for (var i = 0; i < D.src.length; i++) if (D.src[i].k === k) return D.src[i];
    return null;
  }
  function closeDD() {
    var a = document.querySelectorAll('.dd.open');
    for (var i = 0; i < a.length; i++) a[i].classList.remove('open');
  }
  function mkdd(id, items, onPick) {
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
  function hl(node, txt, q) {
    txt = String(txt || ""); node.textContent = "";
    var T = norm(q).split(' ').filter(function (x) { return x; });
    var DI = /[\u0640\u064b-\u065f\u0670\u06d6-\u06ed]/;
    if (!T.length) { node.textContent = txt; return 0; }
    var n = "", mp = [], mk = [], i, j, c, p, s, e, cnt = 0, t, m;
    for (i = 0; i < txt.length; i++) {
      c = txt.charAt(i);
      if (DI.test(c)) continue;
      n += c.replace(/[أإآٱ]/, 'ا').replace('ى', 'ي').replace('ة', 'ه');
      mp.push(i);
    }
    for (j = 0; j < T.length; j++) {
      t = T[j]; p = n.indexOf(t);
      while (p >= 0) {
        s = mp[p]; e = mp[p + t.length - 1] + 1;
        while (e < txt.length && DI.test(txt.charAt(e))) e++;
        for (i = s; i < e; i++) mk[i] = 1;
        cnt++;
        p = n.indexOf(t, p + t.length);
      }
    }
    if (!cnt) { node.textContent = txt; return 0; }
    i = 0;
    while (i < txt.length) {
      s = i; c = mk[i] ? 1 : 0;
      while (i < txt.length && (mk[i] ? 1 : 0) === c) i++;
      if (c) { m = document.createElement('mark'); m.textContent = txt.slice(s, i); node.appendChild(m); }
      else node.appendChild(document.createTextNode(txt.slice(s, i)));
    }
    return cnt;
  }
  function applyHL() {
    var q = el('hf').value, a = el('out').querySelectorAll('.q,.tf,.sn'), i, c = 0;
    for (i = 0; i < a.length; i++) {
      if (a[i].querySelector('img')) continue;
      c += hl(a[i], a[i].textContent, q);
    }
    return c;
  }
  function put(box, cls, txt) {
    var d = document.createElement('div');
    d.className = cls;
    d.textContent = txt;
    box.appendChild(d);
    return d;
  }
  function showAyah() {
    var s = ST.s, n = D.suwar[s - 1][0], a = Math.max(1, Math.min(ST.a, n));
    var e = ST.a2 > a ? Math.min(ST.a2, n, a + 29) : a, my = ++SN;
    ST.a = a; ST.a2 = e > a ? e : 0;
    el('an').value = a; el('an2').value = e > a ? e : "";
    tick('Memuat ayat');
    loadQuran().then(function () {
      if (my !== SN) return;
      var L = [], k, nm = D.suwar[s - 1][1];
      for (k = a; k <= e; k++) L.push(D.quran[D.st[s - 1] + k - 1][1] + ' \uFD3F' + ar(k) + '\uFD3E');
      ST.q = L.join(' ');
      ST.rg = a + (e > a ? '-' + e : "");
      ST.ref = nm + ': ' + ar(a) + (e > a ? '-' + ar(e) : "");
      ST.t = "";
      var box = el('out');
      box.innerHTML = "";
      put(box, 'hd', nm + ' (' + s + '), ayat ' + ST.rg + ' dari ' + n);
      put(box, 'q', ST.q); applyHL();
      if (!ST.src) { msg(""); return; }
      if (ST.src === '*') { listSrc(box, s, a); msg(""); return; }
      if (ST.bk) {
        var bb = document.createElement('button');
        bb.type = 'button';
        bb.textContent = '\u2190 Kembali ke daftar';
        bb.style.cssText = 'margin:4px 0 8px;flex:none';
        bb.onclick = function () { ST.src = '*'; ST.bk = false; DD.t.set('*'); showAyah(); };
        box.appendChild(bb);
      }
      var tf = put(box, 'tf', 'Memuat...');
      tick('Memuat ' + ((srcOf(ST.src) || {}).t || ST.src));
      return srv('/get.php?' + q2({ src: ST.src, s: s, a: a, ver: 1 })).then(function (t) {
        if (my !== SN) return;
        var d = parseRes(t);
        ST.t = d;
        if (ST.src === 'iraab-graphs') { svgShow(tf, t); ST.t = ""; } else tf.textContent = d || '(kosong untuk ayat ini)'; applyHL();
        msg("");
      });
    }).catch(function (x) { if (my === SN) msg(errtxt(x)); });
  }
  function listSrcOld(box, s, a) {
    var id = D.st[s - 1] + a, d = document.createElement('div'), c = 0;
    put(box, 'hd', 'Semua tafsir | ' + D.suwar[s - 1][1] + ' ' + s + ':' + a + '. Ketuk nama untuk membuka');
    d.className = 'sl'; d.style.cssText = 'direction:rtl;text-align:right;padding:6px 0';
    D.src.forEach(function (o) {
      if (KM[o.k]) return;
      var has = true;
      if (o.kk && o.kk.length) has = (o.kf === -1) ? o.kk.indexOf(id) < 0 : o.kk.indexOf(id) >= 0;
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = o.t;
      b.style.cssText = 'margin:4px 0 0 4px;flex:none' + (has ? '' : ';opacity:.45');
      b.onclick = function () { ST.src = o.k; ST.bk = true; DD.t.set(o.k); showAyah(); };
      d.appendChild(b);
      c++;
    });
    box.appendChild(d);
    return c;
  }
  var AQN = 0, AQT = null;
  function acHide() { el('aqr').style.display = 'none'; }
  function acFind() {
    var q = norm(el('aq').value), my = ++AQN, box = el('aqr');
    if (q.length < 2) { acHide(); return; }
    loadQuran().then(function () {
      if (my !== AQN) return;
      var T = q.split(' '), n = 0, tot = 0, i, j, x, ok;
      box.innerHTML = "";
      var hd = put(box, 'hd', "");
      for (i = 0; i < D.nq.length; i++) {
        x = D.nq[i]; ok = true;
        for (j = 0; j < T.length; j++) if (x.indexOf(T[j]) < 0) { ok = false; break; }
        if (!ok) continue;
        tot++;
        if (n < 40) { n++; acAdd(box, i + 1, el('aq').value); }
      }
      hd.textContent = tot ? (tot + ' ayat ditemukan' + (tot > 40 ? ', menampilkan 40 pertama' : "") + '. Ketuk ayat untuk melihat daftar tafsir') : 'Tidak ketemu';
      box.style.display = 'block';
    }).catch(function (e) { if (my === AQN) msg(errtxt(e)); });
  }
  function acAdd(box, id, q) {
    var p = sa(id), d = document.createElement('div');
    d.className = 'hit';
    put(d, 'r', D.suwar[p[0] - 1][1] + ' : ' + ar(p[1]));
    hl(put(d, 't', ""), D.quran[id - 1][1], q);
    d.onclick = function () {
      if (!rd()) return;
      acHide();
      el('hf').value = el('aq').value;
      ST.s = p[0]; ST.a = p[1]; ST.a2 = 0; ST.src = '*'; ST.bk = false;
      DD.s.set(ST.s); DD.t.set('*');
      showAyah();
    };
    box.appendChild(d);
  }
  function step(d) {
    var n = D.suwar[ST.s - 1][0];
    ST.a2 = 0;
    if (d > 0) {
      if (ST.a < n) ST.a++;
      else if (ST.s < 114) { ST.s++; ST.a = 1; DD.s.set(ST.s); }
      else return;
    } else {
      if (ST.a > 1) ST.a--;
      else if (ST.s > 1) { ST.s--; ST.a = D.suwar[ST.s - 1][0]; DD.s.set(ST.s); }
      else return;
    }
    showAyah();
  }
  function loadWords() {
    if (D.aw) return Promise.resolve();
    var u = '/sources/arabic_words.json' + REV;
    return srv(u).then(function (t) {
      delete cache[u];
      var d = JSON.parse(t), L = [];
      Object.keys(d).forEach(function (k) { L.push([k, norm(k), String(d[k])]); });
      D.aw = L;
    });
  }
  function allWords(w) {
    var q = norm(w), my = ++SN;
    ST.hw = "";
    tick('Mencari di indeks kamus');
    loadWords().then(function () {
      if (my !== SN) return;
      var R = [], i, x, p, box = el('out');
      for (i = 0; i < D.aw.length; i++) {
        x = D.aw[i]; p = x[1].indexOf(q);
        if (p < 0) continue;
        R.push([x[1] === q ? 0 : (p === 0 ? 1 : 2), x]);
      }
      R.sort(function (a, b) { return a[0] - b[0] || a[1][1].length - b[1][1].length; });
      box.innerHTML = "";
      put(box, 'hd', 'Semua kamus | ' + w);
      R.slice(0, 60).forEach(function (r) {
        var e = r[1], d = document.createElement('div'), seen = {};
        d.className = 'hit';
        d.classList.add('wg'); hl(put(d, 't', ""), e[0], w);
        e[2].split("").forEach(function (ch) {
          var key = D.bk[+ch];
          if (!key || seen[key]) return;
          seen[key] = 1;
          var o = srcOf(key), b = document.createElement('button');
          b.type = 'button';
          cardFill(b, (o && o.t) || key, ((D.meta && D.meta[key]) || {}).a || (o && o.a) || "");
          b.style.cssText = 'margin:4px 4px 0 0;flex:none';
          b.onclick = function (ev) {
            ev.stopPropagation();
            ST.hw = w; ST.bw = w; ST.wsrc = key; DD.w.set(key);
            el('wq').value = e[0];
            doWord();
          };
          d.appendChild(b);
        });
        box.appendChild(d);
      });
      msg(R.length ? ('Ditemukan ' + R.length + ' entri' + (R.length > 60 ? ', menampilkan 60 pertama' : "") + '. Ketuk nama kamus untuk membuka') : 'Tidak ketemu di judul entri');
    }).catch(function (x) { if (my === SN) msg(errtxt(x)); });
  }
  function svgShow(box, t) {
    var d = JSON.parse(t), s = String((d && d.data) || "");
    if (s.indexOf('<svg') < 0) { box.textContent = '(kosong untuk ayat ini)'; return; }
    box.textContent = "";
    var im = document.createElement('img');
    im.style.cssText = 'max-width:100%;height:auto;background:#fff;border-radius:4px';
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
    box.appendChild(im);
  }
  function doWord() {
    var w = el('wq').value.trim();
    if (!w) return;
    if (!ST.wsrc) { msg('Pilih sumber kamus dulu'); return; }
    if (ST.wsrc === '*') { allWords(w); return; }
    var bw = ST.bw; ST.bw = "";
    var my = ++SN;
    tick('Mencari kata');
    srv('/get_word.php?' + q2({ src: ST.wsrc, w: w })).then(function (t) {
      if (my !== SN) return;
      var d = parseRes(t), box = el('out'), o = srcOf(ST.wsrc);
      box.innerHTML = "";
      put(box, 'hd', ((o && o.t) || ST.wsrc) + ' | ' + w);
      if (bw) {
        var bb = document.createElement('button');
        bb.type = 'button';
        bb.textContent = '\u2190 Kembali ke daftar';
        bb.style.cssText = 'margin:4px 0 8px;flex:none';
        bb.onclick = function () { el('wq').value = bw; el('hf').value = bw; ST.wsrc = '*'; DD.w.set('*'); allWords(bw); };
        box.appendChild(bb);
      }
      put(box, 'tf', d || '(tidak ada hasil)');
      ST.t = d; ST.wd = w; el('hf').value = ST.hw || w; ST.hw = ""; applyHL();
      msg(d ? "" : 'Tidak ada hasil');
    }).catch(function (x) { if (my === SN) msg(errtxt(x)); });
  }
  function sa(id) {
    var s = 1;
    while (s < 114 && D.st[s] < id) s++;
    return [s, id - D.st[s - 1]];
  }
  function addHit(id) {
    var p = sa(id), box = el('out');
    var d = document.createElement('div');
    d.className = 'hit';
    put(d, 'r', D.suwar[p[0] - 1][1] + ' : ' + ar(p[1]));
    hl(put(d, 't', ""), D.quran[id - 1][1], el('sq').value);
    d.onclick = function () {
      el('hf').value = el('sq').value; ST.s = p[0]; ST.a = p[1]; ST.a2 = 0;
      setTab(1);
      DD.s.set(ST.s);
      showAyah();
    };
    box.appendChild(d);
  }
  function doFind() {
    var q = norm(el('sq').value);
    if (q.length < 2) { msg('Kata terlalu pendek'); return; }
    var my = ++SN;
    tick('Mencari');
    loadQuran().then(function () {
      if (my !== SN) return;
      var T = q.split(' '), n = 0, tot = 0, box = el('out');
      box.innerHTML = "";
      for (var i = 0; i < D.nq.length; i++) {
        var x = D.nq[i], ok = true;
        for (var j = 0; j < T.length; j++) if (x.indexOf(T[j]) < 0) { ok = false; break; }
        if (!ok) continue;
        tot++;
        if (n < 100) { n++; addHit(i + 1); }
      }
      msg(tot ? ('Ditemukan ' + tot + ' ayat' + (tot > 100 ? ', menampilkan 100 pertama' : "") + ', ketuk untuk membuka') : 'Tidak ketemu');
    }).catch(function (x) { if (my === SN) msg(errtxt(x)); });
  }
  function pageOf(id) {
    var p = 1;
    while (p < 604 && D.pgs[p] <= id) p++;
    return p;
  }
  function showPage(p) {
    var my = ++SN, fromAyah = (p === null);
    tick('Memuat halaman mushaf');
    loadQuran().then(function () {
      if (my !== SN) return;
      if (!D.pgs || D.pgs.length !== 604) throw new Error('data halaman mushaf tidak sesuai');
      if (fromAyah) p = pageOf(D.st[ST.s - 1] + ST.a);
      p = Math.max(1, Math.min(604, p));
      var a0 = D.pgs[p - 1], a1 = p < 604 ? D.pgs[p] : 6237;
      var box = el('out'), cur = "", L = [], i, x, sn, bas = D.quran[0][1];
      box.innerHTML = "";
      put(box, 'hd', 'Mushaf Madinah | hlm. ' + p + ' dari 604');
      function flush() { if (cur) { put(box, 'q', cur); L.push(cur); cur = ""; } }
      for (i = a0; i < a1; i++) {
        x = sa(i);
        if (x[1] === 1) {
          flush();
          sn = 'سورة ' + D.suwar[x[0] - 1][1];
          put(box, 'sn', sn); L.push(sn);
          if (x[0] !== 1 && x[0] !== 9) { put(box, 'q', bas); L.push(bas); }
        }
        cur += (cur ? ' ' : "") + D.quran[i - 1][1] + ' \uFD3F' + ar(x[1]) + '\uFD3E';
      }
      flush();
      ST.pg = p; ST.t = L.join('\n'); ST.q = ""; applyHL();
      var f = sa(a0);
      if (!fromAyah) { ST.s = f[0]; ST.a = f[1]; ST.a2 = 0; DD.s.set(f[0]); }
      DD.m.set(f[0]);
      el('mn').value = p;
      el('out').scrollTop = 0;
      msg("");
    }).catch(function (e) { if (my === SN) msg(errtxt(e)); });
  }
  function setTab(n) {
    ST.tab = n; SN++;
    [1, 2, 3].forEach(function (i) {
      el('p' + i).style.display = i === n ? 'block' : 'none';
      el('t' + i).classList.toggle('on', i === n);
    });
    el('nv').style.display = n === 3 ? 'none' : "";
    el('p4').style.display = n === 4 ? 'block' : 'none';
    el('hr').style.display = n === 3 ? 'none' : "";
    el('t4').classList.toggle('on', n === 4);
    el('out').innerHTML = ""; ST.t = "";
    el('ia').style.display = n === 1 ? "" : 'none';
    closeDD();
    msg("");
  }
  function sel() {
    try { return String(window.getSelection().toString() || "").trim(); } catch (e) { return ""; }
  }
  function paste(t) {
    var h = t.split('\n').filter(function (l) { return l.trim(); }).map(function (l) {
      return '<p dir="rtl" style="text-align:right;direction:rtl;font-family:Amiri">' + esc(l) + '</p>';
    }).join("");
    window.Asc.plugin.executeMethod('PasteHtml', [h]);
  }
  function insAyah() {
    var t = sel() || (ST.q ? ST.q + ' [' + ST.ref + ']' : "");
    if (!t) { msg('Belum ada ayat'); return; }
    paste(t);
  }
  function insText() {
    var t = sel() || ST.t;
    if (!t) { msg('Belum ada teks'); return; }
    paste(t);
  }
  function foot() {
    var t, o;
    if (ST.tab === 4) {
      if (!ST.pg) { msg('Belum ada halaman'); return; }
      t = 'Mushaf Madinah, hlm. ' + ST.pg + '.';
    } else if (ST.tab === 2) {
      o = srcOf(ST.wsrc);
      if (!o || !ST.wd) { msg('Belum ada hasil'); return; }
      t = (o.a ? o.a + ', ' : "") + (o.n || o.t) + ', entri: ' + ST.wd + '.';
    } else {
      if (!ST.q) { msg('Belum ada ayat'); return; }
      o = srcOf(ST.src);
      var qs = 'QS. ' + D.suwar[ST.s - 1][1] + ' (' + ST.s + '): ' + ST.rg + '.';
      t = o ? ((o.a ? o.a + ', ' : "") + (o.n || o.t) + ', ' + qs) : qs;
    }
    window.Asc.scope = { text: t };
    window.Asc.plugin.callCommand(function () {
      try {
        var fn = Api.GetDocument().AddFootnote();
        if (!fn) return false;
        fn.AddText(Asc.scope.text);
        fn.MoveCursorToNoteReference(false);
        return true;
      } catch (e) { return false; }
    }, false, true, function (ok) { msg(ok ? "" : 'Footnote gagal'); });
  }
  function build() {
    DD.s = mkdd('dds', D.suwar.map(function (x, i) { return { v: i + 1, t: (i + 1) + '. ' + x[1] }; }), function (v) { ST.s = v; ST.a = 1; ST.a2 = 0; showAyah(); });
    DD.s.set(1);
    var all = D.src.filter(function (o) { return !KM[o.k]; }).map(function (o) { return { v: o.k, t: o.t }; });
    DD.t = mkdd('ddt', [{ v: "", t: "Teks Al-Qur'an saja" }, { v: "*", t: 'Semua tafsir (daftar untuk ayat ini)' }].concat(all), function (v) { ST.src = v; ST.bk = false; showAyah(); });
    DD.t.set("");
    var A = D.src.filter(function (o) { return KM[o.k]; });
    var B = [];
    DD.w = mkdd('ddw', [{ v: "", t: 'Pilih sumber kamus' }, { v: "*", t: 'Semua kamus (cari judul entri)' }].concat(A.concat(B).map(function (o) { return { v: o.k, t: o.t }; })), function (v) { ST.wsrc = v; if (el('wq').value.trim()) doWord(); });
    DD.w.set("");
    DD.m = mkdd('ddm', D.suwar.map(function (x, i) { return { v: i + 1, t: (i + 1) + '. ' + x[1] }; }), function (v) { if (!rd()) return; var p = pageOf(D.st[v - 1] + 1); if (ST.img) scan(p); else showPage(p); });
    DD.m.set(1);
  }
  function rd() { return D.suwar && D.src && DD.s; }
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
    el('t1').onclick = function () { setTab(1); if (rd()) showAyah(); };
    el('t2').onclick = function () { setTab(2); };
    el('t3').onclick = function () { setTab(3); };
    el('t4').onclick = function () { ST.img = false; el('mi').textContent = 'Gambar'; setTab(4); if (rd()) showPage(null); };
    el('ap').onclick = function () { if (rd()) step(-1); };
    el('ax').onclick = function () { if (rd()) step(1); };
    function go() { if (!rd()) return; ST.a = +el('an').value || 1; ST.a2 = +el('an2').value || 0; showAyah(); }
    el('ago').onclick = go;
    el('an').onkeydown = function (e) { if (e.key === 'Enter') go(); };
    el('an2').onkeydown = function (e) { if (e.key === 'Enter') go(); };
    el('wgo').onclick = doWord;
    el('aq').oninput = function () { clearTimeout(AQT); AQT = setTimeout(acFind, 250); };
    el('aq').onfocus = function () { if (el('aqr').children.length && norm(el('aq').value).length > 1) el('aqr').style.display = 'block'; };
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (t && t.id !== 'aq' && !el('aqr').contains(t)) acHide();
    });
    el('mp').onclick = function () { if (rd()) mv(-1); };
    el('mx').onclick = function () { if (rd()) mv(1); };
    function mg() { var p = +el('mn').value || 1; if (!rd()) return; if (ST.img) scan(p); else showPage(p); }
    function mv(d) { if (!rd()) return; var p = (ST.pg || 1) + d; if (ST.img) scan(p); else showPage(p); }
    function scan(p) {
      p = Math.max(1, Math.min(604, p));
      ST.pg = p; ST.img = true; ST.t = ""; ST.q = ""; SN++;
      var box = el('out');
      box.innerHTML = "";
      put(box, 'hd', 'Mushaf Madinah (gambar) | hlm. ' + p + ' dari 604');
      var im = document.createElement('img');
      im.style.cssText = 'width:100%;height:auto;background:#fff;border-radius:4px';
      im.onerror = function () { msg('Gambar gagal dimuat'); };
      im.src = BASE + '/scans/m-madinah/' + p + '.png';
      box.appendChild(im);
      el('mn').value = p;
      el('mi').textContent = 'Teks';
      msg("");
    }
    el('mi').onclick = function () {
      if (!rd()) return;
      if (ST.img) { ST.img = false; el('mi').textContent = 'Gambar'; showPage(ST.pg || 1); }
      else scan(ST.pg || 1);
    };
    el('mgo').onclick = mg;
    el('mn').onkeydown = function (e) { if (e.key === 'Enter') mg(); };
    el('wq').onkeydown = function (e) { if (e.key === 'Enter') doWord(); };
    el('sgo').onclick = doFind;
    el('hf').oninput = function () {
      var c = applyHL(), q = el('hf').value.trim();
      msg(q ? (c ? c + ' kecocokan' : 'Tidak ada kecocokan') : "");
    };
    el('sq').onkeydown = function (e) { if (e.key === 'Enter') doFind(); };
    el('ia').onclick = insAyah;
    el('it').onclick = insText;
    el('fn').onclick = foot;
    document.addEventListener('click', closeDD);
    if (!http()) msg('Peringatan: HTTP native tidak ditemukan, tafsir.app kemungkinan diblokir CORS');
    console.log('BHQ1 init', !!http());
    tick('Memuat daftar surah dan sumber');
    loadSuwar().then(loadSources).then(function () { build(); showAyah(); }).catch(function (e) { msg(errtxt(e)); });
  };
  window.Asc.plugin.button = function () { window.Asc.plugin.executeCommand('close', ""); };
})(window);
