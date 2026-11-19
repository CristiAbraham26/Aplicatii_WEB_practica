const canvas = document.getElementById('geoCanvas');
const ctx = canvas.getContext('2d');

let state = {
  lesson: 'angles', // 'angles' | 'lines' | 'congruence'
  step: 'explore',  // 'explore' | 'challenge' | 'assessment'
  pts: [],
  dragging: null,
  challengeIdx: 0,
  solved: { angles: new Set(), lines: new Set(), congruence: new Set() },
  layers: {
    anglesVal: true,
    sidesVal: false,
    extAngle: true,
    altitudes: true,
    medians: false,
    bisectors: false,
    circum: false
  }
};

const LESSONS = {
  angles: {
    title: "Lecția 1: Suma unghiurilor și unghiul exterior al triunghiului",
    hint: "Trage de vârfurile A, B sau C. Observă suma unghiurilor interioare și relația cu unghiul exterior în C.",
    challenges: [
      {
        text: "Formează un triunghi DREPTUNGHIC (unul dintre unghiuri să fie între 88° și 92°).",
        check: (m) => (m.A >= 88 && m.A <= 92) || (m.B >= 88 && m.B <= 92) || (m.C >= 88 && m.C <= 92)
      },
      {
        text: "Construiește un triunghi OBTUZUNGHIC în A (m(∢A) ≥ 110°).",
        check: (m) => m.A >= 110
      },
      {
        text: "Activează stratul „Unghi exterior în C” și verifică faptul că măsura lui este egală cu m(∢A) + m(∢B) ≥ 130°.",
        check: (m) => state.layers.extAngle && (m.A + m.B) >= 130
      }
    ],
    quiz: [
      {
        q: "1. Care este suma măsurilor unghiurilor interioare ale oricărui triunghi?",
        opts: ["90°", "180°", "360°"],
        correct: 1
      },
      {
        q: "2. Măsura unui unghi exterior al unui triunghi este egală cu:",
        opts: [
          "Suma măsurilor celor două unghiuri interioare neadiacente lui",
          "Diferența laturilor opuse",
          "Dublul unghiului interior adiacent"
        ],
        correct: 0
      },
      {
        q: "3. Poate un triunghi să aibă două unghiuri obtuze?",
        opts: ["Da, dacă are laturi foarte lungi", "Nu, deoarece suma lor ar depăși 180°", "Doar dacă este isoscel"],
        correct: 1
      }
    ]
  },
  lines: {
    title: "Lecția 2: Linii importante în triunghi și punctele lor de concurență",
    hint: "Activează pe rând Înălțimile (H), Medianele (G), Bisectoarele (I) și Mediatoarele (O).",
    challenges: [
      {
        text: "Activează „Înălțimi & Ortocentru (H)” și deformează triunghiul astfel încât H să iasă ÎN EXTERIORUL triunghiului.",
        check: (m) => state.layers.altitudes && (m.A > 94 || m.B > 94 || m.C > 94)
      },
      {
        text: "Activează „Mediane & Centrul de greutate (G)” și observă că G rămâne mereu în interior, chiar și când triunghiul e obtuzunghic.",
        check: (m) => state.layers.medians && (m.A > 94 || m.B > 94 || m.C > 94)
      },
      {
        text: "Activează simultan „Bisectoare & Cerc înscris (I)” și „Mediatoare & Cerc circumscris (O)” și apropie triunghiul de forma echilaterală (toate unghiurile 56°–64°).",
        check: (m) => state.layers.bisectors && state.layers.circum && m.A >= 56 && m.A <= 64 && m.B >= 56 && m.B <= 64
      }
    ],
    quiz: [
      {
        q: "1. Punctul de intersecție al înălțimilor unui triunghi se notează cu H și se numește:",
        opts: ["Centru de greutate", "Ortocentrul triunghiului", "Centrul cercului înscris"],
        correct: 1
      },
      {
        q: "2. Ce punct de concurență este centru al cercului tanget la toate cele trei laturi ale triunghiului?",
        opts: ["Intersecția bisectoarelor (I)", "Intersecția medianelor (G)", "Intersecția mediatoarelor (O)"],
        correct: 0
      },
      {
        q: "3. Într-un triunghi echilateral, punctele H, G, I și O:",
        opts: ["Sunt coliniare pe o latură", "Coincid (sunt același punct)", "Se află în exterior"],
        correct: 1
      }
    ]
  },
  congruence: {
    title: "Lecția 3: Clasificarea triunghiurilor după laturi și unghiuri",
    hint: "Activează lungimile laturilor și construiește triunghiuri isoscele, echilaterale sau dreptunghice.",
    challenges: [
      {
        text: "Construiește un triunghi ISOSCEL cu AB ≈ AC (diferența dintre lungimile AB și AC ≤ 0.2 cm).",
        check: (m) => Math.abs(m.cCm - m.bCm) <= 0.2
      },
      {
        text: "Construiește un triunghi ECHILATERAL (toate cele 3 laturi egale, diferență maximă ≤ 0.25 cm între oricare două).",
        check: (m) => Math.abs(m.aCm - m.bCm) <= 0.25 && Math.abs(m.bCm - m.cCm) <= 0.25
      },
      {
        text: "Construiește un triunghi DREPTUNGHIC ISOSCEL (un unghi între 88°–92° și două laturi egale).",
        check: (m) => {
          const right = (m.A >= 88 && m.A <= 92) || (m.B >= 88 && m.B <= 92) || (m.C >= 88 && m.C <= 92);
          const iso = Math.abs(m.aCm - m.bCm) <= 0.25 || Math.abs(m.bCm - m.cCm) <= 0.25 || Math.abs(m.aCm - m.cCm) <= 0.25;
          return right && iso;
        }
      }
    ],
    quiz: [
      {
        q: "1. Într-un triunghi isoscel ABC cu AB = AC, unghiurile de la bază (∢B și ∢C) sunt:",
        opts: ["Complementare", "Congruente (au aceeași măsură)", "Suplementare"],
        correct: 1
      },
      {
        q: "2. Fiecare unghi al unui triunghi echilateral are măsura de:",
        opts: ["45°", "90°", "60°"],
        correct: 2
      },
      {
        q: "3. Într-un triunghi dreptunghic isoscel, măsurile celor două unghiuri ascuțite sunt:",
        opts: ["45° și 45°", "30° și 60°", "50° și 40°"],
        correct: 0
      }
    ]
  }
};

