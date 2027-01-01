/* Orbit data mengelilingi foto profil (pengganti robot). */
(function () {
  var PHOTO_SELECTORS = [
    '.frame', '.hero-photo', '.hero-img', '.profile-photo', '.avatar',
    '.hero img', '#home img', 'header img'
  ];
  var NS = 'http://www.w3.org/2000/svg';
  var TH1 = -40, TH2 = -145, T_END = 9000;

  function findPhoto() {
    var i, el;
    for (i = 0; i < PHOTO_SELECTORS.length; i++) {
      el = document.querySelector(PHOTO_SELECTORS[i]);
      if (el) return el;
    }
    var all = document.querySelectorAll('img, div, figure');
    var best = null, bestSize = 0;
    for (i = 0; i < all.length; i++) {
      var n = all[i];
      if (n.closest('nav')) continue;
      var rc = n.getBoundingClientRect();
      var ratio = rc.width / (rc.height || 1);
      if (rc.width < 150 || rc.width > 600 || ratio < 0.85 || ratio > 1.18) continue;
      if (rc.top > window.innerHeight + window.scrollY) continue;
      var br = getComputedStyle(n).borderRadius;
      if (br.indexOf('50%') === -1 && parseFloat(br) < rc.width / 2 - 2) continue;
      if (rc.width > bestSize) { best = n; bestSize = rc.width; }
    }
    return best;
  }

  function start() {
    var photo = findPhoto();
    if (!photo) return;
    if (photo.tagName === 'IMG' && photo.parentElement && getComputedStyle(photo.parentElement).overflow !== 'visible') {
      photo = photo.parentElement;
    }
    var parent = photo.parentElement;
    if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative';

    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:3';
    var labels = [];
    svg.innerHTML = '<circle fill="none" stroke="#35e0ff" stroke-opacity=".7" stroke-width="2" stroke-dasharray="4 10"/>' +
      labels.map(function (l) {
        return '<g><rect x="-30" y="-12" width="60" height="24" rx="12" fill="' + l[1] + '"/>' +
          '<text y="4" text-anchor="middle" font-size="12" fill="#fff" font-family="sans-serif">' + l[0] + '</text></g>';
      }).join('');
    parent.appendChild(svg);

    var ring = svg.querySelector('circle'), tags = svg.querySelectorAll('g');
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function frame(ts) {
      var pr = parent.getBoundingClientRect(), r = photo.getBoundingClientRect();
      var cx = r.left - pr.left + r.width / 2, cy = r.top - pr.top + r.height / 2;
      var R = Math.min(r.width, r.height) / 2 + 16;
      var t = still ? 0 : ts / 1000;
      ring.setAttribute('cx', cx);
      ring.setAttribute('cy', cy);
      ring.setAttribute('r', R);
      ring.setAttribute('stroke-dashoffset', -t * 20);
      for (var i = 0; i < tags.length; i++) {
        var a = t * 0.4 + i * 2 * Math.PI / 3 - Math.PI / 2;
        tags[i].setAttribute('transform', 'translate(' + (cx + R * Math.cos(a)) + ' ' + (cy + R * Math.sin(a)) + ')');
      }
      if (!still) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  if (document.readyState === 'complete') setTimeout(start, 500);
  else window.addEventListener('load', function () { setTimeout(start, 500); });
})();

/* Efek pemindaian pada kotak "person · human verified" */
(function () {
  function scan() {
    var box = document.querySelector('.bbox');
    if (!box || !box.animate) return;
    if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
    function add(css) {
      var d = document.createElement('div');
      d.style.cssText = 'position:absolute;pointer-events:none;z-index:4;' + css;
      box.appendChild(d);
      return d;
    }
    function done() {
      add('inset:0;border:3px solid #3dff9a;box-shadow:0 0 24px #3dff9a')
        .animate([{ opacity: 1 }, { opacity: 0 }, { opacity: 1 }], { duration: 400, iterations: 4 });
      var t = add('left:50%;bottom:8px;transform:translateX(-50%);white-space:nowrap;background:#3dff9a;color:#03140b;font:700 14px sans-serif;padding:6px 14px;border-radius:4px');
      t.textContent = '✓ Successfully Approved';
      t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1600, easing: 'steps(8)' });
    }
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return done();
    var line = add('left:0;width:100%;height:3px;top:0;background:#35e0ff;box-shadow:0 0 16px 6px rgba(53,224,255,.6)');
    line.animate([{ top: '0%' }, { top: '100%' }], { duration: 1300, iterations: 3, direction: 'alternate', easing: 'ease-in-out' })
      .onfinish = function () { line.remove(); done(); };
  }
  if (document.readyState === 'complete') setTimeout(scan, 800);
  else window.addEventListener('load', function () { setTimeout(scan, 800); });
})();

