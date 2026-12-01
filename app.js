const canvas = document.getElementById('geoCanvas');
const ctx = canvas.getContext('2d');

const CATEGORIES = {
  triangles: [
    { key: 'tri_angles', label: '1. Triunghi & Unghiuri' },
    { key: 'tri_lines', label: '2. Linii Importante (H, G, I, O)' },
    { key: 'thales', label: '3. Thales & Linia Mijlocie' },
    { key: 'pythagoras', label: '4. Pitagora & Relații Metrice' }
  ],
  quads: [
    { key: 'parallelogram', label: '5. Paralelogram' },
    { key: 'rectangle', label: '6. Dreptunghi' },
    { key: 'rhombus', label: '7. Romb' },
    { key: 'square', label: '8. Pătrat' },
    { key: 'trapezoid', label: '9. Trapez' }
  ],
  polygons: [
    { key: 'regular_poly', label: '10. Poligoane Regulate (3–12 laturi)' },
    { key: 'circle', label: '11. Cercul, Discul & Sectorul' }
  ]
};

const POLY_NAMES = {
  3: 'Triunghi echilateral',
  4: 'Pătrat',
  5: 'Pentagon regulat',
  6: 'Hexagon regulat',
  7: 'Heptagon regulat',
  8: 'Octogon regulat',
  9: 'Eneagon regulat',
  10: 'Decagon regulat',
  11: 'Endecagon regulat',
  12: 'Dodecagon regulat'
};

let state = {
  category: 'triangles',
  lesson: 'tri_angles',
  step: 'explore',
  pts: [],
  dragging: null,
  panning: false,
  panStart: { x: 0, y: 0 },
  pan: { x: 0, y: 0 },
  challengeIdx: 0,
  thalesRatio: 0.5,
  trapPreset: 'isoscel',
  polySides: 6,
  polyRadius: 155,
  rhombusData: { cx: 390, cy: 270, dx: 150, dy: 105 },
  circleData: { cx: 390, cy: 270, r: 145, angA: -2.35, angB: -0.55, angM: 1.85 },
  solved: {},
  quizzesPassed: new Set(),
  layers: {
    anglesVal: true,
    sidesVal: true,
    extAngle: true,
    altitudes: true,
    medians: false,
    bisectors: false,
    circum: false,
    eulerLine: false,
    diagonals: true,
    heightLine: true,
    sqGrid: true,
    inscribedCircle: false,
    circumCircle: true,
    apothem: true,
    varignon: true,
    midlineTrap: true,
    pythSquares: true,
    pythAltitude: false,
    circleCenterAngle: true,
    circleInscribedAngle: true,
    circleSector: true,
    circleChord: true,
    circleTangent: false
  }
};

Object.values(CATEGORIES).flat().forEach(item => {
  state.solved[item.key] = new Set();
});

