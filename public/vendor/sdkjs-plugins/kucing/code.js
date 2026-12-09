// KUC5
(function (w) {
  var mode = 'duduk', ex = '', exT = 0, hop = 9, shown = '', typed = -1e9, bt;
  var B = { x: 880, y: 1055, vx: -200, vy: 0, r: 0 }, sw = -1, cd = 0, peek = 0, zt = 0, last = 0, E = {};
  var cur = { tilt: 0, dy: 0, tail: 0, amp: 5 };
  function $(i) { return document.getElementById(i); }
  function say(t) { E.bub.textContent = t; E.bub.style.opacity = 1; clearTimeout(bt); bt = setTimeout(function () { E.bub.style.opacity = 0; }, 2000); }
  function puff(c) { var h = document.createElement('span'); h.className = 'h'; h.textContent = c; h.style.left = (35 + Math.random() * 30) + '%'; E.st.appendChild(h); setTimeout(function () { h.remove(); }, 1300); }
  var L = 537, R = 697;
  function P(d, f, s) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (s ? ' stroke="' + s + '"' : '') + '/>'; }
  function eye(x, rx, ry, px, py) {
    return '<ellipse cx="' + x + '" cy="230" rx="' + rx + '" ry="' + ry + '" fill="#fff6e6"/><ellipse cx="' + x + '" cy="232" rx="' + px + '" ry="' + py + '" fill="#160c06" stroke="none"/><circle cx="' + (x + 8) + '" cy="218" r="8" fill="#fff" stroke="none"/>';
  }
  var FACE = {
    senang: P('M492 240 Q537 190 582 240 M660 244 Q697 198 734 244') + P('M566 312 Q620 326 676 312 Q665 372 620 372 Q576 372 566 312Z', '#e0566a'),
    kaget: eye(L, 50, 50, 14, 18) + eye(R, 42, 46, 12, 16) + '<ellipse cx="625" cy="338" rx="20" ry="27" fill="#c4475a"/>',
    marah: eye(L, 46, 32, 10, 25) + eye(R, 38, 30, 9, 23) + P('M482 178 L588 218 M744 184 L652 222') + P('M575 345 Q625 305 675 345'),
    sedih: eye(L, 47, 44, 30, 34) + eye(R, 39, 40, 25, 30) + P('M484 192 Q530 180 576 160 M742 198 Q705 186 668 166') + P('M580 342 Q625 312 670 342') + '<path d="M505 270 q-18 32 0 40 q18 -8 0 -40Z" fill="#7cc4f0" stroke="none"/>',
    tidur: P('M492 226 Q537 258 582 226 M660 232 Q697 262 734 232') + P('M590 325 Q608 340 625 322 Q642 340 660 325')
  };
  function face(k) {
    if (k === shown) return;
    shown = k;
    E.fx.innerHTML = k ? FACE[k] : '';
    E.eyes.style.display = E.mouth.style.display = k ? 'none' : '';
  }
  function setMode(m) {
    mode = m; exT = 0; sw = -1; peek = 0;
    if (m === 'bola') { B.x = 900; B.y = 1055; B.vx = -260; B.vy = 300; }
    var b = $('md').children;
    for (var i = 0; i < b.length; i++) b[i].classList.toggle('on', b[i].getAttribute('data-m') === m);
  }
  function force(k, s) { if (mode === 'tidur' || mode === 'intip') setMode('duduk'); ex = k; exT = s; }
  function T(e, v) { e.setAttribute('transform', v); }
  function loop(ts) {
    requestAnimationFrame(loop);
    var dt = Math.min(.05, (ts - last) / 1000 || 0), t = ts / 1000; last = ts;
    exT -= dt; hop += dt;
    var k = exT > 0 ? ex : '';
    if (mode === 'tidur') k = 'tidur';
    var video = mode === 'duduk' && !k;
    E.vid.style.visibility = video ? 'visible' : 'hidden';
    E.cat.style.visibility = video ? 'hidden' : 'visible';
    face(k);
    var g = { tilt: 0, dy: 0, tail: 0, amp: 5 }, sp = 2.4;
    if (k === 'senang') { g.tilt = 5; g.dy = -8; g.amp = 11; sp = 7; }
    if (k === 'kaget') { g.dy = -22; g.amp = 2; }
    if (k === 'marah') { g.dy = 14; g.amp = 12; sp = 10; }
    if (k === 'sedih') { g.tilt = -7; g.dy = 24; g.amp = 2; g.tail = -8; sp = 1; }
    if (k === 'tidur') { g.tilt = -10; g.dy = 38; g.amp = 1.5; g.tail = -10; sp = 1; }
    if (mode === 'bola') g.tilt = Math.max(-8, Math.min(8, (B.x - 600) / 40));
    for (var n in g) cur[n] += (g[n] - cur[n]) * Math.min(1, dt * 7);
    var br = Math.sin(t * (k === 'tidur' ? 1.5 : 2.4));
    T(E.head, 'translate(0 ' + (cur.dy - 3 * br) + ') rotate(' + cur.tilt + ' 580 420)');
    T(E.body, 'translate(0 1110) scale(1 ' + (1 + .008 * br) + ') translate(0 -1110)');
    T(E.tail, 'rotate(' + (cur.tail + cur.amp * Math.sin(t * sp)) + ' 385 950)');
    var y = hop < .6 ? -80 * Math.sin(Math.PI * hop / .6) : 0, x = 0;
    if (mode === 'intip') {
      // 7 detik per putaran; mengetik membuatnya tetap muncul
      var up = (performance.now() - typed < 2500) || (t % 7) < 4;
      peek += ((up ? 1 : 0) - peek) * Math.min(1, dt * 5);
      y += 1100 - 560 * peek;
      x = up ? 40 * Math.sin(t * 1.5) : 0;
    }
    T(E.cat, 'translate(' + x + ' ' + y + ')');
    var ball = mode === 'bola', lift = 0;
    E.ball.style.display = ball ? '' : 'none';
    if (ball) {
      B.vy -= 2400 * dt; B.x += B.vx * dt; B.y -= B.vy * dt;
      if (B.y > 1055) { B.y = 1055; B.vy = B.vy < -300 ? -B.vy * .55 : 0; B.vx *= 1 - dt; }
      if (B.x > 910) { B.x = 910; B.vx = -Math.abs(B.vx) * .7; }
      if (B.x < 64) { B.x = 64; B.vx = Math.abs(B.vx) * .7; }
      if (Math.abs(B.vx) < 25 && B.vy === 0) B.vx = B.x < 600 ? 330 : -330;
      B.r += B.vx * dt;
      cd -= dt;
      if (sw < 0 && cd <= 0 && B.x > 640 && B.y > 850) { sw = 0; cd = 1.4; B.vx = 450; B.vy = 700; say('Hap!'); }
      if (sw >= 0) { sw += dt; if (sw > .45) sw = -1; else lift = Math.sin(Math.PI * sw / .45); }
      T(E.ball, 'translate(' + B.x + ' ' + B.y + ') rotate(' + B.r + ')');
    }
    E.paw.style.display = sw >= 0 ? '' : 'none';
    T(E.paw, 'rotate(' + (50 - 70 * lift) + ' 650 755)');
    if (mode === 'tidur' && (zt -= dt) <= 0) { zt = 1.6; puff('z'); }
  }
  function theme(t) { document.body.classList.toggle('dk', !!t && t.type === 'dark'); }
  w.Asc.plugin.onThemeChanged = theme;
  w.Asc.plugin.event_onTargetPositionChanged = function () { typed = performance.now(); };
  w.Asc.plugin.init = function () {
    if (w.Asc.plugin.theme) theme(w.Asc.plugin.theme);
    ['st', 'vid', 'cat', 'tail', 'body', 'head', 'eyes', 'mouth', 'fx', 'paw', 'ball', 'bub'].forEach(function (i) { E[i] = i === 'body' ? document.querySelector('g#body') : $(i); });
    [['Asli', 'none', '#e8b98c'], ['Abu-abu', 'grayscale(1)', '#999'], ['Oranye', 'saturate(2) hue-rotate(-8deg)', '#f08a2a'], ['Gelap', 'grayscale(.7) brightness(.55)', '#444'], ['Krem', 'saturate(.45) brightness(1.1)', '#f3e3cc']].forEach(function (c, i) {
      var b = document.createElement('button');
      b.title = c[0]; b.style.background = c[2];
      b.onclick = function () {
        E.vid.style.filter = E.cat.style.filter = c[1];
        [].forEach.call($('sw').children, function (o) { o.classList.toggle('on', o === b); });
        try { localStorage.setItem('kucing5', i); } catch (e) { }
      };
      $('sw').appendChild(b);
    });
    var s = 0; try { s = +localStorage.getItem('kucing5') || 0; } catch (e) { }
    ($('sw').children[s] || $('sw').children[0]).onclick();
    [].forEach.call($('ex').children, function (b) { b.onclick = function () { force(b.getAttribute('data-x'), 3.5); }; });
    [].forEach.call($('md').children, function (b) { b.onclick = function () { setMode(b.getAttribute('data-m')); }; });
    E.st.onpointerdown = function () {
      if (mode === 'bola') { B.vy = 900; B.vx = Math.random() * 600 - 300; say('Lempar!'); return; }
      if (mode === 'tidur') { setMode('duduk'); say('Hoaam...'); return; }
      hop = 0; if (mode === 'duduk') force('senang', 1.8);
      puff('♥'); say(['Meong~', 'Purr purr...', 'Semangat nulisnya!', 'Mau ikan dong...'][Math.random() * 4 | 0]);
    };
    requestAnimationFrame(loop);
  };
  w.Asc.plugin.button = function () { window.Asc.plugin.executeCommand('close', ''); };
})(window);
