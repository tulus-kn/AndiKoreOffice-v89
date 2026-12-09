// ZRTL1: transliterasi Arab -> Latin untuk ZenRef/Syamilah. Skema: 'id' (gaya Indonesia, tanpa makron) dan 'alalc'.
// DUGAAN (dari ingatan, belum diverifikasi ke pedoman resmi): tabel huruf \u0636 dan \u0637, aturan ALA-LC, dan kamus awal.
// Bukti dari library pemilik: Shahih, al-'Adzim, al-Zamakhsyari, Katsir, Syaltut, Zuhaili (dipakai di tes).
// Fungsi murni: tidak menyentuh DOM, localStorage, atau jaringan. Kamus pengguna dikirim lewat opts.dict.
(function (root) {
  'use strict';
  var FATHA = '\u064E', DAMMA = '\u064F', KASRA = '\u0650';
  var FTAN = '\u064B', DTAN = '\u064C', KTAN = '\u064D';
  var SHADDA = '\u0651', SUKUN = '\u0652', DAGGER = '\u0670';
  var MARK = /[\u064B-\u0652\u0670]/;
  var HARAKAT = /[\u064B-\u0650\u0652\u0670]/;
  var MARKS_G = /[\u064B-\u0652\u0670\u0640]/g;
  var ALEFS = '\u0627\u0623\u0625\u0622\u0671';

  // huruf -> [id, alalc]
  var CONS = {
    '\u0628': ['b', 'b'], '\u062A': ['t', 't'], '\u062B': ['ts', 'th'], '\u062C': ['j', 'j'], '\u062D': ['h', '\u1E25'],
    '\u062E': ['kh', 'kh'], '\u062F': ['d', 'd'], '\u0630': ['dz', 'dh'], '\u0631': ['r', 'r'], '\u0632': ['z', 'z'],
    '\u0633': ['s', 's'], '\u0634': ['sy', 'sh'], '\u0635': ['sh', '\u1E63'], '\u0636': ['dl', '\u1E0D'], '\u0637': ['th', '\u1E6D'],
    '\u0638': ['dz', '\u1E93'], '\u0639': ["'", '\u02BB'], '\u063A': ['gh', 'gh'], '\u0641': ['f', 'f'], '\u0642': ['q', 'q'],
    '\u0643': ['k', 'k'], '\u0644': ['l', 'l'], '\u0645': ['m', 'm'], '\u0646': ['n', 'n'], '\u0647': ['h', 'h'],
    '\u0621': ["'", '\u02BC'], '\u0624': ["'", '\u02BC'], '\u0626': ["'", '\u02BC'], '\u0629': ['h', 'h'], '\u064A': ['y', 'y'],
    '\u0648': ['w', 'w'], '\u067E': ['p', 'p'], '\u0686': ['ch', 'ch'], '\u06A4': ['v', 'v'], '\u06AF': ['g', 'g']
  };
  var SHORT = {}; SHORT[FATHA] = ['a', 'a']; SHORT[DAMMA] = ['u', 'u']; SHORT[KASRA] = ['i', 'i'];
  var LONG = { a: ['a', '\u0101'], u: ['u', '\u016B'], i: ['i', '\u012B'], m: ['a', '\u00E1'] };
  var DIPH = { y: ['ai', 'ay'], w: ['au', 'aw'] };
  var TAN = {}; TAN[FTAN] = ['an', 'an']; TAN[DTAN] = ['un', 'un']; TAN[KTAN] = ['in', 'in'];
  var PARTICLES = { wa: 1, fi: 1, bin: 1, ibn: 1, min: 1, ila: 1, 'f\u012B': 1, 'il\u00E1': 1 };

  // kamus awal: kunci Arab tanpa harakat -> "id|alalc" (huruf kecil). DUGAAN, perlu diperiksa.
  var BUILTIN = {
    '\u0648': 'wa|wa', '\u0641\u064A': 'fi|f\u012B', '\u0645\u0646': 'min|min', '\u0639\u0644\u0649': "'ala|\u02BBal\u00E1", '\u0627\u0644\u0649': 'ila|il\u00E1',
    '\u0639\u0646': "'an|\u02BBan", '\u0627\u0628\u0646': 'ibn|ibn', '\u0628\u0646': 'bin|ibn', '\u0628\u0646\u062A': 'binti|bint',
    '\u0627\u0628\u0648': 'abu|ab\u016B', '\u0627\u0628\u064A': 'abi|ab\u012B', '\u0627\u0628\u0627': 'aba|ab\u0101',
    '\u0627\u0644\u0644\u0647': 'allah|all\u0101h', '\u0645\u062D\u0645\u062F': 'muhammad|mu\u1E25ammad', '\u0627\u062D\u0645\u062F': 'ahmad|a\u1E25mad', '\u0639\u0644\u064A': "'ali|\u02BBal\u012B",
    '\u0645\u0633\u0644\u0645': 'muslim|muslim', '\u0627\u0644\u0628\u062E\u0627\u0631\u064A': 'al-bukhari|al-bukh\u0101r\u012B', '\u0627\u0644\u062D\u062C\u0627\u062C': 'al-hajjaj|al-\u1E25ajj\u0101j',
    '\u0643\u062B\u064A\u0631': 'katsir|kath\u012Br', '\u062A\u064A\u0645\u064A\u0629': 'taimiyah|taymiyyah',
    '\u062F\u0627\u0631': 'dar|d\u0101r', '\u0627\u0644\u0645\u062F\u064A\u0646\u0629': 'al-madinah|al-mad\u012Bnah', '\u0627\u0644\u0645\u0646\u0648\u0631\u0629': 'al-munawwarah|al-munawwarah',
    '\u0627\u0644\u0631\u064A\u0627\u0636': 'al-riyadh|al-riy\u0101\u1E0D', '\u0627\u0644\u0642\u0627\u0647\u0631\u0629': 'al-qahirah|al-q\u0101hirah'
  };

  function norm(s) {
    return s.replace(MARKS_G, '').replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627');
  }
  function isAlef(c) { return ALEFS.indexOf(c) >= 0; }
  function letterAt(w, j) {
    var c = w.charAt(j), k = j + 1, m = '';
    while (k < w.length && MARK.test(w.charAt(k))) { m += w.charAt(k); k++; }
    return { c: c, marks: m, end: k };
  }
  function vowelOf(marks) {
    var all = [FATHA, DAMMA, KASRA, FTAN, DTAN, KTAN];
    for (var i = 0; i < all.length; i++) if (marks.indexOf(all[i]) >= 0) return all[i];
    return '';
  }
  function rep(x) { return x + x; }

  // konversi kata berharakat (aturan penuh)
  function conv(w, S) {
    var o = '', n = w.length, i = 0, start = 0, skipSh = false;
    var am = /^[\u0627\u0671][\u064E-\u0650]?\u0644(?![\u064B-\u0650\u0651\u0670])\u0652?(?=[\u0621-\u064A])/.exec(w);
    if (am) { o = 'al-'; i = start = am[0].length; skipSh = true; }
    while (i < n) {
      var L = letterAt(w, i), c = L.c, j = L.end, v = vowelOf(L.marks);
      var sh = L.marks.indexOf(SHADDA) >= 0, dag = L.marks.indexOf(DAGGER) >= 0;
      if (skipSh && i === start) sh = false;
      var init = (i === start);
      if (isAlef(c)) {
        if (c === '\u0671' || c === '\u0627') {
          if (init && v && SHORT[v]) o += SHORT[v][S];
          else if (!init) o += LONG.a[S];
        } else if (c === '\u0622') {
          o += (init ? '' : CONS['\u0621'][S]) + LONG.a[S];
        } else {
          if (!init) o += CONS['\u0621'][S];
          o += v && SHORT[v] ? SHORT[v][S] : (c === '\u0623' ? 'a' : 'i');
        }
        i = j; continue;
      }
      if (c === '\u0649') { o += LONG.m[S]; i = j; continue; }
      var cs = CONS[c];
      if (!cs) { o += c; i = j; continue; }
      var isLast = (j >= n);
      if ((c === '\u0648' || c === '\u064A') && !v && !sh && !init) { o += (c === '\u0648' ? LONG.u[S] : LONG.i[S]); i = j; continue; }
      if (c === '\u064A' && sh && !v && isLast) { o += LONG.i[S]; i = j; continue; }
      o += sh ? rep(cs[S]) : cs[S];
      if (TAN[v]) {
        o += TAN[v][S];
        if (v === FTAN && j < n) { var t = letterAt(w, j); if ((t.c === '\u0627' || t.c === '\u0649') && !vowelOf(t.marks)) j = t.end; }
        i = j; continue;
      }
      if (dag) { o += LONG.a[S]; i = j; continue; }
      if (c === '\u0629') { i = j; continue; }
      if (v) {
        var nb = j < n ? letterAt(w, j) : null;
        var plain = nb && !vowelOf(nb.marks) && nb.marks.indexOf(SHADDA) < 0;
        var nbFinalSh = nb && !vowelOf(nb.marks) && nb.end >= n;
        if (v === FATHA && plain && (nb.c === '\u0627' || nb.c === '\u0649')) { o += LONG.a[S]; j = nb.end; }
        else if (v === DAMMA && plain && nb.c === '\u0648') { o += LONG.u[S]; j = nb.end; }
        else if (v === KASRA && nb && nb.c === '\u064A' && (plain || nbFinalSh)) { o += LONG.i[S]; j = nb.end; }
        else if (v === FATHA && nb && (nb.c === '\u064A' || nb.c === '\u0648') && nb.marks.indexOf(SUKUN) >= 0 && !vowelOf(nb.marks)) { o += DIPH[nb.c === '\u064A' ? 'y' : 'w'][S]; j = nb.end; }
        else o += SHORT[v][S];
      }
      i = j;
    }
    return o;
  }

  // kerangka kata tanpa harakat (draf, selalu ditandai belum dikenal)
  function skel(key, S) {
    var o = '', i = 0;
    if (key.length >= 4 && key.charAt(0) === '\u0627' && key.charAt(1) === '\u0644') { o = 'al-'; i = 2; }
    for (var k = i; k < key.length; k++) {
      var c = key.charAt(k);
      if (c === '\u0627') { if (k > 0) o += LONG.a[S]; }
      else if (c === '\u0649') o += LONG.m[S];
      else o += CONS[c] ? CONS[c][S] : c;
    }
    return o;
  }

  function capFirst(s) {
    var p = s.search(/[a-z\u00E0-\u024F\u1E00-\u1EFF]/i);
    return p < 0 ? s : s.slice(0, p) + s.charAt(p).toUpperCase() + s.slice(p + 1);
  }
  function casing(s, first) {
    if (!first && PARTICLES[s]) return s;
    if (s.indexOf('al-') === 0) return 'al-' + capFirst(s.slice(3));
    return capFirst(s);
  }
  function digits(s) {
    return s.replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x660); })
            .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x6F0); });
  }

  function lookup(key, S, dict) {
    var e = dict && dict[key];
    if (e && typeof e[S === 1 ? 'alalc' : 'id'] === 'string' && e[S === 1 ? 'alalc' : 'id']) return e[S === 1 ? 'alalc' : 'id'];
    if (BUILTIN.hasOwnProperty(key)) return BUILTIN[key].split('|')[S];
    return null;
  }

  // convert(text, 'id'|'alalc', {dict:{kunci:{id,alalc}}, noCase:bool})
  function convert(text, scheme, opts) {
    opts = opts || {};
    var S = scheme === 'alalc' ? 1 : 0;
    var parts = String(text == null ? '' : text).split(/([\u0621-\u0655\u0670\u0671\u0640]+)/);
    var out = '', words = [], unknown = [], firstWord = true;
    for (var p = 0; p < parts.length; p++) {
      var seg = parts[p];
      if (!seg) continue;
      if (!/[\u0621-\u0655\u0670\u0671]/.test(seg)) {
        out += digits(seg).replace(/\u060C/g, ',').replace(/\u061B/g, ';').replace(/\u061F/g, '?');
        continue;
      }
      var key = norm(seg), how, r = lookup(key, S, opts.dict);
      if (r !== null) how = 'dict';
      else if (HARAKAT.test(seg)) { r = conv(seg.replace(/\u0640/g, ''), S); how = 'rule'; }
      else { r = skel(key, S); how = 'skel'; unknown.push(seg); }
      if (!opts.noCase) r = casing(r, firstWord);
      firstWord = false;
      words.push({ src: seg, out: r, how: how });
      out += r;
    }
    return { text: out, words: words, unknown: unknown };
  }

  var api = { version: 'ZRTL1', convert: convert, key: norm };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ZrTranslit = api;
})(typeof window !== 'undefined' ? window : this);