const LESSONS = {
  tri_angles: {
    title: "Aplicația 1: Triunghiul — Unghiuri, Clasificare, Perimetru și Arie",
    hint: "Trage liber de vârfurile A, B sau C. Observă invarianța sumei unghiurilor (180°), clasificarea automată și aria.",
    formulas: [
      "<strong>Suma unghiurilor:</strong> m(∢A) + m(∢B) + m(∢C) = 180°",
      "<strong>Unghi exterior:</strong> m(∢ext C) = m(∢A) + m(∢B)",
      "<strong>Aria (Heron):</strong> A = √[p(p−a)(p−b)(p−c)], unde p = P/2"
    ],
    challenges: [
      {
        text: "Construiește un triunghi DREPTUNGHIC (un unghi între 88° și 92°).",
        check: (m) => (m.A >= 88 && m.A <= 92) || (m.B >= 88 && m.B <= 92) || (m.C >= 88 && m.C <= 92)
      },
      {
        text: "Construiește un triunghi ISOSCEL (diferența dintre două laturi ≤ 0.25 cm).",
        check: (m) => Math.abs(m.aCm - m.bCm) <= 0.25 || Math.abs(m.bCm - m.cCm) <= 0.25 || Math.abs(m.aCm - m.cCm) <= 0.25
      },
      {
        text: "Activează „Unghi exterior în C” și obține m(∢ext C) ≥ 135°.",
        check: (m) => state.layers.extAngle && (m.A + m.B) >= 135
      }
    ],
    quiz: [
      { q: "1. Suma măsurilor unghiurilor interioare ale oricărui triunghi este:", opts: ["90°", "180°", "360°"], correct: 1 },
      { q: "2. Măsura unui unghi exterior al unui triunghi este egală cu:", opts: ["Suma celor două unghiuri interioare neadiacente", "Diferența laturilor opuse", "90°"], correct: 0 },
      { q: "3. Într-un triunghi echilateral, fiecare unghi măsoară:", opts: ["45°", "60°", "90°"], correct: 1 }
    ]
  },
  tri_lines: {
    title: "Aplicația 2: Linii Importante în Triunghi și Punctele H, G, I, O",
    hint: "Activează Înălțimile (H), Medianele (G), Bisectoarele (I), Mediatoarele (O) și Dreapta lui Euler (H–G–O).",
    formulas: [
      "<strong>H (Ortocentru):</strong> intersecția înălțimilor",
      "<strong>G (Centru de greutate):</strong> intersecția medianelor (2/3 din mediană)",
      "<strong>I (Centru cerc înscris):</strong> intersecția bisectoarelor",
      "<strong>O (Centru cerc circumscris):</strong> intersecția mediatoarelor"
    ],
    challenges: [
      {
        text: "Activează „Înălțimi & Ortocentru (H)” și deformează triunghiul astfel încât H să fie ÎN EXTERIOR (triunghi obtuzunghic).",
        check: (m) => state.layers.altitudes && (m.A > 95 || m.B > 95 || m.C > 95)
      },
      {
        text: "Activează simultan „Înălțimi (H)”, „Mediane (G)”, „Mediatoare (O)” și „Dreapta lui Euler” pentru a observa coliniaritatea lui H, G și O.",
        check: (m) => state.layers.altitudes && state.layers.medians && state.layers.circum && state.layers.eulerLine
      },
      {
        text: "Activează „Bisectoare & Cerc înscris (I)” și „Mediatoare & Cerc circumscris (O)” și formează un triunghi aproape echilateral (unghiuri 55°–65°).",
        check: (m) => state.layers.bisectors && state.layers.circum && m.A >= 55 && m.A <= 65 && m.B >= 55 && m.B <= 65
      }
    ],
    quiz: [
      { q: "1. Punctul de intersecție al medianelor unui triunghi se numește:", opts: ["Ortocentru (H)", "Centru de greutate (G)", "Centrul cercului circumscris (O)"], correct: 1 },
      { q: "2. Care trei puncte sunt mereu coliniare (pe Dreapta lui Euler)?", opts: ["H, G și O", "A, B și C", "I, A și B"], correct: 0 },
      { q: "3. Într-un triunghi echilateral, punctele H, G, I și O:", opts: ["Coincid", "Sunt în exterior", "Nu există"], correct: 0 }
    ]
  },
  thales: {
    title: "Aplicația 3: Teorema lui Thales și Linia Mijlocie în Triunghi",
    hint: "Mută glisorul paralelei MN ∥ BC sau trage vârfurile A, B, C. Observă egalitatea rapoartelor AM/MB = AN/NC.",
    formulas: [
      "<strong>Teorema lui Thales:</strong> MN ∥ BC ⇒ AM / MB = AN / NC",
      "<strong>Teorema Fundamentală a Asemănării:</strong> AM / AB = AN / AC = MN / BC",
      "<strong>Linia mijlocie (k = 0.5):</strong> MN ∥ BC și MN = BC / 2"
    ],
    challenges: [
      {
        text: "Setează glisorul raportului exact pe k = 0.50 pentru a obține LINIA MIJLOCIE (MN = BC / 2).",
        check: (m) => Math.abs(state.thalesRatio - 0.5) <= 0.02
      },
      {
        text: "Setează glisorul la k = 0.25 (un sfert din latură) și verifică raportul AM / MB ≈ 0.33.",
        check: (m) => Math.abs(state.thalesRatio - 0.25) <= 0.03
      },
      {
        text: "Trage de vârfurile B sau C astfel încât baza BC ≥ 9.0 cm și verifică lungimea lui MN.",
        check: (m) => m.bc >= 9.0
      }
    ],
    quiz: [
      { q: "1. Dacă MN este linie mijlocie în △ABC (MN ∥ BC) și BC = 14 cm, atunci MN are lungimea:", opts: ["28 cm", "7 cm", "14 cm"], correct: 1 },
      { q: "2. Conform Teoremei lui Thales, o paralelă la o latură a triunghiului determină pe celelalte două laturi:", opts: ["Segmente proporționale", "Unghiuri drepte", "Triunghiuri congruente"], correct: 0 },
      { q: "3. Dacă AM/AB = 1/3 și MN ∥ BC, atunci raportul MN/BC este:", opts: ["1/3", "1/2", "2/3"], correct: 0 }
    ]
  },
  pythagoras: {
    title: "Aplicația 4: Teorema lui Pitagora & Relații Metrice în Triunghiul Dreptunghic",
    hint: "Trage de A sau B pentru a ajusta catetele AC (b) și BC (a). Activează înălțimea pe ipotenuză pentru Teorema Înălțimii (h² = p·q).",
    formulas: [
      "<strong>Teorema lui Pitagora:</strong> a² + b² = c²",
      "<strong>Teorema Înălțimii:</strong> h² = p · q (și h = a·b / c)",
      "<strong>Teorema Catetei:</strong> a² = p · c și b² = q · c"
    ],
    challenges: [
      {
        text: "Formează tripletul pitagoreic (3, 4, 5): catetele a ≈ 4.0 cm și b ≈ 3.0 cm (sau invers) ⇒ c ≈ 5.0 cm.",
        check: (m) => (Math.abs(m.a - 4) <= 0.2 && Math.abs(m.b - 3) <= 0.2) || (Math.abs(m.a - 3) <= 0.2 && Math.abs(m.b - 4) <= 0.2)
      },
      {
        text: "Activează „Înălțimea h și proiecțiile p, q” pentru a verifica vizual h² = p · q.",
        check: (m) => state.layers.pythAltitude
      },
      {
        text: "Ajustează catetele astfel încât aria pătratului de pe ipotenuză (c²) să fie cel puțin 40 cm².",
        check: (m) => m.c2 >= 40
      }
    ],
    quiz: [
      { q: "1. Într-un triunghi dreptunghic cu catetele 6 cm și 8 cm, ipotenuza este:", opts: ["10 cm", "14 cm", "12 cm"], correct: 0 },
      { q: "2. Conform Teoremei Înălțimii, pătratul înălțimii corespunzătoare ipotenuzei este egal cu:", opts: ["Suma catetelor", "Produsul proiecțiilor catetelor pe ipotenuză", "Jumătatea ipotenuzei"], correct: 1 },
      { q: "3. Dacă proiecțiile catetelor pe ipotenuză sunt p = 4 cm și q = 9 cm, înălțimea h este:", opts: ["6 cm", "13 cm", "36 cm"], correct: 0 }
    ]
  },
  parallelogram: {
    title: "Aplicația 5: Paralelogramul — Proprietăți, Diagonale, Înălțime și Arie",
    hint: "Trage vârfurile A, B sau D. Punctul C se ajustează automat pentru a păstra laturile opuse paralele și congruente.",
    formulas: [
      "<strong>Laturi opuse:</strong> AB = CD și AD = BC (paralele)",
      "<strong>Unghiuri:</strong> ∢A = ∢C, ∢B = ∢D și ∢A + ∢B = 180°",
      "<strong>Aria:</strong> A = b · h (baza × înălțimea)"
    ],
    challenges: [
      {
        text: "Deformează paralelogramul astfel încât unghiul ascuțit să fie ≈ 60° (între 57° și 63°).",
        check: (m) => (m.angA >= 57 && m.angA <= 63) || (m.angB >= 57 && m.angB <= 63)
      },
      {
        text: "Transformă paralelogramul într-un DREPTUNGHIC (toate unghiurile ≈ 90°, între 87° și 93°).",
        check: (m) => m.angA >= 87 && m.angA <= 93
      },
      {
        text: "Obține un paralelogram cu aria cel puțin 30 cm² (verifică b · h).",
        check: (m) => m.area >= 30
      }
    ],
    quiz: [
      { q: "1. Într-un paralelogram, două unghiuri alăturate sunt întotdeauna:", opts: ["Complementare (90°)", "Suplementare (180°)", "Egale"], correct: 1 },
      { q: "2. Diagonalele unui paralelogram:", opts: ["Se înjumătățesc", "Sunt mereu perpendiculare", "Sunt mereu egale"], correct: 0 },
      { q: "3. Aria unui paralelogram cu baza de 8 cm și înălțimea corespunzătoare de 5 cm este:", opts: ["20 cm²", "40 cm²", "26 cm²"], correct: 1 }
    ]
  },
  rectangle: {
    title: "Aplicația 6: Dreptunghiul — Dimensiuni, Diagonale, Perimetru și Arie",
    hint: "Trage de oricare colț al dreptunghiului pentru a modifica lungimea (L) și lățimea (l). Observă caroiajul de 1 cm².",
    formulas: [
      "<strong>Perimetrul:</strong> P = 2 · (L + l)",
      "<strong>Aria:</strong> A = L · l",
      "<strong>Diagonala:</strong> d = √(L² + l²), iar AC = BD"
    ],
    challenges: [
      {
        text: "Construiește un dreptunghi cu lungimea L ≈ 6.0 cm și lățimea l ≈ 4.0 cm (Aria ≈ 24 cm²).",
        check: (m) => Math.abs(m.w - 6.0) <= 0.3 && Math.abs(m.h - 4.0) <= 0.3
      },
      {
        text: "Activează „Diagonalele” și obține diagonalele AC = BD ≥ 8.0 cm.",
        check: (m) => state.layers.diagonals && m.diag >= 8.0
      },
      {
        text: "Ajustează dimensiunile astfel încât dreptunghiul să devină un PĂTRAT (|L − l| ≤ 0.25 cm).",
        check: (m) => Math.abs(m.w - m.h) <= 0.25
      }
    ],
    quiz: [
      { q: "1. Diagonalele unui dreptunghi sunt întotdeauna:", opts: ["Congruente și se înjumătățesc", "Perpendiculare", "Bisectoare ale unghiurilor"], correct: 0 },
      { q: "2. Un dreptunghi cu L = 8 cm și l = 6 cm are diagonala egală cu:", opts: ["10 cm", "14 cm", "48 cm"], correct: 0 },
      { q: "3. Perimetrul unui dreptunghi cu L = 9 cm și l = 4 cm este:", opts: ["36 cm", "13 cm", "26 cm"], correct: 2 }
    ]
  },
  rhombus: {
    title: "Aplicația 7: Rombul — Diagonale Perpendiculare, Cerc Înscris și Arie",
    hint: "Trage de punctele B (orizontal) și A (vertical) pentru a modifica semidiagonalele rombului. Observă că AC ⊥ BD.",
    formulas: [
      "<strong>Laturi:</strong> AB = BC = CD = DA = l",
      "<strong>Diagonale:</strong> AC ⊥ BD și se înjumătățesc în O",
      "<strong>Aria:</strong> A = (d₁ · d₂) / 2 = l · h"
    ],
    challenges: [
      {
        text: "Ajustează diagonalele rombului astfel încât d₁ ≈ 8.0 cm și d₂ ≈ 6.0 cm (Latura l ≈ 5.0 cm, Aria ≈ 24 cm²).",
        check: (m) => Math.abs(m.d1 - 8.0) <= 0.35 && Math.abs(m.d2 - 6.0) <= 0.35
      },
      {
        text: "Transformă rombul într-un PĂTRAT făcând diagonalele egale (|d₁ − d₂| ≤ 0.3 cm).",
        check: (m) => Math.abs(m.d1 - m.d2) <= 0.3
      },
      {
        text: "Activează „Cercul înscris în romb” pentru a observa tangența cercului la toate cele 4 laturi.",
        check: (m) => state.layers.inscribedCircle
      }
    ],
    quiz: [
      { q: "1. Cum se calculează aria unui romb cunoscând diagonalele d₁ și d₂?", opts: ["d₁ · d₂", "(d₁ · d₂) / 2", "2(d₁ + d₂)"], correct: 1 },
      { q: "2. Diagonalele unui romb sunt întotdeauna:", opts: ["Perpendiculare și bisectoare ale unghiurilor", "Egale ca lungime", "Paralele"], correct: 0 },
      { q: "3. Dacă un romb are diagonalele de 10 cm și 12 cm, aria sa este:", opts: ["120 cm²", "60 cm²", "22 cm²"], correct: 1 }
    ]
  },
  square: {
    title: "Aplicația 8: Pătratul — Latura, Diagonala, Cerc Înscris & Circumscris",
    hint: "Trage de oricare vârf pentru a redimensiona pătratul. Activează cercul înscris și cercul circumscris pentru a compara razele.",
    formulas: [
      "<strong>Perimetru & Arie:</strong> P = 4l,  A = l²",
      "<strong>Diagonala:</strong> d = l√2 (AC = BD și AC ⊥ BD)",
      "<strong>Raze:</strong> r_înscris = l/2,  R_circumscris = l√2 / 2"
    ],
    challenges: [
      {
        text: "Redimensionează pătratul astfel încât latura l ≈ 5.0 cm (Aria ≈ 25 cm², Perimetrul ≈ 20 cm).",
        check: (m) => Math.abs(m.l - 5.0) <= 0.25
      },
      {
        text: "Activează simultan „Cerc înscris” și „Cerc circumscris” pentru a vizualiza cele două cercuri concentrice.",
        check: (m) => state.layers.inscribedCircle && state.layers.circumCircle
      },
      {
        text: "Mărește pătratul până când diagonala d ≥ 8.5 cm.",
        check: (m) => m.diag >= 8.5
      }
    ],
    quiz: [
      { q: "1. Pătratul este un patrulater care este simultan:", opts: ["Trapez și romb", "Dreptunghi și romb", "Doar paralelogram"], correct: 1 },
      { q: "2. Care este formula diagonalei unui pătrat cu latura l?", opts: ["l√2", "2l", "l²"], correct: 0 },
      { q: "3. Dacă un pătrat are aria de 49 cm², perimetrul său este:", opts: ["14 cm", "28 cm", "49 cm"], correct: 1 }
    ]
  },
  trapezoid: {
    title: "Aplicația 9: Trapezul (Oarecare, Isoscel, Dreptunghic) și Linia Mijlocie",
    hint: "Trage de vârfurile A, B, C, D (bazele AB și CD rămân paralele) sau alege un tip predefinit de trapez.",
    formulas: [
      "<strong>Bazele:</strong> AB ∥ CD (baza mică b, baza mare B)",
      "<strong>Linia mijlocie:</strong> l_m = (B + b) / 2",
      "<strong>Aria trapezului:</strong> A = (B + b) · h / 2"
    ],
    challenges: [
      {
        text: "Activează „Linia mijlocie (MN)” și verifică faptul că lungimea ei este media aritmetică a bazelor.",
        check: (m) => state.layers.midlineTrap
      },
      {
        text: "Selectează sau construiește un TRAPEZ DREPTUNGHIC (unghiurile în A și D ≈ 90°).",
        check: (m) => m.angD >= 87 && m.angD <= 93
      },
      {
        text: "Modifică bazele sau înălțimea astfel încât aria trapezului să fie cel puțin 32 cm².",
        check: (m) => m.area >= 32
      }
    ],
    quiz: [
      { q: "1. Cum se calculează lungimea liniei mijlocii a unui trapez cu bazele B și b?", opts: ["(B + b) / 2", "(B − b) / 2", "B · b"], correct: 0 },
      { q: "2. Într-un trapez isoscel, laturile neparalele sunt:", opts: ["Perpendiculare", "Congruente", "Paralele"], correct: 1 },
      { q: "3. Aria unui trapez cu bazele 10 cm și 6 cm și înălțimea 5 cm este:", opts: ["80 cm²", "40 cm²", "30 cm²"], correct: 1 }
    ]
  },
  regular_poly: {
    title: "Aplicația 10: Poligoane Regulate (de la Triunghi la Dodecagon)",
    hint: "Folosește glisoarele pentru a schimba numărul de laturi (n = 3…12) și raza R. Observă apotema, unghiul interior și apropierea de cerc.",
    formulas: [
      "<strong>Unghi la centru:</strong> α = 360° / n",
      "<strong>Unghi interior:</strong> β = (n − 2) · 180° / n",
      "<strong>Aria:</strong> A = (P · a_n) / 2, unde a_n = R · cos(180°/n)"
    ],
    challenges: [
      {
        text: "Selectează HEXAGONUL REGULAT (n = 6) și observă că lungimea laturii este egală cu raza cercului circumscris (l₆ = R).",
        check: (m) => state.polySides === 6
      },
      {
        text: "Selectează PENTAGONUL REGULAT (n = 5) și verifică măsura unghiului interior (108°).",
        check: (m) => state.polySides === 5
      },
      {
        text: "Crește numărul de laturi la n = 12 (Dodecagon) și observă cât de mult se apropie perimetrul de lungimea cercului (2πR).",
        check: (m) => state.polySides === 12
      }
    ],
    quiz: [
      { q: "1. Într-un hexagon regulat înscris într-un cerc de rază R, lungimea laturii este:", opts: ["R", "R√2", "R√3"], correct: 0 },
      { q: "2. Care este măsura unui unghi interior al unui pentagon regulat (n = 5)?", opts: ["90°", "108°", "120°"], correct: 1 },
      { q: "3. Cum se calculează aria oricărui poligon regulat cunoscând perimetrul P și apotema a?", opts: ["A = P · a", "A = (P · a) / 2", "A = P + a"], correct: 1 }
    ]
  },
  circle: {
    title: "Aplicația 11: Cercul, Discul, Sectorul Circular și Unghiuri în Cerc",
    hint: "Trage de R pentru rază și de A, B, M de pe cerc pentru a explora unghiul la centru, unghiul înscris, sectorul circular și tangenta.",
    formulas: [
      "<strong>Lungime cerc & Arie disc:</strong> L = 2πR,  A = πR²",
      "<strong>Unghi înscris:</strong> m(∢AMB) = ½ · m(∢AOB)",
      "<strong>Sector circular:</strong> A_sector = (α / 360°) · πR²"
    ],
    challenges: [
      {
        text: "Ajustează raza trăgând de punctul R astfel încât R ≈ 4.0 cm (Diametrul D ≈ 8.0 cm).",
        check: (m) => Math.abs(m.rCm - 4.0) <= 0.25
      },
      {
        text: "Mută punctele A și B pe cerc până când unghiul la centru ∢AOB ≈ 120° (astfel unghiul înscris ∢AMB ≈ 60°).",
        check: (m) => state.layers.circleCenterAngle && state.layers.circleInscribedAngle && Math.abs(m.centerDeg - 120) <= 4
      },
      {
        text: "Activează „Tangenta în A” și „Sectorul circular AOB” pentru a vizualiza aria sectorului și perpendicularitatea tangentei.",
        check: (m) => state.layers.circleTangent && state.layers.circleSector
      }
    ],
    quiz: [
      { q: "1. Măsura unui unghi înscris în cerc este egală cu:", opts: ["Jumătate din măsura arcului subîntins", "Dublul arcului subîntins", "Măsura arcului subîntins"], correct: 0 },
      { q: "2. Formulele pentru lungimea cercului și aria discului de rază R sunt:", opts: ["L = 2πR, A = πR²", "L = πR², A = 2πR", "L = πR, A = πR²/2"], correct: 0 },
      { q: "3. Unghiul format de o tangentă la cerc cu raza dusă în punctul de tangență este:", opts: ["45°", "60°", "90°"], correct: 2 }
    ]
  }
};