function initPoints() {
  const w = canvas.width || 780;
  const h = canvas.height || 515;
  state.pts = [
    { id: 'A', x: w * 0.47, y: h * 0.20 },
    { id: 'B', x: w * 0.24, y: h * 0.76 },
    { id: 'C', x: w * 0.72, y: h * 0.76 }
  ];
}

function resetLesson() {
  initPoints();
  draw();
}

function toggleTheme() {
  document.body.classList.toggle('dark-theme');
  document.getElementById('themeToggle').textContent = document.body.classList.contains('dark-theme') ? '☀️' : '🌙';
  draw();
}

function selectLesson(lessonKey) {
  state.lesson = lessonKey;
  state.challengeIdx = 0;

  // Setăm straturi relevante implicit pentru lecția aleasă
  if (lessonKey === 'angles') {
    state.layers = { anglesVal: true, sidesVal: false, extAngle: true, altitudes: false, medians: false, bisectors: false, circum: false };
  } else if (lessonKey === 'lines') {
    state.layers = { anglesVal: true, sidesVal: false, extAngle: false, altitudes: true, medians: false, bisectors: false, circum: false };
  } else if (lessonKey === 'congruence') {
    state.layers = { anglesVal: true, sidesVal: true, extAngle: false, altitudes: false, medians: false, bisectors: false, circum: false };
  }

  document.querySelectorAll('.lesson-btn').forEach(b => b.classList.toggle('active', b.dataset.lesson === lessonKey));
  document.getElementById('floatingHint').textContent = LESSONS[lessonKey].hint;
  renderControls();
  if (state.step === 'challenge') renderChallenge();
  if (state.step === 'assessment') renderAssessment();
  draw();
}