/* Chat "Ask me about my boss" pada robot kiri atas */
(function () {
  var A = [ // [pola, jawaban Indonesia, jawaban Inggris]; urutan menentukan prioritas
    [/^\s*(hi|hai|halo|hello|hey)[\s!.,?]*$/, 'Hi! 👋', 'Hi! 👋'],
    [/\b(aku|saya) (juga )?baik\b|^\s*baik( juga| saja)?[\s!.,]*$|i'?m (also |doing )?(good|fine)\b/, 'Aku senang mendengarnya. 😊', 'I\'m glad to hear that. 😊'],
    [/kabar|how are you|how are u/, 'Aku baik, bagaimana denganmu?', 'I\'m good, how about you?'],
    [/ex[- ]?v ?(1|!)/, 'Ya, itu proyek asisten AI pertama bos saya. Dia memakai 3 AI sebagai otaknya dan sedang dikembangkan dengan kepala dan tubuh kecil untuk berada di samping komputernya. Mungkin selesai dalam 1 bulan atau lebih.', 'Yes, it was my boss\'s first AI assistant project. It uses 3 AIs as its brain and is being developed with a small head and body to sit beside his computer. It may be finished in a month or more.'],
    [/nama ?(mu|kamu)\b|siapa (kamu|dirimu)|your name|who are you|ex[- ]?v ?2/, 'Aku EX-V2, model ke-2 yang dibuat tanpa API.', 'I am EX-V2, the second model, built without an API.'],
    [/github|git hub/, 'GitHub bos saya: github.com/Atmansyah', 'My boss\'s GitHub: github.com/Atmansyah'],
    [/\bgay\b|homo/, 'Bos saya laki-laki sejati yang tampan.', 'My boss is a true gentleman, and a handsome one.'],
    [/tampan|ganteng|cakep|handsome|good.?looking/, 'Kalau saya bukan AI, saya sudah berkencan dengannya. 😄', 'If I weren\'t an AI, I would already be dating him. 😄'],
    [/kelamin|gender|laki|pria|cowok|cewek|wanita|perempuan|\bmale\b|female|\bsex\b|\ba man\b/, 'Bos saya laki-laki sejati.', 'My boss is a true gentleman.'],
    [/umur|usia|how old|\bage\b/, 'Umur hanyalah sebuah angka.', 'Age is just a number.'],
    [/lahir|birth/, 'Untuk itu, silakan tanyakan langsung kepada beliau ya.', 'Please ask him directly about that.'],
    [/kontak|hubungi|email|linkedin|contact|reach|hire|telepon|nomor|phone|whatsapp|\bwa\b/, 'Hubungi beliau lewat email gjkt.1712@gmail.com atau LinkedIn: linkedin.com/in/atmansyah-lubis-669543173', 'Email gjkt.1712@gmail.com or LinkedIn: linkedin.com/in/atmansyah-lubis-669543173'],
    [/tinggal|domisili|alamat|lokasi|live|located|location|remote/, 'Beliau tinggal di Bekasi, Jawa Barat, dan terbuka untuk kerja remote.', 'He lives in Bekasi, West Java, Indonesia, and is open to remote work.'],
    [/lulus|kuliah|kampus|pendidikan|jurusan|universitas|sarjana|education|degree|universit|stud/, 'Bos saya sarjana Akuntansi dari Universitas Gunadarma.', 'My boss has a B.Sc. in Accounting from Gunadarma University.'],
    [/skill|keahlian|kemampuan|keterampilan|bisa apa|good at/, 'Anotasi gambar dan video, review video egocentric, 3D bounding box, anotasi LiDAR dan floor plan, motion capture robotik, serta evaluasi respons AI.', 'Image and video annotation, egocentric video review, 3D bounding boxes, LiDAR and floor plan annotation, robotic motion capture, and AI response evaluation.'],
    [/bahasa|language|speak/, 'Bahasa Indonesia (penutur asli). Bahasa Inggris: membaca dan menulis tingkat advanced, berbicara upper-intermediate.', 'Indonesian (native). English: advanced reading and writing, upper-intermediate speaking.'],
    [/kerja|pengalaman|riwayat|karir|work|experience|job|career/, 'Beliau mengerjakan proyek data AI (anotasi video, LiDAR, floor plan, motion capture, review video egocentric). Sebelumnya di operasional gudang, termasuk Warehouse Supervisor (PT Sundaya Indonesia, PT Makanan Sehat Nusantara).', 'He works on AI data projects (video, LiDAR, floor plan, motion capture, egocentric video review). Before that he worked in warehouse operations, including as Warehouse Supervisor (PT Sundaya Indonesia, PT Makanan Sehat Nusantara).'],
    [/cerita|tentang|profil|ringkas|rangkum|perkenalkan|about|tell me|summar|profile|introduce|who is|who's|siapa (bos|boss|dia|beliau)/, 'Bos saya Atmansyah Lubis, AI Data Annotator, AI Trainer, dan Data Evaluator asal Bekasi. Beliau berpengalaman dalam anotasi video, review konten visual, 3D bounding box, data motion capture robotik, dan evaluasi respons AI, termasuk sebagai Subject Matter Expert bidang Supply Chain & Procurement. Beliau juga punya pengalaman 12 tahun di gudang dan logistik (2008-2020), lulusan S1 Akuntansi Universitas Gunadarma, teliti, dan terbuka untuk kerja remote.', 'My boss is Atmansyah Lubis, an AI Data Annotator, AI Trainer and Data Evaluator from Bekasi, Indonesia. He has experience in video annotation, visual content review, 3D bounding boxes, robotic motion capture data and AI response evaluation, including work as a Supply Chain & Procurement Subject Matter Expert. He also has 12 years in warehousing and logistics (2008-2020), holds an Accounting degree from Gunadarma University, is detail-oriented and is open to remote work.'],
    [/nama|name|siapa|who/, 'Nama bos saya Atmansyah Lubis.', 'My boss is Atmansyah Lubis.']
  ];
  function answer(q) {
    q = q.toLowerCase();
    var id = /\b(apa|siapa|mana|kapan|berapa|bagaimana|gimana|bos|bosmu|mu|kamu|nya|beliau|dia|di|dari|yang|yg|bisa|saya|tanggal|tgl|lahir|tinggal|lulusan|kuliah|kampus|riwayat|kerja|pengalaman|pekerjaan|keahlian|bahasa|nama|hubungi|kontak|alamat|umur|usia|pendidikan|jurusan|halo|ceritakan|cerita|tentang|profil|ringkasan|rangkuman|perkenalkan|apakah|jenis|kelamin|tampan|ganteng|umurnya|github|kabar|baik|juga|namamu|kabarmu|aku|ada|itu)\b|nya\b/;
    var en = id.test(q) ? 1 : 2;
    for (var i = 0; i < A.length; i++) if (A[i][0].test(q)) return A[i][en];
    return en === 2 ? 'Sorry, I don\'t know that yet. Please ask my boss directly.' : 'Maaf, saya belum tahu. Silakan tanyakan langsung kepada bos saya.';
  }
  function el(tag, css, text, parent) {
    var e = document.createElement(tag);
    e.style.cssText = css;
    if (text) e.textContent = text;
    parent.appendChild(e);
    return e;
  }
  function init() {
    var logo = document.querySelector('.robot-logo');
    if (!logo) return;
    el('span', 'margin-left:8px;font-size:12px;color:#35e0ff;white-space:nowrap', 'Ask me about my boss', logo);
    var box = el('div', 'display:none;position:fixed;left:12px;top:84px;width:min(360px,calc(100vw - 24px));z-index:9999;background:#0b0d2a;color:#fff;border:1px solid #ff6b81;border-radius:16px;padding:12px;box-sizing:border-box;font:14px sans-serif', '', document.body);
    var head = el('div', 'display:flex;justify-content:space-between;align-items:center;font-weight:700', '', box);
    el('span', '', '🤖 Robot Assistant', head);
    var x = el('button', 'background:none;border:0;color:#fff;font-size:20px;cursor:pointer', '×', head);
    var log = el('div', 'height:min(280px,45vh);overflow-y:auto;overflow-wrap:anywhere;margin:8px 0', '', box);
    var row = el('div', 'display:flex;gap:6px', '', box);
    var input = el('input', 'flex:1;min-width:0;padding:8px;border-radius:8px;border:0', '', row);
    input.placeholder = 'Tulis pertanyaan / Ask...';
    var btn = el('button', 'padding:8px 12px;border-radius:8px;border:0;background:#ff3d68;color:#fff;cursor:pointer', 'Kirim', row);
    function say(t, me) {
      el('div', 'padding:8px 10px;border-radius:12px;margin:6px 0;width:fit-content;max-width:85%;background:' + (me ? '#d824c4;margin-left:auto' : '#1c1e3a'), t, log);
      log.scrollTop = log.scrollHeight;
    }
    function send() {
      var q = input.value.trim();
      if (!q) return;
      say(q, true);
      input.value = '';
      setTimeout(function () { say(answer(q)); }, 400);
    }
    say('Halo! Tanya saya tentang bos saya. / Ask me about my boss.');
    btn.onclick = send;
    input.onkeydown = function (e) { if (e.key === 'Enter') send(); };
    x.onclick = function () { box.style.display = 'none'; };
    logo.addEventListener('click', function (e) {
      e.preventDefault();
      box.style.display = box.style.display === 'none' ? 'block' : 'none';
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