function updateGlobalProgress() {
  let totalChal = 0;
  Object.values(state.solved).forEach(s => totalChal += s.size);
  const el = document.getElementById('globalProgress');
  el.innerHTML = `🏆 <span>${totalChal}/33</span> provocări • <span>${state.quizzesPassed.size}/11</span> teste`;
}

function selectCategory(catKey) {
  state.category = catKey;
  document.querySelectorAll('.cat-tab').forEach(b => b.classList.toggle('active', b.dataset.cat === catKey));
  renderLessonButtons();
  selectLesson(CATEGORIES[catKey][0].key);
}

function renderLessonButtons() {
  const sw = document.getElementById('lessonSwitcher');
  sw.innerHTML = CATEGORIES[state.category].map(item => `
    <button class="lesson-btn ${state.lesson === item.key ? 'active' : ''}" data-lesson="${item.key}" onclick="selectLesson('${item.key}')">
      ${item.label}
    </button>
  `).join('');
}

function initPoints() {
  state.pan = { x: 0, y: 0 };
  const w = canvas.width || 780;
  const h = canvas.height || 545;
  const cx = w * 0.5;
  const cy = h * 0.5;

  if (state.lesson === 'tri_angles' || state.lesson === 'tri_lines') {
    state.pts = [
      { id: 'A', x: w * 0.47, y: h * 0.18 },
      { id: 'B', x: w * 0.22, y: h * 0.78 },
      { id: 'C', x: w * 0.74, y: h * 0.78 }
    ];
  } else if (state.lesson === 'thales') {
    state.thalesRatio = 0.5;
    state.pts = [
      { id: 'A', x: w * 0.48, y: h * 0.14 },
      { id: 'B', x: w * 0.20, y: h * 0.82 },
      { id: 'C', x: w * 0.78, y: h * 0.82 }
    ];
  } else if (state.lesson === 'pythagoras') {
    const px = w * 0.42, py = h * 0.63;
    state.pts = [
      { id: 'A', x: px, y: py - 120 },
      { id: 'B', x: px + 160, y: py },
      { id: 'C', x: px, y: py, fixed: true }
    ];
  } else if (state.lesson === 'parallelogram') {
    state.pts = [
      { id: 'A', x: cx - 100, y: cy - 85 },
      { id: 'B', x: cx + 140, y: cy - 85 },
      { id: 'C', x: cx + 85, y: cy + 85, derived: true },
      { id: 'D', x: cx - 155, y: cy + 85 }
    ];
  } else if (state.lesson === 'rectangle') {
    state.pts = [
      { id: 'A', x: cx - 140, y: cy - 85 },
      { id: 'B', x: cx + 140, y: cy - 85 },
      { id: 'C', x: cx + 140, y: cy + 85 },
      { id: 'D', x: cx - 140, y: cy + 85 }
    ];
  } else if (state.lesson === 'rhombus') {
    state.rhombusData = { cx, cy, dx: 155, dy: 105 };
  } else if (state.lesson === 'square') {
    state.pts = [
      { id: 'A', x: cx - 100, y: cy - 100 },
      { id: 'B', x: cx + 100, y: cy - 100 },
      { id: 'C', x: cx + 100, y: cy + 100 },
      { id: 'D', x: cx - 100, y: cy + 100 }
    ];
  } else if (state.lesson === 'trapezoid') {
    applyTrapezoidPreset(state.trapPreset, false);
  } else if (state.lesson === 'regular_poly') {
    state.polySides = 6;
    state.polyRadius = 155;
  } else if (state.lesson === 'circle') {
    state.circleData = { cx, cy, r: 145, angA: -2.35, angB: -0.55, angM: 1.85 };
  }
}

function applyTrapezoidPreset(type, redraw = true) {
  state.trapPreset = type;
  const w = canvas.width || 780, h = canvas.height || 545;
  const cx = w * 0.5, cy = h * 0.5;
  if (type === 'dreptunghic') {
    state.pts = [
      { id: 'A', x: cx - 140, y: cy - 85 },
      { id: 'B', x: cx + 55, y: cy - 85 },
      { id: 'C', x: cx + 150, y: cy + 85 },
      { id: 'D', x: cx - 140, y: cy + 85 }
    ];
  } else if (type === 'oarecare') {
    state.pts = [
      { id: 'A', x: cx - 115, y: cy - 85 },
      { id: 'B', x: cx + 65, y: cy - 85 },
      { id: 'C', x: cx + 165, y: cy + 85 },
      { id: 'D', x: cx - 155, y: cy + 85 }
    ];
  } else {
    state.pts = [
      { id: 'A', x: cx - 85, y: cy - 85 },
      { id: 'B', x: cx + 85, y: cy - 85 },
      { id: 'C', x: cx + 160, y: cy + 85 },
      { id: 'D', x: cx - 160, y: cy + 85 }
    ];
  }
  if (redraw) draw();
}

