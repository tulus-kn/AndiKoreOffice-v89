// ZRSET2: gaya sitasi bersama ZenRef, dropdown seperti filter Syamilah
(function(){
  var DEF = 'chicago-notes-bibliography';
  var POP = [DEF, 'chicago-author-date', 'apa', 'modern-language-association', 'harvard-cite-them-right', 'ieee', 'vancouver', 'american-medical-association'];
  var IX = null;
  var css = document.createElement('style');
  css.textContent = '.zrb,.zrm,.zrm li{direction:ltr!important;text-align:right!important}';
  document.head.appendChild(css);
  function get(k, d){ try { return localStorage.getItem(k) || d; } catch (e) { return d; } }
  function el(tag, text, cls){
    var e = document.createElement(tag);
    if (text) e.textContent = text;
    if (cls) e.className = cls;
    if (tag === 'button') e.type = 'button';
    return e;
  }
  function anim(e, frames, extra){
    var o = {duration:220, easing:'ease'};
    for (var k in extra) o[k] = extra[k];
    return e.animate(frames, o);
  }
  var IN = [{opacity:0, transform:'scale(.9)'}, {opacity:1, transform:'scale(1)'}];
  var OUT = [{opacity:1, transform:'scale(1)'}, {opacity:0, transform:'scale(.9)'}];
  function load(){
    if (IX) return Promise.resolve(IX);
    return fetch('../ref-manager/csl/index.json').then(function(r){
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function(d){ IX = d; return d; });
  }
  function row(child){ var r = el('div', '', 'row'); r.style.flex = 'none'; if (child) r.appendChild(child); return r; }
  function label(text){ var l = el('div', text); l.style.cssText = 'flex:none;color:var(--mut);margin-bottom:3px'; return l; }
  function opt(sel, value, text, on){
    var o = el('option', text);
    o.value = value; o.selected = on;
    sel.appendChild(o);
  }
  function open(ix){
    if (document.getElementById('zrset')) return;
    var style = get('ref-style', DEF), lang = get('ref-lang', 'en-US'), closed = false, menus = [];
    var ov = el('div'), box = el('div');
    ov.id = 'zrset';
    ov.style.cssText = 'position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(0,0,0,.25);z-index:1000';
    box.style.cssText = 'width:100%;max-width:340px;max-height:100%;overflow:auto;display:flex;flex-direction:column;padding:10px;font:12px AmiriAr,system-ui,sans-serif;background:var(--bg);color:var(--fg);border:.571429px solid var(--bd);border-radius:12px;box-shadow:0 6px 12px rgba(0,0,0,.176)';
    function close(){
      if (closed) return;
      closed = true;
      menus.forEach(function(m){ m.remove(); });
      anim(box, OUT, {fill:'forwards'});
      anim(ov, [{opacity:1}, {opacity:0}], {fill:'forwards'}).onfinish = function(){ ov.remove(); };
    }
    var search = el('input', '', 'field');
    search.placeholder = zsT('zsStyleSearch', 'Cari style lain');
    var ss = el('select', '', 'field'), ls = el('select', '', 'field');
    ss.id = 'zrss'; ls.id = 'zrls';
    var map = {};
    ix.s.forEach(function(r){ map[r[0]] = r; });
    function fill(){
      var q = search.value.trim().toLowerCase(), n = 0;
      var rows = q ? ix.s.filter(function(r){ return (r[1] + ' ' + r[0]).toLowerCase().indexOf(q) >= 0; })
                   : POP.map(function(k){ return map[k]; }).filter(Boolean);
      ss.textContent = '';
      if (map[style]) opt(ss, style, map[style][1], true);
      rows.some(function(r){
        if (r[0] === style) return false;
        opt(ss, r[0], r[1], false);
        return ++n >= 60;
      });
    }
    var names = null;
    try { names = new Intl.DisplayNames(['en'], {type:'language'}); } catch (e) {}
    (ix.l || []).forEach(function(c){
      var n = names ? names.of(c) : '';
      opt(ls, c, n && n !== c ? n + ' (' + c + ')' : c, c === lang);
    });
    fill();
    search.oninput = fill;
    ss.onchange = function(){ style = ss.value; };
    ls.onchange = function(){ lang = ls.value; };
    var done = el('button', zsT('zsDone', 'Selesai'), 'pri'), no = el('button', zsT('zsCancel', 'Batal')), end = row();
    done.style.flex = no.style.flex = '1';
    end.style.margin = '6px 0 0';
    done.onclick = function(){
      try { localStorage.setItem('ref-style', style); localStorage.setItem('ref-lang', lang); close(); }
      catch (e) { done.textContent = zsT('zsSaveFail', 'GAGAL menyimpan'); }
    };
    no.onclick = close;
    end.appendChild(no); end.appendChild(done);
    var title = el('b', zsT('zsGayaTitle', 'Gaya sitasi (sama dengan ZenRef)'));
    title.style.cssText = 'flex:none;margin-bottom:8px';
    [title, label(zsT('zsStyleLbl', 'Style')), row(search), row(ss), label(zsT('zsLangLbl', 'Bahasa sitasi')), row(ls), end].forEach(function(e){ box.appendChild(e); });
    ov.onclick = function(e){ if (e.target === ov) close(); };
    ov.appendChild(box); document.body.appendChild(ov);
    if (window.zsDdify) [ss, ls].forEach(function(sel){
      window.zsDdify(sel.id);
      var menu = document.body.lastChild;
      menu.classList.add('zrm'); menus.push(menu);
      sel.previousSibling.classList.add('zrb');
      sel.previousSibling.style.flex = '1';
    });
    anim(ov, [{opacity:0}, {opacity:1}]);
    anim(box, IN);
  }
  function add(){
    var fn = document.getElementById('fn');
    if (!fn || document.getElementById('zg')) return;
    var b = el('button', zsT('zsGaya', 'Gaya'));
    b.id = 'zg'; b.style.flex = '1';
    b.onclick = function(){
      load().then(open, function(e){ b.textContent = zsT('zsStyleListFail', 'Daftar style gagal'); console.log('ZRSET2', e); });
    };
    fn.parentNode.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add);
  else add();
})();
