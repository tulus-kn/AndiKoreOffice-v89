// MT8: cadangan berkas
(function(){
  var KEY = 'oo-web-local-zr-notes', INFO = KEY + '-bakinfo', DEV = KEY + '-dev';
  var DIR = 'Documents/ZenOffice/Muthalaah', last = null, busy = false;
  // MT9: hanya jendela teratas yang dijawab aplikasi
  function call(method, args){
    var c = null;
    try { c = window.top.Capacitor; } catch (e) {}
    if (!c || !c.nativePromise) return Promise.reject(new Error('Fitur berkas tidak tersedia'));
    return new Promise(function(ok, no){
      var t = setTimeout(function(){ no(new Error('Aplikasi tidak menjawab')); }, 10000);
      c.nativePromise('FileSave', method, args).then(
        function(r){ clearTimeout(t); ok(r); },
        function(e){ clearTimeout(t); no(e); });
    });
  }
  function two(n){ return (n < 10 ? '0' : '') + n; }
  function backup(force){
    var raw = localStorage.getItem(KEY), o = null;
    try { o = JSON.parse(raw); } catch (e) {}
    if (!o || o.v !== 2 || !o.items.length) return Promise.resolve(null);
    if (busy) return busy;
    if (!force && raw === last) return Promise.resolve(null);
    var dev = localStorage.getItem(DEV);
    if (!dev) { dev = Math.random().toString(36).slice(2, 6); localStorage.setItem(DEV, dev); }
    var d = new Date();
    var name = 'muthalaah-' + d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + '-' + dev + '.json';
    busy = call('makeDir', {path:'Documents/ZenOffice', name:'Muthalaah'}).catch(function(){})
      .then(function(){ return call('savePath', {path:DIR + '/' + name, data:btoa(unescape(encodeURIComponent(raw)))}); })
      .then(function(){
        busy = false; last = raw;
        localStorage.setItem(INFO, 'Terakhir: ' + two(d.getHours()) + ':' + two(d.getMinutes()) + ', ' + name);
        return name;
      }, function(e){
        busy = false;
        localStorage.setItem(INFO, 'GAGAL mencadangkan: ' + e.message);
        throw e;
      });
    return busy;
  }
  function auto(){ backup(false).catch(function(e){ console.log('MT8', e.message); }); }
  window.mtBackup = {
    run: backup,
    info: function(){ return localStorage.getItem(INFO) || 'Belum ada cadangan.'; },
    list: function(){
      return call('listDir', {path:DIR}).then(function(r){
        var arr = Object.keys(r).map(function(k){ return r[k]; }).filter(Array.isArray)[0] || [];
        return arr.filter(function(f){ return !f.dir && /\.json$/.test(f.name); })
          .map(function(f){ return f.name; }).sort().reverse();
      });
    },
    load: function(name){
      return call('readPath', {path:DIR + '/' + name}).then(function(r){
        var o = JSON.parse(decodeURIComponent(escape(atob(r.data))));
        if (!o || o.v !== 2 || !Array.isArray(o.items)) throw new Error('Bukan berkas cadangan Muthalaah');
        return o;
      });
    }
  };
  setInterval(auto, 5000);
  setTimeout(auto, 1000);
})();
