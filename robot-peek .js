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
    [/nama ?(mu|kamu)\b|siapa (kamu|dirimu)|your name|who are you|ex[- ]?v ?2/, 'Aku EX-V2, model ke-2 yang dibuat tanpa API.', 'I am EX-V2, the second model, built without an API.'],
    [/github|git hub/, 'GitHub bos saya: github.com/Atmansyah', 'My boss\'s GitHub: github.com/Atmansyah'],
    [/\bgay\b|homo/, 'Bos saya laki-laki sejati yang tampan.', 'My boss is a true gentleman, and a handsome one.'],
    [/tampan|ganteng|cakep|handsome|good.?looking/, 'Kalau saya bukan AI, saya sudah berkencan dengannya. 😄', 'If I weren\'t an AI, I would already be dating him. 😄'],
    [/kelamin|gender|laki|pria|cowok|cewek|wanita|perempuan|\bmale\b|female|\bsex\b|\ba man\b/, 'Bos saya laki-laki sejati.', 'My boss is a true gentleman.'],
    [/umur|usia|how old|\bage\b/, 'Umur hanyalah sebuah angka.', 'Age is just a number.'],
    [/lahir|birth/, 'Untuk itu, silakan tanyakan langsung kepada beliau ya.', 'Please ask him directly about that.'],
    [/one sentence|satu kalimat/, "Bos saya Atmansyah Lubis, AI Data Annotator & Video Quality Reviewer asal Indonesia yang antusias pada AI, computer vision, dan robotika.", "My boss, Atmansyah Lubis, is an Indonesian AI Data Annotator & Video Quality Reviewer passionate about AI, computer vision and robotics."],
    [/why (should|hire)|(kenapa|mengapa).*(rekrut|pilih|mempekerjakan)/, "Beliau berpengalaman langsung dalam anotasi data AI, review kualitas video, dan evaluasi visual. Teliti, mudah beradaptasi, dan terbiasa bekerja dengan pedoman terstruktur.", "He has hands-on experience in AI data annotation, video quality review and visual evaluation. He is detail-oriented, adaptable and used to structured guidelines."],
    [/differen|membedakan|kelebihan/, "Beliau memadukan pengalaman proyek data AI dengan rasa ingin tahu, kemampuan beradaptasi, dan minat kuat pada cara kerja sistem AI.", "He combines practical AI data experience with curiosity, adaptability and a strong interest in how AI systems work."],
    [/(why|kenapa|mengapa).*porto?folio/, "Untuk menampilkan pengalaman, keahlian, proyek, dan kecintaannya pada AI.", "To showcase his experience, skills, projects and passion for AI."],
    [/porto?folio/, "Ada, Anda sedang melihatnya. Silakan jelajahi pengalaman, keahlian, dan proyeknya.", "Yes, you are viewing it now. Explore his experience, skills and projects."],
    [/ambition|ambisi|cita-cita/, "Menjadi profesional AI yang makin terampil dan ikut membangun sistem AI yang lebih andal.", "To become an ever more skilled AI professional and help build more reliable AI systems."],
    [/long.?term goal|\bgoals?\b|tujuan/, "Berkembang di industri AI, terutama operasi data AI, computer vision, evaluasi AI, dan robotika cerdas.", "To grow in the AI industry, especially AI data operations, computer vision, AI evaluation and intelligent robotics."],
    [/long.?term|jangka panjang/, "Ya, beliau menghargai proyek stabil tempat ia bisa berkontribusi konsisten dan terus berkembang.", "Yes, he values stable projects where he can contribute consistently and keep growing."],
    [/motivat|motivasi/, "Belajar, pertumbuhan profesional, inovasi teknologi, dan berkontribusi pada pengembangan AI.", "Learning, professional growth, innovation and contributing to AI development."],
    [/challeng|difficult|sulit|tantangan/, "Memahami kebutuhan, mempelajari pedoman, mengenali potensi masalah, lalu mengejar hasil yang akurat.", "He understands the requirements, studies the guidelines, spots potential problems and works toward accurate results."],
    [/care about|peduli/, "Ya. Akurasi, konsistensi, dan ketelitian adalah bagian penting dari cara kerjanya.", "Yes. Accuracy, consistency and attention to detail matter to him."],
    [/program|coding|ngoding/, "Beliau sedang aktif belajar dan mengasah pemrograman praktis lewat proyek AI pribadinya.", "He is actively building practical programming skills through his personal AI projects."],
    [/learn|belajar/, "Tentu. Beliau senang mencoba alat dan alur kerja baru serta meningkatkan kemampuan teknisnya.", "Definitely. He enjoys new tools and workflows and improving his technical skills."],
    [/locally|secara lokal|offline|local command/, "Ya. Salah satu prinsip utama EX-V1 adalah mengutamakan perintah lokal, sehingga fungsi penting komputer bisa jalan tanpa layanan AI eksternal.", "Yes. EX-V1 prioritizes local commands so essential computer functions work without external AI services."],
    [/own ai|personal.*project|proyek.*(sendiri|pribadi)/, "Ya, beliau sedang mengembangkan asisten AI pribadi bernama EX-V1.", "Yes, he is developing a personal AI assistant called EX-V1."],
    [/ex[- ]?v ?(1|!)/, "EX-V1 adalah proyek asisten AI pertama bos saya: menggabungkan interaksi suara, perintah komputer lokal, dan percakapan berbasis 3 AI sebagai otaknya. Kepala dan tubuh kecil untuk di samping komputernya masih dikembangkan.", "EX-V1 is my boss's first AI assistant project, combining voice interaction, local computer commands and conversations powered by 3 AIs. A small head and body to sit beside his computer is still in development."],
    [/motion capture|mocap/, "Ya, beliau mengevaluasi data motion capture robotik melalui Sovrano AI.", "Yes, he has evaluated robotic motion capture data through Sovrano AI."],
    [/robot/, "Ya. Beliau tertarik menggabungkan asisten AI dengan robot fisik dan mendalami interaksi manusia-robot.", "Yes. He is interested in combining AI assistants with physical robots and exploring human-robot interaction."],
    [/(what is|apa itu|dimaksud).*egocentric/, "Anotasi video egocentric adalah menganalisis dan melabeli video sudut pandang orang pertama agar AI memahami aktivitas dan lingkungan manusia.", "It means analyzing and labeling first-person video so AI can understand human activities and environments."],
    [/current|saat ini|sekarang/, "Saat ini beliau Egocentric Video Quality Reviewer: meninjau video sudut pandang orang pertama sesuai standar kualitas.", "He is currently an Egocentric Video Quality Reviewer, checking first-person video against quality standards."],
    [/startup/, "Ya, beliau terbuka untuk startup AI, perusahaan teknologi mapan, maupun lembaga riset.", "Yes, he is open to AI startups, established tech companies and research organizations."],
    [/contribut|kontribusi/, "Anotasi data, penjaminan mutu visual, evaluasi video, pelabelan data terstruktur, dan alur kerja pelatihan AI.", "Data annotation, visual QA, video evaluation, structured labeling and AI training workflows."],
    [/which.*compan|compan.*worked|perusahaan/, "CNTXT, Outlier, DataForce, Kaya Community by Chemin, dan Sovrano AI.", "CNTXT, Outlier, DataForce, Kaya Community by Chemin and Sovrano AI."],
    [/lidar/, "Ya, beliau ikut proyek LiDAR PCAT melalui Kaya Community.", "Yes, he joined a LiDAR PCAT project through Kaya Community."],
    [/polygon|poligon/, "Ya, pelabelan poligon pada jendela, pintu, dan dinding menggunakan Labelbox.", "Yes, polygon labeling of windows, doors and walls in Labelbox."],
    [/error|mistake|kesalahan/, "Bisa. Beliau terbiasa menemukan inkonsistensi visual, kamera terhalang, setup yang salah, dan masalah video lainnya.", "Yes. He identifies visual inconsistencies, camera obstructions, incorrect setups and other video issues."],
    [/quality control|video quality|kontrol kualitas|review video/, "Ya. Beliau meninjau video egocentric, menemukan masalah kualitas visual, dan memeriksa kepatuhan pada pedoman proyek.", "Yes. He reviews egocentric videos, finds visual quality issues and checks guideline compliance."],
    [/computer vision|visi komputer/, "Ya: anotasi visual, pelabelan poligon, tugas LiDAR, dan evaluasi kualitas video.", "Yes: visual annotation, polygon labeling, LiDAR tasks and video quality evaluation."],
    [/\btools?\b|\balat\b|labelbox|encord|platform/, "Beliau berpengalaman memakai platform seperti Labelbox dan Encord.", "He has experience with platforms such as Labelbox and Encord."],
    [/workflow|alur kerja/, "Ya. Beliau memahami pentingnya label akurat, evaluasi konsisten, pedoman rinci, dan standar kualitas.", "Yes. He understands accurate labeling, consistent evaluation, detailed guidelines and quality standards."],
    [/independen|mandiri/, "Bisa. Beliau nyaman bekerja mandiri, mengelola tugas, mengikuti instruksi, dan memenuhi tenggat.", "Yes. He works independently, manages tasks, follows instructions and meets deadlines."],
    [/repetit|berulang/, "Bisa. Konsistensi, kesabaran, dan ketelitian penting untuk proyek data AI skala besar.", "Yes. He knows consistency, patience and attention to detail are essential in large-scale AI data projects."],
    [/outside|di luar ai|warehouse|gudang/, "Ya: supervisi gudang, manajemen inventaris, stock opname, dan administrasi operasional.", "Yes: warehouse supervision, inventory management, stock opname and administrative operations."],
    [/internati?onal|internasional|luar negeri/, "Tentu. Beliau menyambut kolaborasi dengan perusahaan AI dan tim riset internasional.", "Absolutely. He welcomes work with international AI companies and research teams."],
    [/remote|jarak jauh/, "Ya, beliau tertarik pada peluang remote dan berbasis di Indonesia.", "Yes, he is interested in remote work and is based in Indonesia."],
    [/flexib|fleksib|time.?zone|zona waktu|jadwal/, "Ya, beliau terbuka untuk jam kerja fleksibel dan zona waktu berbeda.", "Yes, he is open to flexible arrangements and different time zones."],
    [/freelanc|pekerja lepas/, "Ya, beliau freelancer dan menerima kolaborasi terkait AI yang sesuai.", "Yes, he is a freelancer and welcomes suitable AI collaborations."],
    [/looking for|dicari|mencari|jenis proyek/, "Anotasi data AI, pelatihan AI, evaluasi video, computer vision, evaluasi suara, dan proyek mutu data terkait.", "AI data annotation, AI training, video evaluation, computer vision, speech evaluation and data quality projects."],
    [/interest|minat|tertarik/, "Tentu. Beliau antusias pada pelatihan AI, computer vision, robotika, dan sistem AI cerdas.", "Absolutely. He is passionate about AI training, computer vision, robotics and intelligent AI systems."],
    [/(experience|pengalaman).*(annotation|anotasi)/, "Ya, beliau sudah mengikuti beberapa proyek anotasi, evaluasi, dan penjaminan mutu data AI.", "Yes, he has joined several AI data annotation, evaluation and QA projects."],
    [/title|jabatan/, "AI Data Annotator & Video Quality Reviewer.", "AI Data Annotator & Video Quality Reviewer."],
    [/what does he do|kerjanya apa|pekerjaan(nya)?\b|apa yang (dia )?(kerjakan|lakukan)/, "Beliau mengerjakan anotasi data AI, review kualitas video, computer vision, dan proyek pelatihan AI.", "He works in AI data annotation, video quality review, computer vision and AI training projects."],
    [/where.*from|asal|dari mana/, "Beliau dari Bekasi, Jawa Barat, Indonesia.", "He is from Bekasi, West Java, Indonesia."],
    [/kontak|hubungi|email|linkedin|contact|reach|hire|telepon|nomor|phone|whatsapp|\bwa\b/, 'Hubungi beliau lewat email gjkt.1712@gmail.com atau LinkedIn: linkedin.com/in/atmansyah-lubis-669543173', 'Email gjkt.1712@gmail.com or LinkedIn: linkedin.com/in/atmansyah-lubis-669543173'],
    [/tinggal|domisili|alamat|lokasi|live|located|location|remote/, 'Beliau tinggal di Bekasi, Jawa Barat, dan terbuka untuk kerja remote.', 'He lives in Bekasi, West Java, Indonesia, and is open to remote work.'],
    [/lulus|kuliah|kampus|pendidikan|jurusan|universitas|sarjana|education|degree|universit|stud/, 'Bos saya sarjana Akuntansi dari Universitas Gunadarma.', 'My boss has a B.Sc. in Accounting from Gunadarma University.'],
    [/skill|keahlian|kemampuan|keterampilan|bisa apa|good at/, 'Anotasi gambar dan video, review video egocentric, 3D bounding box, anotasi LiDAR dan floor plan, motion capture robotik, serta evaluasi respons AI.', 'Image and video annotation, egocentric video review, 3D bounding boxes, LiDAR and floor plan annotation, robotic motion capture, and AI response evaluation.'],
    [/bahasa|language|speak|english|inggris/, 'Bahasa Indonesia (penutur asli). Bahasa Inggris: membaca dan menulis tingkat advanced, berbicara upper-intermediate.', 'Indonesian (native). English: advanced reading and writing, upper-intermediate speaking.'],
    [/kerja|pengalaman|riwayat|karir|work|experience|job|career/, 'Beliau mengerjakan proyek data AI (anotasi video, LiDAR, floor plan, motion capture, review video egocentric). Sebelumnya di operasional gudang, termasuk Warehouse Supervisor (PT Sundaya Indonesia, PT Makanan Sehat Nusantara).', 'He works on AI data projects (video, LiDAR, floor plan, motion capture, egocentric video review). Before that he worked in warehouse operations, including as Warehouse Supervisor (PT Sundaya Indonesia, PT Makanan Sehat Nusantara).'],
    [/cerita|tentang|profil|ringkas|rangkum|perkenalkan|about|tell me|summar|profile|introduce|who is|who's|siapa (bos|boss|dia|beliau)/, 'Bos saya Atmansyah Lubis, AI Data Annotator & Video Quality Reviewer asal Bekasi. Beliau berpengalaman dalam anotasi video, review konten visual, 3D bounding box, data motion capture robotik, dan evaluasi respons AI, termasuk sebagai Subject Matter Expert bidang Supply Chain & Procurement. Beliau juga punya pengalaman 12 tahun di gudang dan logistik (2008-2020), lulusan S1 Akuntansi Universitas Gunadarma, teliti, dan terbuka untuk kerja remote.', 'My boss is Atmansyah Lubis, an AI Data Annotator & Video Quality Reviewer from Bekasi, Indonesia. He has experience in video annotation, visual content review, 3D bounding boxes, robotic motion capture data and AI response evaluation, including work as a Supply Chain & Procurement Subject Matter Expert. He also has 12 years in warehousing and logistics (2008-2020), holds an Accounting degree from Gunadarma University, is detail-oriented and is open to remote work.'],
    [/nama|name|siapa|who/, 'Nama bos saya Atmansyah Lubis.', 'My boss is Atmansyah Lubis.']
  ];
  function answer(q) {
    q = q.toLowerCase();
    var id = /\b(apa|siapa|mana|kapan|berapa|bagaimana|gimana|bos|bosmu|mu|kamu|nya|beliau|dia|di|dari|yang|yg|bisa|saya|tanggal|tgl|lahir|tinggal|lulusan|kuliah|kampus|riwayat|kerja|pengalaman|pekerjaan|keahlian|bahasa|nama|hubungi|kontak|alamat|umur|usia|pendidikan|jurusan|halo|ceritakan|cerita|tentang|profil|ringkasan|rangkuman|perkenalkan|apakah|jenis|kelamin|tampan|ganteng|umurnya|github|kabar|pernah|tertarik|mengerjakan|sudah|bagaimana|siapa|dimana|kamu|bekerja|punyakah|bisakah|adakah|yang|dengan|untuk|dari|mana|ceritakan|bisakah|kenapa|mengapa|apakah|beliau|punya|proyek|perusahaan|jabatan|minat|satu|baik|juga|namamu|kabarmu|aku|ada|itu)\b|nya\b/;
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
    say('Hello! I\'m Atma\'s AI assistant. Feel free to ask me anything about his experience, skills, projects, or professional background...');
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