function resetLesson() {
  initPoints();
  renderControls();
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

  if (lessonKey === 'tri_angles') {
    state.layers = { ...state.layers, anglesVal: true, sidesVal: true, extAngle: true, altitudes: false, medians: false, bisectors: false, circum: false, eulerLine: false };
  } else if (lessonKey === 'tri_lines') {
    state.layers = { ...state.layers, anglesVal: false, sidesVal: false, extAngle: false, altitudes: true, medians: false, bisectors: false, circum: false, eulerLine: false };
  }

  renderLessonButtons();
  const meta = LESSONS[lessonKey];
  document.getElementById('activeAppTitle').textContent = meta.title;
  document.getElementById('floatingHint').textContent = meta.hint;
  document.getElementById('formulaBox').innerHTML = meta.formulas.map(f => `<div class="formula-item">${f}</div>`).join('');

  initPoints();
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
  const presetsCard = document.getElementById('presetsCard');
  const presetBtns = document.getElementById('presetButtons');
  const presetsTitle = document.getElementById('presetsTitle');

  presetsCard.classList.add('hidden');

  if (state.lesson === 'tri_angles') {
    c.innerHTML = `
      ${toggleRow('anglesVal', 'Măsurile unghiurilor (°)', '#2563eb', L.anglesVal)}
      ${toggleRow('sidesVal', 'Lungimile laturilor (cm)', '#0f172a', L.sidesVal)}
      ${toggleRow('extAngle', 'Unghi exterior în C', '#f59e0b', L.extAngle)}
    `;
  } else if (state.lesson === 'tri_lines') {
    c.innerHTML = `
      ${toggleRow('altitudes', 'Înălțimi & Ortocentru (H)', '#dc2626', L.altitudes)}
      ${toggleRow('medians', 'Mediane & Centru greutate (G)', '#16a34a', L.medians)}
      ${toggleRow('bisectors', 'Bisectoare & Cerc înscris (I)', '#0891b2', L.bisectors)}
      ${toggleRow('circum', 'Mediatoare & Cerc circumscris (O)', '#9333ea', L.circum)}
      ${toggleRow('eulerLine', 'Dreapta lui Euler (H–G–O)', '#d97706', L.eulerLine)}
    `;
  } else if (state.lesson === 'thales') {
    presetsCard.classList.remove('hidden');
    presetsTitle.textContent = 'Poziția Paralelei MN ∥ BC';
    presetBtns.innerHTML = `
      <div class="slider-control">
        <label><span>Raport k = AM / AB</span><span id="thalesValLabel">${state.thalesRatio.toFixed(2)}</span></label>
        <input type="range" min="0.15" max="0.85" step="0.01" value="${state.thalesRatio}"
          oninput="state.thalesRatio=parseFloat(this.value); document.getElementById('thalesValLabel').textContent=state.thalesRatio.toFixed(2); draw();" />
      </div>
      <div class="preset-grid" style="margin-top:8px;">
        <button class="preset-chip" onclick="state.thalesRatio=0.25; renderControls(); draw();">k = 1/4</button>
        <button class="preset-chip" onclick="state.thalesRatio=0.50; renderControls(); draw();">Linie mijlocie (1/2)</button>
        <button class="preset-chip" onclick="state.thalesRatio=0.75; renderControls(); draw();">k = 3/4</button>
      </div>
    `;
    c.innerHTML = `
      ${toggleRow('sidesVal', 'Lungimile segmentelor (cm)', '#2563eb', L.sidesVal)}
    `;
  } else if (state.lesson === 'pythagoras') {
    c.innerHTML = `
      ${toggleRow('pythSquares', 'Pătratele ariilor (a², b², c²)', '#2563eb', L.pythSquares)}
      ${toggleRow('pythAltitude', 'Înălțimea h și proiecțiile p, q', '#9333ea', L.pythAltitude)}
      ${toggleRow('sidesVal', 'Etichete laturi (a, b, c)', '#0f172a', L.sidesVal)}
    `;
  } else if (state.lesson === 'parallelogram') {
    c.innerHTML = `
      ${toggleRow('anglesVal', 'Măsurile unghiurilor (°)', '#2563eb', L.anglesVal)}
      ${toggleRow('sidesVal', 'Lungimile laturilor (cm)', '#0f172a', L.sidesVal)}
      ${toggleRow('diagonals', 'Diagonalele (AC și BD)', '#dc2626', L.diagonals)}
      ${toggleRow('heightLine', 'Înălțimea h din A pe CD', '#16a34a', L.heightLine)}
    `;
  } else if (state.lesson === 'rectangle') {
    c.innerHTML = `
      ${toggleRow('sidesVal', 'Lungime (L) și Lățime (l)', '#2563eb', L.sidesVal)}
      ${toggleRow('diagonals', 'Diagonalele (AC = BD)', '#dc2626', L.diagonals)}
      ${toggleRow('sqGrid', 'Caroiaj unitar (1 cm²)', '#16a34a', L.sqGrid)}
    `;
  } else if (state.lesson === 'rhombus') {
    c.innerHTML = `
      ${toggleRow('sidesVal', 'Latura și diagonalele (cm)', '#2563eb', L.sidesVal)}
      ${toggleRow('diagonals', 'Diagonalele perpendiculare', '#dc2626', L.diagonals)}
      ${toggleRow('inscribedCircle', 'Cercul înscris în romb', '#0891b2', L.inscribedCircle)}
    `;
  } else if (state.lesson === 'square') {
    c.innerHTML = `
      ${toggleRow('sidesVal', 'Latura l (cm)', '#2563eb', L.sidesVal)}
      ${toggleRow('diagonals', 'Diagonalele (d = l√2)', '#dc2626', L.diagonals)}
      ${toggleRow('sqGrid', 'Caroiaj unitar (1 cm²)', '#16a34a', L.sqGrid)}
      ${toggleRow('inscribedCircle', 'Cerc înscris (r = l/2)', '#0891b2', L.inscribedCircle)}
      ${toggleRow('circumCircle', 'Cerc circumscris (R = l√2/2)', '#9333ea', L.circumCircle)}
    `;
  } else if (state.lesson === 'trapezoid') {
    presetsCard.classList.remove('hidden');
    presetsTitle.textContent = 'Tip de Trapez';
    presetBtns.innerHTML = `
      <div class="preset-grid">
        <button class="preset-chip" onclick="applyTrapezoidPreset('isoscel')">Trapez Isoscel</button>
        <button class="preset-chip" onclick="applyTrapezoidPreset('dreptunghic')">Trapez Dreptunghic</button>
        <button class="preset-chip" onclick="applyTrapezoidPreset('oarecare')">Trapez Oarecare</button>
      </div>
    `;
    c.innerHTML = `
      ${toggleRow('sidesVal', 'Bazele și laturile (cm)', '#2563eb', L.sidesVal)}
      ${toggleRow('midlineTrap', 'Linia mijlocie (MN)', '#16a34a', L.midlineTrap)}
      ${toggleRow('heightLine', 'Înălțimea trapezului (h)', '#d97706', L.heightLine)}
      ${toggleRow('diagonals', 'Diagonalele (AC și BD)', '#dc2626', L.diagonals)}
    `;
  } else if (state.lesson === 'regular_poly') {
    presetsCard.classList.remove('hidden');
    presetsTitle.textContent = 'Parametri Poligon Regulat';
    presetBtns.innerHTML = `
      <div class="slider-control">
        <label><span>Număr laturi (n)</span><span id="polyNLabel">${state.polySides} (${POLY_NAMES[state.polySides]})</span></label>
        <input type="range" min="3" max="12" step="1" value="${state.polySides}"
          oninput="state.polySides=parseInt(this.value); document.getElementById('polyNLabel').textContent=state.polySides + ' (' + POLY_NAMES[state.polySides] + ')'; draw();" />
      </div>
      <div class="slider-control">
        <label><span>Raza circumscrisă (R)</span><span id="polyRLabel">${(state.polyRadius/40).toFixed(2)} cm</span></label>
        <input type="range" min="70" max="200" step="2" value="${state.polyRadius}"
          oninput="state.polyRadius=parseInt(this.value); document.getElementById('polyRLabel').textContent=(state.polyRadius/40).toFixed(2)+' cm'; draw();" />
      </div>
    `;
    c.innerHTML = `
      ${toggleRow('circumCircle', 'Cerc circumscris (R)', '#9333ea', L.circumCircle)}
      ${toggleRow('inscribedCircle', 'Cerc înscris (r = apotema)', '#0891b2', L.inscribedCircle)}
      ${toggleRow('apothem', 'Apotema (aₙ) și razele', '#dc2626', L.apothem)}
    `;
  } else if (state.lesson === 'circle') {
    c.innerHTML = `
      ${toggleRow('circleCenterAngle', 'Unghi la centru (∢AOB)', '#2563eb', L.circleCenterAngle)}
      ${toggleRow('circleInscribedAngle', 'Unghi înscris (∢AMB)', '#16a34a', L.circleInscribedAngle)}
      ${toggleRow('circleSector', 'Sectorul circular AOB', '#9333ea', L.circleSector)}
      ${toggleRow('circleChord', 'Coarda [AB] și distanța la O', '#d97706', L.circleChord)}
      ${toggleRow('circleTangent', 'Tangenta la cerc în A', '#dc2626', L.circleTangent)}
    `;
  }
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

// --- UTILITARE MATEMATICE & DESEN ---
function dist(p1, p2) { return Math.hypot(p2.x - p1.x, p2.y - p1.y); }

function angleBetween(V, P1, P2) {
  const v1x = P1.x - V.x, v1y = P1.y - V.y;
  const v2x = P2.x - V.x, v2y = P2.y - V.y;
  const dot = v1x * v2x + v1y * v2y;
  const mag = (Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y)) || 1;
  return Math.round(Math.acos(Math.max(-1, Math.min(1, dot / mag))) * 180 / Math.PI);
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
    ctx.arc(p.x, p.y, 13, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(37, 99, 235, 0.16)';
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(p.x, p.y, interactive ? 7.2 : 5, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = dark ? '#0f172a' : '#ffffff';
  ctx.stroke();

  if (label) {
    ctx.fillStyle = dark ? '#f1f5f9' : '#0f172a';
    ctx.font = 'bold 13px Inter, Segoe UI, sans-serif';
    const extra = (interactive && document.getElementById('showCoords').checked) ? ` (${Math.round(p.x)},${Math.round(p.y)})` : '';
    ctx.fillText(label + extra, p.x + 10, p.y - 9);
  }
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
  ctx.arc(V.x, V.y, 22, a1, a1 + diff, diff < 0);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function setMetricsUI(rowsHtml, bannerText, m) {
  document.getElementById('dynamicMetrics').innerHTML = rowsHtml;
  document.getElementById('theoremBanner').textContent = bannerText;
  if (state.step === 'challenge') verifyChallenge(m);
}

// --- METRICI & RANDARE PENTRU FIECARE DIN CELE 12 APLICAȚII ---
function getTriangleMetrics() {
  const [A, B, C] = state.pts;
  const a = dist(B, C), b = dist(A, C), c = dist(A, B);
  const degA = Math.round(Math.acos(Math.max(-1, Math.min(1, (b*b + c*c - a*a)/(2*b*c)))) * 180 / Math.PI);
  const degB = Math.round(Math.acos(Math.max(-1, Math.min(1, (a*a + c*c - b*b)/(2*a*c)))) * 180 / Math.PI);
  const degC = 180 - degA - degB;
  const aCm = +(a/40).toFixed(2), bCm = +(b/40).toFixed(2), cCm = +(c/40).toFixed(2);
  const perim = +(aCm + bCm + cCm).toFixed(2);
  const s = perim / 2;
  const area = +Math.sqrt(Math.max(0, s*(s-aCm)*(s-bCm)*(s-cCm))).toFixed(2);
  return { A: degA, B: degB, C: degC, aCm, bCm, cCm, a, b, c, perim, area };
}

function drawTriangleModules() {
  const [A, B, C] = state.pts;
  const L = state.layers;
  const m = getTriangleMetrics();

  ctx.beginPath();
  ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.lineTo(C.x, C.y); ctx.closePath();
  ctx.fillStyle = 'rgba(37, 99, 235, 0.08)';
  ctx.fill();

  if (document.getElementById('showAnglesArc').checked) {
    drawAngleArc(A, B, C, 'rgba(37, 99, 235, 0.22)');
    drawAngleArc(B, A, C, 'rgba(37, 99, 235, 0.22)');
    drawAngleArc(C, A, B, 'rgba(37, 99, 235, 0.22)');
  }

  if (state.lesson === 'tri_angles' && L.extAngle) {
    const dx = C.x - B.x, dy = C.y - B.y, len = Math.hypot(dx, dy) || 1;
    const D = { x: C.x + (dx/len)*95, y: C.y + (dy/len)*95 };
    drawSeg(C, D, '#f59e0b', 2.4, [6, 4]);
    drawAngleArc(C, A, D, 'rgba(245, 158, 11, 0.30)');
    ctx.fillStyle = '#d97706'; ctx.font = 'bold 13px Inter, sans-serif';
    ctx.fillText(`Ext: ${m.A + m.B}°`, C.x + 22, C.y - 18);
  }

  let H = null, G = null, O = null;
  if (state.lesson === 'tri_lines') {
    const D = 2 * (A.x*(B.y - C.y) + B.x*(C.y - A.y) + C.x*(A.y - B.y));
    if (Math.abs(D) > 1e-4) {
      O = {
        x: ((A.x*A.x + A.y*A.y)*(B.y - C.y) + (B.x*B.x + B.y*B.y)*(C.y - A.y) + (C.x*C.x + C.y*C.y)*(A.y - B.y)) / D,
        y: ((A.x*A.x + A.y*A.y)*(C.x - B.x) + (B.x*B.x + B.y*B.y)*(A.x - C.x) + (C.x*C.x + C.y*C.y)*(B.x - A.x)) / D
      };
    }
    G = { x: (A.x+B.x+C.x)/3, y: (A.y+B.y+C.y)/3 };
    const pA = projectPoint(A, B, C), pB = projectPoint(B, A, C), pC = projectPoint(C, A, B);
    H = lineIntersect(A, pA, B, pB);

    if (L.circum && O) {
      ctx.save(); ctx.beginPath(); ctx.arc(O.x, O.y, dist(O, A), 0, Math.PI*2);
      ctx.strokeStyle = 'rgba(147, 51, 234, 0.48)'; ctx.setLineDash([6, 5]); ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
      drawPoint(O, 'O', '#9333ea', false);
    }
    if (L.bisectors) {
      const P = m.a + m.b + m.c;
      const I = { x: (m.a*A.x + m.b*B.x + m.c*C.x)/P, y: (m.a*A.y + m.b*B.y + m.c*C.y)/P };
      drawSeg(A, I, '#0891b2', 1.5, [4, 4]); drawSeg(B, I, '#0891b2', 1.5, [4, 4]); drawSeg(C, I, '#0891b2', 1.5, [4, 4]);
      ctx.save(); ctx.beginPath(); ctx.arc(I.x, I.y, dist(I, projectPoint(I, B, C)), 0, Math.PI*2);
      ctx.strokeStyle = 'rgba(8, 145, 178, 0.65)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
      drawPoint(I, 'I', '#0891b2', false);
    }
    if (L.medians) {
      drawSeg(A, { x:(B.x+C.x)/2, y:(B.y+C.y)/2 }, '#16a34a', 1.7, [5, 4]);
      drawSeg(B, { x:(A.x+C.x)/2, y:(A.y+C.y)/2 }, '#16a34a', 1.7, [5, 4]);
      drawSeg(C, { x:(A.x+B.x)/2, y:(A.y+B.y)/2 }, '#16a34a', 1.7, [5, 4]);
      drawPoint(G, 'G', '#16a34a', false);
    }
    if (L.altitudes) {
      drawSeg(A, pA, '#dc2626', 1.7); drawSeg(B, pB, '#dc2626', 1.7); drawSeg(C, pC, '#dc2626', 1.7);
      if (H) {
        drawSeg(pA, H, '#dc2626', 1.2, [4, 4]); drawSeg(pB, H, '#dc2626', 1.2, [4, 4]); drawSeg(pC, H, '#dc2626', 1.2, [4, 4]);
        drawPoint(H, 'H', '#dc2626', false);
      }
    }
    if (L.eulerLine && H && O) {
      drawSeg(H, O, '#d97706', 2.4, [8, 4]);
    }
  }

  drawSeg(A, B, '#2563eb', 3); drawSeg(B, C, '#2563eb', 3); drawSeg(C, A, '#2563eb', 3);

  if (L.sidesVal) {
    ctx.fillStyle = '#64748b'; ctx.font = '600 12px Inter, sans-serif';
    ctx.fillText(`AB = ${m.cCm}`, (A.x+B.x)/2 - 36, (A.y+B.y)/2 - 6);
    ctx.fillText(`BC = ${m.aCm}`, (B.x+C.x)/2 - 24, (B.y+C.y)/2 + 18);
    ctx.fillText(`AC = ${m.bCm}`, (A.x+C.x)/2 + 10, (A.y+C.y)/2 - 6);
  }
  if (L.anglesVal) {
    ctx.fillStyle = '#2563eb'; ctx.font = 'bold 13px Inter, sans-serif';
    ctx.fillText(`${m.A}°`, A.x - 10, A.y + 26);
    ctx.fillText(`${m.B}°`, B.x + 15, B.y - 8);
    ctx.fillText(`${m.C}°`, C.x - 34, C.y - 8);
  }
  state.pts.forEach(p => drawPoint(p, p.id, '#2563eb', true));

  const angleType = (m.A === 90 || m.B === 90 || m.C === 90) ? 'Dreptunghic' : (m.A > 90 || m.B > 90 || m.C > 90) ? 'Obtuzunghic' : 'Ascuțitunghic';
  const sideType = (Math.abs(m.aCm - m.bCm) <= 0.25 && Math.abs(m.bCm - m.cCm) <= 0.25) ? 'Echilateral' :
                   (Math.abs(m.aCm - m.bCm) <= 0.25 || Math.abs(m.bCm - m.cCm) <= 0.25 || Math.abs(m.aCm - m.cCm) <= 0.25) ? 'Isoscel' : 'Oarecare';

  setMetricsUI(`
    <div class="metric-item"><span>Unghiuri (A / B / C)</span><span class="metric-val">${m.A}° / ${m.B}° / ${m.C}°</span></div>
    <div class="metric-item"><span>Laturi (AB / BC / AC)</span><span class="metric-val">${m.cCm} / ${m.aCm} / ${m.bCm} cm</span></div>
    <div class="metric-item"><span>Perimetru (P)</span><span class="metric-val">${m.perim} cm</span></div>
    <div class="metric-item"><span>Arie (S)</span><span class="metric-val" style="color:var(--success)">${m.area} cm²</span></div>
  `, `Triunghi ${angleType} • ${sideType} (∑ = 180°)`, m);
}

function drawThalesModule() {
  const [A, B, C] = state.pts;
  const k = state.thalesRatio;
  const M = { x: A.x + (B.x - A.x)*k, y: A.y + (B.y - A.y)*k };
  const N = { x: A.x + (C.x - A.x)*k, y: A.y + (C.y - A.y)*k };

  ctx.beginPath();
  ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.lineTo(C.x, C.y); ctx.closePath();
  ctx.fillStyle = 'rgba(37, 99, 235, 0.07)'; ctx.fill();

  ctx.beginPath();
  ctx.moveTo(A.x, A.y); ctx.lineTo(M.x, M.y); ctx.lineTo(N.x, N.y); ctx.closePath();
  ctx.fillStyle = 'rgba(22, 163, 74, 0.14)'; ctx.fill();

  drawSeg(A, B, '#2563eb', 3); drawSeg(B, C, '#2563eb', 3); drawSeg(C, A, '#2563eb', 3);
  drawSeg(M, N, '#16a34a', 3);

  const am = +(dist(A, M)/40).toFixed(2), mb = +(dist(M, B)/40).toFixed(2);
  const an = +(dist(A, N)/40).toFixed(2), nc = +(dist(N, C)/40).toFixed(2);
  const mn = +(dist(M, N)/40).toFixed(2), bc = +(dist(B, C)/40).toFixed(2);

  if (state.layers.sidesVal) {
    ctx.fillStyle = '#16a34a'; ctx.font = 'bold 12px Inter, sans-serif';
    ctx.fillText(`MN = ${mn} cm`, (M.x+N.x)/2 - 28, (M.y+N.y)/2 - 8);
    ctx.fillStyle = '#2563eb';
    ctx.fillText(`BC = ${bc} cm`, (B.x+C.x)/2 - 28, (B.y+C.y)/2 + 18);
  }

  drawPoint(M, 'M', '#16a34a', false);
  drawPoint(N, 'N', '#16a34a', false);
  state.pts.forEach(p => drawPoint(p, p.id, '#2563eb', true));

  const ratio = +(am / (mb || 0.01)).toFixed(2);
  setMetricsUI(`
    <div class="metric-item"><span>AM / MB</span><span class="metric-val">${am} / ${mb} = ${ratio}</span></div>
    <div class="metric-item"><span>AN / NC</span><span class="metric-val">${an} / ${nc} = ${ratio}</span></div>
    <div class="metric-item"><span>MN și BC</span><span class="metric-val" style="color:var(--success)">${mn} cm  |  ${bc} cm</span></div>
    <div class="metric-item"><span>Raport MN / BC</span><span class="metric-val" style="color:var(--primary)">${k.toFixed(2)}</span></div>
  `, Math.abs(k - 0.5) <= 0.02 ? 'Caz particular: MN este LINIE MIJLOCIE (MN = BC/2)' : `Teorema lui Thales: AM/MB = AN/NC = ${ratio}`, { am, mb, an, nc, mn, bc, ratio });
}

function drawSquareOnSegment(P1, P2, fillColor, strokeColor, label) {
  const dx = P2.x - P1.x, dy = P2.y - P1.y;
  const nx = dy, ny = -dx;
  const P3 = { x: P2.x + nx, y: P2.y + ny }, P4 = { x: P1.x + nx, y: P1.y + ny };
  ctx.save();
  ctx.beginPath(); ctx.moveTo(P1.x, P1.y); ctx.lineTo(P2.x, P2.y); ctx.lineTo(P3.x, P3.y); ctx.lineTo(P4.x, P4.y); ctx.closePath();
  ctx.fillStyle = fillColor; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = strokeColor; ctx.stroke();
  ctx.fillStyle = strokeColor; ctx.font = 'bold 13px Inter, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(label, (P1.x+P2.x+P3.x+P4.x)/4, (P1.y+P2.y+P3.y+P4.y)/4 + 5);
  ctx.restore();
}

function drawPythagorasModule() {
  const [A, B, C] = state.pts;
  const b = +(dist(A, C)/40).toFixed(2), a = +(dist(B, C)/40).toFixed(2), c = +Math.hypot(a, b).toFixed(2);
  const a2 = +(a*a).toFixed(2), b2 = +(b*b).toFixed(2), c2 = +(a2+b2).toFixed(2);
  const h = +((a*b)/(c || 1)).toFixed(2);
  const p = +(a2/(c || 1)).toFixed(2), q = +(b2/(c || 1)).toFixed(2);

  if (state.layers.pythSquares) {
    drawSquareOnSegment(C, A, 'rgba(37, 99, 235, 0.13)', '#2563eb', `b² = ${b2}`);
    drawSquareOnSegment(B, C, 'rgba(22, 163, 74, 0.13)', '#16a34a', `a² = ${a2}`);
    drawSquareOnSegment(A, B, 'rgba(220, 38, 38, 0.13)', '#dc2626', `c² = ${c2}`);
  }

  ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.lineTo(C.x, C.y); ctx.closePath();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.08)'; ctx.fill();

  drawSeg({ x: C.x, y: C.y - 16 }, { x: C.x + 16, y: C.y - 16 }, '#0f172a', 1.8);
  drawSeg({ x: C.x + 16, y: C.y - 16 }, { x: C.x + 16, y: C.y }, '#0f172a', 1.8);

  if (state.layers.pythAltitude) {
    const D = projectPoint(C, A, B);
    drawSeg(C, D, '#9333ea', 2.4, [5, 3]);
    drawPoint(D, 'D', '#9333ea', false);
  }

  drawSeg(A, C, '#2563eb', 3.2); drawSeg(B, C, '#16a34a', 3.2); drawSeg(A, B, '#dc2626', 3.2);
  if (state.layers.sidesVal) {
    ctx.fillStyle = '#2563eb'; ctx.font = 'bold 12px Inter, sans-serif'; ctx.fillText(`b = ${b}`, C.x - 52, (A.y+C.y)/2);
    ctx.fillStyle = '#16a34a'; ctx.fillText(`a = ${a}`, (B.x+C.x)/2 - 18, C.y + 20);
    ctx.fillStyle = '#dc2626'; ctx.fillText(`c = ${c}`, (A.x+B.x)/2 + 10, (A.y+B.y)/2 - 8);
  }

  drawPoint(C, 'C (90°)', '#64748b', false); drawPoint(A, 'A', '#2563eb', true); drawPoint(B, 'B', '#16a34a', true);

  setMetricsUI(`
    <div class="metric-item"><span>Catete a / b</span><span class="metric-val">${a} cm / ${b} cm</span></div>
    <div class="metric-item"><span>Ipotenuza c</span><span class="metric-val" style="color:var(--danger)">${c} cm (c² = ${c2})</span></div>
    <div class="metric-item"><span>Înălțime h = ab/c</span><span class="metric-val" style="color:#9333ea">${h} cm (h² = ${(h*h).toFixed(2)})</span></div>
    <div class="metric-item"><span>Proiecții p / q</span><span class="metric-val">${p} cm / ${q} cm</span></div>
  `, `Pitagora: ${a2} + ${b2} = ${c2}  |  h² = p·q ≈ ${(p*q).toFixed(2)}`, { a, b, c, a2, b2, c2, h, p, q });
}

function drawParallelogramModule() {
  const [A, B, C, D] = state.pts;
  // Asigurăm C = B + (D - A)
  C.x = B.x + (D.x - A.x); C.y = B.y + (D.y - A.y);

  ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.lineTo(C.x, C.y); ctx.lineTo(D.x, D.y); ctx.closePath();
  ctx.fillStyle = 'rgba(37, 99, 235, 0.09)'; ctx.fill();

  if (document.getElementById('showAnglesArc').checked) {
    drawAngleArc(A, D, B, 'rgba(37, 99, 235, 0.22)'); drawAngleArc(B, A, C, 'rgba(22, 163, 74, 0.22)');
    drawAngleArc(C, B, D, 'rgba(37, 99, 235, 0.22)'); drawAngleArc(D, C, A, 'rgba(22, 163, 74, 0.22)');
  }

  if (state.layers.diagonals) {
    drawSeg(A, C, '#dc2626', 1.8, [6, 4]); drawSeg(B, D, '#dc2626', 1.8, [6, 4]);
    drawPoint({ x: (A.x+C.x)/2, y: (A.y+C.y)/2 }, 'O', '#dc2626', false);
  }

  const foot = projectPoint(A, D, C);
  const hCm = +(dist(A, foot)/40).toFixed(2);
  if (state.layers.heightLine) {
    drawSeg(A, foot, '#16a34a', 2, [4, 4]);
    drawPoint(foot, 'E', '#16a34a', false);
  }

  drawSeg(A, B, '#2563eb', 3); drawSeg(B, C, '#2563eb', 3); drawSeg(C, D, '#2563eb', 3); drawSeg(D, A, '#2563eb', 3);

  const ab = +(dist(A, B)/40).toFixed(2), ad = +(dist(A, D)/40).toFixed(2);
  const angA = angleBetween(A, D, B), angB = 180 - angA;
  const area = +(ab * hCm).toFixed(2), perim = +(2*(ab + ad)).toFixed(2);

  if (state.layers.sidesVal) {
    ctx.fillStyle = '#64748b'; ctx.font = '600 12px Inter, sans-serif';
    ctx.fillText(`b = ${ab} cm`, (A.x+B.x)/2 - 24, (A.y+B.y)/2 - 8);
    ctx.fillText(`a = ${ad} cm`, (A.x+D.x)/2 - 48, (A.y+D.y)/2);
  }
  if (state.layers.anglesVal) {
    ctx.fillStyle = '#2563eb'; ctx.font = 'bold 12px Inter, sans-serif';
    ctx.fillText(`${angA}°`, A.x + 12, A.y + 20); ctx.fillText(`${angB}°`, B.x - 32, B.y + 20);
  }

  drawPoint(A, 'A', '#2563eb', true); drawPoint(B, 'B', '#2563eb', true); drawPoint(D, 'D', '#2563eb', true);
  drawPoint(C, 'C', '#64748b', false);

  setMetricsUI(`
    <div class="metric-item"><span>Laturi (b / a)</span><span class="metric-val">${ab} cm / ${ad} cm</span></div>
    <div class="metric-item"><span>Unghiuri (∢A / ∢B)</span><span class="metric-val">${angA}° / ${angB}° (∑ = 180°)</span></div>
    <div class="metric-item"><span>Înălțime (h) / Perimetru</span><span class="metric-val">${hCm} cm / ${perim} cm</span></div>
    <div class="metric-item"><span>Arie (b · h)</span><span class="metric-val" style="color:var(--success)">${area} cm²</span></div>
  `, `Paralelogram: AB = CD = ${ab} cm • A = ${area} cm²`, { ab, ad, angA, angB, hCm, area, perim });
}

function drawRectangleOrSquare(isSquare) {
  const [A, B, C, D] = state.pts;
  const L = state.layers;
  const w = +(dist(A, B)/40).toFixed(2), h = +(dist(B, C)/40).toFixed(2);
  const diag = +Math.hypot(w, h).toFixed(2), perim = +(2*(w+h)).toFixed(2), area = +(w*h).toFixed(2);
  const cx = (A.x + C.x)/2, cy = (A.y + C.y)/2;

  ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.lineTo(C.x, C.y); ctx.lineTo(D.x, D.y); ctx.closePath();
  ctx.fillStyle = 'rgba(37, 99, 235, 0.10)'; ctx.fill();

  if (L.sqGrid) {
    for (let x = A.x + 40; x < B.x; x += 40) drawSeg({ x, y: A.y }, { x, y: D.y }, 'rgba(22, 163, 74, 0.25)', 1);
    for (let y = A.y + 40; y < D.y; y += 40) drawSeg({ x: A.x, y }, { x: B.x, y }, 'rgba(22, 163, 74, 0.25)', 1);
  }

  if (isSquare && L.inscribedCircle) {
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, dist(A, B)/2, 0, Math.PI*2);
    ctx.strokeStyle = 'rgba(8, 145, 178, 0.75)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
  }
  if (isSquare && L.circumCircle) {
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, dist(A, C)/2, 0, Math.PI*2);
    ctx.strokeStyle = 'rgba(147, 51, 234, 0.65)'; ctx.setLineDash([6, 4]); ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
  }

  if (L.diagonals) {
    drawSeg(A, C, '#dc2626', 1.9, [6, 4]); drawSeg(B, D, '#dc2626', 1.9, [6, 4]);
    drawPoint({ x: cx, y: cy }, 'O', '#dc2626', false);
  }

  drawSeg(A, B, '#2563eb', 3.2); drawSeg(B, C, '#2563eb', 3.2); drawSeg(C, D, '#2563eb', 3.2); drawSeg(D, A, '#2563eb', 3.2);

  if (L.sidesVal) {
    ctx.fillStyle = '#2563eb'; ctx.font = 'bold 13px Inter, sans-serif';
    ctx.fillText(isSquare ? `l = ${w} cm` : `L = ${w} cm`, (A.x+B.x)/2 - 26, A.y - 10);
    ctx.fillText(`l = ${h} cm`, B.x + 12, (B.y+C.y)/2 + 4);
  }

  state.pts.forEach(p => drawPoint(p, p.id, '#2563eb', true));

  setMetricsUI(`
    <div class="metric-item"><span>${isSquare ? 'Latura (l)' : 'Lungime (L) × Lățime (l)'}</span><span class="metric-val">${isSquare ? `${w} cm` : `${w} × ${h} cm`}</span></div>
    <div class="metric-item"><span>Diagonale (AC = BD)</span><span class="metric-val" style="color:var(--danger)">${diag} cm</span></div>
    <div class="metric-item"><span>Perimetru (P)</span><span class="metric-val">${perim} cm</span></div>
    <div class="metric-item"><span>Arie (S)</span><span class="metric-val" style="color:var(--success)">${area} cm²</span></div>
  `, isSquare ? `Pătrat: d = l√2 ≈ ${diag} cm • r = ${(w/2).toFixed(2)} cm` : `Dreptunghi: AC = BD = ${diag} cm • A = ${area} cm²`,
  isSquare ? { l: w, diag, perim, area } : { w, h, diag, perim, area });
}

