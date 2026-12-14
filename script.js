// =========================================================================
// 1. SIMULASI MIKROSKOP HIDUP DI LATAR BELAKANG (CANVAS 2D REALISTIS)
// =========================================================================
const canvas = document.getElementById('microscopeCanvas');
const ctx = canvas.getContext('2d');

let width = (canvas.width = window.innerWidth);
let height = (canvas.height = window.innerHeight);

window.addEventListener('resize', () => {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
});

let zoomFactor = 1.0; // Default 400x
let gramFilter = 'normal'; // 'normal' | 'gram-pos' | 'gram-neg'
const mouse = { x: width / 2, y: height / 2, active: false };

window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  mouse.active = true;
});

// Partikel Bakteri Hidup (Kokus, Basil, Spirilum) & Debu Mikroskopis
class Microbe {
  constructor() {
    this.reset(true);
  }

  reset(initial = false) {
    this.x = initial ? Math.random() * width : (Math.random() < 0.5 ? -40 : width + 40);
    this.y = Math.random() * height;
    const types = ['kokus', 'basil', 'spirilum'];
    this.type = types[Math.floor(Math.random() * types.length)];
    this.isGramPos = Math.random() > 0.45;
    this.angle = Math.random() * Math.PI * 2;
    this.speed = 0.25 + Math.random() * 0.55;
    this.wobble = Math.random() * 100;
    this.scale = 0.7 + Math.random() * 0.7;
  }

  update() {
    this.wobble += 0.04;
    this.angle += Math.sin(this.wobble) * 0.018;

    // Interaksi halus menghindari kursor lensa
    if (mouse.active) {
      const dx = this.x - mouse.x;
      const dy = this.y - mouse.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 130 && dist > 1) {
        this.x += (dx / dist) * 0.9;
        this.y += (dy / dist) * 0.9;
      }
    }

    this.x += Math.cos(this.angle) * this.speed * zoomFactor;
    this.y += Math.sin(this.angle) * this.speed * zoomFactor;

