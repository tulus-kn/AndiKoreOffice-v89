// QKM_V1
(function (window) {
  var DATA = null;
  function load() {
    if (DATA) return Promise.resolve(DATA);
    return fetch('quran.json').then(function (r) {
      if (!r.ok) throw new Error('quran.json ' + r.status);
      return r.json();
    }).then(function (d) { DATA = d; return d; });
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function insertSurah(id) {
    load().then(function (d) {
      var s = d.surah.filter(function (x) { return x[0] === id; })[0];
      var h = '<p dir="rtl" style="text-align:right">' + esc(s[2]) + '</p>';
      d.ayat[String(id)].forEach(function (a) {
        h += '<p dir="rtl" style="text-align:right">' + esc(a[1]) + '</p><p>(' + a[0] + ') ' + esc(a[2]) + '</p>';
      });
      window.Asc.plugin.executeMethod('PasteHtml', [h]);
    }).catch(function (e) { console.log('QKM_V1 error', e); });
  }
  function items() {
    return { guid: window.Asc.plugin.info.guid, tabs: [{ id: 'qkm_tab', text: 'Quran', items: [
      { id: 'qkm_1', type: 'big-button', text: 'Al-Fatihah', hint: 'Insert Al-Fatihah (offline)' },
      { id: 'qkm_112', type: 'big-button', text: 'Al-Ikhlas', hint: 'Insert Al-Ikhlas (offline)' }
    ] }] };
  }
  window.Asc.plugin.init = function () {
    window.Asc.plugin.executeMethod('AddToolbarMenuItem', [items()]);
    window.Asc.plugin.attachToolbarMenuClickEvent('qkm_1', function () { insertSurah(1); });
    window.Asc.plugin.attachToolbarMenuClickEvent('qkm_112', function () { insertSurah(112); });
    console.log('QKM_V1 init');
  };
  window.Asc.plugin.button = function () {};
})(window);
