(function () {
  if (window.innerWidth < 600) return;
  var done = false;
  function find(doc, fr) { if (!fr.offsetWidth || !fr.offsetHeight) return null;
    var r = fr.getBoundingClientRect(), w = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT), n, best = null, bg = 1e9;
    while ((n = w.nextNode())) {
      var t = n.nodeValue.trim();
      if (!t || t.length > 40) continue;
      var e = n.parentElement;
      if (!e || /^(SCRIPT|STYLE)$/.test(e.tagName)) continue; if (e.closest && e.closest('.toolbar,.dropdown-menu,.menu-item,.btn-toolbar,.btn-slot')) continue;
      var rg = doc.createRange(); rg.selectNodeContents(n);
      var b = rg.getBoundingClientRect();
      if (!b.width) continue;
      var gap = r.top - b.bottom, cx = b.left + b.width / 2;
      if (gap < -2 || gap > 80 || cx < r.left || cx > r.right) continue;
      if (gap < bg) { bg = gap; best = n; }
    }
    return best;
  }
  function go() {
    if (done) return;
    var cur = window, lv = 0;
    while (lv < 4) {
      var fe, doc;
      try { fe = cur.frameElement; doc = fe && fe.ownerDocument; } catch (e) { return; }
      if (!fe || !doc) return;
      var n = find(doc, fe);
      if (n) {
        var p = n.previousSibling;
        if (p && p.nodeType === 1 && p.getAttribute('data-bhicon')) { done = true; return; }
        var im = doc.createElement('img');
        im.setAttribute('data-bhicon', '1');
        im.src = new URL('icon@2x.png', location.href).href;
        im.style.cssText = 'width:18px;height:18px;border-radius:5px;vertical-align:middle;margin:0 6px 2px 0;display:inline-block';
        n.parentNode.insertBefore(im, n);
        done = true;
        return;
      }
      try { cur = cur.parent; } catch (e2) { return; }
      lv++;
    }
  }
  [0, 150, 500, 1200, 2500].forEach(function (ms) { setTimeout(go, ms); });
})();