function selectStep(step) {
  state.step = step;
  document.querySelectorAll('.step-pill').forEach(b => b.classList.toggle('active', b.dataset.step === step));

  const ws = document.getElementById('workspaceView');
  const av = document.getElementById('assessmentView');
  const cc = document.getElementById('challengeCard');

  if (step === 'assessment') {
    ws.classList.add('hidden');
    av.classList.remove('hidden');
    renderAssessment();
  } else {
    ws.classList.remove('hidden');
    av.classList.add('hidden');
    cc.classList.toggle('hidden', step !== 'challenge');
    if (step === 'challenge') renderChallenge();
    resizeCanvas();
  }
}

function renderControls() {
  const L = state.layers;
  const c = document.getElementById('dynamicControls');
  c.innerHTML = `
    ${toggleRow('anglesVal', 'Măsurile unghiurilor (°)', '#2563eb', L.anglesVal)}
    ${toggleRow('sidesVal', 'Lungimile laturilor (cm)', '#0f172a', L.sidesVal)}
    ${toggleRow('extAngle', 'Unghi exterior în C', '#f59e0b', L.extAngle)}
    ${toggleRow('altitudes', 'Înălțimi & Ortocentru (H)', '#dc2626', L.altitudes)}
    ${toggleRow('medians', 'Mediane & Centru greutate (G)', '#16a34a', L.medians)}
    ${toggleRow('bisectors', 'Bisectoare & Cerc înscris (I)', '#0891b2', L.bisectors)}
    ${toggleRow('circum', 'Mediatoare & Cerc circumscris (O)', '#9333ea', L.circum)}
  `;
}

function toggleRow(key, label, color, checked) {
  return `
    <div class="control-row">
      <span class="control-label"><span class="swatch" style="background:${color}"></span>${label}</span>
      <label class="switch">
        <input type="checkbox" ${checked ? 'checked' : ''} onchange="state.layers['${key}']=this.checked; draw();" />
        <span class="slider-round"></span>
      </label>
    </div>
  `;
}

// Calcule geometrice exacte
function dist(p1, p2) { return Math.hypot(p2.x - p1.x, p2.y - p1.y); }

function getMetrics() {
  const [A, B, C] = state.pts;
  const a = dist(B, C), b = dist(A, C), c = dist(A, B);
  const degA = Math.round(Math.acos(Math.max(-1, Math.min(1, (b*b + c*c - a*a)/(2*b*c)))) * 180 / Math.PI);
  const degB = Math.round(Math.acos(Math.max(-1, Math.min(1, (a*a + c*c - b*b)/(2*a*c)))) * 180 / Math.PI);
  const degC = 180 - degA - degB;
  return {
    A: degA, B: degB, C: degC,
    aCm: +(a / 40).toFixed(2),
    bCm: +(b / 40).toFixed(2),
    cCm: +(c / 40).toFixed(2),
    a, b, c
  };
}

function projectPoint(P, A, B) {
  const dx = B.x - A.x, dy = B.y - A.y, l2 = dx*dx + dy*dy;
  if (!l2) return A;
  const t = ((P.x - A.x)*dx + (P.y - A.y)*dy) / l2;
  return { x: A.x + t*dx, y: A.y + t*dy };
}

function lineIntersect(A, B, C, D) {
  const a1 = B.y - A.y, b1 = A.x - B.x, c1 = a1*A.x + b1*A.y;
  const a2 = D.y - C.y, b2 = C.x - D.x, c2 = a2*C.x + b2*C.y;
  const det = a1*b2 - a2*b1;
  if (Math.abs(det) < 1e-5) return null;
  return { x: (b2*c1 - b1*c2)/det, y: (a1*c2 - a2*c1)/det };
}