function drawRhombusModule() {
  const rd = state.rhombusData;
  const A = { x: rd.cx, y: rd.cy - rd.dy };
  const B = { x: rd.cx + rd.dx, y: rd.cy };
  const C = { x: rd.cx, y: rd.cy + rd.dy };
  const D = { x: rd.cx - rd.dx, y: rd.cy };
  const O = { x: rd.cx, y: rd.cy };

  const d1 = +((2 * rd.dx)/40).toFixed(2), d2 = +((2 * rd.dy)/40).toFixed(2);
  const side = +(dist(A, B)/40).toFixed(2);
  const area = +((d1 * d2)/2).toFixed(2), perim = +(4 * side).toFixed(2);
  const rIn = dist(O, projectPoint(O, A, B));

  ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.lineTo(C.x, C.y); ctx.lineTo(D.x, D.y); ctx.closePath();
  ctx.fillStyle = 'rgba(79, 70, 229, 0.09)'; ctx.fill();

  if (state.layers.inscribedCircle) {
    ctx.save(); ctx.beginPath(); ctx.arc(O.x, O.y, rIn, 0, Math.PI*2);
    ctx.strokeStyle = 'rgba(8, 145, 178, 0.75)'; ctx.lineWidth = 2.2; ctx.stroke(); ctx.restore();
  }
  if (state.layers.diagonals) {
    drawSeg(A, C, '#dc2626', 2, [6, 4]); drawSeg(B, D, '#dc2626', 2, [6, 4]);
    drawSeg({ x: O.x + 12, y: O.y }, { x: O.x + 12, y: O.y - 12 }, '#dc2626', 1.4);
    drawSeg({ x: O.x + 12, y: O.y - 12 }, { x: O.x, y: O.y - 12 }, '#dc2626', 1.4);
  }

  drawSeg(A, B, '#2563eb', 3.2); drawSeg(B, C, '#2563eb', 3.2); drawSeg(C, D, '#2563eb', 3.2); drawSeg(D, A, '#2563eb', 3.2);

  if (state.layers.sidesVal) {
    ctx.fillStyle = '#2563eb'; ctx.font = 'bold 12px Inter, sans-serif';
    ctx.fillText(`l = ${side} cm`, (A.x+B.x)/2 + 8, (A.y+B.y)/2 - 6);
  }

  drawPoint(O, 'O', '#dc2626', false);
  drawPoint(A, 'A', '#2563eb', true); drawPoint(B, 'B', '#2563eb', true);
  drawPoint(C, 'C', '#64748b', false); drawPoint(D, 'D', '#64748b', false);

  setMetricsUI(`
    <div class="metric-item"><span>Diagonale (d₁ / d₂)</span><span class="metric-val" style="color:var(--danger)">${d1} cm / ${d2} cm</span></div>
    <div class="metric-item"><span>Latura (l) / Perimetru</span><span class="metric-val">${side} cm / ${perim} cm</span></div>
    <div class="metric-item"><span>Raza cerc înscris (r)</span><span class="metric-val">${(rIn/40).toFixed(2)} cm</span></div>
    <div class="metric-item"><span>Arie (d₁·d₂ / 2)</span><span class="metric-val" style="color:var(--success)">${area} cm²</span></div>
  `, `Romb: AC ⊥ BD • A = (${d1} × ${d2}) / 2 = ${area} cm²`, { d1, d2, side, area, perim });
}