    if (this.x < -80 || this.x > width + 80 || this.y < -80 || this.y > height + 80) {
      this.reset(false);
    }
  }

  getColors() {
    if (gramFilter === 'gram-pos') {
      return this.isGramPos
        ? { fill: 'rgba(147, 51, 234, 0.55)', stroke: '#d8b4fe' }
        : { fill: 'rgba(148, 163, 184, 0.18)', stroke: 'rgba(148,163,184,0.35)' };
    }
    if (gramFilter === 'gram-neg') {
      return !this.isGramPos
        ? { fill: 'rgba(244, 114, 182, 0.55)', stroke: '#fbcfe8' }
        : { fill: 'rgba(148, 163, 184, 0.18)', stroke: 'rgba(148,163,184,0.35)' };
    }
    // Mode Alami
    if (this.type === 'kokus') return { fill: 'rgba(168, 85, 247, 0.35)', stroke: '#c084fc' };
    if (this.type === 'basil') return { fill: 'rgba(16, 185, 129, 0.32)', stroke: '#6ee7b7' };
    return { fill: 'rgba(245, 158, 11, 0.32)', stroke: '#fcd34d' };
  }

  draw() {
    const s = this.scale * zoomFactor;
    const colors = this.getColors();

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    ctx.scale(s, s);
    ctx.fillStyle = colors.fill;
    ctx.strokeStyle = colors.stroke;
    ctx.lineWidth = 1.6;

    if (this.type === 'kokus') {
      // Diplokokus / rantai kokus
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.arc(i * 11, Math.sin(this.wobble + i) * 2, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (this.type === 'basil') {
      // Bentuk batang dengan flagelum bergetar
      ctx.beginPath();
      ctx.roundRect(-18, -7, 36, 14, 7);
      ctx.fill();
      ctx.stroke();

      // Flagelum ekor
      ctx.beginPath();
      ctx.moveTo(-18, 0);
      for (let x = 0; x <= 26; x += 4) {
        ctx.lineTo(-18 - x, Math.sin(this.wobble * 2 + x * 0.25) * 4);
      }
      ctx.stroke();
    } else {
      // Bentuk spiral (Spirilum)
      ctx.beginPath();
      for (let x = -22; x <= 22; x += 3) {
        const y = Math.sin(x * 0.25 + this.wobble) * 6;
        if (x === -22) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    ctx.restore();
  }
}

const microbes = Array.from({ length: 42 }, () => new Microbe());

function animateMicroscope() {
  // Efek cairan medium mikroskop
  ctx.fillStyle = '#040b16';
  ctx.fillRect(0, 0, width, height);

  // Cahaya kondensor mikroskop mengikuti kursor secara halus
  const grad = ctx.createRadialGradient(mouse.x, mouse.y, 20, mouse.x, mouse.y, 460);
  grad.addColorStop(0, 'rgba(14, 116, 144, 0.22)');
  grad.addColorStop(0.6, 'rgba(15, 23, 42, 0.08)');
  grad.addColorStop(1, 'rgba(4, 11, 22, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Garis grid mikrometer okuler tipis
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.04)';
  ctx.lineWidth = 1;
  const step = 60 * zoomFactor;
  for (let x = 0; x < width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  microbes.forEach((m) => {
    m.update();
    m.draw();
  });

  requestAnimationFrame(animateMicroscope);
}
animateMicroscope();

// Kontrol Zoom & Pewarnaan Gram
const zoomSlider = document.getElementById('zoomSlider');
const zoomValue = document.getElementById('zoomValue');
zoomSlider.addEventListener('input', (e) => {
  const val = Number(e.target.value);
  zoomValue.textContent = `${val}x`;
  zoomFactor = val / 400;
});

function setGramFilter(mode) {
  gramFilter = mode;
  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.filter === mode);
  });
}

document.querySelectorAll('.filter-btn').forEach((btn) => {
  btn.addEventListener('click', () => setGramFilter(btn.dataset.filter));
});

// =========================================================================
// 2. NAVIGASI CABANG PETA KONSEP
// =========================================================================
document.querySelectorAll('.nav-pill').forEach((pill) => {
  pill.addEventListener('click', () => {
    document.querySelectorAll('.nav-pill').forEach((p) => p.classList.remove('active'));
    pill.classList.add('active');
    const target = pill.dataset.target;

    document.querySelectorAll('.concept-section').forEach((sec) => {
      if (target === 'all' || sec.dataset.category === target) {
        sec.classList.remove('hidden-section');
      } else {
        sec.classList.add('hidden-section');
      }
    });
  });
});

// =========================================================================
// 3. ANATOMI SEL BAKTERI INTERAKTIF & ANIMASI FLAGELUM
// =========================================================================
const organelleData = {
  kapsul: {
    badge: 'Lapisan Terluar',
    title: 'Kapsul',
    func: 'Fungsi Utama: Melindungi sel bakteri dari kekeringan, fagositosis sel imun inang, serta kondisi lingkungan ekstrem.',
    extra: 'Tersusun atas lapisan polisakarida atau polipeptida kental yang meningkatkan virulensi bakteri patogen.'
  },
  dinding: {
    badge: 'Pelindung Struktural',
    title: 'Dinding Sel',
    func: 'Fungsi Utama: Memberi bentuk sel yang tetap dan perlindungan mekanis agar sel tidak pecah akibat tekanan osmotik.',
    extra: 'Tersusun atas peptidoglikan (gabungan protein dan polisakarida) yang menjadi dasar pengelompokan Gram positif dan Gram negatif.'
  },
  membran: {
    badge: 'Regulator Transportasi',
    title: 'Membran Plasma',
    func: 'Fungsi Utama: Mengatur keluar masuknya zat (bersifat selektif permeabel) dan tempat berlangsungnya respirasi seluler.',
    extra: 'Tersusun atas lapisan fosfolipid bilayer dan protein, terletak tepat di sebelah dalam dinding sel.'
  },
  ribosom: {
    badge: 'Pabrik Protein',
    title: 'Ribosom',
    func: 'Fungsi Utama: Tempat berlangsungnya sintesis protein di dalam sitoplasma sel bakteri.',
    extra: 'Ribosom bakteri berukuran 70S (lebih kecil dari sel eukariotik) dan tersebar bebas di dalam sitoplasma.'
  },
  nukleoid: {
    badge: 'Pusat Informasi Genetik',
    title: 'Nukleoid (DNA)',
    func: 'Fungsi Utama: Pengendali seluruh aktivitas sel dan pembawa informasi genetik yang diwariskan.',
    extra: 'Berupa DNA sirkuler untai ganda yang terkonsentrasi di wilayah sitoplasma tanpa dibungkus membran inti (prokariotik).'
  },
  pili: {
    badge: 'Alat Pelekatan & Konjugasi',
    title: 'Pili (Fimbriae)',
    func: 'Fungsi Utama: Alat perlekatan sel bakteri pada permukaan substrat atau sel inang, serta jembatan transfer DNA saat konjugasi.',
    extra: 'Berupa rambut-rambut halus dan pendek yang tumbuh di permukaan luar dinding sel.'
  },
  flagelum: {
    badge: 'Alat Gerak',
    title: 'Flagelum (Bulu Cambuk)',
    func: 'Fungsi Utama: Alat pergerakan (lokomosi) bakteri di lingkungan cair menuju nutrisi atau menjauhi zat beracun.',
    extra: 'Tersusun atas protein flagelin yang berputar seperti baling-baling.'
  }
};

function selectOrganelle(partKey) {
  const data = organelleData[partKey];
  if (!data) return;

  document.querySelectorAll('.org-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.part === partKey);
  });

  document.querySelectorAll('.organelle-group').forEach((g) => {
    g.classList.toggle('highlighted', g.dataset.part === partKey);
  });

  document.querySelector('.inspector-badge').textContent = data.badge;
  document.getElementById('orgTitle').textContent = data.title;
  document.getElementById('orgFunc').innerHTML = `<strong>Fungsi Utama:</strong> ${data.func.replace('Fungsi Utama: ', '')}`;
  document.getElementById('orgExtra').textContent = data.extra;
}

