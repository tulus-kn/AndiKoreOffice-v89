// MT10: Tuang ke dokumen (tanpa sitasi ZenRef)
(function(){
  var KEY = 'oo-web-local-zr-notes', ch = null, waits = {};
  try { ch = new BroadcastChannel('zs-mt-tuang'); } catch (e) {}
  if (ch) ch.onmessage = function(e){
    var d = e.data || {};
    if (d.cmd === 'done' && waits[d.id]) { var f = waits[d.id]; delete waits[d.id]; f(d.ok, d.bad); }
  };
  var st = document.createElement('style');
  st.textContent = '#tg button{transition:transform .12s ease,opacity .2s ease}#tg button:active{transform:scale(.96)}#tg .tr{transition:opacity .2s ease}';
  document.head.appendChild(st);
  var AR = /[\u0600-\u06FF]/;
  var LBL = {get kutipan(){ return zsT('zsKutipan', 'Kutipan'); }, get catatan(){ return zsT('zsCatatan', 'Catatan'); }, get tanya(){ return zsT('zsPertanyaan', 'Pertanyaan'); }, get simpul(){ return zsT('zsKesimpulan', 'Kesimpulan'); }};
  function items(){
    try { return (JSON.parse(localStorage.getItem(KEY) || '{}').items || []).filter(function(x){ return !x.del; }); }
    catch (e) { return []; }
  }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function el(tag, text, css){
    var e = document.createElement(tag);
    if (text) e.textContent = text;
    if (css) e.style.cssText = css;
    return e;
  }
  function anim(e, fr, o){ return e.animate ? e.animate(fr, o) : null; }
  function bak(){ return document.getElementById('bak'); }
  function mkb(text, main){
    var b = el('button', text), r = bak();
    b.type = 'button';
    if (r) b.className = r.className;
    b.style.margin = '0';
    if (main) b.style.fontWeight = 'bold';
    return b;
  }
  function lines(t){ return esc(t).split('\n').filter(function(l){ return l.trim(); }).join('<br>'); }
  function build(it, cards){
    var h = '<h2 dir="auto">' + esc(it.title || '') + '</h2>';
    cards.forEach(function(c){
      var t = String(c.text || '');
      if (c.type === 'kutipan') {
        h += AR.test(t)
          ? '<p dir="rtl" style="text-align:right;direction:rtl;font-family:Amiri">' + lines(t) + '</p>'
          : '<p dir="auto">' + lines(t) + '</p>';
        if (c.src) h += '<p dir="auto" style="font-size:10pt">' + esc(String(c.src).replace(/ \| /g, ', ')) + '</p>';
      } else if (c.type === 'simpul') {
        h += '<p dir="auto"><b>' + esc(zsT('zsKesimpulan', 'Kesimpulan')) + ': </b>' + lines(t) + '</p>';
      } else if (c.type === 'tanya') {
        h += '<p dir="auto"><i>' + esc(zsT('zsPertanyaan', 'Pertanyaan')) + ': </i>' + lines(t) + '</p>';
      } else {
        h += '<p dir="auto">' + lines(t) + '</p>';
      }
    });
    return h;
  }
  function lib(){
    try { return JSON.parse(localStorage.getItem('oo-web-local-ref-library') || '{}').items || []; } catch (e) { return []; }
  }
  function inLib(bk){
    var s = String(bk);
    return lib().some(function(x){
      var m = /Shamela book:\s*([0-9]+)/.exec(String((x && x.fields && x.fields.extra) || ''));
      return m && m[1] === s;
    });
  }
  function dig(s){ return String(s || '').replace(/[\u0660-\u0669]/g, function(c){ return String(c.charCodeAt(0) - 1632); }); }
  function locOf(r){
    var s = dig(r), p = /\u0635\s*([0-9]+)/.exec(s), j = /\u062c\s*([0-9]+)/.exec(s);
    return p ? (j ? j[1] + ':' : '') + p[1] : '';
  }
  function missing(cards){
    var out = [], seen = {};
    cards.forEach(function(c){
      var r = c.type === 'kutipan' && c.ref && c.ref.bk;
      if (!r || seen[r]) return;
      seen[r] = 1;
      if (!inLib(r)) out.push(c.ref.title || r);
    });
    return out;
  }
  function steps(it, cards){
    var out = [{html: '<h2 dir="auto">' + esc(it.title || '') + '</h2>'}];
    cards.forEach(function(c){
      var h = build({title: ''}, [c]).replace('<h2 dir="auto"></h2>', '');
      if (c.type === 'kutipan' && c.ref && c.ref.bk && inLib(c.ref.bk)) {
        var q = h.replace(/<p dir="auto" style="font-size:10pt">[\s\S]*?<\/p>$/, '');
        out.push({html: q});
        out.push({cite: {bk: c.ref.bk, loc: locOf(c.ref.ref)}, fb: h.slice(q.length)});
      } else out.push({html: h});
    });
    return out;
  }
  function open(){
    if (document.getElementById('tg')) return;
    var cs = getComputedStyle(document.body), bg = cs.backgroundColor, fg = cs.color, closed = false;
    if (!bg || /rgba\(0, 0, 0, 0\)|transparent/.test(bg)) bg = getComputedStyle(document.documentElement).backgroundColor;
    var ov = el('div', '', 'position:fixed;inset:0;z-index:2000;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(0,0,0,.25)');
    ov.id = 'tg';
    var box = el('div', '', 'width:100%;max-width:380px;max-height:100%;overflow:auto;display:flex;flex-direction:column;gap:6px;padding:10px;border-radius:12px;box-shadow:0 6px 12px rgba(0,0,0,.176);border:1px solid rgba(128,128,128,.4);background:' + bg + ';color:' + fg);
    function close(){
      if (closed) return;
      closed = true;
      anim(box, [{opacity:1, transform:'scale(1)'}, {opacity:0, transform:'scale(.92)'}], {duration:200, easing:'ease', fill:'forwards'});
      var a = anim(ov, [{opacity:1}, {opacity:0}], {duration:200, fill:'forwards'});
      if (a) a.onfinish = function(){ ov.remove(); }; else ov.remove();
    }
    function view(fn){
      function go(){
        box.textContent = '';
        fn();
        anim(box, [{opacity:0, transform:'translateY(6px)'}, {opacity:1, transform:'none'}], {duration:180, easing:'ease'});
      }
      if (!box.firstChild) return go();
      var a = anim(box, [{opacity:1}, {opacity:0}], {duration:120, fill:'forwards'});
      if (a) a.onfinish = function(){ a.cancel(); go(); }; else go();
    }
    function listView(){
      box.appendChild(el('b', zsT('zsTuangBtn', 'Tuang ke dokumen'), 'font-size:13px'));
      box.appendChild(el('div', zsT('zsTuangPick', 'Pilih bahasan yang mau dituang'), 'opacity:.7'));
      var L = items();
      if (!L.length) box.appendChild(el('div', zsT('zsNoTopics', 'Belum ada bahasan'), 'opacity:.7;padding:8px 0'));
      L.forEach(function(it){
        var n = (it.cards || []).filter(function(c){ return !c.del; }).length;
        var b = mkb((it.title || zsT('zsNoTitle', '(tanpa judul)')) + ' · ' + zsT('zsCardN', '{n} kartu', {n: n}));
        b.style.width = '100%'; b.style.textAlign = 'start'; b.style.height = 'auto'; b.style.minHeight = '24px'; b.style.whiteSpace = 'normal';
        b.onclick = function(){ view(function(){ checkView(it); }); };
        box.appendChild(b);
      });
      var x = mkb(zsT('zsClose', 'Tutup'));
      x.onclick = close;
      box.appendChild(x);
    }
    function checkView(it){
      var cards = (it.cards || []).filter(function(c){ return !c.del; }), rows = [];
      box.appendChild(el('b', it.title || zsT('zsNoTitle', '(tanpa judul)'), 'font-size:13px'));
      if (!cards.length) box.appendChild(el('div', zsT('zsNoCards', 'Bahasan ini belum punya kartu'), 'opacity:.7;padding:8px 0'));
      cards.forEach(function(c){
        var r = el('label', '', 'display:flex;gap:8px;align-items:flex-start;padding:6px;border:1px solid rgba(128,128,128,.4);border-radius:4px;cursor:pointer');
        r.className = 'tr';
        var cb = document.createElement('input');
        cb.type = 'checkbox'; cb.checked = c.type !== 'tanya'; cb.style.margin = '2px 0 0';
        cb.onchange = function(){ r.style.opacity = cb.checked ? '1' : '.55'; };
        r.style.opacity = cb.checked ? '1' : '.55';
        var t = el('div', '', 'flex:1;min-width:0;overflow:hidden');
        t.appendChild(el('div', LBL[c.type] || c.type, 'opacity:.7;font-size:11px'));
        var tx = el('div', String(c.text || '').slice(0, 90) || zsT('zsEmpty', '(kosong)'), 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap');
        tx.dir = 'auto';
        t.appendChild(tx);
        r.appendChild(cb); r.appendChild(t); box.appendChild(r);
        rows.push({c: c, cb: cb});
      });
      var note = el('div', '', 'min-height:16px;opacity:.85');
      var back = mkb(zsT('zsBack', 'Kembali')), go = mkb(zsT('zsTuang', 'Tuang'), true), end = el('div', '', 'display:flex;gap:6px;margin-top:2px');
      back.style.flex = go.style.flex = '1';
      back.onclick = function(){ view(listView); };
      go.onclick = function(){
        var sel = rows.filter(function(x){ return x.cb.checked; }).map(function(x){ return x.c; });
        if (!sel.length) { note.textContent = zsT('zsPickOne', 'Pilih minimal satu kartu'); return; }
        if (!ch) { note.textContent = zsT('zsNoChannel', 'Gagal: saluran ke plugin tidak tersedia'); return; }
        var miss = missing(sel);
        if (miss.length && !go.dataset.ok) {
          go.dataset.ok = '1'; go.textContent = zsT('zsTuangAnyway', 'Tetap tuang');
          note.textContent = zsT('zsMissing', 'Belum ada di ZenRef (kutipan masuk tanpa sitasi, hanya baris sumber): {list}', {list: miss.join(', ')});
          return;
        }
        var id = String(Date.now());
        go.disabled = true; note.textContent = zsT('zsInserting', 'Menyisipkan...');
        var tm = setTimeout(function(){
          if (!waits[id]) return;
          delete waits[id]; go.disabled = false;
          note.textContent = zsT('zsNoConfirm', 'Belum ada konfirmasi dari Syamilah. Cek dokumen, dan pastikan panel Syamilah masih terbuka.');
        }, 90000);
        waits[id] = function(ok, bad){
          clearTimeout(tm);
          if (ok) { note.textContent = zsT('zsInserted', 'Sudah masuk ke dokumen') + (bad ? ' (' + zsT('zsBadCites', '{n} sitasi gagal, diganti baris sumber', {n: bad}) + ')' : ''); setTimeout(close, bad ? 2500 : 700); }
          else { go.disabled = false; note.textContent = zsT('zsInsertFail', 'Gagal menyisipkan'); }
        };
        ch.postMessage({cmd: 'run', id: id, steps: steps(it, sel)});
      };
      end.appendChild(back); end.appendChild(go);
      box.appendChild(note); box.appendChild(end);
    }
    ov.onclick = function(e){ if (e.target === ov) close(); };
    ov.appendChild(box); document.body.appendChild(ov);
    anim(ov, [{opacity:0}, {opacity:1}], {duration:200});
    anim(box, [{opacity:0, transform:'scale(.92)'}, {opacity:1, transform:'scale(1)'}], {duration:200, easing:'ease'});
    listView();
  }
  setInterval(function(){
    var r = bak();
    if (!r || document.getElementById('tgb')) return;
    var b = mkb(zsT('zsTuangBtn', 'Tuang ke dokumen'));
    b.id = 'tgb';
    if (r.style.cssText) b.style.cssText = r.style.cssText;
    b.onclick = open;
    r.parentNode.insertBefore(b, r);
    anim(b, [{opacity:0, transform:'translateY(4px)'}, {opacity:1, transform:'none'}], {duration:200, easing:'ease'});
  }, 500);
})();
