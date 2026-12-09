// MT1: tombol dan dialog Muthalaah
(function(){
  var cur = null, hooked = false;
  function host(){
    var p = window;
    while (p !== p.parent) { p = p.parent; if (p.DE) return p; }
    return null;
  }
  function dialogs(){
    var h = host();
    var c = h && h.DE.getController('Common.Controllers.Plugins');
    return (c && c.customPluginsDlg) || {};
  }
  function hook(){
    if (hooked) return;
    hooked = true;
    var old = window.Asc.plugin.button;
    window.Asc.plugin.button = function(id, wid){
      if (cur && wid === cur.win.id) { shut(); return; }
      return old && old.apply(this, arguments);
    };
  }
  function shut(){
    var c = cur;
    if (!c || c.closing) return;
    c.closing = true;
    function done(){ c.win.close(); cur = null; }
    done(); // MT14: tutup memakai transisi bawaan editor (animasi sendiri dibuang, sebelumnya ganda)
  }
  function open(){
    if (cur) return;
    hook();
    var h = host(), before = Object.keys(dialogs()), tries = 0;
    var w = h ? Math.min(640, h.innerWidth - 80) : 640;
    var t = h ? Math.min(700, h.innerHeight - 120) : 700;
    cur = {win: new window.Asc.PluginWindow()};
    cur.win.show({url: new URL('muthalaah.html', location.href).href + location.search,
      description: 'Muthalaah', isVisual: true, isModal: false, EditorsSupport: ['word'],
      size: [w, t], buttons: []});
    (function find(){
      var all = dialogs();
      var k = Object.keys(all).filter(function(x){ return before.indexOf(x) < 0; })[0];
      if (!k) {
        if (++tries < 180) requestAnimationFrame(find);
        else console.log('MT1 dialog tidak ketemu');
        return;
      }
      if (!cur) return;
      cur.el = all[k].$window[0];
      all[k].setResizable(true, [360, 360]);
      cur.el.animate([{opacity:0, transform:'scale(.92)'}, {opacity:1, transform:'scale(1)'}],
        {duration:200, easing:'ease'});
    })();
  }
  function add(){
    var t3 = document.getElementById('t3');
    if (!t3 || document.getElementById('mt')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'tab'; b.id = 'mt'; b.style.flex = '1';
    b.textContent = 'Muthalaah'; b.onclick = open;
    t3.parentNode.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add);
  else add();
})();

// MT7: tombol Catat
(function(){
  var KEY = 'oo-web-local-zr-notes', held = '';
  function sel(){ return String(window.getSelection() || '').trim(); }
  function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function el(tag, text, cls){
    var e = document.createElement(tag);
    if (text) e.textContent = text;
    if (cls) e.className = cls;
    if (tag === 'button') e.type = 'button';
    return e;
  }
  function read(){
    var raw = localStorage.getItem(KEY);
    var o = raw ? JSON.parse(raw) : {v:2, items:[]};
    if (!o || o.v !== 2) throw new Error('Buka Muthalaah sekali dulu.');
    return o;
  }
  function anim(e, frames, extra){
    var o = {duration:220, easing:'ease'};
    for (var k in extra) o[k] = extra[k];
    return e.animate(frames, o);
  }
  var IN = [{opacity:0, transform:'scale(.9)'}, {opacity:1, transform:'scale(1)'}];
  var OUT = [{opacity:1, transform:'scale(1)'}, {opacity:0, transform:'scale(.9)'}];
  function paint(e){
    var s = getComputedStyle(document.body), bg = s.backgroundColor;
    if (bg === 'rgba(0, 0, 0, 0)') bg = getComputedStyle(document.documentElement).backgroundColor;
    e.style.background = bg === 'rgba(0, 0, 0, 0)' ? '#fff' : bg;
    e.style.color = s.color;
    e.style.border = '1px solid rgba(128,128,128,.4)';
    e.style.borderRadius = '12px';
    e.style.boxShadow = '0 6px 12px rgba(0,0,0,.18)';
  }
  function toast(text){
    var t = el('div', text);
    paint(t);
    t.style.cssText += ';position:fixed;left:12px;right:12px;bottom:60px;padding:10px;text-align:center;z-index:1001';
    t.dir = 'auto';
    document.body.appendChild(t);
    anim(t, IN);
    setTimeout(function(){ anim(t, OUT, {fill:'forwards'}).onfinish = function(){ t.remove(); }; }, 1800);
  }
  function pick(text, page){
    var data = read();
    if (document.getElementById('mtpick')) return;
    var ov = el('div'), box = el('div'), closed = false;
    ov.id = 'mtpick';
    ov.style.cssText = 'position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.25);z-index:1000';
    paint(box);
    box.style.cssText += ';width:100%;max-width:340px;max-height:100%;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px';
    function close(){
      if (closed) return;
      closed = true;
      anim(box, OUT, {fill:'forwards'});
      anim(ov, [{opacity:1}, {opacity:0}], {fill:'forwards'}).onfinish = function(){ ov.remove(); };
    }
    function put(id, title){
      if (closed) return;
      try {
        var o = read(), y = o.items.filter(function(x){ return x.id === id; })[0];
        if (!y) {
          y = {id:uid(), title:title, kind:'ringkas', body:'', at:Date.now(), del:0};
          o.items.unshift(y);
        }
        y.cards = y.cards || (y.body ? [{id:'b' + y.id, type:'catatan', text:y.body, src:'', del:0}] : []);
        var dup = y.cards.some(function(c){ return !c.del && c.type === 'kutipan' && c.text === text; });
        if (!dup) {
          var c = {id:uid(), type:'kutipan', text:text, del:0,
            src:[page.title, page.author, page.ref].filter(Boolean).join(' | '),
            ref:{from:'shamela', bk:page.bk, pid:page.pid, title:page.title, author:page.author, ref:page.ref}};
          y.cards.push(c);
          y.at = Date.now(); o.last = c.id; o.lastTo = y.id;
          localStorage.setItem(KEY, JSON.stringify(o));
        }
        close();
        toast(dup ? 'Kutipan ini sudah ada di ' + y.title : 'Masuk ke ' + y.title);
      } catch (e) { close(); toast('GAGAL menyimpan: ' + e.message); }
    }
    box.appendChild(el('b', 'Catat ke bahasan'));
    data.items.filter(function(x){ return !x.del; }).forEach(function(x){
      var b = el('button', x.title, x.id === data.lastTo ? 'pri' : '');
      b.dir = 'auto';
      b.style.cssText = 'flex:none;height:auto;min-height:34px;padding:6px 10px';
      b.onclick = function(){ put(x.id); };
      box.appendChild(b);
    });
    var name = page.title || 'Bahasan baru';
    var add = el('button', '+ Bahasan baru: ' + name);
    add.style.cssText = 'flex:none;height:auto;min-height:34px;padding:6px 10px';
    add.onclick = function(){ put(null, name); };
    var no = el('button', 'Batal');
    no.style.cssText = 'flex:none;min-height:34px';
    no.onclick = close;
    box.appendChild(add); box.appendChild(no);
    ov.onclick = function(e){ if (e.target === ov) close(); };
    ov.appendChild(box); document.body.appendChild(ov);
    anim(ov, [{opacity:0}, {opacity:1}]);
    anim(box, IN);
  }
  function add(){
    var fn = document.getElementById('fn');
    if (!fn || document.getElementById('ct')) return;
    var b = el('button', 'Catat');
    b.id = 'ct'; b.style.flex = '1';
    b.onpointerdown = function(){ held = sel(); };
    b.onmousedown = function(e){ e.preventDefault(); };
    b.onclick = function(){
      var text = sel() || held;
      held = '';
      var page = window.zsPage && window.zsPage();
      if (!page || page.tab !== 3 || !page.t) return toast('Buka halaman di tab Baca dulu.');
      if (!text) return toast('Blok teks dulu, lalu tekan Catat.');
      try { pick(text, page); } catch (e) { toast(e.message); }
    };
    fn.parentNode.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add);
  else add();
})();

// MT10: terima perintah Tuang dari jendela Muthalaah
(function(){
  var ch;
  try { ch = new BroadcastChannel('zs-mt-tuang'); } catch (e) { return; }
  ch.onmessage = function(e){
    var d = e.data || {};
    if (d.cmd !== 'paste') return;
    try {
      window.Asc.plugin.executeMethod('PasteHtml', [d.html], function(){ ch.postMessage({cmd: 'done', id: d.id, ok: true}); });
    } catch (x) { ch.postMessage({cmd: 'done', id: d.id, ok: false}); }
  };
})();

// MT11: jalankan langkah tuang berurutan (teks dan sitasi)
(function(){
  var ch;
  try { ch = new BroadcastChannel('zs-mt-tuang'); } catch (e) { return; }
  ch.addEventListener('message', function(e){
    var d = e.data || {};
    if (d.cmd !== 'run') return;
    var P = window.Asc.plugin, i = 0, bad = 0;
    function paste(h, next){
      try { P.executeMethod('PasteHtml', [h], function(){ next(); }); } catch (x) { bad++; next(); }
    }
    function mvL(cb){
      try { P.callCommand(function(){ Api.GetDocument().MoveCursorLeft(1); }, false, true, function(){ cb(); }); } catch (x) { cb(); }
    }
    function mvR(cb){
      try { P.callCommand(function(){ Api.GetDocument().MoveCursorRight(1); }, false, true, function(){ cb(); }); } catch (x) { cb(); }
    }
    function next(){
      if (i >= d.steps.length) { ch.postMessage({cmd: 'done', id: d.id, ok: true, bad: bad}); return; }
      var s = d.steps[i++];
      if (s.html) { paste(s.html, next); return; }
      if (s.cite) {
        var fired = false;
        function fin(r){
          if (fired) return;
          fired = true; clearTimeout(tm);
          mvR(function(){ if (r === 'ok') { next(); return; }
          bad++;
          if (s.fb) paste(s.fb, next); else next(); });
        }
        var tm = setTimeout(function(){ fin('waktu'); }, 60000);
        mvL(function(){
        if (!window.zsCite) { fin('nofn'); return; }
        window.zsCite(s.cite.bk, s.cite.loc, fin); });
        return;
      }
      next();
    }
    next();
  });
})();
