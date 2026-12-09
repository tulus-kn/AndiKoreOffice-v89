// SHM3
(function (window) {
  var BASE = 'https://shamela.ws/';
  var UA = 'Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36';
  var ST = { tab: 1, bk: "", title: "", author: "", pid: "", pnum: "", prev: "", next: "", ref: "", t: "", more: null, toc: null, kind: 'books', sc: {}, f: { aqsam: "", decades: "", authors: [], books: [] } };
  var V = {}, chain = Promise.resolve(), lastT = 0, GAP = 800, TK = null, SN = 0, LN = 0, LT = null, FL = false;
  function el(id) { return document.getElementById(id); }
  function out() { return el('out'); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function norm(s) { return String(s || "").replace(/[\u0640\u064b-\u065f\u0670\u06d6-\u06ed]/g, "").replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim(); }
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
  var FORM = 'application/x-www-form-urlencoded; charset=UTF-8';
  function rreq(m, u, body, json) {
    var h = http(), p, hd = { 'X-Requested-With': 'XMLHttpRequest' };
    if (body) hd['Content-Type'] = FORM;
    if (json) hd['Accept'] = 'application/json';
    if (h) {
      hd['User-Agent'] = UA;
      p = h.request({ url: u, method: m, headers: hd, data: body || undefined, responseType: 'text', connectTimeout: 10000, readTimeout: 40000 }).then(function (r) {
        if (!r || r.status < 200 || r.status >= 300) throw new Error('http ' + (r && r.status));
        return typeof r.data === 'string' ? r.data : JSON.stringify(r.data);
      });
    } else {
      p = fetch(u, { method: m, headers: hd, body: body || undefined }).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.text(); });
    }
    return wait(p, 60000);
  }
  function enc(o) {
    var p = [];
    Object.keys(o).forEach(function (k) {
      var v = o[k];
      if (v === undefined || v === null || v === "") return;
      if (Array.isArray(v)) v.forEach(function (x) { p.push(encodeURIComponent(k + '[]') + '=' + encodeURIComponent(x)); });
      else p.push(encodeURIComponent(k) + '=' + encodeURIComponent(v));
    });
    return p.join('&');
  }
  function srv(m, path, body, json) {
    var run = function () {
      var w = Math.max(0, lastT + GAP - Date.now());
      return new Promise(function (ok) { setTimeout(ok, w); }).then(function () {
        lastT = Date.now();
        var t0 = Date.now();
        return rreq(m, BASE + path, body, json).then(function (t) { console.log('SHM3 ok', m, path.slice(0, 60), Date.now() - t0, 'ms', t.length); return t; }, function (e) { console.log('SHM3 err', m, path.slice(0, 60), e.message); throw e; });
      });
    };
    var q = chain.then(run, run);
    chain = q.then(function () { }, function () { });
    return q;
  }
  function put(box, cls, txt) {
    var d = document.createElement('div');
    d.className = cls;
    d.textContent = txt;
    box.appendChild(d);
    return d;
  }
  function btn(txt, cls) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = txt;
    if (cls) b.className = cls;
    return b;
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
    var q = el('hf').value, a = out().querySelectorAll('.nt'), i, c = 0;
    for (i = 0; i < a.length; i++) c += hl(a[i], a[i].textContent, q);
    return c;
  }
  function walk(n, box) {
    n.childNodes.forEach(function (c) {
      if (c.nodeType === 3) box.appendChild(document.createTextNode(c.nodeValue));
      else if (c.nodeType === 1) {
        var t = c.tagName;
        if (t === 'EM' || t === 'MARK') { var m = document.createElement('mark'); m.textContent = c.textContent; box.appendChild(m); }
        else if (t === 'BR') box.appendChild(document.createTextNode('\n'));
        else if (t === 'SCRIPT' || t === 'STYLE') { }
        else { walk(c, box); if (t === 'P' || t === 'DIV') box.appendChild(document.createTextNode('\n')); }
      }
    });
  }
  function chips() {
    var b = el('chips'), n;
    b.innerHTML = "";
    [['authors', 'Penulis: '], ['books', 'Kitab: ']].forEach(function (p) {
      ST.f[p[0]].forEach(function (x, i) {
        var c = btn('\u00d7 ' + p[1] + x.t, 'chip');
        c.onclick = function () { ST.f[p[0]].splice(i, 1); chips(); };
        b.appendChild(c);
      });
    });
    n = ST.f.authors.length + ST.f.books.length + (ST.f.aqsam ? 1 : 0) + (ST.f.decades ? 1 : 0);
    el('fs').textContent = 'Filter' + (n ? ' (' + n + ')' : "");
  }
  function addFilter(k, id, t) {
    id = String(id);
    var dup = ST.f[k].some(function (x) { return x.id === id; });
    if (!dup) ST.f[k].push({ id: id, t: t || id });
    chips();
    setTab(1);
    msg(dup ? 'Filter sudah ada' : 'Filter ditambahkan. Ketik kata lalu Cari');
  }
  function crit(term) {
    var o = { term: term };
    if (ST.f.aqsam) o.aqsam = [ST.f.aqsam];
    if (ST.f.decades) o.decades = [ST.f.decades];
    if (ST.f.authors.length) o.authors = ST.f.authors.map(function (x) { return x.id; });
    if (ST.f.books.length) o.books = ST.f.books.map(function (x) { return x.id; });
    return o;
  }
  function loadFilters() {
    if (FL) return;
    FL = true;
    srv('GET', 'search').then(function (h) {
      var d = new DOMParser().parseFromString(h, 'text/html'), n = 0;
      [['sel_aqsam', 'fa'], ['sel_decades', 'fd']].forEach(function (p) {
        var s = d.getElementById(p[0]), t = el(p[1]);
        if (!s) return;
        [].forEach.call(s.options, function (o) {
          var v = o.value;
          if (v === "" || v === '-1') return;
          var op = document.createElement('option');
          op.value = v; op.textContent = o.textContent.trim();
          t.appendChild(op); n++;
        });
      });
      console.log('SHM3 filter opsi', n);
    }).catch(function () { FL = false; });
  }
  function parseRes(h) {
    var d = new DOMParser().parseFromString(h, 'text/html'), items = [], more = null;
    d.querySelectorAll('article.srch-result').forEach(function (a) {
      var lk = a.querySelector('.srch-result-title a'), m = lk && (lk.getAttribute('href') || "").match(/book\/(\d+)\/(\d+)/);
      if (!m) return;
      var t = a.querySelector('.text-primaryy'), au = lk.querySelector('.text-gray'), rf = a.querySelector('.srch-page-ref'), sn = a.querySelector('.srch-snippet-text'), tg = a.querySelector('.srch-full-toggle');
      items.push({
        bk: m[1], pid: m[2],
        t: t ? t.textContent.trim() : "",
        a: au ? au.textContent.trim().replace(/^\[|\]$/g, "") : "",
        r: rf ? rf.textContent.trim().replace(/^\(|\)$/g, "") : "",
        sn: sn,
        cid: tg ? tg.getAttribute('data-cid') : "",
        tm: tg ? tg.getAttribute('data-term') : ""
      });
    });
    var mb = d.querySelector('#bu_srch_more');
    if (mb) {
      var sp = function (k) { return String(mb.getAttribute('data-' + k) || "").split(',').filter(function (x) { return x && x !== 'null' && x !== 'undefined'; }); };
      more = { term: mb.getAttribute('data-term') || "", page: mb.getAttribute('data-page'), aqsam: sp('aqsam'), decades: sp('decades'), authors: sp('authors'), books: sp('books') };
    }
    return { items: items, more: more };
  }
  // SHM9 animasi buka-tutup (0.2s ease, sama dengan dropdown global)
  function slide(w, show, done) {
    var hidden = w.style.display === 'none';
    var cur = hidden ? 0 : w.getBoundingClientRect().height;
    var op = hidden ? '0' : window.getComputedStyle(w).opacity;
    if (w._h) { w.removeEventListener('transitionend', w._h); w._h = null; }
    w.style.transition = 'none';
    w.style.overflow = 'hidden';
    w.style.display = '';
    w.style.height = cur + 'px';
    w.style.opacity = op;
    void w.offsetHeight;
    w.style.transition = 'height .2s ease,opacity .2s ease';
    w.style.height = show ? w.scrollHeight + 'px' : '0px';
    w.style.opacity = show ? '1' : '0';
    w._h = function (e) {
      if (e.target !== w || e.propertyName !== 'height') return;
      w.removeEventListener('transitionend', w._h);
      w._h = null;
      if (show) { w.style.height = 'auto'; w.style.overflow = ""; }
      else { w.style.display = 'none'; if (done) done(); }
    };
    w.addEventListener('transitionend', w._h);
  }
  function toggleFull(d, b, x, term) {
    if (x.fb) {
      var hid = !x.fo;
      x.fo = hid;
      slide(x.fb, hid);
      b.textContent = hid ? 'Sembunyikan' : 'Teks penuh';
      return;
    }
    tick('Memuat teks penuh');
    b.disabled = true;
    srv('POST', 'ajax/searchFullSnippet', enc({ cid: x.cid, term: x.tm || term }), true).then(function (t) {
      b.disabled = false;
      var j = JSON.parse(t), body = (j && typeof j.body_snip === 'string') ? j.body_snip : "";
      if (!body) throw new Error('teks penuh kosong');
      var wrap = document.createElement('div'), box = document.createElement('div');
      box.className = 'fs';
      wrap.onclick = function (e) { e.stopPropagation(); };
      walk(new DOMParser().parseFromString('<div>' + body + '</div>', 'text/html').body, box);
      wrap.appendChild(box);
      wrap.style.display = 'none';
      d.insertBefore(wrap, b);
      x.fb = wrap;
      x.fo = true;
      slide(wrap, true);
      b.textContent = 'Sembunyikan';
      msg("");
    }).catch(function (e) { b.disabled = false; msg(errtxt(e)); });
  }
  function addCard(box, x, term) {
    var d = document.createElement('div');
    d.className = 'hit';
    put(d, 'rt', x.t);
    put(d, 'r', (x.a ? x.a : "") + (x.r ? (x.a ? ' | ' : "") + x.r : ""));
    var s = put(d, 't', "");
    if (x.sn) walk(x.sn, s);
    if (x.cid) {
      var fb = btn('Teks penuh', 'fb');
      fb.onclick = function (e) { e.stopPropagation(); toggleFull(d, fb, x, term); };
      d.appendChild(fb);
    }
    d.onclick = function () { openPage(x.bk, x.pid, { t: x.t, a: x.a, r: x.r, term: term }); };
    box.appendChild(d);
  }
  function doFind(more) {
    var o, my;
    if (more && ST.more) {
      o = { term: ST.more.term, page: ST.more.page };
      ['aqsam', 'decades', 'authors', 'books'].forEach(function (k) { if (ST.more[k] && ST.more[k].length) o[k] = ST.more[k]; });
    } else {
      var term = el('sq').value.trim();
      if (term.length < 2) { msg('Kata terlalu pendek'); return; }
      o = crit(term);
    }
    my = ++SN;
    tick('Mencari');
    srv('POST', 'ajax/search', enc(o)).then(function (h) {
      if (my !== SN) return;
      var r = parseRes(h), box = out(), old, i;
      if (!more) { box.innerHTML = ""; put(box, 'hd', 'Cari: ' + o.term + (o.books || o.authors || o.aqsam || o.decades ? ' | dengan filter' : "")); }
      else { old = el('mrb'); if (old) old.remove(); }
      for (i = 0; i < r.items.length; i++) addCard(box, r.items[i], o.term);
      ST.more = r.more;
      if (r.more) {
        var b2 = btn('Muat lagi');
        b2.id = 'mrb';
        b2.style.cssText = 'margin:8px 0;flex:none';
        b2.onclick = function () { doFind(true); };
        box.appendChild(b2);
      }
      msg(r.items.length ? "" : 'Tidak ketemu');
    }).catch(function (x) { if (my === SN) msg(errtxt(x)); });
  }
  function lookup() {
    var q = el('lq').value.trim(), my = ++LN;
    if (q.length < 3) { msg('Ketik minimal 3 huruf'); return; }
    tick('Mencari');
    srv('GET', 'ajax/' + ST.kind + '/?' + enc({ term: q }), null, true).then(function (t) {
      if (my !== LN || ST.tab !== 2) return;
      var d = JSON.parse(t), r = d && d.results, items = Array.isArray(r) ? r : ((r && r.items) || []), box = out(), n = 0;
      console.log('SHM3 lookup', ST.kind, items.length, JSON.stringify(items[0] || {}).slice(0, 220));
      box.innerHTML = "";
      put(box, 'hd', (ST.kind === 'books' ? 'Kitab' : 'Penulis') + ': ' + q);
      items.slice(0, 50).forEach(function (it) {
        var id = (it.id !== undefined && it.id !== null) ? it.id : (it.book_id !== undefined ? it.book_id : it.author_id);
        if (id === undefined || id === null || id === "") return;
        var tx = plain(it.text || it.title || it.name || ""), sub = plain(it.author || it.sub || "");
        var c = document.createElement('div');
        c.className = 'hit';
        put(c, 'rt', tx);
        if (sub) put(c, 'r', sub);
        if (ST.kind === 'books') {
          var b = btn('Cari di kitab ini', 'fb');
          b.onclick = function (e) { e.stopPropagation(); addFilter('books', id, tx); };
          c.appendChild(b);
          var z = btn('ZenRef', 'fb'); z.onclick = function (e) { e.stopPropagation(); if (window.__zsx && window.__zsx.dlg) window.__zsx.dlg(String(id)); else msg('Modul ZenRef belum termuat'); }; z.style.marginLeft = '10px'; z.style.marginRight = '10px'; c.appendChild(z); // P4d
          c.onclick = function () { openPage(String(id), "", { t: tx }); };
        } else {
          c.onclick = function () { addFilter('authors', id, tx); };
        }
        box.appendChild(c); n++;
      });
      if (!n && items.length) throw new Error('bentuk hasil tidak dikenal, lihat SHM3 lookup di Eruda');
      msg(n ? (ST.kind === 'books' ? 'Ketuk kitab untuk membaca' : 'Ketuk penulis untuk dijadikan filter') : 'Tidak ketemu');
    }).catch(function (x) { if (my === LN) msg(errtxt(x)); });
  }
  function parseUl(ul) {
    var L = [];
    [].forEach.call(ul.children, function (li) {
      if (li.tagName !== 'LI') return;
      var a = null, b = null, u = null, i, c;
      for (i = 0; i < li.children.length; i++) {
        c = li.children[i];
        if (c.tagName === 'A' && !a) a = c;
        else if (c.tagName === 'BUTTON' && !b) b = c;
        else if (c.tagName === 'UL' && !u) u = c;
      }
      if (!a) return;
      var m = (a.getAttribute('href') || "").match(/book\/(\d+)\/(\d+)/);
      L.push({ t: a.textContent.trim(), pid: m ? m[2] : "", id: b ? b.getAttribute('data-id') : "", kids: u ? parseUl(u) : null, exp: !!b, ld: false });
    });
    return L;
  }
  function findToc(d) {
    var b = d.querySelector('button.exp_bu');
    if (!b) return null;
    var u = b.closest('ul'), p;
    while (u && u.parentElement && (p = u.parentElement.closest('ul'))) u = p;
    return u ? parseUl(u) : null;
  }
  function tocNodes(box, list, depth) {
    list.forEach(function (n) {
      var row = document.createElement('div'), kb = null;
      row.className = 'tc';
      row.style.paddingRight = (depth * 16) + 'px';
      if (n.exp || (n.kids && n.kids.length)) {
        kb = btn(n.kids && n.kids.length ? '\u2212' : '+', 'tx');
        row.appendChild(kb);
      }
      var tb = btn(n.t, 'tt');
      tb.onclick = function () { if (n.pid) openPage(ST.bk, n.pid, null); };
      row.appendChild(tb);
      box.appendChild(row);
      var sub = document.createElement('div');
      box.appendChild(sub);
      if (n.kids) tocNodes(sub, n.kids, depth + 1);
      if (kb) kb.onclick = function () {
        if (n.kids && n.kids.length) {
          var hid = sub.style.display === 'none';
          slide(sub, hid);
          kb.textContent = hid ? '\u2212' : '+';
          return;
        }
        if (n.ld) return;
        tick('Memuat sub bab');
        srv('GET', 'ajax/titlechilds/' + ST.bk + '/' + n.id).then(function (h) {
          var u = new DOMParser().parseFromString(h, 'text/html').body.querySelector('ul');
          n.kids = u ? parseUl(u) : [];
          n.ld = true;
          sub.innerHTML = "";
          tocNodes(sub, n.kids, depth + 1);
          kb.textContent = n.kids.length ? '\u2212' : '\u00b7';
          if (n.kids.length) { sub.style.display = 'none'; slide(sub, true); }
          msg("");
        }).catch(function (e) { msg(errtxt(e)); });
      };
    });
  }
  function showToc() {
    if (!ST.bk) { msg('Belum ada kitab'); return; }
    var my = ++SN;
    function go() {
      var box = out();
      box.innerHTML = "";
      var back = btn('\u2190 Kembali ke halaman');
      back.style.cssText = 'margin:4px 0 8px;flex:none';
      back.onclick = function () { openPage(ST.bk, ST.pid, null); };
      box.appendChild(back);
      put(box, 'hd', 'Daftar isi | ' + (ST.title || ('kitab ' + ST.bk)));
      tocNodes(box, ST.toc, 0);
      box.scrollTop = 0;
      msg("");
    }
    if (ST.toc) { go(); return; }
    tick('Memuat daftar isi');
    srv('GET', 'book/' + ST.bk).then(function (h) {
      if (my !== SN) return;
      ST.toc = findToc(new DOMParser().parseFromString(h, 'text/html'));
      if (!ST.toc || !ST.toc.length) { ST.toc = null; throw new Error('daftar isi tidak ditemukan'); }
      go();
    }).catch(function (x) { if (my === SN) msg(errtxt(x)); });
  }
  function render(text, hd) {
    var box = out();
    box.innerHTML = "";
    put(box, 'hd', hd);
    put(box, 'nt', text);
    ST.t = text;
    applyHL();
    box.scrollTop = 0;
  }
  function hdText(chap) {
    return (ST.title || ('kitab ' + ST.bk)) + (ST.author ? ' | ' + ST.author : "") + ' | ص ' + ST.pnum + (chap ? ' | ' + chap : "");
  }
  function openPage(bk, pid, meta) {
    setTab(3);
    var my = ++SN;
    meta = meta || {};
    el('bkid').value = bk;
    if (meta.term) el('hf').value = meta.term;
    tick('Memuat halaman');
    srv('GET', 'book/' + bk + (pid ? '/' + pid : "")).then(function (h) {
      if (my !== SN) return;
      var d = new DOMParser().parseFromString(h, 'text/html'), ns = d.querySelectorAll('.nass'), i, L = [];
      if (!ns.length) throw new Error('teks halaman tidak ditemukan');
      for (i = 0; i < ns.length; i++) L.push(plain(ns[i].innerHTML));
      var h1 = d.querySelector('h1'), au = d.querySelector('a[href*="/author/"]'), tc = findToc(d);
      if (ST.bk !== bk) ST.toc = null;
      if (tc && tc.length) ST.toc = tc;
      ST.bk = bk;
      ST.title = meta.t || (h1 ? h1.textContent.replace(/^\s*كتاب\s+/, "").trim() : "");
      ST.author = meta.a || (au ? au.textContent.trim() : "");
      ST.pid = ns[0].getAttribute('data-page-id') || pid || "";
      ST.pnum = ns[0].getAttribute('data-page-num') || "";
      ST.ref = meta.r || ("ص " + ST.pnum);
      var pv = d.querySelector('#bu_load_prev'), nx = d.querySelector('#bu_load_next');
      ST.prev = pv ? (pv.getAttribute('data-prev-id') || "") : "";
      ST.next = nx ? (nx.getAttribute('data-next-id') || "") : "";
      render(L.join('\n\n'), hdText(""));
      msg("");
    }).catch(function (x) { if (my === SN) msg(errtxt(x)); });
  }
  function step(dir) {
    var id = dir < 0 ? ST.prev : ST.next;
    if (!ST.bk) { msg('Belum ada kitab'); return; }
    if (!id) { msg('Tidak ada halaman lagi'); return; }
    var my = ++SN;
    tick('Memuat halaman');
    srv('GET', 'ajax/pageContent/' + ST.bk + '/' + id).then(function (t) {
      if (my !== SN) return;
      var d = JSON.parse(t);
      if (!d || d.nass === undefined) throw new Error('balasan halaman tidak sesuai');
      ST.pid = String(d.pageId || id);
      ST.pnum = String(d.pageNum || "");
      ST.ref = "ص " + ST.pnum;
      ST.prev = d.prevId ? String(d.prevId) : "";
      ST.next = d.nextId ? String(d.nextId) : "";
      render(plain(d.nass), hdText(d.title || ""));
      msg("");
    }).catch(function (x) { if (my === SN) msg(errtxt(x)); });
  }
  function openBook() {
    var bk = el('bkid').value.trim(), num = el('pgn').value.trim();
    if (!/^\d+$/.test(bk)) { msg('Isi ID kitab (angka)'); return; }
    if (!num) { openPage(bk, "", null); return; }
    var my = ++SN;
    tick('Mencari halaman');
    srv('GET', 'ajax/pagenum2id/' + bk + '/' + (el('juz').value.trim() || 0) + '/' + encodeURIComponent(num)).then(function (t) {
      if (my !== SN) return;
      var id = String(t).trim();
      if (!id || Number(id) < 0) { msg('Halaman tidak ditemukan'); return; }
      openPage(bk, id, null);
    }).catch(function (x) { if (my === SN) msg(errtxt(x)); });
  }
  function stash(n) {
    var f = document.createDocumentFragment(), o = out();
    ST.sc[n] = o.scrollTop;
    while (o.firstChild) f.appendChild(o.firstChild);
    V[n] = f;
  }
  function unstash(n) {
    var o = out();
    o.innerHTML = "";
    if (V[n]) { o.appendChild(V[n]); V[n] = null; }
    o.scrollTop = ST.sc[n] || 0;
  }
  function setTab(n) {
    if (n !== ST.tab) { stash(ST.tab); ST.tab = n; unstash(n); }
    SN++;
    [1, 2, 3].forEach(function (i) {
      el('p' + i).style.display = i === n ? 'block' : 'none';
      el('t' + i).classList.toggle('on', i === n);
    });
    el('nv').style.display = n === 3 ? "" : 'none';
    msg("");
  }
  function sel() {
    try { return String(window.getSelection().toString() || "").trim(); } catch (e) { return ""; }
  }
  // ZPK-1: dialog pilih paragraf untuk disisipkan
  function pickDlg() {
    var ps = String(ST.t || '').split('\n').filter(function (l) { return l.trim(); });
    if (!ps.length) { msg('Belum ada teks'); return; }
    if (!document.getElementById('zpk-css')) {
      var st = document.createElement('style'); st.id = 'zpk-css';
      st.textContent = [
        '.zpk-ov{position:fixed;left:0;right:0;top:0;bottom:0;z-index:9999;background:rgba(0,0,0,0);display:flex;align-items:flex-end;padding:6px;box-sizing:border-box;transition:background .2s ease}',
        '.zpk-ov.on{background:rgba(0,0,0,.4)}',
        '.zpk-box{transform:translateY(24px);opacity:0;transition:transform .2s ease,opacity .2s ease}',
        '.zpk-ov.on .zpk-box{transform:none;opacity:1}',
        '.zpk-box{box-sizing:border-box;width:100%;max-height:94%;display:flex;flex-direction:column;background:var(--bg,#fff);color:var(--fg,#222);border:1px solid var(--bd,#ccc);border-radius:6px;font:12px system-ui,sans-serif}',
        '.zpk-h{display:flex;justify-content:space-between;align-items:center;padding:8px 10px 6px;font-weight:600;font-size:13px}',
        '.zpk-x{border:0;background:none;font-size:18px;cursor:pointer;color:var(--mut,#666);width:24px;height:24px}',
        '.zpk-tb{display:flex;gap:6px;align-items:center;padding:0 10px 6px}',
        '.zpk-c{margin-left:auto;color:var(--mut,#666)}',
        '.zpk-ls{overflow-y:auto;padding:0 10px}',
        '.zpk-r{display:flex;gap:8px;align-items:flex-start;padding:6px 4px;border-bottom:1px solid var(--dv,#ddd);cursor:pointer}',
        '.zpk-r.on{background:var(--hov,#eef)}',
        '.zpk-r input{margin-top:4px;flex:none;width:16px;height:16px}',
        '.zpk-t{flex:1;direction:rtl;text-align:right;font:15px/1.7 Amiri,AmiriAr,serif;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}',
        '.zpk-ft{padding:6px 10px 8px;border-top:1px solid var(--dv,#ddd)}',
        '.zpk-row{display:flex;gap:6px}',
        '.zpk-b{height:26px;padding:0 10px;border:1px solid var(--bd,#ccc);border-radius:4px;background:var(--bg,#fff);color:var(--fg,#222);cursor:pointer;font:12px system-ui,sans-serif}',
        '.zpk-p{flex:1;background:var(--pri,#1a73e8);border-color:var(--pri,#1a73e8);color:#fff}',
        '.zpk-b[disabled]{opacity:.4;cursor:default}'
      ].join('');
      document.head.appendChild(st);
    }
    var ov = document.createElement('div'); ov.className = 'zpk-ov';
    var box = document.createElement('div'); box.className = 'zpk-box';
    var hd = document.createElement('div'); hd.className = 'zpk-h';
    var ht = document.createElement('span'); ht.textContent = 'Pilih paragraf';
    var hx = document.createElement('button'); hx.type = 'button'; hx.className = 'zpk-x'; hx.textContent = '\u00D7';
    hd.appendChild(ht); hd.appendChild(hx);
    var tb = document.createElement('div'); tb.className = 'zpk-tb';
    var ba = document.createElement('button'); ba.type = 'button'; ba.className = 'zpk-b'; ba.textContent = 'Semua';
    var bn = document.createElement('button'); bn.type = 'button'; bn.className = 'zpk-b'; bn.textContent = 'Kosongkan';
    var cn = document.createElement('span'); cn.className = 'zpk-c';
    tb.appendChild(ba); tb.appendChild(bn); tb.appendChild(cn);
    var ls = document.createElement('div'); ls.className = 'zpk-ls';
    var cks = [];
    var ft = document.createElement('div'); ft.className = 'zpk-ft';
    var rw = document.createElement('div'); rw.className = 'zpk-row';
    var bc = document.createElement('button'); bc.type = 'button'; bc.className = 'zpk-b'; bc.textContent = 'Batal';
    var bo = document.createElement('button'); bo.type = 'button'; bo.className = 'zpk-b zpk-p'; bo.textContent = 'Sisipkan';
    rw.appendChild(bc); rw.appendChild(bo); ft.appendChild(rw);
    function upd() {
      var n = 0;
      cks.forEach(function (c) { if (c.checked) n++; c.parentNode.classList.toggle('on', c.checked); });
      cn.textContent = n + ' dari ' + ps.length + ' paragraf';
      bo.disabled = n === 0;
    }
    ps.forEach(function (p) {
      var r = document.createElement('label'); r.className = 'zpk-r';
      var c = document.createElement('input'); c.type = 'checkbox'; c.onchange = upd;
      var d = document.createElement('div'); d.className = 'zpk-t'; d.setAttribute('dir', 'rtl'); d.textContent = p;
      r.appendChild(c); r.appendChild(d); ls.appendChild(r); cks.push(c);
    });
    function close() { // ZPK-2: tutup dengan animasi
      ov.classList.remove('on');
      setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); }, 220);
    }
    ba.onclick = function () { cks.forEach(function (c) { c.checked = true; }); upd(); };
    bn.onclick = function () { cks.forEach(function (c) { c.checked = false; }); upd(); };
    hx.onclick = close; bc.onclick = close;
    bo.onclick = function () {
      var pick = ps.filter(function (p, i) { return cks[i].checked; });
      if (!pick.length) return;
      close();
      paste(pick.join('\n'));
    };
    box.appendChild(hd); box.appendChild(tb); box.appendChild(ls); box.appendChild(ft);
    ov.appendChild(box); document.body.appendChild(ov);
    upd();
    void ov.offsetWidth;
    ov.classList.add('on');
  }
  (function () {
    var n = 0, tm = setInterval(function () {
      var it = document.getElementById('it'), fn = document.getElementById('fn');
      if (it && fn) {
        if (!document.getElementById('pk')) {
          var b = document.createElement('button');
          b.type = 'button'; b.id = 'pk'; b.textContent = 'Pilih';
          b.className = fn.className; b.setAttribute('style', fn.getAttribute('style') || '');
          b.onclick = pickDlg;
          it.parentNode.insertBefore(b, it.nextSibling);
        }
        clearInterval(tm);
      } else if (++n > 100) clearInterval(tm);
    }, 100);
  })();
  function paste(t) {
    var h = t.split('\n').filter(function (l) { return l.trim(); }).map(function (l) {
      return '<p dir="rtl" style="text-align:right;direction:rtl;font-family:Amiri">' + esc(l) + '</p>';
    }).join("");
    window.Asc.plugin.executeMethod('PasteHtml', [h]);
  }
  function insText() {
    var t = sel() || ST.t;
    if (!t) { msg('Belum ada teks'); return; }
    paste(t);
  }
  window.__zsx = { srv: function () { return srv.apply(null, arguments); }, msg: function (t) { msg(t); } }; // ZSAVE-1
  // ZRCSL-1: item library -> itemData CSL, salinan otomatis dari ref-manager/code.js
  var ZRCSL = (function () {
    var w = window, SEL = null;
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
  function zkey(s) { // REF5e
    var C = "23456789ABCDEFGHIJKLMNPQRSTUVWXYZ", h = 5381, k = "";
    s = String(s);
    for (var i = 0; i < 8; i++) {
      for (var j = 0; j < s.length; j++) h = ((h << 5) + h + s.charCodeAt(j) + i) | 0;
      k += C.charAt((h >>> 0) % C.length);
    }
    return k;
  }
    return {
      mk: function (sel) { SEL = sel; try { return mkItem({ a: sel.author || '', t: sel.title || '', y: String(sel.year || '') }); } finally { SEL = null; } },
      key: zkey
    };
  })();
  // ZRFN-3: render Chicago di Syamilah. Fungsi gaya disalin otomatis dari ref-manager/code.js
  var ZRR = (function () {
    var w = window, cache = {}, IX = null, IXP = null;
  var DEF_STYLE = "chicago-notes-bibliography";
  function cslLang() {
    var v = "en-US";
    try { v = w.localStorage.getItem("ref-lang") || "en-US"; } catch (e) {}
    return /^[a-z]{2,3}(-[A-Z]{2})?$/.test(v) ? v : "en-US";
  }
  function styleId() {
    var v = DEF_STYLE;
    try { v = w.localStorage.getItem("ref-style") || DEF_STYLE; } catch (e) {}
    return v;
  }
  function loadIndex() {
    if (IXP) return IXP;
    IXP = getText("../ref-manager/csl/index.json").then(function (t) {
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
  function getText(u) {
    if (cache[u]) return Promise.resolve(cache[u]);
    return fetch(u).then(function (r) {
      if (!r.ok) throw new Error(u + " " + r.status);
      return r.text();
    }).then(function (t) { cache[u] = t; return t; });
  }
  function loadAll() {
    return loadIndex().then(function (ix) {
      var lang = cslLang(), sf = styleFile(ix);
      return Promise.all([
        getText("../ref-manager/csl/styles/" + sf + ".csl"),
        getText("../ref-manager/csl/locales/locales-en-US.xml"),
        lang === "en-US" ? "" : getText("../ref-manager/csl/locales/locales-" + lang + ".xml").catch(function () { return ""; })
      ]).then(function (a) {
        var loc = { "en-US": a[1] };
        if (a[2]) loc[lang] = a[2];
        return { style: a[0], loc: loc };
      });
    });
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
    function loadCiteproc() {
      if (w.CSL && w.CSL.Engine) return Promise.resolve();
      return new Promise(function (ok, no) {
        var sc = document.createElement('script');
        sc.src = '../ref-manager/citeproc.browser.js';
        sc.onload = function () { if (w.CSL && w.CSL.Engine) ok(); else no(new Error('citeproc tidak termuat')); };
        sc.onerror = function () { no(new Error('citeproc gagal dimuat')); };
        document.head.appendChild(sc);
      });
    }
    function renderOne(res, it, ci, nPrior) {
      var items = {};
      items[it.id] = it;
      var sys = {
        retrieveLocale: function (l) { return res.loc[l] || res.loc['en-US']; },
        retrieveItem: function (id) { return items[id]; }
      };
      var eng = new w.CSL.Engine(sys, res.style, cslLang(), true);
      try { eng.setOutputFormat('html'); } catch (e) {}
      var pre = [], out = [], n, u;
      for (n = 0; n <= nPrior; n++) {
        var li = { id: it.id };
        if (n === nPrior && ci && ci.locator) { li.locator = ci.locator; li.label = ci.label || 'page'; }
        var cit = { citationID: 'z' + n, citationItems: [li], properties: { noteIndex: n + 1 } };
        var rr = eng.processCitationCluster(cit, pre.slice(), []);
        var ups = (rr && rr[1]) || [];
        for (u = 0; u < ups.length; u++) out[ups[u][0]] = String(ups[u][1] || '');
        pre.push([cit.citationID, n + 1]);
      }
      return out[nPrior] || '';
    }
    return { loadAll: loadAll, segs: segs, renderOne: renderOne, loadCiteproc: loadCiteproc, isInline: function () { return loadIndex().then(function (ix) { var e = ix && ix.m[styleId()]; return !!(e && e[3] === 'i'); }); } };
  })();
  function zrPrior(id, cb) {
    var done = false, fin = function (n) { if (done) return; done = true; cb(n); };
    setTimeout(function () { fin(0); }, 4000);
    try {
      window.Asc.plugin.executeMethod('GetAllAddinFields', [], function (fl) {
        var n = 0;
        (Array.isArray(fl) ? fl : []).forEach(function (f) {
          try {
            var v = String((f && (f.Value !== undefined ? f.Value : f.value)) || ''), p = v.indexOf('CSL_CITATION');
            if (p < 0) return;
            var cit = JSON.parse(v.slice(p + 12).trim());
            (cit.citationItems || []).forEach(function (x) { if (x && x.id === id) n++; });
          } catch (e) { }
        });
        fin(n);
      });
    } catch (e2) { fin(0); }
  }
  function zrPut(fld, pl, sg, note, cb) {
    var P = window.Asc.plugin;
    P.callCommand(function () {
      try { var fn = Api.GetDocument().AddFootnote(); Api.__zrFn = fn; return !!fn; } catch (e3) { return false; }
    }, false, true, function (ok) {
      if (!ok) { msg('Footnote gagal'); if (cb) cb('gagal'); return; }
      P.executeMethod('AddAddinField', fld, function (rr) {
        if (!rr) { msg('Footnote gagal: field'); if (cb) cb('gagal'); return; }
        window.Asc.scope = { text: pl, segs: sg };
        P.callCommand(function () {
          var res = 'ok';
          try {
            var fn = Api.__zrFn; Api.__zrFn = null;
            if (!fn) return 'nofn';
            var p = null;
            try { p = fn.GetElement(0); } catch (e4) { p = null; }
            if (p && p.Search) {
              var S = Asc.scope, whole = p.Search(S.text);
              if (whole && whole.length) { whole[0].SetItalic(false); whole[0].SetBold(false); }
              for (var i = 0; i < S.segs.length; i++) {
                var g = S.segs[i];
                if (!(g.i || g.b)) continue;
                var rs = p.Search(g.t);
                if (rs && rs.length) { if (g.i) rs[0].SetItalic(true); if (g.b) rs[0].SetBold(true); }
              }
            } else res = 'nosearch';
            fn.MoveCursorToNoteReference(false);
          } catch (e5) { return 'err:' + e5; }
          return res;
        }, false, true, function (c) { msg(note || (c === 'ok' ? '' : 'Footnote masuk, miring belum terpasang (' + c + ')')); if (cb) cb(c); });
      });
    });
  }
  function foot(ev, O) { // ZRFN-3: footnote Chicago langsung jadi, judul miring; O = mode kartu Muthalaah (MT11)
    var msg = O ? function (t) { var d = O.done; if (!d || /^Menyusun/.test(t)) return; O.done = null; d(/^(Galat|Sitasi gagal|Footnote gagal|Belum|Halaman)/.test(t) ? 'gagal' : 'ok'); } : window.__zsx.msg;
    if (!ST.bk || !ST.t) { msg('Belum ada halaman'); return; }
    var lib = [], hit = null;
    try { lib = JSON.parse(window.localStorage.getItem('oo-web-local-ref-library') || '{}').items || []; } catch (e0) { lib = []; }
    lib.forEach(function (x) {
      var m = /Shamela book:\s*([0-9]+)/.exec(String((x && x.fields && x.fields.extra) || ''));
      if (m && m[1] === String(ST.bk)) hit = x;
    });
    if (!hit) { msg('Galat: kitab ini belum tersimpan di ZenRef. Simpan lewat tombol ZenRef dulu, lalu tekan Sitasi.'); return; } // ZRFN-5
    if (!window.ZENMAP) { msg('Galat: pemetaan ZenRef belum termuat. Muat ulang plugin, lalu coba lagi.'); return; }
    var it;
    try { it = ZRCSL.mk(hit); } catch (e1) { msg('Galat: konversi item ZenRef gagal. Sitasi tidak dibuat.'); return; }
    if (!it.issued) { // ZHJ-1: cadangan tahun hijriah, hanya di footnote
      var hj = /Hijri year:\s*([0-9]{3,4})/.exec(String((hit.fields && hit.fields.extra) || ''));
      if (hj) it.issued = { literal: hj[1] + ' H' };
    }
    var loc = O ? String(O.loc || '') : String(ST.pnum || '').trim(), juz = '';
    try { juz = O ? '' : String(el('juz').value || '').trim(); } catch (e2) { juz = ''; }
    var want = ''; // ZRFN-4: halaman di kolom harus sudah dibuka
    try { want = O ? '' : String(el('pgn').value || '').trim(); } catch (e7) { want = ''; }
    if (want && want !== String(ST.pnum || '').trim()) { msg('Halaman ' + want + ' belum dibuka. Tekan Buka dulu, lalu Sitasi.'); return; }
    if (/^0*$/.test(loc)) loc = '';
    if (loc && juz) loc = juz + ':' + loc;
    var cid = 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    var ci = { id: it.id, uris: ['http://zotero.org/users/local/zenref01/items/' + ZRCSL.key(it.id)], itemData: it };
    if (loc) { ci.locator = loc; ci.label = 'page'; }
    var val = 'ZOTERO_ITEM CSL_CITATION ' + JSON.stringify({ citationID: cid, properties: { noteIndex: 0 }, citationItems: [ci], schema: 'https://github.com/citation-style-language/schema/raw/master/csl-citation.json' });
    var note = loc ? '' : 'Sitasi dibuat tanpa halaman (nomor halaman tidak terbaca)';
    msg('Menyusun sitasi...');
    zrPrior(it.id, function (np) {
      ZRR.loadCiteproc().then(function () { return ZRR.loadAll(); }).then(function (res) {
        var sg = ZRR.segs(ZRR.renderOne(res, it, ci, np)), pl = sg.map(function (x) { return x.t; }).join('');
        if (!pl) throw new Error('hasil kosong');
        var fld = [{ FieldId: 'f' + cid, Value: val, Content: pl }];
        return ZRR.isInline().then(function (inline) {
          if (!inline) { zrPut(fld, pl, sg, note, O && O.done ? function (c) { var d = O.done; O.done = null; d(c === 'gagal' ? 'gagal' : 'ok'); } : null); return; }
          window.Asc.plugin.executeMethod('AddAddinField', fld, function (r) { msg(r ? note : 'Sitasi gagal: field'); });
        });
      }).catch(function (e6) {
        msg('Galat: style gagal dirender (' + String((e6 && e6.message) || e6).slice(0, 80) + '). Sitasi tidak dibuat.');
      });
    });
  }
  window.zsCite = function (bk, loc, done) { // MT11: sitasi untuk kartu Muthalaah, memakai foot() yang sama
    var b0 = ST.bk, t0 = ST.t;
    ST.bk = bk; ST.t = ST.t || ' ';
    try { foot(null, { loc: loc, done: done }); } catch (e) { done('gagal'); }
    ST.bk = b0; ST.t = t0;
  };
  function footPlain(note) {
    if (!ST.bk || !ST.t) { msg('Belum ada halaman'); return; }
    var t = [ST.author, ST.title, ST.ref].filter(Boolean).join(', ') + '.';
    window.Asc.scope = { text: t };
    window.Asc.plugin.callCommand(function () {
      try {
        var fn = Api.GetDocument().AddFootnote();
        if (!fn) return false;
        fn.AddText(Asc.scope.text);
        fn.MoveCursorToNoteReference(false);
        return true;
      } catch (e) { return false; }
    }, false, true, function (ok) { msg(ok ? (note || "") : 'Footnote gagal'); });
  }
  function sync() {
    try {
      var P = window.parent, cs = P.getComputedStyle(P.document.documentElement), rs = document.documentElement.style;
      var M = [['--bg', '--background-normal'], ['--fg', '--text-normal'], ['--mut', '--text-secondary'], ['--bd', '--border-regular-control'], ['--dv', '--border-divider'], ['--hov', '--highlight-button-hover'], ['--sel', '--highlight-button-pressed'], ['--pri', '--background-primary-dialog-button'], ['--prih', '--highlight-primary-dialog-button-hover']];
      M.forEach(function (m) { var v = cs.getPropertyValue(m[1]).trim(); if (v) rs.setProperty(m[0], v); });
    } catch (e) { }
  }
  function theme() { sync(); setTimeout(sync, 100); setTimeout(sync, 500); }
  // SHM5 dropdown
  var DDC = [];
  function ddify(id) {
    var sel = el(id), btn = document.createElement('button'), mn = document.createElement('ul'), op = false, ref = el('sq'), cs = window.getComputedStyle(ref);
    btn.type = 'button';
    btn.className = 'field ddb';
    mn.className = 'ddm';
    if (cs.height && cs.height !== 'auto' && cs.height !== '0px') btn.style.height = cs.height;
    if (cs.fontSize) btn.style.fontSize = cs.fontSize;
    sel.parentNode.insertBefore(btn, sel);
    sel.style.display = 'none';
    document.body.appendChild(mn);
    function lab() { var o = sel.options[sel.selectedIndex], t = o ? o.textContent : ""; btn.textContent = t; btn.classList.toggle('dar', /[\u0600-\u06FF]/.test(t)); }
    function close() { op = false; mn.classList.remove('open'); }
    function open() {
      var r, i;
      DDC.forEach(function (f) { f(); });
      mn.innerHTML = "";
      for (i = 0; i < sel.options.length; i++) {
        (function (o) {
          var li = document.createElement('li');
          li.textContent = o.textContent;
          var cl = [];
          if (/[\u0600-\u06FF]/.test(o.textContent)) cl.push('dar');
          if (o.value === sel.value) cl.push('on');
          li.className = cl.join(' ');
          li.onclick = function (e) { e.stopPropagation(); sel.value = o.value; sel.dispatchEvent(new Event('change')); lab(); close(); };
          mn.appendChild(li);
        })(sel.options[i]);
      }
      r = btn.getBoundingClientRect();
      mn.style.left = r.left + 'px';
      mn.style.top = (r.bottom + 2) + 'px';
      mn.style.width = r.width + 'px';
      mn.style.maxHeight = Math.max(120, window.innerHeight - r.bottom - 12) + 'px';
      op = true;
      mn.classList.add('open');
    }
    btn.onclick = function (e) { e.stopPropagation(); if (op) close(); else open(); };
    document.addEventListener('click', function () { if (op) close(); });
    DDC.push(close);
    lab();
  }
  window.zsPage = function () { return { tab: ST.tab, bk: ST.bk, title: ST.title, author: ST.author, ref: ST.ref, pid: ST.pid, t: ST.t }; };
  window.Asc.plugin.onThemeChanged = theme;
  window.Asc.plugin.init = function () {
    theme();
    el('t1').onclick = function () { setTab(1); };
    el('t2').onclick = function () { setTab(2); };
    el('t3').onclick = function () { setTab(3); };
    el('sgo').onclick = function () { doFind(false); };
    el('sq').onkeydown = function (e) { if (e.key === 'Enter') doFind(false); };
    el('fa').onchange = function () { ST.f.aqsam = this.value; chips(); };
    el('fd').onchange = function () { ST.f.decades = this.value; chips(); };
    el('lq').oninput = function () { clearTimeout(LT); LT = setTimeout(lookup, 450); };
    el('lq').onkeydown = function (e) { if (e.key === 'Enter') { clearTimeout(LT); lookup(); } };
    el('lk').onclick = function () {
      ST.kind = ST.kind === 'books' ? 'authors' : 'books';
      el('lk').textContent = ST.kind === 'books' ? 'Kitab' : 'Penulis';
      if (el('lq').value.trim().length >= 3) lookup();
    };
    el('bgo').onclick = openBook;
    el('bkid').onkeydown = function (e) { if (e.key === 'Enter') openBook(); };
    el('pgn').onkeydown = function (e) { if (e.key === 'Enter') openBook(); };
    el('bp').onclick = function () { step(-1); };
    el('bx').onclick = function () { step(1); };
    el('btoc').onclick = showToc;
    el('bs').onclick = function () {
      if (!ST.bk) { msg('Belum ada kitab'); return; }
      addFilter('books', ST.bk, ST.title || ('kitab ' + ST.bk));
      el('sq').focus();
    };
    el('hf').oninput = function () {
      var c = applyHL(), q = el('hf').value.trim();
      msg(q ? (c ? c + ' kecocokan' : 'Tidak ada kecocokan') : "");
    };
    el('it').onclick = insText;
    el('fn').onclick = foot;
    if (!http()) msg('Peringatan: HTTP native tidak ditemukan, shamela.ws kemungkinan diblokir CORS');
    console.log('SHM3 init', !!http());
    chips();
    setTab(1);
    ddify('fa');
    ddify('fd');
    window.zsDdify = ddify;
    el('flt').addEventListener('toggle', function () { DDC.forEach(function (f) { f(); }); });
    (function () {
      var dt = el('flt'), sm = el('fs'), w = document.createElement('div');
      w.style.display = 'none';
      while (sm.nextSibling) w.appendChild(sm.nextSibling);
      dt.appendChild(w);
      sm.onclick = function (e) {
        e.preventDefault();
        DDC.forEach(function (f) { f(); });
        if (dt.open) slide(w, false, function () { dt.open = false; });
        else { dt.open = true; slide(w, true); }
      };
    })();
    loadFilters();
  };
  window.Asc.plugin.button = function () { window.Asc.plugin.executeCommand('close', ""); };
})(window);
