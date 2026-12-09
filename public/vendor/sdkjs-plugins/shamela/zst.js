// ZST1: terjemahan UI Syamilah lewat kamus aplikasi (window.__ooTr), cadangan teks Indonesia
(function(){
  function fn(){
    var w = window;
    for (var i = 0; i < 6; i++) {
      try { if (typeof w.__ooTr === 'function') return w.__ooTr; } catch (e) {}
      if (w === w.parent) break;
      w = w.parent;
    }
    return null;
  }
  window.zsT = function(key, def, vars){
    var s = null, f = fn();
    try { if (f) { s = f(key, vars); if (s === key) s = null; } } catch (e) { s = null; }
    if (s == null) {
      s = def == null ? key : def;
      if (vars) for (var k in vars) s = s.split('{' + k + '}').join(String(vars[k]));
    }
    return s;
  };
  window.zsApply = function(root){
    root = root || document;
    [['data-zs', 'textContent'], ['data-zs-ph', 'placeholder'], ['data-zs-t', 'title']].forEach(function(p){
      var list = root.querySelectorAll('[' + p[0] + ']');
      for (var i = 0; i < list.length; i++) {
        var e = list[i], k = e.getAttribute(p[0]);
        if (!e.__zsd) e.__zsd = {};
        if (e.__zsd[p[1]] == null) e.__zsd[p[1]] = p[1] === 'textContent' ? e.textContent : (e[p[1]] || '');
        e[p[1]] = window.zsT(k, e.__zsd[p[1]]);
      }
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ window.zsApply(); });
  else window.zsApply();
})();
