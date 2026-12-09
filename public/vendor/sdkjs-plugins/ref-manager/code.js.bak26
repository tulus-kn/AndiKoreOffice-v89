// REFP1
(function (w) {
  var S = {
    en: { a: 'Author (Family, Given)', t: 'Title', y: 'Year', p: 'Page', ins: 'Insert footnote citation', scan: 'Scan', ref: 'Refresh text', ok: 'Citation inserted', fail: 'Failed', need: 'Fill author and title', nf: 'No citations found', found: 'citation(s) found', upd: 'updated' },
    id: { a: 'Penulis (Keluarga, Nama)', t: 'Judul', y: 'Tahun', p: 'Halaman', ins: 'Sisipkan sitasi catatan kaki', scan: 'Pindai', ref: 'Segarkan teks', ok: 'Sitasi disisipkan', fail: 'Gagal', need: 'Isi penulis dan judul', nf: 'Tidak ada sitasi', found: 'sitasi ditemukan', upd: 'diperbarui' }
  };
  var L = 'en';
  function T(k) { return (S[L] && S[L][k]) || S.en[k] || k; }
  function el(i) { return document.getElementById(i); }
  function msg(m) { el('msg').textContent = m || ''; }
  function fmt(d) {
    var pg = L === 'id' ? 'h. ' : 'p. ';
    var s = (d.a || '') + ', ' + (d.t || '');
    if (d.y) s += ' (' + d.y + ')';
    if (d.p) s += ', ' + pg + d.p;
    return s + '.';
  }
  function insert() {
    var d = { a: el('a').value.trim(), t: el('t').value.trim(), y: el('y').value.trim(), p: el('p').value.trim() };
    if (!d.a || !d.t) { msg(T('need')); return; }
    w.Asc.scope = { tag: 'REF1:' + JSON.stringify(d), text: fmt(d) };
    w.Asc.plugin.callCommand(function () {
      var out = { ok: false, steps: [] };
      try {
        var fn = Api.GetDocument().AddFootnote();
        out.steps.push('footnote:' + !!fn);
        if (!fn) return out;
        var p = fn.GetElement(0);
        out.steps.push('para:' + !!p);
        if (!p) return out;
        var sdt = p.AddInlineLvlSdt();
        out.steps.push('sdt:' + !!sdt);
        sdt.SetTag(Asc.scope.tag);
        sdt.AddText(Asc.scope.text);
        out.steps.push('filled');
        try { fn.MoveCursorToNoteReference(false); out.steps.push('cursor'); } catch (e1) { out.steps.push('cursor-err:' + e1); }
        out.ok = true;
      } catch (e) { out.steps.push('err:' + e); }
      return out;
    }, false, true, function (r) {
      console.log('REFP1 insert', JSON.stringify(r));
      msg(r && r.ok ? T('ok') : T('fail') + ': ' + (r && r.steps ? r.steps.join(' > ') : '?'));
    });
  }
  function scan(cb) {
    w.Asc.plugin.callCommand(function () {
      var res = [];
      try {
        var ps = Api.GetDocument().GetFootnotesFirstParagraphs();
        for (var i = 0; i < ps.length; i++) {
          var tag = null, txt = '';
          try {
            var cc = ps[i].GetAllContentControls();
            for (var j = 0; j < cc.length; j++) {
              var tg = cc[j].GetTag();
              if (tg && tg.indexOf('REF1:') === 0) { tag = tg; break; }
            }
          } catch (e1) { txt = 'cc-err:' + e1 + ' '; }
          try { txt += ps[i].GetText(); } catch (e2) {}
          res.push({ i: i, tag: tag, text: txt });
        }
      } catch (e) { res.push({ err: String(e) }); }
      return res;
    }, false, false, cb);
  }
  function onScan() {
    scan(function (r) {
      r = r || [];
      var n = 0, lines = [];
      for (var k = 0; k < r.length; k++) {
        var x = r[k];
        if (x.err) { lines.push('ERR ' + x.err); continue; }
        if (x.tag) n++;
        lines.push((x.i + 1) + '. ' + (x.tag ? '[REF] ' : '- ') + String(x.text).slice(0, 90));
      }
      el('out').textContent = lines.join('\n');
      msg(n ? n + ' ' + T('found') : T('nf'));
      console.log('REFP1 scan', JSON.stringify(r).slice(0, 2000));
    });
  }
  function onRefresh() {
    scan(function (r) {
      var up = [];
      (r || []).forEach(function (x) {
        if (!x || !x.tag) return;
        var d;
        try { d = JSON.parse(x.tag.slice(5)); } catch (e) { return; }
        up.push({ i: x.i, tag: x.tag, text: fmt(d) });
      });
      if (!up.length) { msg(T('nf')); return; }
      w.Asc.scope = { updates: up };
      w.Asc.plugin.callCommand(function () {
        var out = { n: 0, err: [] };
        try {
          var ps = Api.GetDocument().GetFootnotesFirstParagraphs();
          var u = Asc.scope.updates;
          for (var k = 0; k < u.length; k++) {
            try {
              var cc = ps[u[k].i].GetAllContentControls();
              for (var j = 0; j < cc.length; j++) {
                if (cc[j].GetTag() === u[k].tag) {
                  cc[j].RemoveAllElements();
                  cc[j].AddText(u[k].text);
                  out.n++;
                  break;
                }
              }
            } catch (e1) { out.err.push(u[k].i + ':' + e1); }
          }
        } catch (e) { out.err.push(String(e)); }
        return out;
      }, false, true, function (o) {
        console.log('REFP1 refresh', JSON.stringify(o));
        var s = (o ? o.n : 0) + ' ' + T('upd');
        if (o && o.err && o.err.length) s += ' / ' + o.err.join(' | ');
        msg(s);
      });
    });
  }
  function texts() {
    ['a', 't', 'y', 'p'].forEach(function (k) { el('l_' + k).textContent = T(k); });
    el('ins').textContent = T('ins');
    el('scan').textContent = T('scan');
    el('ref').textContent = T('ref');
  }
  function theme(t) { document.documentElement.classList.toggle('dk', !!(t && t.type === 'dark')); }
  w.Asc.plugin.onThemeChanged = theme;
  w.Asc.plugin.init = function () {
    try { L = String((w.Asc.plugin.info && w.Asc.plugin.info.lang) || 'en').slice(0, 2).toLowerCase(); } catch (e) {}
    if (w.Asc.plugin.theme) theme(w.Asc.plugin.theme);
    texts();
    el('ins').onclick = insert;
    el('scan').onclick = onScan;
    el('ref').onclick = onRefresh;
    console.log('REFP1 init', L, typeof w.Asc.plugin.callCommand);
  };
  w.Asc.plugin.button = function () {};
})(window);