document.querySelectorAll('.org-btn, .organelle-group').forEach((el) => {
  el.addEventListener('click', () => selectOrganelle(el.dataset.part));
});

// Animasi Gelombang Flagelum
let flagellaActive = true;
let flagPhase = 0;
const flagPath = document.getElementById('flagellumPath');
const flagCore = document.getElementById('flagellumCore');
const toggleFlagellaBtn = document.getElementById('toggleFlagellaBtn');

toggleFlagellaBtn.addEventListener('click', () => {
  flagellaActive = !flagellaActive;
  toggleFlagellaBtn.textContent = flagellaActive ? '🌊 Hentikan Gerak Flagelum' : '🌊 Aktifkan Gerak Flagelum';
});

function animateFlagellum() {
  if (flagellaActive) {
    flagPhase += 0.14;
    const y1 = 190 + Math.sin(flagPhase) * 26;
    const y2 = 190 - Math.sin(flagPhase) * 26;
    const y3 = 185 + Math.cos(flagPhase) * 22;
    const d = `M 415 190 Q 475 ${y1}, 520 190 T 605 ${y3}`;
    flagPath.setAttribute('d', d);
    flagCore.setAttribute('d', d);
  }
  requestAnimationFrame(animateFlagellum);
}
animateFlagellum();

// =========================================================================
// 4. SIMULASI TABUNG KEBUTUHAN OKSIGEN (AEROB VS ANAEROB)
// =========================================================================
const tubeDots = document.getElementById('tubeDots');

function renderOxygenTube(mode) {
  tubeDots.innerHTML = '';
  for (let i = 0; i < 24; i++) {
    const dot = document.createElement('span');
    dot.style.position = 'absolute';
    dot.style.width = '6px';
    dot.style.height = '6px';
    dot.style.borderRadius = '50%';
    dot.style.background = mode === 'aerob' ? '#34d399' : '#fbbf24';
    dot.style.boxShadow = `0 0 6px ${mode === 'aerob' ? '#34d399' : '#fbbf24'}`;
    dot.style.left = `${14 + Math.random() * 68}%`;

    // Aerob berkumpul di permukaan atas (kaya O2), Anaerob di dasar (tanpa O2)
    const topPos = mode === 'aerob' ? 14 + Math.random() * 24 : 62 + Math.random() * 26;
    dot.style.top = `${topPos}%`;
    tubeDots.appendChild(dot);
  }
}

document.querySelectorAll('.oxy-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.oxy-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    renderOxygenTube(btn.dataset.oxy);
  });
});
renderOxygenTube('aerob');

// =========================================================================
// 5. ANIMASI REPRODUKSI BAKTERI (PEMBELAHAN BINER & KONJUGASI)
// =========================================================================
const reproCanvas = document.getElementById('reproCanvas');
const rCtx = reproCanvas.getContext('2d');
let reproMode = 'biner';
let reproProgress = 0;

const reproDescriptions = {
  biner:
    '<strong>Pembelahan Biner (Aseksual):</strong> Terjadi pada kondisi lingkungan yang baik. Satu sel induk menggandakan DNA-nya lalu membelah menjadi dua sel anakan yang identik.',
  konjugasi:
    '<strong>Konjugasi (Pertukaran Materi Genetik):</strong> Terjadi melalui pembentukan jembatan sitoplasma (pilus seks) antara dua bakteri untuk mentransfer plasmid DNA, sehingga menambah variasi genetik.'
};

