// ZRTL2: transliterasi dengan kamus frasa + tebakan pola untuk teks tanpa harakat. Belum diuji.
(function (root) {
  'use strict';
  var T = (typeof module !== 'undefined' && module.exports) ? require('./translit.js') : root.ZrTranslit;
  if (!T) return;
  // kamus: Arab=ALA-LC (hamzah ditulis ' dan ain ditulis \u02BB). Huruf kecil = kata umum, huruf besar = nama diri.
  var LEXTXT = `
\u0648=wa
\u0641\u064A=f\u012B
\u0645\u0646=min
\u0639\u0644\u0649=\u02BBal\u00E1
\u0625\u0644\u0649=il\u00E1
\u0639\u0646=\u02BBan
\u0627\u0628\u0646=ibn
\u0628\u0646=ibn
\u0628\u0646\u062A=bint
\u0623\u0628\u0648=Ab\u016B
\u0623\u0628\u064A=Ab\u012B
\u0623\u0628\u0627=Ab\u0101
\u0623\u0645=Umm
\u0627\u0644\u0644\u0647=All\u0101h
\u0639\u0628\u062F=\u02BBAbd
\u0627\u0644\u0631\u062D\u0645\u0646=al-Ra\u1E25m\u0101n
\u0627\u0644\u0631\u062D\u064A\u0645=al-Ra\u1E25\u012Bm
\u0627\u0644\u0639\u0632\u064A\u0632=al-\u02BBAz\u012Bz
\u0627\u0644\u062C\u0628\u0627\u0631=al-Jabb\u0101r
\u0627\u0644\u0643\u0631\u064A\u0645=al-Kar\u012Bm
\u0627\u0644\u0645\u0644\u0643=al-Malik
\u0627\u0644\u0648\u0647\u0627\u0628=al-Wahh\u0101b
\u0627\u0644\u0642\u0627\u062F\u0631=al-Q\u0101dir
\u0627\u0644\u062D\u0645\u064A\u062F=al-\u1E24am\u012Bd
\u0627\u0644\u0628\u0627\u0642\u064A=al-B\u0101q\u012B
\u0627\u0644\u0641\u062A\u0627\u062D=al-Fatt\u0101\u1E25
\u0627\u0644\u0645\u0639\u064A\u062F=al-Ma\u02BB\u012Bd
\u0627\u0644\u0631\u0632\u0627\u0642=al-Razz\u0101q
\u0645\u062D\u0645\u062F=Mu\u1E25ammad
\u0623\u062D\u0645\u062F=A\u1E25mad
\u0639\u0644\u064A=\u02BBAl\u012B
\u062D\u0633\u0646=\u1E24asan
\u062D\u0633\u064A\u0646=\u1E24usayn
\u062E\u0627\u0644\u062F=Kh\u0101lid
\u0633\u0639\u062F=Sa\u02BBd
\u0646\u0627\u0635\u0631=N\u0101\u1E63ir
\u0635\u0627\u0644\u062D=\u1E62\u0101li\u1E25
\u0633\u0644\u064A\u0645\u0627\u0646=Sulaym\u0101n
\u0645\u0635\u0637\u0641\u0649=Mu\u1E63\u1E6Daf\u00E1
\u064A\u062D\u064A\u0649=Ya\u1E25y\u00E1
\u0632\u0643\u0631\u064A\u0627=Zakar\u012By\u0101
\u0647\u0634\u0627\u0645=Hish\u0101m
\u0645\u0627\u0644\u0643=M\u0101lik
\u0625\u0633\u0645\u0627\u0639\u064A\u0644=Ism\u0101\u02BB\u012Bl
\u0625\u0628\u0631\u0627\u0647\u064A\u0645=Ibr\u0101h\u012Bm
\u0625\u0633\u062D\u0627\u0642=Is\u1E25\u0101q
\u064A\u0648\u0633\u0641=Y\u016Bsuf
\u064A\u0639\u0642\u0648\u0628=Ya\u02BBq\u016Bb
\u0645\u0648\u0633\u0649=M\u016Bs\u00E1
\u0639\u064A\u0633\u0649=\u02BB\u012As\u00E1
\u0639\u0645\u0631=\u02BBUmar
\u0639\u062B\u0645\u0627\u0646=\u02BBUthm\u0101n
\u0628\u0643\u0631=Bakr
\u062F\u0627\u0648\u062F=D\u0101w\u016Bd
\u0645\u0627\u062C\u0647=M\u0101jah
\u0623\u0646\u0633=Anas
\u062C\u0639\u0641\u0631=Ja\u02BBfar
\u0641\u0647\u062F=Fahd
\u0645\u0627\u0647\u0631=M\u0101hir
\u062E\u0644\u064A\u0644=Khal\u012Bl
\u0645\u062D\u0645\u0648\u062F=Ma\u1E25m\u016Bd
\u064A\u0627\u0633\u064A\u0646=Y\u0101s\u012Bn
\u062E\u0627\u0646=Kh\u0101n
\u0627\u0644\u062D\u062C\u0627\u062C=al-\u1E24ajj\u0101j
\u0627\u0644\u0645\u063A\u064A\u0631\u0629=al-Mugh\u012Brah
\u0634\u064A\u0628\u0629=Shaybah
\u0627\u0644\u0634\u064A\u062E=al-Shaykh
\u0627\u0644\u0625\u0645\u0627\u0645=al-Im\u0101m
\u0627\u0644\u062D\u0627\u0641\u0638=al-\u1E24\u0101fi\u1E93
\u0627\u0644\u0628\u062E\u0627\u0631\u064A=al-Bukh\u0101r\u012B
\u0645\u0633\u0644\u0645=Muslim
\u0627\u0644\u0634\u0627\u0641\u0639\u064A=al-Sh\u0101fi\u02BB\u012B
\u0627\u0644\u0646\u0648\u0648\u064A=al-Nawaw\u012B
\u0627\u0644\u0637\u0628\u0631\u064A=al-\u1E6Cabar\u012B
\u0627\u0644\u0642\u0631\u0637\u0628\u064A=al-Qur\u1E6Dub\u012B
\u0627\u0644\u063A\u0632\u0627\u0644\u064A=al-Ghaz\u0101l\u012B
\u0627\u0644\u0630\u0647\u0628\u064A=al-Dhahab\u012B
\u0627\u0644\u0633\u064A\u0648\u0637\u064A=al-Suy\u016B\u1E6D\u012B
\u0627\u0644\u0639\u0633\u0642\u0644\u0627\u0646\u064A=al-\u02BBAsqal\u0101n\u012B
\u0627\u0644\u0623\u0644\u0628\u0627\u0646\u064A=al-Alb\u0101n\u012B
\u0627\u0644\u062A\u0631\u0645\u0630\u064A=al-Tirmidh\u012B
\u0627\u0644\u0646\u0633\u0627\u0626\u064A=al-Nas\u0101'\u012B
\u0627\u0644\u062F\u0627\u0631\u0645\u064A=al-D\u0101rim\u012B
\u0627\u0644\u062F\u0627\u0631\u0642\u0637\u0646\u064A=al-D\u0101raqu\u1E6Dn\u012B
\u0627\u0644\u0628\u064A\u0647\u0642\u064A=al-Bayhaq\u012B
\u0627\u0644\u062D\u0627\u0643\u0645=al-\u1E24\u0101kim
\u0627\u0644\u0646\u064A\u0633\u0627\u0628\u0648\u0631\u064A=al-Nays\u0101b\u016Br\u012B
\u0627\u0644\u062F\u0645\u0634\u0642\u064A=al-Dimashq\u012B
\u0627\u0644\u0628\u063A\u062F\u0627\u062F\u064A=al-Baghd\u0101d\u012B
\u0627\u0644\u0645\u0642\u062F\u0633\u064A=al-Maqdis\u012B
\u0627\u0644\u0623\u0646\u0635\u0627\u0631\u064A=al-An\u1E63\u0101r\u012B
\u0627\u0644\u0642\u0634\u064A\u0631\u064A=al-Qushayr\u012B
\u0627\u0644\u0632\u0645\u062E\u0634\u0631\u064A=al-Zamakhshar\u012B
\u0627\u0644\u0632\u062D\u064A\u0644\u064A=al-Zu\u1E25ayl\u012B
\u0627\u0644\u062C\u0648\u0632\u064A\u0629=al-Jawz\u012Byah
\u0627\u0644\u062C\u0648\u0632\u064A=al-Jawz\u012B
\u0627\u0644\u0639\u0628\u0633\u064A=al-\u02BBAbs\u012B
\u0627\u0644\u0643\u0648\u0641\u064A=al-K\u016Bf\u012B
\u0627\u0644\u0628\u0635\u0631\u064A=al-Ba\u1E63r\u012B
\u0627\u0644\u0645\u0643\u064A=al-Makk\u012B
\u0627\u0644\u0645\u062F\u0646\u064A=al-Madan\u012B
\u0627\u0644\u062D\u0646\u0628\u0644\u064A=al-\u1E24anbal\u012B
\u0627\u0644\u0634\u0648\u0643\u0627\u0646\u064A=al-Shawk\u0101n\u012B
\u0627\u0644\u0635\u0646\u0639\u0627\u0646\u064A=al-\u1E62an\u02BB\u0101n\u012B
\u062A\u064A\u0645\u064A\u0629=Taym\u012Byah
\u0643\u062B\u064A\u0631=Kath\u012Br
\u062D\u062C\u0631=\u1E24ajar
\u0642\u064A\u0645=Qayyim
\u062E\u0644\u062F\u0648\u0646=Khald\u016Bn
\u0633\u064A\u0646\u0627=S\u012Bn\u0101
\u0631\u0634\u062F=Rushd
\u0639\u0627\u0634\u0648\u0631=\u02BB\u0100sh\u016Br
\u0639\u0628\u0627\u0633=\u02BBAbb\u0101s
\u0639\u062B\u064A\u0645\u064A\u0646=\u02BBUthaym\u012Bn
\u0628\u0627\u0632=B\u0101z
\u062D\u0628\u0627\u0646=\u1E24ibb\u0101n
\u062E\u0632\u064A\u0645\u0629=Khuzaymah
\u0627\u0644\u0628\u0631=al-Barr
\u0645\u0646\u0638\u0648\u0631=Man\u1E93\u016Br
\u0627\u0644\u0623\u062B\u064A\u0631=al-Ath\u012Br
\u0642\u062F\u0627\u0645\u0629=Qud\u0101mah
\u0643\u062A\u0627\u0628=kit\u0101b
\u0627\u0644\u0643\u062A\u0627\u0628=al-kit\u0101b
\u0643\u062A\u0628=kutub
\u0627\u0644\u0643\u062A\u0628=al-kutub
\u0627\u0644\u0639\u0644\u0645\u064A\u0629=al-\u02BBilm\u012Byah
\u0627\u0644\u0639\u0644\u0645\u064A=al-\u02BBilm\u012B
\u0627\u0644\u0639\u0644\u0645=al-\u02BBilm
\u0639\u0644\u0645=\u02BBilm
\u0639\u0644\u0648\u0645=\u02BBul\u016Bm
\u062A\u0627\u0631\u064A\u062E=t\u0101r\u012Bkh
\u0627\u0644\u062A\u0627\u0631\u064A\u062E=al-t\u0101r\u012Bkh
\u0627\u0644\u0643\u0628\u064A\u0631=al-kab\u012Br
\u0627\u0644\u0635\u063A\u064A\u0631=al-\u1E63agh\u012Br
\u0627\u0644\u0623\u0648\u0633\u0637=al-awsa\u1E6D
\u0627\u0644\u0643\u0646\u0649=al-kun\u0101
\u0627\u0644\u0623\u0633\u0645\u0627\u0621=al-asm\u0101'
\u0635\u062D\u064A\u062D=\u1E63a\u1E25\u012B\u1E25
\u0633\u0646\u0646=sunan
\u0645\u0633\u0646\u062F=musnad
\u0627\u0644\u0645\u0633\u0646\u062F=al-musnad
\u0645\u0635\u0646\u0641=mu\u1E63annaf
\u0627\u0644\u0645\u0635\u0646\u0641=al-mu\u1E63annaf
\u0627\u0644\u0645\u0648\u0637\u0623=al-Muwa\u1E6D\u1E6Da'
\u0627\u0644\u062C\u0627\u0645\u0639=al-j\u0101mi\u02BB
\u062C\u0627\u0645\u0639=j\u0101mi\u02BB
\u0627\u0644\u0645\u0639\u062C\u0645=al-mu\u02BBjam
\u0634\u0631\u062D=shar\u1E25
\u0641\u062A\u062D=fat\u1E25
\u0627\u0644\u0628\u0627\u0631\u064A=al-b\u0101r\u012B
\u0641\u062A\u0627\u0648\u0649=fat\u0101w\u00E1
\u0627\u0644\u0641\u062A\u0627\u0648\u0649=al-fat\u0101w\u00E1
\u0645\u062C\u0645\u0648\u0639=majm\u016B\u02BB
\u062A\u0641\u0633\u064A\u0631=tafs\u012Br
\u0627\u0644\u062A\u0641\u0633\u064A\u0631=al-tafs\u012Br
\u0627\u0644\u0642\u0631\u0622\u0646=al-Qur'\u0101n
\u0627\u0644\u0639\u0638\u064A\u0645=al-\u02BBa\u1E93\u012Bm
\u0627\u0644\u062D\u062F\u064A\u062B=al-\u1E25ad\u012Bth
\u062D\u062F\u064A\u062B=\u1E25ad\u012Bth
\u0627\u0644\u0641\u0642\u0647=al-fiqh
\u0641\u0642\u0647=fiqh
\u0627\u0644\u0625\u0633\u0644\u0627\u0645\u064A=al-Isl\u0101m\u012B
\u0627\u0644\u0625\u0633\u0644\u0627\u0645\u064A\u0629=al-Isl\u0101m\u012Byah
\u0627\u0644\u0625\u0633\u0644\u0627\u0645=al-Isl\u0101m
\u0627\u0644\u0623\u062D\u0643\u0627\u0645=al-a\u1E25k\u0101m
\u0623\u0635\u0648\u0644=u\u1E63\u016Bl
\u0627\u0644\u062F\u064A\u0646=al-d\u012Bn
\u0645\u0642\u062F\u0645\u0629=muqaddimah
\u0627\u0644\u0645\u0642\u062F\u0645\u0629=al-muqaddimah
\u0627\u0644\u0645\u0648\u0636\u0648\u0639\u064A=al-maw\u1E0D\u016B\u02BB\u012B
\u0627\u0644\u0639\u0634\u0631\u0629=al-\u02BBashrah
\u0627\u0644\u062D\u064A\u0627\u0629=al-\u1E25ay\u0101h
\u0627\u0644\u0633\u064A\u0631\u0629=al-s\u012Brah
\u0627\u0644\u0646\u0628\u0648\u064A\u0629=al-nabaw\u012Byah
\u0627\u0644\u0635\u062D\u0627\u0628\u0629=al-\u1E63a\u1E25\u0101bah
\u0627\u0644\u0631\u062C\u0627\u0644=al-rij\u0101l
\u0627\u0644\u0637\u0628\u0642\u0627\u062A=al-\u1E6Dabaq\u0101t
\u0627\u0644\u0628\u062F\u0627\u064A\u0629=al-bid\u0101yah
\u0627\u0644\u0646\u0647\u0627\u064A\u0629=al-nih\u0101yah
\u0627\u0644\u0645\u062F\u062E\u0644=al-madkhal
\u062F\u0627\u0631=d\u0101r
\u062F\u0627\u0626\u0631\u0629=d\u0101'irat
\u0627\u0644\u0645\u0639\u0627\u0631\u0641=al-ma\u02BB\u0101rif
\u0627\u0644\u0639\u062B\u0645\u0627\u0646\u064A\u0629=al-\u02BBUthm\u0101n\u012Byah
\u0627\u0644\u0646\u0638\u0627\u0645\u064A\u0629=al-Ni\u1E93\u0101m\u012Byah
\u0645\u0643\u062A\u0628\u0629=maktabat
\u0627\u0644\u0645\u0643\u062A\u0628\u0629=al-maktabah
\u0645\u0624\u0633\u0633\u0629=mu'assasat
\u0627\u0644\u0631\u0633\u0627\u0644\u0629=al-ris\u0101lah
\u0639\u0627\u0644\u0645=\u02BB\u0101lam
\u0627\u0644\u0641\u0643\u0631=al-fikr
\u0637\u064A\u0628\u0629=\u1E6Caybah
\u0627\u0644\u0645\u0639\u0631\u0641\u0629=al-ma\u02BBrifah
\u0627\u0644\u0645\u0643\u062A\u0628=al-maktab
\u0648\u0632\u0627\u0631\u0629=wiz\u0101rat
\u0627\u0644\u0623\u0648\u0642\u0627\u0641=al-awq\u0101f
\u0627\u0644\u0634\u0624\u0648\u0646=al-shu'\u016Bn
\u0639\u0645\u0627\u062F\u0629=\u02BBim\u0101dat
\u0627\u0644\u0628\u062D\u062B=al-ba\u1E25th
\u0627\u0644\u062C\u0627\u0645\u0639\u0629=al-j\u0101mi\u02BBah
\u0644\u0644\u0646\u0634\u0631=lil-nashr
\u0627\u0644\u062A\u0648\u0632\u064A\u0639=al-tawz\u012B\u02BB
\u0643\u0646\u0648\u0632=Kun\u016Bz
\u0625\u0634\u0628\u064A\u0644\u064A\u0627=Ishb\u012Bl\u012By\u0101
\u0627\u0644\u0645\u062F\u064A\u0646\u0629=al-Mad\u012Bnah
\u0627\u0644\u0645\u0646\u0648\u0631\u0629=al-Munawwarah
\u0627\u0644\u0645\u0643\u0631\u0645\u0629=al-Mukarramah
\u0627\u0644\u062F\u0643\u0646=al-Dakan
\u0627\u0644\u0647\u0646\u062F=al-Hind
\u0627\u0644\u0633\u0639\u0648\u062F\u064A\u0629=al-Su\u02BB\u016Bd\u012Byah
\u0645\u0635\u0631=Mi\u1E63r
\u0644\u0628\u0646\u0627\u0646=Lubn\u0101n
\u0633\u0648\u0631\u064A\u0627=S\u016Briy\u0101
\u0627\u0644\u0639\u0631\u0627\u0642=al-\u02BBIr\u0101q
\u0627\u0644\u064A\u0645\u0646=al-Yaman
\u0627\u0644\u0645\u063A\u0631\u0628=al-Maghrib
`;
  // kota: Arab=Indonesia|ALA-LC (nama yang lazim dipakai di catatan penerbitan)
  var PLACETXT = `
\u062D\u064A\u062F\u0631 \u0622\u0628\u0627\u062F=Hyderabad|Hyderabad
\u0628\u064A\u0631\u0648\u062A=Beirut|Beirut
\u0627\u0644\u0642\u0627\u0647\u0631\u0629=Kairo|Cairo
\u0627\u0644\u0631\u064A\u0627\u0636=Riyadh|Riyadh
\u0627\u0644\u0645\u062F\u064A\u0646\u0629 \u0627\u0644\u0645\u0646\u0648\u0631\u0629=Madinah|Medina
\u0627\u0644\u0645\u062F\u064A\u0646\u0629=Madinah|Medina
\u0645\u0643\u0629 \u0627\u0644\u0645\u0643\u0631\u0645\u0629=Makkah|Mecca
\u0645\u0643\u0629=Makkah|Mecca
\u062F\u0645\u0634\u0642=Damaskus|Damascus
\u062C\u062F\u0629=Jeddah|Jiddah
\u0627\u0644\u0643\u0648\u064A\u062A=Kuwait|Kuwait
\u0639\u0645\u0627\u0646=Amman|Amman
\u0627\u0644\u062F\u0648\u062D\u0629=Doha|Doha
\u062A\u0648\u0646\u0633=Tunis|Tunis
\u0627\u0644\u062C\u0632\u0627\u0626\u0631=Aljazair|Algiers
\u0628\u063A\u062F\u0627\u062F=Baghdad|Baghdad
\u062D\u0644\u0628=Aleppo|Aleppo
\u0625\u0633\u0637\u0646\u0628\u0648\u0644=Istanbul|Istanbul
\u0641\u0627\u0633=Fez|Fez
\u0627\u0644\u0631\u0628\u0627\u0637=Rabat|Rabat
\u0637\u0646\u0637\u0627=Tanta|Tanta
\u0627\u0644\u0645\u0646\u0635\u0648\u0631\u0629=Mansoura|Mansoura
`;
  var LEX = {}, PLACE = {};
  function load(txt, into) {
    txt.split('\n').forEach(function (ln) {
      ln = ln.replace(/^\s+|\s+$/g, '');
      var i = ln.indexOf('=');
      if (i < 1) return;
      into[ln.slice(0, i).split(/\s+/).map(function (w) { return T.key(w); }).join(' ')] = ln.slice(i + 1);
    });
  }
  load(LEXTXT, LEX);
  load(PLACETXT, PLACE);
  var XL = root.ZrLexExtra;
  if (!XL && typeof module !== 'undefined' && module.exports) { try { XL = require('./lexicon-extra.js'); } catch (e) { XL = null; } }
  if (XL) { load(XL.lex, LEX); load(XL.place, PLACE); }
  var ZRFIX = [
    '\u062A\u0633\u0647\u064A\u0644=Tas\u02B9h\u012Bl',
    '\u0627\u0644\u0643\u062A\u0627\u0628=al-Kit\u0101b',
    '\u0648\u0627\u0644\u0646\u0634\u0631=wa-al-Nashr',
    '\u0627\u0644\u0643\u0627\u062A\u0628=al-K\u0101tib'
  ].join('\n');
  load(ZRFIX, LEX); // P4p

  var IDM = { sh: 'sy', th: 'ts', dh: 'dz', ay: 'ai', aw: 'au', '\u0101': 'a', '\u016B': 'u', '\u012B': 'i', '\u1E25': 'h', '\u1E63': 'sh', '\u1E0D': 'dl', '\u1E6D': 'th', '\u1E93': 'dz', '\u02BB': "'", '\u02BC': "'", '\u00E1': 'a' };
  function toId(s) { return toId0(s.replace(/([stdk])\u02B9(?=h)/gi, '$1\u0001')).replace(/\u0001/g, ''); } // P4p
  function toId0(s) {
    return s.replace(/sh|th|dh|(?:ay|aw)(?![aeiou\u0101\u012B\u016B])|[\u0101\u016B\u012B\u1E25\u1E63\u1E0D\u1E6D\u1E93\u02BB\u02BC\u00E1]/gi, function (m) {
      var l = m.toLowerCase(), r = IDM[l];
      return m !== l ? r.charAt(0).toUpperCase() + r.slice(1) : r;
    });
  }
  function lex(L, S) { return S ? L.replace(/'/g, '\u02BC') : toId(L); }

  var CG = { '\u0628': 'b', '\u062A': 't', '\u062B': 'th', '\u062C': 'j', '\u062D': '\u1E25', '\u062E': 'kh', '\u062F': 'd', '\u0630': 'dh', '\u0631': 'r', '\u0632': 'z', '\u0633': 's', '\u0634': 'sh', '\u0635': '\u1E63', '\u0636': '\u1E0D', '\u0637': '\u1E6D', '\u0638': '\u1E93', '\u0639': '\u02BB', '\u063A': 'gh', '\u0641': 'f', '\u0642': 'q', '\u0643': 'k', '\u0644': 'l', '\u0645': 'm', '\u0646': 'n', '\u0647': 'h', '\u0621': "'", '\u0624': "'", '\u0626': "'", '\u064A': 'y', '\u0648': 'w', '\u067E': 'p', '\u0686': 'ch', '\u06A4': 'v', '\u06AF': 'g' };

  // tebakan untuk kata tanpa harakat: hasil ALA-LC huruf kecil. Tidak pernah dianggap pasti.
  function guess(raw) {
    var w = raw.replace(/[\u064B-\u0652\u0670\u0640]/g, ''), pre = '', U = [], i, c, n;
    if (w.length > 3 && /^[\u0627\u0671]\u0644/.test(w)) { pre = 'al-'; w = w.slice(2); }
    n = w.length;
    for (i = 0; i < n; i++) {
      c = w.charAt(i);
      var prev = U.length ? U[U.length - 1] : null, nx = w.charAt(i + 1);
      if (/[\u0627\u0623\u0625\u0671]/.test(c)) {
        if (i === 0) U.push({ k: 'I', s: c === '\u0623' ? 'a' : 'i' });
        else U.push({ k: 'V', s: '\u0101' });
      } else if (c === '\u0622') U.push({ k: 'V', s: '\u0101' });
      else if (c === '\u0649') U.push({ k: 'V', s: '\u00E1' });
      else if (c === '\u0629') U.push({ k: 'E', s: 'ah' });
      else if ((c === '\u064A' || c === '\u0648') && prev && prev.k === 'C') {
        if (c === '\u064A' && nx === '\u0629') { U.push({ k: 'V', s: '\u012B' }); U.push({ k: 'C', s: 'y' }); }
        else U.push({ k: 'V', s: c === '\u064A' ? '\u012B' : '\u016B' });
      } else U.push({ k: 'C', s: CG[c] || c });
    }
    var ncons = 0, ci = 0, out = '', startsI = U.length > 0 && U[0].k === 'I';
    U.forEach(function (u) { if (u.k === 'C') ncons++; });
    for (i = 0; i < U.length; i++) {
      var u = U[i], nu = U[i + 1];
      out += u.s;
      if (u.k !== 'C') continue;
      if (nu && nu.k === 'C' && !((startsI && ci === 0) || (ncons === 4 && ci === 1))) out += 'a';
      ci++;
    }
    return pre + out;
  }

  var PART = { ibn: 1, bin: 1, bint: 1, wa: 1, min: 1, 'f\u012B': 1, fi: 1, '\u02BBal\u00E1': 1, "'ala": 1, 'il\u00E1': 1, ila: 1, '\u02BBan': 1, "'an": 1 };
  var TPART = { wa: 1, fi: 1, 'f\u012B': 1, min: 1, li: 1, lil: 1, bi: 1, ila: 1, 'il\u00E1': 1, ala: 1, 'ala': 1, an: 1, '\u02BBan': 1, '\u02BBala': 1, '\u02BBal\u00E1': 1, '\u02BFan': 1, '\u02BFala': 1, '\u02BFal\u00E1': 1 }; // P4e
  function capTok(s) {
    return s.replace(/^((?:(?:wa|bi|li|lil)-)?(?:al-)?[\u02BB\u02BC']*)([^\s])/, function (m, a, b) { return a + b.toUpperCase(); });
  }
  function other(s) {
    return s.replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x660); })
      .replace(/\u060C/g, ',').replace(/\u061B/g, ';').replace(/\u061F/g, '?');
  }
  function lookup(key, S, dict, mode) {
    var e = dict && dict[key], f = S ? 'alalc' : 'id';
    if (e && typeof e[f] === 'string' && e[f]) return e[f];
    if (mode === 'place' && PLACE[key] !== undefined) return PLACE[key].split('|')[S];
    if (LEX[key] !== undefined) return lex(LEX[key], S);
    return null;
  }

  // convert(text, 'id'|'alalc', {dict, mode:'name'|'title'|'place'}) -> {text, words:[{src,out,how}], guess:[kata Arab]}
  function convert(text, scheme, o) {
    o = o || {};
    var S = scheme === 'alalc' ? 1 : 0, mode = o.mode || 'name', dict = o.dict || {};
    var parts = String(text == null ? '' : text).split(/([\u0621-\u0655\u0670\u0671\u0640]+)/);
    var out = other(parts[0]), words = [], gw = [], tokenNo = 0, i = 1;
    while (i < parts.length) {
      var r = null, cnt = 1, how = '', n, j;
      for (n = 3; n >= 2 && r === null; n--) {
        var ks = [], ok = true;
        for (j = 0; j < n; j++) {
          var idx = i + 2 * j;
          if (idx >= parts.length) { ok = false; break; }
          if (j > 0 && !/^\s+$/.test(parts[idx - 1])) { ok = false; break; }
          ks.push(T.key(parts[idx]));
        }
        if (!ok) continue;
        var v = lookup(ks.join(' '), S, dict, mode);
        if (v !== null) { r = v; cnt = n; how = 'lex'; }
      }
      var seg = parts[i];
      if (r === null) {
        var key = T.key(seg);
        r = lookup(key, S, dict, mode);
        how = 'lex';
        if (r === null && mode !== 'place' && key.length > 2 && key.charAt(0) === '\u0648' && LEX[key.slice(1)] !== undefined) {
          r = S ? 'wa-' + lex(LEX[key.slice(1)], 1) : 'wa ' + lex(LEX[key.slice(1)], 0);
        }
        if (r === null && mode !== 'place' && key.length > 4 && key.indexOf('\u0628\u0627\u0644') === 0 && LEX['\u0627\u0644' + key.slice(3)] !== undefined) {
          r = 'bi-' + lex(LEX['\u0627\u0644' + key.slice(3)], S);
        }
        if (r === null && mode !== 'place' && key.length > 4 && key.indexOf('\u0644\u0644') === 0 && LEX['\u0627\u0644' + key.slice(2)] !== undefined) {
          r = 'lil-' + lex(LEX['\u0627\u0644' + key.slice(2)], S).replace(/^al-/i, '');
        }
        if (r === null && mode !== 'place' && key.length > 4 && key.indexOf('\u0628\u0627\u0644') === 0 && PLACE['\u0627\u0644' + key.slice(3)] !== undefined) { // P4o
          r = 'bi-' + PLACE['\u0627\u0644' + key.slice(3)].split('|')[S];
        }
        if (r === null && mode === 'title' && seg.length > 4 && seg.charAt(0) === '\u0648' && !/[\u064B-\u0652\u0670]/.test(seg)) { // P4o
          var rw = seg.slice(1), rg = guess(rw);
          r = (S ? 'wa-' : 'wa ') + (S ? rg.replace(/'/g, '\u02BC') : toId(rg));
          how = 'guess';
          gw.push(rw);
        }
        if (r === null && /[\u064B-\u0652\u0670]/.test(seg)) {
          r = T.convert(seg, scheme, { dict: {}, noCase: true }).text;
          how = 'rule';
        }
        if (r === null) {
          var g = guess(seg);
          r = S ? g.replace(/'/g, '\u02BC') : toId(g);
          how = 'guess';
          gw.push(seg);
        }
      }
      r = r.split(' ').map(function (t) {
        var first = tokenNo === 0;
        tokenNo++;
        if (mode === 'title') { // P4e
          var tl = t.toLowerCase();
          if (!first && TPART[tl]) return t;
          var c = capTok(t);
          return c.replace(/^((?:[a-z]+-)?)([\u0027\u02BC\u02BB\u02BF\u2019]+)([^\s\u0027\u02BC\u02BB\u02BF\u2019-])/, function (m, p, q, ch) { return p + q + ch.toUpperCase(); });
        }
        return (first || !PART[t.toLowerCase()]) ? capTok(t) : t;
      }).join(' ');
      var srcs = [];
      for (j = 0; j < cnt; j++) srcs.push(parts[i + 2 * j]);
      words.push({ src: srcs.join(' '), out: r, how: how });
      out += r;
      i += 2 * cnt;
      if (i - 1 < parts.length) out += other(parts[i - 1]);
    }
    return { text: out.replace(/\s+/g, ' ').replace(/^ | $/g, ''), words: words, guess: gw };
  }

  function places() {
    var out = [], seen = {};
    [PLACETXT, XL && XL.place].forEach(function (tx) {
      if (!tx) return;
      String(tx).split('\n').forEach(function (ln) {
        ln = ln.replace(/^\s+|\s+$/g, '');
        var i = ln.indexOf('=');
        if (i < 1) return;
        var ar = ln.slice(0, i), v = ln.slice(i + 1).split('|');
        if (seen[ar]) return;
        seen[ar] = 1;
        out.push({ ar: ar, id: v[0], alalc: v[1] || v[0] });
      });
    });
    return out;
  }
    function skb(t) { // P4h: SKB 1987 dari keluaran ALA-LC
    return String(t).replace(/([stdk])\u02B9(?=h)/gi, '$1\u0001')
      .replace(/Th/g, '\u1E60').replace(/th/g, '\u1E61')
      .replace(/Dh/g, '\u017B').replace(/dh/g, '\u017C')
      .replace(/Sh/g, 'Sy').replace(/sh/g, 'sy').replace(/Gh/g, 'G').replace(/gh/g, 'g')
      .replace(/\u0001/g, '');
  }
    function skt(t) { // P4m: SKB dengan ts/dz
    return skb(t).replace(/\u1E60/g, 'Ts').replace(/\u1E61/g, 'ts').replace(/\u017B/g, 'Dz').replace(/\u017C/g, 'dz');
  }
  function convertS(text, scheme, o) {
    if (scheme === 'ar') { return { text: String(text || '').replace(/\s+/g, ' ').trim(), words: [], guess: [] }; } /* P4l */
    var TS = scheme === 'skt'; if (scheme !== 'skb' && !TS) return convert(text, scheme, o);
    var r = convert(text, 'alalc', o);
    r.text = (TS ? skt : skb)(r.text);
    r.words.forEach(function (w) { w.out = (TS ? skt : skb)(w.out); });
    return r;
  }
  var api = { version: 'ZRTL2', convert: convertS, toId: toId, places: places };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ZrTranslit2 = api;
})(typeof window !== 'undefined' ? window : this);
