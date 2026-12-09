// QKP9
(function (window) {
  var DATA = null, IDX = null, cur = 1, mode = 'both', ref = 'a';
  var ARM = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
  var ARA = /[\u0600-\u06FF]/;
  var REF1 = /^\s*(\d{1,3})\s*[:\/.]\s*(\d{1,3})(?:\s*[-\u2013]\s*(\d{1,3}))?\s*$/;
  var REF2 = /^\s*([A-Za-z' \-]{2,}?)\s+(\d{1,3})(?:\s*[-\u2013]\s*(\d{1,3}))?\s*$/;
  function el(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function msg(t) { el('msg').textContent = t || ''; }
  function clip(s, n) { return s.length > n ? s.substring(0, n) + '...' : s; }
  function load() {
    if (DATA) return Promise.resolve(DATA);
    return fetch('../quran-kemenag/quran.json').then(function (r) {
      if (!r.ok) throw new Error('quran.json ' + r.status);
      return r.json();
    }).then(function (d) { DATA = d; return d; });
  }
  function surahOf(id) { return DATA.surah.filter(function (x) { return x[0] === id; })[0]; }
  function rowOf(sid, num) {
    var rows = DATA.ayat[String(sid)];
    if (rows[num - 1] && rows[num - 1][0] === num) return rows[num - 1];
    for (var i = 0; i < rows.length; i++) if (rows[i][0] === num) return rows[i];
    return null;
  }
  function fmtName(n) { return n.replace(/^([A-Z][a-z]{1,2})-/, function (m, p) { return p.toLowerCase() + '-'; }); }
  function citeStyle() { return ref === 'off' ? 'a' : ref; }
  function cite(sid, f, t, style) {
    var s = surahOf(sid), nm = fmtName(s[1]), r = (f === t) ? String(f) : f + '-' + t;
    return style === 'b' ? '(Q.S. ' + nm + '/' + sid + ': ' + r + ')' : '(QS. ' + nm + ' [' + sid + ']: ' + r + ')';
  }
  function render(id, from, to, m, noHead) {
    var s = surahOf(id), h = '';
    if (m === 'cite') return '<p>' + esc(cite(id, from, to, citeStyle())) + '</p>';
    if (from === 1 && !noHead) h += '<p dir="rtl" style="text-align:right;font-family:Amiri">' + esc(s[2]) + '</p>';
    DATA.ayat[String(id)].forEach(function (a) {
      if (a[0] < from || a[0] > to) return;
      if (m !== 'trans') h += '<p dir="rtl" style="text-align:right;font-family:Amiri">' + esc(a[1]) + '</p>';
      if (m !== 'arab') h += '<p style="font-family:\'Times New Roman\'">' + (ref === 'off' ? '(' + a[0] + ') ' : '') + esc(a[2]) + (ref !== 'off' ? ' ' + esc(cite(id, a[0], a[0], ref)) : '') + '</p>';
    });
    if (ref !== 'off' && m === 'arab') h += '<p>' + esc(cite(id, from, to, ref)) + '</p>';
    return h;
  }
  function paste(h) { window.Asc.plugin.executeMethod('PasteHtml', [h]); }
  function updatePrev() {
    var s = surahOf(cur), f = parseInt(el('from').value, 10), t = parseInt(el('to').value, 10);
    el('cprev').textContent = (f >= 1 && t <= s[4] && f <= t) ? cite(cur, f, t, citeStyle()) : '';
  }
  function setOpen(o) {
    el('dd').classList.toggle('open', o);
    el('ddb').setAttribute('aria-expanded', o ? 'true' : 'false');
    if (o) {
      var sel = el('ddl').querySelector('.sel');
      if (sel) el('ddl').scrollTop = Math.max(0, sel.offsetTop - 80);
    }
  }
  function pick(id) {
    cur = id;
    var s = surahOf(id);
    el('ddt').innerHTML = esc(s[0] + '. ' + s[1]) + ' - <span class="ar">' + esc(s[2]) + '</span> (' + s[4] + ')';
    var items = el('ddl').children;
    for (var i = 0; i < items.length; i++) items[i].classList.toggle('sel', parseInt(items[i].getAttribute('data-id'), 10) === id);
    el('from').value = 1; el('to').value = s[4];
    el('from').max = s[4]; el('to').max = s[4];
    msg('');
    updatePrev();
  }
  function addFootnote() {
    var s = surahOf(cur);
    var f = parseInt(el('from').value, 10), t = parseInt(el('to').value, 10);
    if (!(f >= 1 && t <= s[4] && f <= t)) { msg('Range must be 1-' + s[4] + ' and From <= To'); return; }
    window.Asc.scope = { text: cite(cur, f, t, citeStyle()).replace(/^\(|\)$/g, '') + '.' };
    window.Asc.plugin.callCommand(function () {
      try {
        var fn = Api.GetDocument().AddFootnote();
        if (!fn) return false;
        fn.AddText(Asc.scope.text);
        fn.MoveCursorToNoteReference(false);
        return true;
      } catch (e) { return false; }
    }, false, true, function (ok) {
      console.log('QKP9 footnote', ok);
      msg(ok ? 'Footnote added: ' + s[1] + ' ' + f + (t > f ? '-' + t : '') : 'Footnote failed');
    });
  }
  function onInsert() {
    var s = surahOf(cur);
    var f = parseInt(el('from').value, 10), t = parseInt(el('to').value, 10);
    if (!(f >= 1 && t <= s[4] && f <= t)) { msg('Range must be 1-' + s[4] + ' and From <= To'); return; }
    paste(render(cur, f, t, mode, false));
    msg(s[1] + ' ' + f + '-' + t + ' inserted');
  }
  function addResult(box, sid, f, t, ar, tr, hl) {
    var s = surahOf(sid), b = document.createElement('button');
    b.type = 'button';
    var h = document.createElement('span'); h.className = 'rh';
    h.textContent = fmtName(s[1]) + ' [' + sid + ']: ' + (f === t ? f : f + '-' + t);
    b.appendChild(h);
    if (ar) { var a = document.createElement('span'); a.className = 'ra'; a.setAttribute('dir', 'rtl'); fillMark(a, ar, hl && hl.ar); b.appendChild(a); }
    if (tr) { var r = document.createElement('span'); r.className = 'rt'; fillMark(r, tr, hl && hl.tr); b.appendChild(r); }
    b.onclick = function () { paste(render(sid, f, t, mode, true)); msg(s[1] + ' ' + f + (t > f ? '-' + t : '') + ' inserted'); };
    box.appendChild(b);
  }
  var ARC = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/;
  function fillMark(node, text, ranges) {
    if (!ranges || !ranges.length) { node.textContent = text; return; }
    var pos = 0;
    ranges.forEach(function (r) {
      if (r[0] > pos) node.appendChild(document.createTextNode(text.substring(pos, r[0])));
      var m = document.createElement('mark'); m.textContent = text.substring(r[0], r[1]); node.appendChild(m);
      pos = r[1];
    });
    if (pos < text.length) node.appendChild(document.createTextNode(text.substring(pos)));
  }
  function merge(rs) {
    rs.sort(function (a, b) { return a[0] - b[0]; });
    var out = [];
    rs.forEach(function (r) {
      if (out.length && r[0] <= out[out.length - 1][1]) out[out.length - 1][1] = Math.max(out[out.length - 1][1], r[1]);
      else out.push([r[0], r[1]]);
    });
    return out;
  }
  function trRanges(text, ql) {
    var tl = text.toLowerCase(), rs = [], i = ql ? tl.indexOf(ql) : -1;
    while (i !== -1) { rs.push([i, i + ql.length]); i = tl.indexOf(ql, i + ql.length); }
    return rs;
  }
  function arMap(text, stripAlif) {
    var n = '', map = [], lastSp = true;
    for (var i = 0; i < text.length; i++) {
      var c = text.charAt(i);
      if (ARC.test(c)) continue;
      c = c.replace(/[\u0622\u0623\u0625\u0671]/, '\u0627').replace(/\u0649/, '\u064A').replace(/\u0629/, '\u0647').replace(/\u0624/, '\u0648').replace(/\u0626/, '\u064A');
      if (/\s/.test(c)) { if (lastSp) continue; c = ' '; lastSp = true; } else { lastSp = false; }
      if (stripAlif && c === '\u0627') continue;
      n += c; map.push(i);
    }
    return { n: n, map: map };
  }
  function arRanges(text, nq, words, nb, how) {
    var m = arMap(text, how === 3), pats = how === 1 ? [nq] : (how === 2 ? words : [nb]), rs = [];
    pats.forEach(function (p) {
      if (!p) return;
      var i = m.n.indexOf(p);
      while (i !== -1) {
        var e = m.map[i + p.length - 1] + 1;
        while (e < text.length && ARC.test(text.charAt(e))) e++;
        rs.push([m.map[i], e]);
        i = m.n.indexOf(p, i + p.length);
      }
    });
    return merge(rs);
  }
  function snip(text, rs, max) {
    if (text.length <= max) return { t: text, r: rs };
    var ws = rs.length ? Math.max(0, rs[0][0] - Math.floor(max / 4)) : 0;
    if (ws > 0) { var sp = text.indexOf(' ', ws); if (sp !== -1 && sp < rs[0][0]) ws = sp + 1; }
    var we = Math.min(text.length, ws + max), pre = ws > 0 ? '...' : '', out = [];
    rs.forEach(function (r) { if (r[0] >= ws && r[1] <= we) out.push([r[0] - ws + pre.length, r[1] - ws + pre.length]); });
    return { t: pre + text.substring(ws, we) + (we < text.length ? '...' : ''), r: out };
  }
  function showCount(total) { msg(total === 0 ? 'No match' : (total > 30 ? 'Showing 30 of ' + total : total + ' matches')); }
  function norm(s) {
    return String(s).replace(ARM, '').replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627').replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647').replace(/\u0624/g, '\u0648').replace(/\u0626/g, '\u064A').replace(/\s+/g, ' ').trim();
  }
  function ensureIdx() {
    if (IDX) return;
    IDX = [];
    DATA.surah.forEach(function (s) {
      DATA.ayat[String(s[0])].forEach(function (a) {
        var n = norm(a[1]);
        IDX.push([s[0], a[0], n, n.replace(/\u0627/g, '')]);
      });
    });
  }
  function arSearch(q, box) {
    ensureIdx();
    var nq = norm(q), words = nq.split(' ').filter(Boolean), hits = [];
    function run(test) { var out = []; for (var i = 0; i < IDX.length; i++) if (test(IDX[i])) out.push(IDX[i]); return out; }
    if (!nq) return 0;
    hits = run(function (r) { return r[2].indexOf(nq) !== -1; }); var how = 1;
    if (!hits.length && words.length > 1) { hits = run(function (r) { return words.every(function (w) { return r[2].indexOf(w) !== -1; }); }); how = 2; }
    var nb = ''; if (!hits.length) { nb = nq.replace(/\u0627/g, ''); if (nb) { hits = run(function (r) { return r[3].indexOf(nb) !== -1; }); how = 3; } }
    for (var i = 0; i < hits.length && i < 30; i++) {
      var row = rowOf(hits[i][0], hits[i][1]);
      if (row) { var rg = arRanges(row[1], nq, words, nb, how); var sa = snip(row[1], rg, 150); addResult(box, hits[i][0], row[0], row[0], sa.t, clip(row[2], 110), { ar: sa.r }); }
    }
    return hits.length;
  }
  function trSearch(q, box) {
    var ql = q.toLowerCase(), n = 0, total = 0;
    for (var i = 0; i < DATA.surah.length; i++) {
      var sid = DATA.surah[i][0], rows = DATA.ayat[String(sid)];
      for (var j = 0; j < rows.length; j++) {
        if (rows[j][2].toLowerCase().indexOf(ql) === -1) continue;
        total++;
        if (n < 30) { n++; var st = snip(rows[j][2], trRanges(rows[j][2], ql), 110); addResult(box, sid, rows[j][0], rows[j][0], rows[j][1], st.t, { tr: st.r }); }
      }
    }
    return total;
  }
  function doSearch() {
    var q = el('q').value.trim(), box = el('res'), m;
    box.innerHTML = '';
    if (!q) { msg(''); return; }
    m = REF1.exec(q);
    if (m) {
      var sid = parseInt(m[1], 10), a = parseInt(m[2], 10), b = m[3] ? parseInt(m[3], 10) : a, s = (sid >= 1 && sid <= 114) ? surahOf(sid) : null;
      if (s && a >= 1 && b >= a && b <= s[4]) {
        var row = rowOf(sid, a);
        addResult(box, sid, a, b, row ? row[1] : '', row ? clip(row[2], 110) : '');
        msg(b > a ? 'Range ' + a + '-' + b + ' - tap to insert' : 'Tap to insert');
      } else { msg('Not found: ' + q); }
      return;
    }
    if (ARA.test(q)) { showCount(arSearch(q, box)); return; }
    m = REF2.exec(q);
    if (m) {
      var tok = m[1].toLowerCase().replace(/[^a-z]/g, ''), found = 0;
      if (tok.length >= 3) {
        for (var i = 0; i < DATA.surah.length; i++) {
          var sx = DATA.surah[i], nn = sx[1].toLowerCase().replace(/[^a-z]/g, '');
          if (nn.indexOf(tok) === -1) continue;
          var a2 = parseInt(m[2], 10), b2 = m[3] ? parseInt(m[3], 10) : a2;
          if (a2 >= 1 && b2 >= a2 && b2 <= sx[4]) {
            found++;
            if (found <= 5) { var r2 = rowOf(sx[0], a2); addResult(box, sx[0], a2, b2, r2 ? r2[1] : '', r2 ? clip(r2[2], 110) : ''); }
          }
        }
      }
      if (found) { msg('Tap to insert'); return; }
    }
    if (q.length < 2) { msg(''); return; }
    showCount(trSearch(q, box));
  }
  var timer = null;
  function onSearch() { clearTimeout(timer); timer = setTimeout(doSearch, 250); }
  function bindSeg(id, attr, fn) {
    var bs = el(id).children;
    for (var i = 0; i < bs.length; i++) {
      bs[i].onclick = function () {
        for (var k = 0; k < bs.length; k++) bs[k].classList.toggle('on', bs[k] === this);
        fn(this.getAttribute(attr));
      };
    }
  }
  function build() {
    var list = el('ddl');
    DATA.surah.forEach(function (s) {
      var d = document.createElement('div');
      d.className = 'it'; d.setAttribute('role', 'option'); d.setAttribute('data-id', s[0]);
      d.innerHTML = '<span>' + s[0] + '. ' + esc(s[1]) + ' (' + s[4] + ')</span><span class="ar">' + esc(s[2]) + '</span>';
      d.onclick = function () { pick(s[0]); setOpen(false); };
      list.appendChild(d);
    });
    el('ddb').onclick = function () { setOpen(!el('dd').classList.contains('open')); };
    document.addEventListener('pointerdown', function (e) {
      if (!el('dd').contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    bindSeg('seg', 'data-m', function (v) { mode = v; });
    bindSeg('rseg', 'data-r', function (v) { ref = v; updatePrev(); });
    el('from').oninput = updatePrev;
    el('to').oninput = updatePrev;
    el('ins').onclick = onInsert;
    el('fn').onclick = addFootnote;
    el('q').oninput = onSearch;
    pick(1);
  }
  function theme(t) { document.documentElement.classList.toggle('dk', !!(t && t.type === 'dark')); }
  window.Asc.plugin.onThemeChanged = theme;
  window.Asc.plugin.init = function () {
    if (window.Asc.plugin.theme) theme(window.Asc.plugin.theme);
    load().then(build).catch(function (e) { msg('Error: ' + e.message); console.log('QKP9 error', e); });
    console.log('QKP9 init', typeof window.Asc.plugin.callCommand, typeof window.Asc.plugin.executeCommand);
  };
  window.Asc.plugin.button = function () { window.Asc.plugin.executeCommand('close', ''); };
})(window);