function drawSeg(p1, p2, color, w = 2, dash = []) {
  ctx.save();
  ctx.beginPath();
  ctx.setLineDash(dash);
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.moveTo(p1.x, p1.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.stroke();
  ctx.restore();
}

function drawPoint(p, label, color, interactive = false) {
  const dark = document.body.classList.contains('dark-theme');
  ctx.save();
  if (interactive) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 14, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(37, 99, 235, 0.16)';
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(p.x, p.y, interactive ? 7.5 : 5.5, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = dark ? '#0f172a' : '#ffffff';
  ctx.stroke();

  ctx.fillStyle = dark ? '#f1f5f9' : '#0f172a';
  ctx.font = 'bold 14px Inter, Segoe UI, sans-serif';
  const extra = (interactive && document.getElementById('showCoords').checked) ? ` (${Math.round(p.x)},${Math.round(p.y)})` : '';
  ctx.fillText(label + extra, p.x + 10, p.y - 10);
  ctx.restore();
}

function drawAngleArc(V, P1, P2, color) {
  const a1 = Math.atan2(P1.y - V.y, P1.x - V.x);
  const a2 = Math.atan2(P2.y - V.y, P2.x - V.x);
  let diff = a2 - a1;
  while (diff <= -Math.PI) diff += 2 * Math.PI;
  while (diff > Math.PI) diff -= 2 * Math.PI;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(V.x, V.y);
  ctx.arc(V.x, V.y, 24, a1, a1 + diff, diff < 0);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const [A, B, C] = state.pts;
  const L = state.layers;
  const m = getMetrics();

  // Fill triunghi
  ctx.beginPath();
  ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.lineTo(C.x, C.y); ctx.closePath();
  ctx.fillStyle = 'rgba(37, 99, 235, 0.08)';
  ctx.fill();

  if (document.getElementById('showAnglesArc').checked) {
    drawAngleArc(A, B, C, 'rgba(37, 99, 235, 0.22)');
    drawAngleArc(B, A, C, 'rgba(37, 99, 235, 0.22)');
    drawAngleArc(C, A, B, 'rgba(37, 99, 235, 0.22)');
  }

  // Unghi exterior în C (prelungirea laturii BC dincolo de C)
  if (L.extAngle) {
    const dx = C.x - B.x, dy = C.y - B.y;
    const len = Math.hypot(dx, dy) || 1;
    const D = { x: C.x + (dx / len) * 95, y: C.y + (dy / len) * 95 };
    drawSeg(C, D, '#f59e0b', 2.4, [6, 4]);
    drawAngleArc(C, A, D, 'rgba(245, 158, 11, 0.30)');
    ctx.fillStyle = '#d97706';
    ctx.font = 'bold 13px Inter, sans-serif';
    ctx.fillText(`Ext: ${m.A + m.B}°`, C.x + 24, C.y - 18);
  }

  // Mediatoare & Cerc circumscris (O)
  if (L.circum) {
    const D = 2 * (A.x*(B.y - C.y) + B.x*(C.y - A.y) + C.x*(A.y - B.y));
    if (Math.abs(D) > 1e-4) {
      const ux = ((A.x*A.x + A.y*A.y)*(B.y - C.y) + (B.x*B.x + B.y*B.y)*(C.y - A.y) + (C.x*C.x + C.y*C.y)*(A.y - B.y)) / D;
      const uy = ((A.x*A.x + A.y*A.y)*(C.x - B.x) + (B.x*B.x + B.y*B.y)*(A.x - C.x) + (C.x*C.x + C.y*C.y)*(B.x - A.x)) / D;
      const O = { x: ux, y: uy };
      ctx.save();
      ctx.beginPath();
      ctx.arc(O.x, O.y, dist(O, A), 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(147, 51, 234, 0.48)';
      ctx.setLineDash([6, 5]);
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
      drawPoint(O, 'O', '#9333ea', false);
    }
  }

  // Bisectoare & Cerc înscris (I)
  if (L.bisectors) {
    const P = m.a + m.b + m.c;
    const I = {
      x: (m.a * A.x + m.b * B.x + m.c * C.x) / P,
      y: (m.a * A.y + m.b * B.y + m.c * C.y) / P
    };
    const rIn = dist(I, projectPoint(I, B, C));
    drawSeg(A, I, '#0891b2', 1.6, [4, 4]);
    drawSeg(B, I, '#0891b2', 1.6, [4, 4]);
    drawSeg(C, I, '#0891b2', 1.6, [4, 4]);
    ctx.save();
    ctx.beginPath();
    ctx.arc(I.x, I.y, rIn, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(8, 145, 178, 0.65)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    drawPoint(I, 'I', '#0891b2', false);
  }

  // Mediane & Centrul de greutate (G)
  if (L.medians) {
    const mBC = { x: (B.x+C.x)/2, y: (B.y+C.y)/2 };
    const mAC = { x: (A.x+C.x)/2, y: (A.y+C.y)/2 };
    const mAB = { x: (A.x+B.x)/2, y: (A.y+B.y)/2 };
    drawSeg(A, mBC, '#16a34a', 1.8, [5, 4]);
    drawSeg(B, mAC, '#16a34a', 1.8, [5, 4]);
    drawSeg(C, mAB, '#16a34a', 1.8, [5, 4]);
    drawPoint({ x: (A.x+B.x+C.x)/3, y: (A.y+B.y+C.y)/3 }, 'G', '#16a34a', false);
  }

  // Înălțimi & Ortocentru (H)
  if (L.altitudes) {
    const pA = projectPoint(A, B, C);
    const pB = projectPoint(B, A, C);
    const pC = projectPoint(C, A, B);
    const H = lineIntersect(A, pA, B, pB);
    drawSeg(B, pA, '#94a3b8', 1.1, [3, 3]);
    drawSeg(C, pA, '#94a3b8', 1.1, [3, 3]);
    drawSeg(A, pA, '#dc2626', 1.8);
    drawSeg(B, pB, '#dc2626', 1.8);
    drawSeg(C, pC, '#dc2626', 1.8);
    if (H) {
      drawSeg(pA, H, '#dc2626', 1.3, [4, 4]);
      drawSeg(pB, H, '#dc2626', 1.3, [4, 4]);
      drawSeg(pC, H, '#dc2626', 1.3, [4, 4]);
      drawPoint(H, 'H', '#dc2626', false);
    }
  }

  // Laturile triunghiului
  drawSeg(A, B, '#2563eb', 3);
  drawSeg(B, C, '#2563eb', 3);
  drawSeg(C, A, '#2563eb', 3);

  if (L.sidesVal) {
    ctx.fillStyle = '#64748b';
    ctx.font = '600 12px Inter, sans-serif';
    ctx.fillText(`AB = ${m.cCm} cm`, (A.x+B.x)/2 - 38, (A.y+B.y)/2 - 6);
    ctx.fillText(`BC = ${m.aCm} cm`, (B.x+C.x)/2 - 26, (B.y+C.y)/2 + 18);
    ctx.fillText(`AC = ${m.bCm} cm`, (A.x+C.x)/2 + 10, (A.y+C.y)/2 - 6);
  }

  if (L.anglesVal) {
    ctx.fillStyle = '#2563eb';
    ctx.font = 'bold 13px Inter, sans-serif';
    ctx.fillText(`${m.A}°`, A.x - 10, A.y + 26);
    ctx.fillText(`${m.B}°`, B.x + 15, B.y - 8);
    ctx.fillText(`${m.C}°`, C.x - 34, C.y - 8);
  }

  state.pts.forEach(p => drawPoint(p, p.id, '#2563eb', true));

  // Actualizare panou proprietăți
  const angleType = (m.A === 90 || m.B === 90 || m.C === 90) ? 'Dreptunghic' :
                    (m.A > 90 || m.B > 90 || m.C > 90) ? 'Obtuzunghic' : 'Ascuțitunghic';
  const sideType = (Math.abs(m.aCm - m.bCm) <= 0.25 && Math.abs(m.bCm - m.cCm) <= 0.25) ? 'Echilateral' :
                   (Math.abs(m.aCm - m.bCm) <= 0.2 || Math.abs(m.bCm - m.cCm) <= 0.2 || Math.abs(m.aCm - m.cCm) <= 0.2) ? 'Isoscel' : 'Oarecare';

  document.getElementById('dynamicMetrics').innerHTML = `
    <div class="metric-item"><span>Unghiuri (A / B / C)</span><span class="metric-val">${m.A}° / ${m.B}° / ${m.C}°</span></div>
    <div class="metric-item"><span>Suma unghiurilor</span><span class="metric-val" style="color:var(--success)">180°</span></div>
    <div class="metric-item"><span>Laturi (AB / BC / AC)</span><span class="metric-val">${m.cCm} / ${m.aCm} / ${m.bCm} cm</span></div>
  `;
  document.getElementById('theoremBanner').textContent = `Clasificare: Triunghi ${angleType} • ${sideType}`;

  if (state.step === 'challenge') verifyChallenge(m);
}

// Drag & Drop
function getPointer(e) {
  const rect = canvas.getBoundingClientRect();
  const cx = e.touches ? e.touches[0].clientX : e.clientX;
  const cy = e.touches ? e.touches[0].clientY : e.clientY;
  let x = cx - rect.left;
  let y = cy - rect.top;
  if (document.getElementById('snapGrid').checked) {
    x = Math.round(x / 22) * 22;
    y = Math.round(y / 22) * 22;
  }
  return { x, y };
}

canvas.addEventListener('mousedown', e => {
  const pos = getPointer(e);
  for (let p of state.pts) {
    if (dist(pos, p) < 24) { state.dragging = p; break; }
  }
});
canvas.addEventListener('touchstart', e => {
  const pos = getPointer(e);
  for (let p of state.pts) {
    if (dist(pos, p) < 28) { state.dragging = p; break; }
  }
}, { passive: false });

window.addEventListener('mousemove', e => {
  if (!state.dragging) return;
  const pos = getPointer(e);
  state.dragging.x = Math.max(24, Math.min(canvas.width - 24, pos.x));
  state.dragging.y = Math.max(24, Math.min(canvas.height - 24, pos.y));
  draw();
});
window.addEventListener('touchmove', e => {
  if (!state.dragging) return;
  e.preventDefault();
  const pos = getPointer(e);
  state.dragging.x = Math.max(24, Math.min(canvas.width - 24, pos.x));
  state.dragging.y = Math.max(24, Math.min(canvas.height - 24, pos.y));
  draw();
}, { passive: false });

window.addEventListener('mouseup', () => state.dragging = null);
window.addEventListener('touchend', () => state.dragging = null);

// Provocări Ghidate
function renderChallenge() {
  const list = LESSONS[state.lesson].challenges;
  const idx = state.challengeIdx;
  document.getElementById('chalIndex').textContent = idx + 1;
  document.getElementById('chalDesc').textContent = list[idx].text;
  document.getElementById('chalProgress').textContent = `${state.solved[state.lesson].size} / ${list.length} finalizate`;
  document.getElementById('nextChalBtn').classList.add('hidden');
  verifyChallenge(getMetrics());
}

function verifyChallenge(m) {
  const list = LESSONS[state.lesson].challenges;
  const idx = state.challengeIdx;
  const fb = document.getElementById('chalFeedback');
  const btn = document.getElementById('nextChalBtn');

  if (list[idx].check(m)) {
    state.solved[state.lesson].add(idx);
    fb.className = 'chal-feedback done';
    fb.textContent = '✅ Corect! Proprietatatea geometrică este îndeplinită.';
    document.getElementById('chalProgress').textContent = `${state.solved[state.lesson].size} / ${list.length} finalizate`;
    if (idx < list.length - 1) {
      btn.classList.remove('hidden');
    } else {
      fb.textContent = '🎉 Toate sarcinile lecției sunt gata! Treci la Pasul 3 pentru Autoevaluare.';
    }
  } else {
    fb.className = 'chal-feedback pending';
    fb.textContent = '⏳ Deformează triunghiul pentru a îndeplini condiția...';
    btn.classList.add('hidden');
  }
}

function nextChallenge() {
  const list = LESSONS[state.lesson].challenges;
  if (state.challengeIdx < list.length - 1) {
    state.challengeIdx++;
    renderChallenge();
  }
}

// Autoevaluare + xAPI
function renderAssessment() {
  const meta = LESSONS[state.lesson];
  document.getElementById('quizTitle').textContent = meta.title;
  document.getElementById('gradeDisplay').textContent = 'Punctaj: —';
  document.getElementById('xapiConsole').classList.add('hidden');

  document.getElementById('quizContainer').innerHTML = meta.quiz.map((q, qi) => `
    <div class="q-card" id="qcard-${qi}">
      <div class="q-title">${q.q}</div>
      ${q.opts.map((opt, oi) => `
        <label class="opt-item">
          <input type="radio" name="ans_${qi}" value="${oi}" />
          <span>${opt}</span>
        </label>
      `).join('')}
    </div>
  `).join('');
}

let lastStatement = null;

function submitAssessment() {
  const quiz = LESSONS[state.lesson].quiz;
  let score = 0;

  quiz.forEach((q, qi) => {
    const sel = document.querySelector(`input[name="ans_${qi}"]:checked`);
    const card = document.getElementById(`qcard-${qi}`);
    card.classList.remove('correct', 'wrong');
    if (sel && Number(sel.value) === q.correct) {
      score++;
      card.classList.add('correct');
    } else {
      card.classList.add('wrong');
    }
  });

  const scaled = +(score / quiz.length).toFixed(2);
  document.getElementById('gradeDisplay').textContent = `Punctaj: ${score} / ${quiz.length} (${Math.round(scaled * 100)}%)`;

  lastStatement = {
    actor: { name: "Student / Elev Gimnaziu", objectType: "Agent" },
    verb: { id: "http://adlnet.gov/expapi/verbs/completed", display: { "ro-RO": "a finalizat" } },
    object: {
      id: `urn:geolab-gimnaziu:modul1:${state.lesson}`,
      definition: { name: { "ro-RO": LESSONS[state.lesson].title } }
    },
    result: {
      score: { raw: score, min: 0, max: quiz.length, scaled: scaled },
      completion: true,
      success: score >= 2
    },
    timestamp: new Date().toISOString()
  };

  document.getElementById('xapiConsole').classList.remove('hidden');
  document.getElementById('xapiOutput').textContent = JSON.stringify(lastStatement, null, 2);

  if (window.parent) {
    window.parent.postMessage({ type: 'H5P_XAPI_EVENT', statement: lastStatement }, '*');
  }
}

function copyXapi() {
  if (lastStatement) navigator.clipboard.writeText(JSON.stringify(lastStatement, null, 2));
}

function resizeCanvas() {
  const rect = canvas.parentElement.getBoundingClientRect();
  canvas.width = rect.width;
  canvas.height = 515;
  if (state.pts.length === 0) initPoints();
  draw();
}

window.addEventListener('resize', resizeCanvas);
initPoints();
renderControls();
resizeCanvas();