document.querySelectorAll('.repro-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.repro-tab').forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    reproMode = tab.dataset.mode;
    reproProgress = 0;
    document.getElementById('reproDescription').innerHTML = reproDescriptions[reproMode];
  });
});

document.getElementById('replayReproBtn').addEventListener('click', () => {
  reproProgress = 0;
});

function drawBacteriumCell(ctx, x, y, w, h, color, dnaColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, h / 2);
  ctx.fill();
  ctx.stroke();

  // DNA di dalam
  ctx.strokeStyle = dnaColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, Math.min(w, h) * 0.22, 0, Math.PI * 1.7);
  ctx.stroke();
  ctx.restore();
}

function animateRepro() {
  const w = reproCanvas.width;
  const h = reproCanvas.height;
  rCtx.clearRect(0, 0, w, h);

  reproProgress = Math.min(1, reproProgress + 0.0045);
  const t = reproProgress;

  rCtx.font = '600 13px Plus Jakarta Sans';
  rCtx.fillStyle = '#94a3b8';

  if (reproMode === 'biner') {
    if (t < 0.35) {
      // Tahap 1: Pemanjangan sel & replikasi DNA
      const stretch = 130 + (t / 0.35) * 60;
      drawBacteriumCell(rCtx, w / 2, h / 2, stretch, 76, '#ea580c', '#38bdf8');
      rCtx.fillText('Tahap 1: Sel memanjang & DNA bereplikasi', 24, 28);
    } else if (t < 0.7) {
      // Tahap 2: Pelekukan membran & dinding sel (septum)
      const p = (t - 0.35) / 0.35;
      const offset = 45 + p * 35;
      drawBacteriumCell(rCtx, w / 2 - offset, h / 2, 115, 74, '#ea580c', '#38bdf8');
      drawBacteriumCell(rCtx, w / 2 + offset, h / 2, 115, 74, '#ea580c', '#38bdf8');
      rCtx.fillText('Tahap 2: Pembentukan sekat pemisah (septum)', 24, 28);
    } else {
      // Tahap 3: Dua sel anakan identik terpisah
      const p = (t - 0.7) / 0.3;
      const offset = 80 + p * 65;
      drawBacteriumCell(rCtx, w / 2 - offset, h / 2, 115, 74, '#0284c7', '#facc15');
      drawBacteriumCell(rCtx, w / 2 + offset, h / 2, 115, 74, '#0284c7', '#facc15');
      rCtx.fillStyle = '#6ee7b7';
      rCtx.fillText('Tahap 3: Terbentuk 2 sel bakteri anakan yang identik!', 24, 28);
    }
  } else {
    // Mode Konjugasi
    const leftX = w / 2 - 140;
    const rightX = w / 2 + 140;

    // Jembatan sitoplasma tumbuh
    const bridgeProgress = Math.min(1, t / 0.35);
    rCtx.strokeStyle = '#f472b6';
    rCtx.lineWidth = 10;
    rCtx.beginPath();
    rCtx.moveTo(leftX + 55, h / 2);
    rCtx.lineTo(leftX + 55 + 170 * bridgeProgress, h / 2);
    rCtx.stroke();

    drawBacteriumCell(rCtx, leftX, h / 2, 125, 76, '#7e22ce', '#facc15');
    drawBacteriumCell(rCtx, rightX, h / 2, 125, 76, '#0369a1', t > 0.75 ? '#facc15' : '#38bdf8');

    // Transfer plasmid DNA melintasi jembatan
    if (t >= 0.35 && t <= 0.85) {
      const p = (t - 0.35) / 0.5;
      const dnaX = leftX + 55 + 170 * p;
      rCtx.fillStyle = '#facc15';
      rCtx.beginPath();
      rCtx.arc(dnaX, h / 2, 8, 0, Math.PI * 2);
      rCtx.fill();
      rCtx.fillStyle = '#fbcfe8';
      rCtx.fillText('Transfer plasmid DNA melalui jembatan sitoplasma...', 24, 28);
    } else if (t > 0.85) {
      rCtx.fillStyle = '#6ee7b7';
      rCtx.fillText('Konjugasi selesai: Sel resipien memperoleh variasi genetik baru!', 24, 28);
    } else {
      rCtx.fillText('Pembentukan jembatan sitoplasma antar dua bakteri...', 24, 28);
    }
  }

  requestAnimationFrame(animateRepro);
}
animateRepro();

