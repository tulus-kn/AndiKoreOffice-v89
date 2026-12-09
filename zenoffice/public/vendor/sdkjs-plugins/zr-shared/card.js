// ZRCARD1: parser kartu kitab shamela.ws -> draf metadata. Fungsi murni, tidak menebak.
// Bentuk kartu terbukti dari kitab 7340, 12823, 333, 13285 (probe pemilik). Label asing masuk notes dan unknown.
(function (root) {
  'use strict';
  var LABELS = { '\u0627\u0644\u0643\u062A\u0627\u0628': 'title', '\u0627\u0644\u0645\u0624\u0644\u0641': 'author', '\u0627\u0644\u0645\u062D\u0642\u0642': 'editor', '\u0627\u0644\u0646\u0627\u0634\u0631': 'publisher', '\u0627\u0644\u0637\u0628\u0639\u0629': 'edition', '\u0639\u0627\u0645 \u0627\u0644\u0646\u0634\u0631': 'year', '\u0639\u062F\u062F \u0627\u0644\u0623\u062C\u0632\u0627\u0621': 'volumes' };
  var NOTE = { '\u0623\u0635\u0644 \u0627\u0644\u062A\u062D\u0642\u064A\u0642': 1, '\u062A\u0642\u062F\u064A\u0645': 1, '\u0637\u0628\u0639 \u062A\u062D\u062A \u0645\u0631\u0627\u0642\u0628\u0629': 1, '\u062A\u0646\u0628\u064A\u0647': 1, '\u0635\u062D\u062D \u0647\u0630\u0647 \u0627\u0644\u0646\u0633\u062E\u0629 \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A\u0629 \u0648\u0648\u0636\u0639 \u062D\u0648\u0627\u0634\u064A\u0647\u0627': 1 };
  var ORD = { '\u0627\u0644\u0627\u0648\u0644\u0649': 1, '\u0627\u0644\u062B\u0627\u0646\u064A\u0629': 2, '\u0627\u0644\u062B\u0627\u0644\u062B\u0629': 3, '\u0627\u0644\u0631\u0627\u0628\u0639\u0629': 4, '\u0627\u0644\u062E\u0627\u0645\u0633\u0629': 5, '\u0627\u0644\u0633\u0627\u062F\u0633\u0629': 6, '\u0627\u0644\u0633\u0627\u0628\u0639\u0629': 7, '\u0627\u0644\u062B\u0627\u0645\u0646\u0629': 8, '\u0627\u0644\u062A\u0627\u0633\u0639\u0629': 9, '\u0627\u0644\u0639\u0627\u0634\u0631\u0629': 10 };
  function na(s) { return s.replace(/[\u0623\u0625\u0622]/g, '\u0627'); }
  function trim(s) { return s.replace(/\s+/g, ' ').replace(/^ | $/g, ''); }
  function digits(s) {
    return s.replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x660); })
            .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x6F0); });
  }
  function lines(t) {
    return String(t == null ? '' : t).replace(/[\u200E\u200F\u202A-\u202E]/g, '').split(/\r?\n/)
      .map(function (x) { return trim(x); }).filter(function (x) { return x; });
  }
  function parseAuthor(s) {
    var m = /\(\s*\u062A\s*:?\s*([\u0660-\u06690-9]+)\s*(?:\u0647\u0640?)?\s*\)/.exec(s), death = '', rest = s, extra = [];
    if (m) { death = digits(m[1]); rest = rest.replace(m[0], ' '); }
    rest = rest.replace(/\(([^)]*)\)/g, function (a, b) { extra.push(trim(b)); return ' '; });
    var parts = rest.split('\u060C'), name = trim(parts[0]);
    parts.slice(1).forEach(function (p) { p = trim(p); if (p) extra.push(p); });
    return { raw: s, name: name, extra: extra, deathH: death, tokens: name ? name.split(' ') : [] };
  }
  function parseEdition(s) {
    var d = digits(s), segs = s.split('\u060C');
    var no = ORD[na(trim(segs[0]))] || null;
    var h = /([0-9]{3,4})\s*\u0647\u0640?(?![\u0621-\u063F\u0641-\u064A])/.exec(d);
    var g = /([0-9]{4})\s*\u0645(?![\u0621-\u064A])/.exec(d);
    var cand = (!no && !/[0-9]/.test(d) && s.indexOf('\u060C') >= 0) ? trim(s) : '';
    return { raw: s, no: no, yearH: h ? h[1] : '', yearG: g ? g[1] : '', publisherCand: cand };
  }
  function parsePub(s) {
    var segs = String(s || '').split('\u060C').map(function (x) { return trim(x); }).filter(function (x) { return x; });
    if (!segs.length) return null;
    if (segs.length === 1) return { name: segs[0], city: '', tail: '' };
    var pl = segs.pop(), pp = pl.split(/\s+-\s+/);
    return { name: segs.join('\u060C '), city: trim(pp[0]), tail: trim(pp.slice(1).join(' - ')) };
  }
  function yearOf(v) {
    var m = /[0-9]{3,4}/.exec(digits(v));
    if (!m) return {};
    var n = +m[0];
    return n >= 1800 ? { g: m[0] } : (n <= 1500 ? { h: m[0] } : { amb: m[0] });
  }
  function parse(text) {
    var raw = {}, notes = [], unknown = [], printed = null, pagination = '';
    lines(text).forEach(function (ln) {
      var b = /^\[(.*)\]$/.exec(ln);
      if (b) {
        if (b[1].indexOf('\u063A\u064A\u0631 \u0645\u0637\u0628\u0648\u0639') >= 0) printed = false;
        else if (b[1].indexOf('\u0645\u0648\u0627\u0641\u0642 \u0644\u0644\u0645\u0637\u0628\u0648\u0639') >= 0) pagination = 'print';
        else notes.push({ label: '', text: b[1] });
        return;
      }
      var i = ln.indexOf(':');
      if (i < 0) { notes.push({ label: '', text: ln }); return; }
      var lab = trim(ln.slice(0, i)), val = trim(ln.slice(i + 1)), k = LABELS[lab];
      if (k && raw[k] === undefined) raw[k] = val;
      else { notes.push({ label: lab, text: val }); if (!k && !NOTE[lab] && unknown.indexOf(lab) < 0) unknown.push(lab); }
    });
    var ed = raw.edition ? parseEdition(raw.edition) : null;
    var pubSrc = raw.publisher || (ed && ed.publisherCand) || '';
    var y = raw.year ? yearOf(raw.year) : {};
    return {
      title: raw.title || '', author: raw.author ? parseAuthor(raw.author) : null, editor: raw.editor || '',
      publisher: parsePub(pubSrc), publisherFrom: raw.publisher ? 'publisher' : (ed && ed.publisherCand ? 'edition' : ''),
      edition: ed, yearG: (ed && ed.yearG) || y.g || '', yearH: (ed && ed.yearH) || y.h || '', yearAmb: y.amb || '',
      volumes: raw.volumes ? (/[0-9]+/.exec(digits(raw.volumes)) || [''])[0] : '',
      printed: printed, pagination: pagination, notes: notes, unknown: unknown
    };
  }
  function fromHtml(html) {
    if (typeof DOMParser === 'undefined') return null;
    var doc = new DOMParser().parseFromString(html, 'text/html');
    var box = doc.querySelector('.nass.betaka > div');
    if (!box) return null;
    var t = doc.createElement('div');
    t.innerHTML = box.innerHTML.replace(/<br\s*\/?>/gi, '\n');
    return t.textContent;
  }
  var api = { version: 'ZRCARD1', parse: parse, parseAuthor: parseAuthor, parseEdition: parseEdition, parsePub: parsePub, fromHtml: fromHtml };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ZrCard = api;
})(typeof window !== 'undefined' ? window : this);