function drawTrapezoidModule() {
  const [A, B, C, D] = state.pts;
  const L = state.layers;

  ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.lineTo(C.x, C.y); ctx.lineTo(D.x, D.y); ctx.closePath();
  ctx.fillStyle = 'rgba(37, 99, 235, 0.09)'; ctx.fill();

  const bSmall = +(dist(A, B)/40).toFixed(2), bBig = +(dist(D, C)/40).toFixed(2);
  const hCm = +(Math.abs(D.y - A.y)/40).toFixed(2);
  const midLen = +((bSmall + bBig)/2).toFixed(2);
  const area = +(midLen * hCm).toFixed(2);
  const perim = +(bSmall + bBig + dist(A, D)/40 + dist(B, C)/40).toFixed(2);
  const angD = angleBetween(D, A, C);

  if (L.diagonals) {
    drawSeg(A, C, '#dc2626', 1.7, [5, 4]); drawSeg(B, D, '#dc2626', 1.7, [5, 4]);
  }
  if (L.midlineTrap) {
    const M = { x: (A.x+D.x)/2, y: (A.y+D.y)/2 }, N = { x: (B.x+C.x)/2, y: (B.y+C.y)/2 };
    drawSeg(M, N, '#16a34a', 2.6);
    drawPoint(M, 'M', '#16a34a', false); drawPoint(N, 'N', '#16a34a', false);
  }
  if (L.heightLine) {
    const Hpt = { x: A.x, y: D.y };
    drawSeg(A, Hpt, '#d97706', 2, [4, 4]);
    drawPoint(Hpt, 'H', '#d97706', false);
  }

  drawSeg(A, B, '#2563eb', 3.2); drawSeg(B, C, '#2563eb', 3.2); drawSeg(C, D, '#2563eb', 3.2); drawSeg(D, A, '#2563eb', 3.2);

  if (L.sidesVal) {
    ctx.fillStyle = '#2563eb'; ctx.font = 'bold 12px Inter, sans-serif';
    ctx.fillText(`b = ${bSmall} cm`, (A.x+B.x)/2 - 24, A.y - 10);
    ctx.fillText(`B = ${bBig} cm`, (D.x+C.x)/2 - 24, D.y + 20);
  }
  state.pts.forEach(p => drawPoint(p, p.id, '#2563eb', true));

  setMetricsUI(`
    <div class="metric-item"><span>Bazele (B / b)</span><span class="metric-val">${bBig} cm / ${bSmall} cm</span></div>
    <div class="metric-item"><span>Linia mijlocie (MN)</span><span class="metric-val" style="color:var(--success)">${midLen} cm</span></div>
    <div class="metric-item"><span>Înălțime (h) / Perimetru</span><span class="metric-val">${hCm} cm / ${perim} cm</span></div>
    <div class="metric-item"><span>Arie [(B+b)·h / 2]</span><span class="metric-val" style="color:var(--primary)">${area} cm²</span></div>
  `, `Trapez: MN = (${bBig} + ${bSmall})/2 = ${midLen} cm`, { bSmall, bBig, hCm, midLen, area, perim, angD });
}

