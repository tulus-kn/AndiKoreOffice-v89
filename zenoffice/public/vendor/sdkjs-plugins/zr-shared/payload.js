// ZRPAY1: draf kitab -> payload format Zotero (saveItems) untuk kotak surat ZenRef. Fungsi murni kecuenali send().
(function (root) {
  'use strict';
  // dari zotero-schema.json (probe pemilik), tipe book
  var BOOK = ['title', 'edition', 'date', 'publisher', 'place', 'numberOfVolumes', 'url', 'extra', 'accessDate', 'libraryCatalog', 'shortTitle', 'abstractNote'];
  var CT = ['author', 'contributor', 'editor', 'translator', 'seriesEditor'];
  var PFX = 'oo-web-local-zr-inbox:';
  function t(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').replace(/^ | $/g, ''); }
  function creator(type, n) {
    if (!n) return null;
    var f = t(n.family), g = t(n.given), l = t(n.literal);
    if (f && g) return { creatorType: type, lastName: f, firstName: g };
    var one = l || f || g;
    return one ? { creatorType: type, name: one } : null;
  }
  function build(d) {
    d = d || {};
    var errors = [], cr = [], it = { itemType: 'book' };
    it.title = t(d.title);
    if (!it.title) errors.push('judul kosong');
    (d.authors || []).forEach(function (a) { var c = creator('author', a); if (c) cr.push(c); });
    if (!cr.length) errors.push('penulis kosong');
    var et = d.editorType === 'contributor' ? 'contributor' : 'editor';
    (d.editors || []).forEach(function (a) { var c = creator(et, a); if (c) cr.push(c); });
    it.creators = cr;
    if (t(d.publisher)) it.publisher = t(d.publisher);
    if (t(d.place)) it.place = t(d.place);
    if (t(d.edition)) it.edition = t(d.edition);
    if (t(d.volumes)) {
      if (!/^[0-9]{1,3}$/.test(t(d.volumes))) errors.push('jumlah juz bukan angka');
      else it.numberOfVolumes = t(d.volumes);
    }
    if (t(d.yearG)) {
      if (!/^[0-9]{4}$/.test(t(d.yearG))) errors.push('tahun masehi harus 4 digit');
      else it.date = t(d.yearG);
    }
    var x = [];
    if (t(d.bookId)) x.push('Shamela book: ' + t(d.bookId));
    if (t(d.authorId)) x.push('Shamela author: ' + t(d.authorId));
    if (t(d.yearH)) x.push('Hijri year: ' + t(d.yearH));
    if (t(d.deathH)) x.push('Author died (H): ' + t(d.deathH));
    if (t(d.url)) x.push('Shamela URL: ' + t(d.url));
    var ar = d.arabic || {};
    ['title', 'author', 'editor', 'publisher', 'place'].forEach(function (k) {
      if (t(ar[k])) x.push('Arabic ' + k + ': ' + t(ar[k]));
    });
    if (x.length) it.extra = x.join('\n');
    Object.keys(it).forEach(function (k) {
      if (k !== 'itemType' && k !== 'creators' && BOOK.indexOf(k) < 0) errors.push('field tidak ada di skema book: ' + k);
    });
    cr.forEach(function (c) { if (CT.indexOf(c.creatorType) < 0) errors.push('tipe kreator tidak valid: ' + c.creatorType); });
    return { ok: errors.length === 0, errors: errors, payload: { items: [it], uri: it.url || '', sessionID: '', collId: t(d.collId) } };
  }
  function send(d) {
    var r = build(d);
    if (!r.ok) return r;
    var key = PFX + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    try { root.localStorage.setItem(key, JSON.stringify(r.payload)); r.key = key; }
    catch (e) { r.ok = false; r.errors.push('localStorage gagal'); }
    return r;
  }
  var api = { version: 'ZRPAY1', build: build, send: send };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ZrPayload = api;
})(typeof window !== 'undefined' ? window : this);
