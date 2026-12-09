// MT12: uji endpoint terjemah dari WebView (sementara)
(function(){
  var Q = encodeURIComponent('\u0627\u0644\u062d\u0645\u062f \u0644\u0644\u0647');
  var EP = [
    ['A googleapis gtx', 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=ar&tl=id&dt=t&q=' + Q],
    ['B google.com gtx', 'https://translate.google.com/translate_a/single?client=gtx&sl=ar&tl=id&dt=t&q=' + Q],
    ['C clients5 dict-chrome-ex', 'https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=ar&tl=id&q=' + Q]
  ];
  function el(tag, text, css){
    var e = document.createElement(tag);
    if (text) e.textContent = text;
    if (css) e.style.cssText = css;
    return e;
  }
  function open(){
    if (document.getElementById('utj')) return;
    var cs = getComputedStyle(document.body), bg = cs.backgroundColor, fg = cs.color;
    var ov = el('div', '', 'position:fixed;inset:0;z-index:2000;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(0,0,0,.25)');
    ov.id = 'utj';
    var box = el('div', '', 'width:100%;max-width:380px;display:flex;flex-direction:column;gap:6px;padding:10px;border-radius:12px;box-shadow:0 6px 12px rgba(0,0,0,.176);border:1px solid rgba(128,128,128,.4);background:' + bg + ';color:' + fg);
    box.appendChild(el('b', 'Uji terjemah Google', 'font-size:13px'));
    box.appendChild(el('div', 'Menerjemahkan "الحمد لله" dari dalam aplikasi', 'opacity:.7'));
    EP.forEach(function(e){
      var row = el('div', e[0] + ': menunggu...', 'padding:6px;border:1px solid rgba(128,128,128,.4);border-radius:4px;word-break:break-all');
      box.appendChild(row);
      var ac = new AbortController(), tm = setTimeout(function(){ ac.abort(); }, 12000);
      fetch(e[1], {signal: ac.signal}).then(function(r){
        return r.text().then(function(t){
          clearTimeout(tm);
          row.textContent = e[0] + ': HTTP ' + r.status + ' | ' + t.replace(/\s+/g, ' ').slice(0, 90);
        });
      }).catch(function(x){
        clearTimeout(tm);
        row.textContent = e[0] + ': GAGAL ' + (x && x.name) + ' ' + (x && x.message);
      });
    });
    var ok = el('button', 'Tutup'), r = document.getElementById('tgb');
    ok.type = 'button';
    if (r) ok.className = r.className;
    ok.style.margin = '0';
    function close(){
      box.animate([{opacity:1, transform:'scale(1)'}, {opacity:0, transform:'scale(.92)'}], {duration:200, fill:'forwards'});
      var a = ov.animate([{opacity:1}, {opacity:0}], {duration:200, fill:'forwards'});
      a.onfinish = function(){ ov.remove(); };
    }
    ok.onclick = close;
    ov.onclick = function(e){ if (e.target === ov) close(); };
    box.appendChild(ok); ov.appendChild(box); document.body.appendChild(ov);
    ov.animate([{opacity:0}, {opacity:1}], {duration:200});
    box.animate([{opacity:0, transform:'scale(.92)'}, {opacity:1, transform:'scale(1)'}], {duration:200, easing:'ease'});
  }
  setInterval(function(){
    var r = document.getElementById('tgb');
    if (!r || document.getElementById('utjb')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'utjb'; b.textContent = 'Uji terjemah';
    b.className = r.className;
    if (r.style.cssText) b.style.cssText = r.style.cssText;
    b.onclick = open;
    r.parentNode.insertBefore(b, r);
  }, 500);
})();