function drawRegularPolygonModule() {
  const n = state.polySides;
  const R = state.polyRadius;
  const cx = canvas.width * 0.5, cy = canvas.height * 0.5;
  const rIn = R * Math.cos(Math.PI / n);
  const pts = [];

  for (let i = 0; i < n; i++) {
    const ang = -Math.PI/2 + (i * 2 * Math.PI) / n;
    pts.push({ x: cx + R * Math.cos(ang), y: cy + R * Math.sin(ang) });
  }

  if (state.layers.circumCircle) {
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI*2);
    ctx.strokeStyle = 'rgba(147, 51, 234, 0.5)'; ctx.setLineDash([6, 4]); ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
  }

  ctx.beginPath();
  pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
  ctx.closePath();
  ctx.fillStyle = 'rgba(37, 99, 235, 0.11)'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#2563eb'; ctx.stroke();

  if (state.layers.inscribedCircle) {
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rIn, 0, Math.PI*2);
    ctx.strokeStyle = 'rgba(8, 145, 178, 0.7)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
  }

  if (state.layers.apothem) {
    const mid = { x: (pts[0].x + pts[1].x)/2, y: (pts[0].y + pts[1].y)/2 };
    drawSeg({ x: cx, y: cy }, pts[0], '#9333ea', 1.8, [4, 4]);
    drawSeg({ x: cx, y: cy }, pts[1], '#9333ea', 1.8, [4, 4]);
    drawSeg({ x: cx, y: cy }, mid, '#dc2626', 2.4);
    drawPoint(mid, 'M', '#dc2626', false);
  }

  drawPoint({ x: cx, y: cy }, 'O', '#0f172a', false);
  pts.forEach((p, i) => drawPoint(p, i < 4 ? ['A','B','C','D'][i] : '', '#2563eb', false));

  const rCm = +(R/40).toFixed(2);
  const sideCm = +(2 * rCm * Math.sin(Math.PI / n)).toFixed(2);
  const apothemCm = +(rCm * Math.cos(Math.PI / n)).toFixed(2);
  const perim = +(n * sideCm).toFixed(2);
  const area = +((perim * apothemCm)/2).toFixed(2);
  const intDeg = +(((n - 2) * 180) / n).toFixed(1);
  const cenDeg = +(360 / n).toFixed(1);

  setMetricsUI(`
    <div class="metric-item"><span>Latură (lₙ) / Apotemă (aₙ)</span><span class="metric-val">${sideCm} cm / ${apothemCm} cm</span></div>
    <div class="metric-item"><span>Unghi interior / la centru</span><span class="metric-val">${intDeg}° / ${cenDeg}°</span></div>
    <div class="metric-item"><span>Perimetru (n · lₙ)</span><span class="metric-val">${perim} cm (Cerc: ${(2*Math.PI*rCm).toFixed(2)})</span></div>
    <div class="metric-item"><span>Arie (P · aₙ / 2)</span><span class="metric-val" style="color:var(--success)">${area} cm²</span></div>
  `, `${POLY_NAMES[n]} (n = ${n}) • R = ${rCm} cm`, { n, rCm, sideCm, apothemCm, perim, area, intDeg });
}

function getCircleMetrics() {
  const cd = state.circleData;
  const O = { x: cd.cx, y: cd.cy };
  const A = { x: cd.cx + cd.r * Math.cos(cd.angA), y: cd.cy + cd.r * Math.sin(cd.angA) };
  const B = { x: cd.cx + cd.r * Math.cos(cd.angB), y: cd.cy + cd.r * Math.sin(cd.angB) };
  const M = { x: cd.cx + cd.r * Math.cos(cd.angM), y: cd.cy + cd.r * Math.sin(cd.angM) };
  const Rpt = { x: cd.cx + cd.r, y: cd.cy };

  const rCm = +(cd.r/40).toFixed(2), dCm = +(2*rCm).toFixed(2);
  const length = +(2 * Math.PI * rCm).toFixed(2), area = +(Math.PI * rCm * rCm).toFixed(2);
  const chordCm = +(dist(A, B)/40).toFixed(2);
  const centerDeg = angleBetween(O, A, B);
  const inscribedDeg = Math.round(centerDeg / 2);
  const sectorArea = +((centerDeg / 360) * area).toFixed(2);
  return { O, A, B, M, Rpt, rCm, dCm, length, area, chordCm, centerDeg, inscribedDeg, sectorArea };
}

function drawCircleModule() {
  const cd = state.circleData;
  const L = state.layers;
  const m = getCircleMetrics();

  ctx.save(); ctx.beginPath(); ctx.arc(m.O.x, m.O.y, cd.r, 0, Math.PI*2);
  ctx.fillStyle = 'rgba(37, 99, 235, 0.05)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#2563eb'; ctx.stroke(); ctx.restore();

  if (L.circleSector) {
    let diff = cd.angB - cd.angA;
    while (diff <= -Math.PI) diff += 2*Math.PI;
    while (diff > Math.PI) diff -= 2*Math.PI;
    ctx.save(); ctx.beginPath(); ctx.moveTo(m.O.x, m.O.y);
    ctx.arc(m.O.x, m.O.y, cd.r, cd.angA, cd.angA + diff, diff < 0);
    ctx.closePath(); ctx.fillStyle = 'rgba(147, 51, 234, 0.16)'; ctx.fill(); ctx.restore();
  }

  drawSeg(m.O, m.Rpt, '#64748b', 2, [5, 4]);
  ctx.fillStyle = '#475569'; ctx.font = 'bold 12px Inter, sans-serif';
  ctx.fillText(`R = ${m.rCm} cm`, (m.O.x+m.Rpt.x)/2 - 22, m.O.y - 8);

  if (L.circleChord) {
    drawSeg(m.A, m.B, '#d97706', 2.4);
    const midAB = { x:(m.A.x+m.B.x)/2, y:(m.A.y+m.B.y)/2 };
    drawSeg(m.O, midAB, '#d97706', 1.4, [3, 3]);
  }
  if (L.circleCenterAngle) {
    drawSeg(m.O, m.A, '#2563eb', 2.2); drawSeg(m.O, m.B, '#2563eb', 2.2);
    if (document.getElementById('showAnglesArc').checked) drawAngleArc(m.O, m.A, m.B, 'rgba(37, 99, 235, 0.25)');
    ctx.fillStyle = '#2563eb'; ctx.font = 'bold 12px Inter, sans-serif';
    ctx.fillText(`∢AOB = ${m.centerDeg}°`, m.O.x - 36, m.O.y + 24);
  }
  if (L.circleInscribedAngle) {
    drawSeg(m.M, m.A, '#16a34a', 2.2); drawSeg(m.M, m.B, '#16a34a', 2.2);
    if (document.getElementById('showAnglesArc').checked) drawAngleArc(m.M, m.A, m.B, 'rgba(22, 163, 74, 0.25)');
    ctx.fillStyle = '#16a34a'; ctx.font = 'bold 12px Inter, sans-serif';
    ctx.fillText(`∢AMB = ${m.inscribedDeg}°`, m.M.x - 34, m.M.y + 24);
  }
  if (L.circleTangent) {
    const vx = m.A.x - m.O.x, vy = m.A.y - m.O.y, len = Math.hypot(vx, vy) || 1;
    const tx = -vy/len, ty = vx/len;
    drawSeg({ x: m.A.x - tx*115, y: m.A.y - ty*115 }, { x: m.A.x + tx*115, y: m.A.y + ty*115 }, '#dc2626', 2.4, [6, 4]);
  }

  drawPoint(m.O, 'O', '#0f172a', false);
  drawPoint(m.Rpt, 'R', '#64748b', true);
  drawPoint(m.A, 'A', '#2563eb', true); drawPoint(m.B, 'B', '#2563eb', true);
  if (L.circleInscribedAngle) drawPoint(m.M, 'M', '#16a34a', true);

  setMetricsUI(`
    <div class="metric-item"><span>Raza (R) / Diametru (D)</span><span class="metric-val">${m.rCm} cm / ${m.dCm} cm</span></div>
    <div class="metric-item"><span>∢AOB vs ∢AMB</span><span class="metric-val">${m.centerDeg}° / ${m.inscribedDeg}°</span></div>
    <div class="metric-item"><span>Lungime (2πR) / Arie (πR²)</span><span class="metric-val">${m.length} cm / ${m.area} cm²</span></div>
    <div class="metric-item"><span>Arie Sector Circular AOB</span><span class="metric-val" style="color:#9333ea">${m.sectorArea} cm²</span></div>
  `, `Teoremă: m(∢AMB) = ½ · m(∢AOB) = ${m.inscribedDeg}°`, m);
}