// =========================================================================
// 6. KUIS INTERAKTIF PETA KONSEP BAKTERI
// =========================================================================
const quizQuestions = [
  {
    q: 'Mengapa bakteri dikelompokkan sebagai organisme prokariotik?',
    options: [
      'Memiliki ukuran tubuh lebih dari 100 µm',
      'Tidak memiliki membran inti sel (nukleus sejati)',
      'Dinding selnya tersusun atas selulosa murni',
      'Hanya dapat hidup di lingkungan beroksigen'
    ],
    answer: 1,
    explain: 'Bakteri bersifat prokariotik karena materi genetiknya (nukleoid) tidak dibungkus oleh membran inti.'
  },
  {
    q: 'Bagian struktur bakteri yang berfungsi sebagai tempat sintesis protein adalah...',
    options: ['Kapsul', 'Flagelum', 'Ribosom', 'Pili'],
    answer: 2,
    explain: 'Ribosom merupakan organel kecil di dalam sitoplasma yang berperan langsung dalam sintesis protein.'
  },
  {
    q: 'Pada pewarnaan Gram, bakteri Gram positif akan tampak berwarna...',
    options: ['Merah muda', 'Hijau kebiruan', 'Ungu', 'Kuning keemasan'],
    answer: 2,
    explain: 'Bakteri Gram positif memiliki lapisan peptidoglikan tebal sehingga menyerap dan mempertahankan warna ungu.'
  },
  {
    q: 'Pertukaran materi genetik melalui jembatan sitoplasma antara dua bakteri disebut...',
    options: ['Pembelahan biner', 'Konjugasi', 'Fragmentasi', 'Fermentasi'],
    answer: 1,
    explain: 'Konjugasi adalah reproduksi paraseksual melalui jembatan sitoplasma yang menambah variasi genetik.'
  },
  {
    q: 'Manakah contoh peran menguntungkan bakteri bagi kesuburan tanah?',
    options: [
      'Menyebabkan pembusukan makanan',
      'Fiksasi nitrogen bebas dari udara',
      'Menimbulkan penyakit tuberkulosis',
      'Menyebabkan penyakit layu pada tanaman'
    ],
    answer: 1,
    explain: 'Bakteri pengikat nitrogen (seperti Rhizobium) mampu mengikat nitrogen bebas sehingga menyuburkan tanah.'
  }
];

let currentQ = 0;
const quizModal = document.getElementById('quizModal');
const quizToggleBtn = document.getElementById('quizToggleBtn');
const closeQuizBtn = document.getElementById('closeQuizBtn');
const nextQuestionBtn = document.getElementById('nextQuestionBtn');

function loadQuizQuestion() {
  const item = quizQuestions[currentQ];
  document.getElementById('quizProgress').textContent = `Pertanyaan ${currentQ + 1} dari ${quizQuestions.length}`;
  document.getElementById('quizQuestion').textContent = item.q;
  const optionsDiv = document.getElementById('quizOptions');
  const feedbackDiv = document.getElementById('quizFeedback');

  optionsDiv.innerHTML = '';
  feedbackDiv.classList.add('hidden');
  nextQuestionBtn.classList.add('hidden');

  item.options.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-opt-btn';
    btn.textContent = opt;
    btn.addEventListener('click', () => {
      document.querySelectorAll('.quiz-opt-btn').forEach((b, i) => {
        b.disabled = true;
        if (i === item.answer) b.classList.add('correct');
        else if (i === idx) b.classList.add('wrong');
      });
      feedbackDiv.textContent = (idx === item.answer ? '✅ Tepat! ' : '❌ Kurang tepat. ') + item.explain;
      feedbackDiv.classList.remove('hidden');
      nextQuestionBtn.textContent = currentQ < quizQuestions.length - 1 ? 'Pertanyaan Berikutnya →' : 'Selesai & Ulangi Kuis';
      nextQuestionBtn.classList.remove('hidden');
    });
    optionsDiv.appendChild(btn);
  });
}

quizToggleBtn.addEventListener('click', () => {
  currentQ = 0;
  loadQuizQuestion();
  quizModal.classList.remove('hidden');
});

closeQuizBtn.addEventListener('click', () => quizModal.classList.add('hidden'));

nextQuestionBtn.addEventListener('click', () => {
  if (currentQ < quizQuestions.length - 1) {
    currentQ++;
    loadQuizQuestion();
  } else {
    currentQ = 0;
    loadQuizQuestion();
  }
});