function drawInfiniteGrid() {
  const dark = document.body.classList.contains('dark-theme');
  const step = 24;
  const ox = ((state.pan.x % step) + step) % step;
  const oy = ((state.pan.y % step) + step) % step;
  ctx.save();
  ctx.fillStyle = dark ? '#334155' : '#cbd5e1';
  for (let x = ox; x < canvas.width; x += step) {
    for (let y = oy; y < canvas.height; y += step) {
      ctx.beginPath();
      ctx.arc(x, y, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawInfiniteGrid();
  ctx.save();
  ctx.translate(state.pan.x, state.pan.y);
  switch (state.lesson) {
    case 'tri_angles':
    case 'tri_lines': drawTriangleModules(); break;
    case 'thales': drawThalesModule(); break;
    case 'pythagoras': drawPythagorasModule(); break;
    case 'parallelogram': drawParallelogramModule(); break;
    case 'rectangle': drawRectangleOrSquare(false); break;
    case 'rhombus': drawRhombusModule(); break;
    case 'square': drawRectangleOrSquare(true); break;
    case 'trapezoid': drawTrapezoidModule(); break;
    case 'regular_poly': drawRegularPolygonModule(); break;
    case 'circle': drawCircleModule(); break;
  }
  ctx.restore();
}

// --- DRAG & DROP LIBER + DERULARE (PAN) INFINITĂ PE GRILĂ ---
function getScreenPointer(e) {
  const rect = canvas.getBoundingClientRect();
  const cx = e.touches ? e.touches[0].clientX : e.clientX;
  const cy = e.touches ? e.touches[0].clientY : e.clientY;
  return { x: cx - rect.left, y: cy - rect.top };
}

function getPointer(e) {
  const sp = getScreenPointer(e);
  return { x: sp.x - state.pan.x, y: sp.y - state.pan.y };
}

function handleStart(e) {
  const pos = getPointer(e);
  const sp = getScreenPointer(e);

  if (state.lesson === 'circle') {
    const m = getCircleMetrics();
    if (dist(pos, m.Rpt) < 26) { state.dragging = 'R'; return; }
    if (dist(pos, m.A) < 26) { state.dragging = 'A'; return; }
    if (dist(pos, m.B) < 26) { state.dragging = 'B'; return; }
    if (state.layers.circleInscribedAngle && dist(pos, m.M) < 26) { state.dragging = 'M'; return; }
  } else if (state.lesson === 'rhombus') {
    const rd = state.rhombusData;
    const A = { x: rd.cx, y: rd.cy - rd.dy }, B = { x: rd.cx + rd.dx, y: rd.cy };
    if (dist(pos, A) < 26) { state.dragging = 'rhombusA'; return; }
    if (dist(pos, B) < 26) { state.dragging = 'rhombusB'; return; }
  } else {
    for (let p of state.pts) {
      if (!p.fixed && !p.derived && dist(pos, p) < 26) {
        state.dragging = p;
        return;
      }
    }
  }

  // Dacă nu s-a apăsat pe un punct, activăm derularea (pan) grilei
  state.panning = true;
  state.panStart = { x: sp.x - state.pan.x, y: sp.y - state.pan.y };
}

function handleMove(e) {
  if (state.panning) {
    if (e.cancelable) e.preventDefault();
    const sp = getScreenPointer(e);
    state.pan.x = sp.x - state.panStart.x;
    state.pan.y = sp.y - state.panStart.y;
    draw();
    return;
  }
  if (!state.dragging) return;
  if (e.cancelable) e.preventDefault();
  const pos = getPointer(e);

  if (state.lesson === 'circle') {
    const cd = state.circleData;
    if (state.dragging === 'R') cd.r = Math.max(55, Math.min(220, pos.x - cd.cx));
    else if (state.dragging === 'A') cd.angA = Math.atan2(pos.y - cd.cy, pos.x - cd.cx);
    else if (state.dragging === 'B') cd.angB = Math.atan2(pos.y - cd.cy, pos.x - cd.cx);
    else if (state.dragging === 'M') cd.angM = Math.atan2(pos.y - cd.cy, pos.x - cd.cx);
    draw(); return;
  }

  if (state.lesson === 'rhombus') {
    const rd = state.rhombusData;
    if (state.dragging === 'rhombusA') rd.dy = Math.max(45, Math.min(210, rd.cy - pos.y));
    if (state.dragging === 'rhombusB') rd.dx = Math.max(45, Math.min(270, pos.x - rd.cx));
    draw(); return;
  }

  if (state.lesson === 'rectangle' || state.lesson === 'square') {
    const cx = canvas.width * 0.5, cy = canvas.height * 0.5;
    let dx = Math.max(40, Math.min(265, Math.abs(pos.x - cx)));
    let dy = Math.max(40, Math.min(215, Math.abs(pos.y - cy)));
    if (state.lesson === 'square') { const s = Math.min(dx, dy); dx = s; dy = s; }
    state.pts = [
      { id: 'A', x: cx - dx, y: cy - dy }, { id: 'B', x: cx + dx, y: cy - dy },
      { id: 'C', x: cx + dx, y: cy + dy }, { id: 'D', x: cx - dx, y: cy + dy }
    ];
    draw(); return;
  }

  if (state.lesson === 'trapezoid') {
    const [A, B, C, D] = state.pts;
    const x = Math.max(30, Math.min(canvas.width - 30, pos.x));
    const y = Math.max(40, Math.min(canvas.height - 40, pos.y));
    if (state.dragging.id === 'A' || state.dragging.id === 'B') {
      const ny = Math.min(D.y - 50, y);
      A.y = ny; B.y = ny;
      state.dragging.x = state.dragging.id === 'A' ? Math.min(B.x - 40, x) : Math.max(A.x + 40, x);
    } else {
      const ny = Math.max(A.y + 50, y);
      C.y = ny; D.y = ny;
      state.dragging.x = state.dragging.id === 'D' ? Math.min(C.x - 40, x) : Math.max(D.x + 40, x);
    }
    draw(); return;
  }

  if (state.lesson === 'pythagoras') {
    const C = state.pts[2];
    if (state.dragging.id === 'A') state.dragging.y = Math.max(40, Math.min(C.y - 40, pos.y));
    if (state.dragging.id === 'B') state.dragging.x = Math.max(C.x + 40, Math.min(canvas.width - 40, pos.x));
    draw(); return;
  }

  state.dragging.x = pos.x;
  state.dragging.y = pos.y;
  draw();
}

canvas.addEventListener('mousedown', handleStart);
canvas.addEventListener('touchstart', handleStart, { passive: false });
window.addEventListener('mousemove', handleMove);
window.addEventListener('touchmove', handleMove, { passive: false });
window.addEventListener('mouseup', () => { state.dragging = null; state.panning = false; });
window.addEventListener('touchend', () => { state.dragging = null; state.panning = false; });

canvas.addEventListener('wheel', e => {
  e.preventDefault();
  state.pan.x -= e.deltaX;
  state.pan.y -= e.deltaY;
  draw();
}, { passive: false });

function exportCanvasPNG() {
  const link = document.createElement('a');
  link.download = `geolab-${state.lesson}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

// --- PROVOCĂRI GHIDATE ---
function renderChallenge() {
  const list = LESSONS[state.lesson].challenges;
  const idx = state.challengeIdx;
  document.getElementById('chalIndex').textContent = idx + 1;
  document.getElementById('chalDesc').textContent = list[idx].text;
  document.getElementById('chalProgress').textContent = `${state.solved[state.lesson].size} / ${list.length} finalizate`;
  document.getElementById('nextChalBtn').classList.add('hidden');
  draw();
}

function verifyChallenge(m) {
  const list = LESSONS[state.lesson].challenges;
  const idx = state.challengeIdx;
  const fb = document.getElementById('chalFeedback');
  const btn = document.getElementById('nextChalBtn');

  if (list[idx].check(m)) {
    state.solved[state.lesson].add(idx);
    updateGlobalProgress();
    fb.className = 'chal-feedback done';
    fb.textContent = '✅ Corect! Proprietatea geometrică este îndeplinită.';
    document.getElementById('chalProgress').textContent = `${state.solved[state.lesson].size} / ${list.length} finalizate`;
    if (idx < list.length - 1) btn.classList.remove('hidden');
    else fb.textContent = '🎉 Toate sarcinile aplicației sunt finalizate! Treci la Pasul 3 pentru Autoevaluare.';
  } else {
    fb.className = 'chal-feedback pending';
    fb.textContent = '⏳ Modifică figura pentru a îndeplini condiția...';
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

// --- AUTOEVALUARE + xAPI ---
function renderAssessment() {
  const meta = LESSONS[state.lesson];
  document.getElementById('quizTitle').textContent = meta.title;
  document.getElementById('gradeDisplay').textContent = 'Punctaj: —';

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

function submitAssessment() {
  const quiz = LESSONS[state.lesson].quiz;
  let score = 0;

  quiz.forEach((q, qi) => {
    const sel = document.querySelector(`input[name="ans_${qi}"]:checked`);
    const card = document.getElementById(`qcard-${qi}`);
    card.classList.remove('correct', 'wrong');
    if (sel && Number(sel.value) === q.correct) { score++; card.classList.add('correct'); }
    else card.classList.add('wrong');
  });

  const scaled = +(score / quiz.length).toFixed(2);
  document.getElementById('gradeDisplay').textContent = `Punctaj: ${score} / ${quiz.length} (${Math.round(scaled * 100)}%)`;

  if (score >= 2) {
    state.quizzesPassed.add(state.lesson);
    updateGlobalProgress();
  }
}

function resizeCanvas() {
  const rect = canvas.parentElement.getBoundingClientRect();
  canvas.width = rect.width;
  canvas.height = 545;
  if (state.lesson === 'circle') {
    state.circleData.cx = canvas.width * 0.5;
    state.circleData.cy = canvas.height * 0.5;
  }
  if (state.lesson === 'rhombus') {
    state.rhombusData.cx = canvas.width * 0.5;
    state.rhombusData.cy = canvas.height * 0.5;
  }
  if (state.pts.length === 0) initPoints();
  draw();
}

window.addEventListener('resize', resizeCanvas);
renderLessonButtons();
selectLesson('tri_angles');
resizeCanvas();
