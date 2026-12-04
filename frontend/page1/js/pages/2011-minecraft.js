'use strict';
/* =====================================================================
   2011 · BlocTux — un petit jeu de blocs en hommage à Minecraft.
   Tux creuse (clic gauche maintenu), pose des blocs (clic droit) et doit
   trouver la carte électronique enfouie tout au fond : c'est elle qui
   mène au Raspberry Pi (2012). Une capture du monde est passée à la page
   suivante pour qu'elle apparaisse dans l'écran branché au Pi.
   ===================================================================== */
(() => {
  // ------------------------------------------------------------------ monde
  const T = 32;              // taille d'un bloc à l'écran (px)
  const W = 150, H = 62;     // taille du monde en blocs
  const B = { AIR: 0, SNOW: 1, DIRT: 2, STONE: 3, COAL: 4, FOSSIL: 5, ICE: 6, WOOD: 7, LEAVES: 8, PLANKS: 9, BEDROCK: 10, CIRCUIT: 11 };
  const INFO = {
    [B.SNOW]:    { name: 'Neige',          hard: .25, drop: B.SNOW },
    [B.DIRT]:    { name: 'Terre gelée',    hard: .4,  drop: B.DIRT },
    [B.STONE]:   { name: 'Pierre',         hard: .85, drop: B.STONE },
    [B.COAL]:    { name: 'Charbon',        hard: 1,   drop: B.COAL },
    [B.FOSSIL]:  { name: 'Hareng fossile', hard: 1,   drop: B.FOSSIL },
    [B.ICE]:     { name: 'Glace',          hard: .3,  drop: B.ICE },
    [B.WOOD]:    { name: 'Bois de sapin',  hard: .6,  drop: B.WOOD },
    [B.LEAVES]:  { name: 'Aiguilles',      hard: .15, drop: null },
    [B.PLANKS]:  { name: 'Planches',       hard: .5,  drop: B.PLANKS },
    [B.BEDROCK]: { name: 'Roche-mère',     hard: Infinity, drop: null },
    [B.CIRCUIT]: { name: 'Carte électronique ?!', hard: 1.2, drop: null },
  };
  const HOTBAR = [B.PLANKS, B.SNOW, B.DIRT, B.STONE, B.WOOD, B.ICE];
  const inv = { [B.PLANKS]: 40, [B.ICE]: 12 };
  let sel = 0;

  // générateur pseudo-aléatoire (graine différente à chaque visite)
  let seed = (Math.random() * 2 ** 32) >>> 0;
  const rand = () => { seed += 0x6D2B79F5; let t = seed; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // bruit de valeur 2D lissé (pour les grottes)
  const GRID = 7, gw = Math.ceil(W / GRID) + 2, gh = Math.ceil(H / GRID) + 2;
  const lattice = Array.from({ length: gw * gh }, rand);
  const smooth = t => t * t * (3 - 2 * t);
  function noise(x, y) {
    const gx = x / GRID, gy = y / GRID, ix = Math.floor(gx), iy = Math.floor(gy), fx = smooth(gx - ix), fy = smooth(gy - iy);
    const v = (i, j) => lattice[(iy + j) * gw + (ix + i)];
    return (v(0, 0) * (1 - fx) + v(1, 0) * fx) * (1 - fy) + (v(0, 1) * (1 - fx) + v(1, 1) * fx) * fy;
  }

  const SPAWN_X = 20;
  const map = new Uint8Array(W * H);
  const surf = new Int16Array(W);
  const at = (x, y) => (x < 0 || x >= W || y >= H) ? B.BEDROCK : y < 0 ? B.AIR : map[y * W + x];
  const set = (x, y, v) => { if (x >= 0 && x < W && y >= 0 && y < H) map[y * W + x] = v; };

  function generate() {
    const p1 = rand() * 6.28, p2 = rand() * 6.28, p3 = rand() * 6.28;
    for (let x = 0; x < W; x++) {
      surf[x] = Math.round(17 + Math.sin(x / 13 + p1) * 3.2 + Math.sin(x / 5.3 + p2) * 1.2 + Math.sin(x / 31 + p3) * 4);
      for (let y = 0; y < H; y++) {
        let b = B.AIR;
        const d = y - surf[x];
        if (y >= H - 1) b = B.BEDROCK;
        else if (y >= H - 3 && rand() < .5) b = B.BEDROCK;
        else if (d === 0) b = B.SNOW;
        else if (d > 0 && d < 4 + (rand() < .4 ? 1 : 0)) b = B.DIRT;
        else if (d > 0) {
          b = B.STONE;
          const r = rand();
          if (r < .055) b = B.COAL;
          else if (r < .075 && d > 12) b = B.FOSSIL;
          else if (r < .09 && d > 6) b = B.ICE;
          const n = noise(x, y) * .7 + noise(x * 2.1 + 40, y * 2.1) * .3;
          if (d > 5 && y < H - 3 && n > .63) b = B.AIR;
        }
        map[y * W + x] = b;
      }
    }
    // filons : on étale un peu le charbon et les fossiles
    for (let i = 0; i < 900; i++) {
      const x = 1 + Math.floor(rand() * (W - 2)), y = 1 + Math.floor(rand() * (H - 2)), v = at(x, y);
      if (v === B.COAL || v === B.FOSSIL) { const nx = x + Math.round(rand() * 2 - 1), ny = y + Math.round(rand() * 2 - 1); if (at(nx, ny) === B.STONE) set(nx, ny, v); }
    }
    // sapins enneigés (jamais sur le point d'apparition de Tux)
    for (let x = 4; x < W - 4; x += 3 + Math.floor(rand() * 6)) {
      if (rand() < .35 || Math.abs(x - SPAWN_X) < 4) continue;
      const s = surf[x], h = 4 + Math.floor(rand() * 3), top = s - h - 1;
      for (let i = 1; i <= h; i++) set(x, s - i, B.WOOD);
      for (let row = 0; row < h; row++) {
        const half = Math.min(2, Math.floor((row + 1) / 2));
        for (let dx = -half; dx <= half; dx++) if (at(x + dx, top + row) === B.AIR) set(x + dx, top + row, B.LEAVES);
      }
      set(x, top - 1, B.LEAVES);
    }
    // la carte électronique, dans une petite niche de pierre près du fond
    const cx = 45 + Math.floor(rand() * (W - 65)), cy = H - 5;
    for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 1; dy++) set(cx + dx, cy + dy, B.STONE);
    set(cx, cy, B.CIRCUIT);
    return { x: cx, y: cy };
  }
  const circuit = generate();

  // ------------------------------------------------------------ textures
  // dessinées pixel par pixel (16×16), puis agrandies sans lissage
  function tex(fn) {
    const c = document.createElement('canvas'); c.width = c.height = 16;
    const g = c.getContext('2d');
    const px = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
    fn(g, px);
    return c;
  }
  const pick = arr => arr[Math.floor(rand() * arr.length)];
  const noisy = (g, px, cols) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) px(x, y, pick(cols)); };
  const stoneBase = (g, px) => {
    noisy(g, px, ['#7d8088', '#7d8088', '#767981', '#858890', '#8f939b']);
    for (let i = 0; i < 4; i++) { let x = Math.floor(rand() * 16), y = Math.floor(rand() * 16); for (let k = 0; k < 4; k++) { px(x, y, '#5f626a'); x += rand() < .5 ? 1 : 0; y += 1; } }
  };
  const TEX = {
    [B.SNOW]: tex((g, px) => { noisy(g, px, ['#eef6ff', '#eef6ff', '#ffffff', '#dbe9f6', '#e6f0fb']); for (let x = 0; x < 16; x++) { px(x, 15, '#c8dbee'); if (rand() < .5) px(x, 14, '#d4e3f2'); } }),
    [B.DIRT]: tex((g, px) => { noisy(g, px, ['#7a5636', '#6a4a2e', '#7a5636', '#835d3a', '#5e4128']); for (let i = 0; i < 6; i++) px(Math.floor(rand() * 16), Math.floor(rand() * 16), '#a08060'); for (let x = 0; x < 16; x++) if (rand() < .35) px(x, 0, '#c9d8e6'); }),
    [B.STONE]: tex(stoneBase),
    [B.COAL]: tex((g, px) => { stoneBase(g, px); for (let i = 0; i < 5; i++) { const x = 2 + Math.floor(rand() * 11), y = 2 + Math.floor(rand() * 11); px(x, y, '#1d1d22'); px(x + 1, y, '#2a2a30'); px(x, y + 1, '#2a2a30'); px(x + 1, y + 1, '#3c3c44'); } }),
    [B.FOSSIL]: tex((g, px) => {
      stoneBase(g, px);
      const c = '#efe6cf', d = '#cbbf9f';
      for (let x = 4; x <= 11; x++) px(x, 8, c);                  // arête
      for (let x = 5; x <= 10; x += 2) { px(x, 6, d); px(x, 7, d); px(x, 9, d); px(x, 10, d); }  // côtes
      px(12, 7, c); px(12, 8, c); px(12, 9, c); px(13, 8, c); px(12, 8, '#3a2a1a'); // tête
      px(3, 7, c); px(2, 6, c); px(3, 9, c); px(2, 10, c);         // queue
    }),
    [B.ICE]: tex((g, px) => { noisy(g, px, ['#9fd3f5', '#a9d9f7', '#94cbef', '#b5e0f9']); for (let i = 0; i < 16; i++) { px(i, 15 - i, '#e2f4ff'); if (i < 15) px(i + 1, 15 - i, '#d0ecfd'); } for (let x = 0; x < 16; x++) { px(x, 0, '#d9f0ff'); px(0, x, '#d9f0ff'); } }),
    [B.WOOD]: tex((g, px) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) px(x, y, (x % 4 === 0) ? '#4a2e1a' : pick(['#5b3a22', '#6e4a2c', '#63412a'])); }),
    [B.LEAVES]: tex((g, px) => { noisy(g, px, ['#1f5a3a', '#2b6e48', '#174630', '#1f5a3a', '#123826']); for (let i = 0; i < 18; i++) px(Math.floor(rand() * 16), Math.floor(rand() * 6), pick(['#ffffff', '#e6f0fb'])); }),
    [B.PLANKS]: tex((g, px) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) px(x, y, y % 4 === 3 ? '#8f6638' : pick(['#b98a52', '#c4955c', '#ae7f49'])); for (let r = 0; r < 4; r++) { const sx = (r * 7 + 3) % 16; px(sx, r * 4 + 1, '#8f6638'); px(sx, r * 4 + 2, '#8f6638'); } }),
    [B.BEDROCK]: tex((g, px) => noisy(g, px, ['#2a2a30', '#3c3c44', '#15151a', '#24242a', '#4a4a52'])),
    [B.CIRCUIT]: tex((g, px) => {
      noisy(g, px, ['#1f7a3a', '#1c7035', '#23843f']);
      const gold = '#e2b84a';
      for (let x = 0; x < 16; x++) { px(x, 3, gold); px(x, 12, gold); }
      for (let y = 3; y < 13; y++) { px(2, y, gold); px(13, y, gold); }
      for (let y = 5; y < 11; y++) for (let x = 5; x < 11; x++) px(x, y, '#141414');
      for (let i = 5; i < 11; i += 2) { px(i, 4, '#c9c9c9'); px(i, 11, '#c9c9c9'); px(4, i, '#c9c9c9'); px(11, i, '#c9c9c9'); }
      px(7, 7, '#3a3a3a'); px(1, 1, '#ff3b3b'); px(14, 14, '#ffd33b');
    }),
  };
  const CAVE_BG = tex((g, px) => noisy(g, px, ['#3b3d44', '#363840', '#41434a', '#32343a']));
  const COLOR = { [B.SNOW]: '#eef6ff', [B.DIRT]: '#7a5636', [B.STONE]: '#7d8088', [B.COAL]: '#2a2a30', [B.FOSSIL]: '#efe6cf', [B.ICE]: '#a9d9f7', [B.WOOD]: '#5b3a22', [B.LEAVES]: '#2b6e48', [B.PLANKS]: '#b98a52', [B.CIRCUIT]: '#e2b84a' };

  // --------------------------------------------------------------- canvas
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  let vw = 0, vh = 0, dpr = 1;
  function resize() {
    dpr = Math.min(2, devicePixelRatio || 1);
    vw = innerWidth; vh = innerHeight;
    canvas.width = vw * dpr; canvas.height = vh * dpr;
  }
  addEventListener('resize', resize); resize();

  const sheet = new Image();
  sheet.src = Museum.asset('img/tux-sprite.webp');

  // ------------------------------------------------------------------ Tux
  const P = { w: 20, h: 42, x: 0, y: 0, vx: 0, vy: 0, ground: false, facing: 1, anim: 0, land: 0 };
  const GRAV = 1800, JUMP = 520, SPEED = 175;
  P.x = SPAWN_X * T + (T - P.w) / 2; P.y = (surf[SPAWN_X] - 2) * T;

  function collides(x, y) {
    const x0 = Math.floor(x / T), x1 = Math.floor((x + P.w - .01) / T), y0 = Math.floor(y / T), y1 = Math.floor((y + P.h - .01) / T);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (at(tx, ty) !== B.AIR) return { tx, ty };
    return null;
  }

  // ------------------------------------------------------------ contrôles
  const held = new Set();
  let jumpQueued = false, paused = false, ended = false, frozen = false;
  const KEYS = { q: 'left', a: 'left', arrowleft: 'left', d: 'right', arrowright: 'right', ' ': 'jump', z: 'jump', w: 'jump', arrowup: 'jump' };
  addEventListener('keydown', e => {
    if (paused) return;
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= HOTBAR.length) { select(n - 1); return; }
    const k = KEYS[e.key.toLowerCase()];
    if (!k) return;
    e.preventDefault();
    if (k === 'jump' && !held.has('jump')) jumpQueued = true;
    held.add(k);
  });
  addEventListener('keyup', e => { const k = KEYS[e.key.toLowerCase()]; if (k) held.delete(k); });
  addEventListener('blur', () => { held.clear(); mining = false; });
  addEventListener('museum:guide', e => { paused = e.detail.open; held.clear(); mining = false; });

  const mouse = { x: -1, y: -1 };
  let mining = false, mineTarget = null, mineProgress = 0;
  canvas.addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  canvas.addEventListener('pointerdown', e => {
    mouse.x = e.clientX; mouse.y = e.clientY;
    if (paused || ended) return;
    if (e.button === 0) { mining = true; try { canvas.setPointerCapture(e.pointerId); } catch {} }
    if (e.button === 2) place();
  });
  canvas.addEventListener('pointerup', () => { mining = false; mineProgress = 0; });
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('wheel', e => { select((sel + (e.deltaY > 0 ? 1 : -1) + HOTBAR.length) % HOTBAR.length); }, { passive: true });

  // ----------------------------------------------------------------- caméra
  const cam = { x: 0, y: 0 };
  function updateCam(snap) {
    const tx = P.x + P.w / 2 - vw / 2, ty = P.y + P.h / 2 - vh / 2;
    const k = snap ? 1 : .12;
    cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
    cam.x = Math.max(0, Math.min(W * T - vw, cam.x));
    cam.y = Math.max(-T * 6, Math.min(H * T - vh, cam.y));
  }

  const REACH = 5.2 * T;
  function targetTile() {
    if (mouse.x < 0) return null;
    const wx = mouse.x + cam.x, wy = mouse.y + cam.y;
    const tx = Math.floor(wx / T), ty = Math.floor(wy / T);
    const dx = (tx + .5) * T - (P.x + P.w / 2), dy = (ty + .5) * T - (P.y + P.h / 2);
    return { tx, ty, inReach: Math.hypot(dx, dy) <= REACH };
  }

  // ------------------------------------------------------------- inventaire
  const hotbar = document.getElementById('hotbar');
  const slotName = document.createElement('div'); slotName.className = 'slot-name'; document.body.appendChild(slotName);
  hotbar.innerHTML = HOTBAR.map((b, i) => `<div class="slot" data-i="${i}"><span class="k">${i + 1}</span><canvas width="16" height="16"></canvas><span class="n"></span></div>`).join('');
  hotbar.querySelectorAll('.slot').forEach((s, i) => {
    s.querySelector('canvas').getContext('2d').drawImage(TEX[HOTBAR[i]], 0, 0);
    s.addEventListener('click', () => select(i));
  });
  let nameTimer;
  function select(i) {
    sel = i;
    slotName.textContent = INFO[HOTBAR[i]].name;
    slotName.style.opacity = 1;
    clearTimeout(nameTimer); nameTimer = setTimeout(() => slotName.style.opacity = 0, 1400);
    renderHotbar();
  }
  function renderHotbar() {
    hotbar.querySelectorAll('.slot').forEach((s, i) => {
      const n = inv[HOTBAR[i]] || 0;
      s.classList.toggle('sel', i === sel);
      s.classList.toggle('empty', n === 0);
      s.querySelector('.n').textContent = n || '';
    });
  }
  renderHotbar();

  // ------------------------------------------------------------- particules
  const parts = [];
  function burst(tx, ty, color) {
    for (let i = 0; i < 14; i++) parts.push({ x: (tx + .5) * T, y: (ty + .5) * T, vx: (rand() - .5) * 260, vy: -rand() * 260, life: .7 + rand() * .4, color, s: 3 + rand() * 4 });
  }

  // ---------------------------------------------------------- creuser/poser
  let broken = 0, placed = 0;
  function breakBlock(tx, ty) {
    const b = at(tx, ty);
    burst(tx, ty, COLOR[b] || '#888');
    set(tx, ty, B.AIR);
    if (b === B.CIRCUIT) { finale(tx, ty); return; }
    const drop = INFO[b].drop;
    if (drop != null) { inv[drop] = (inv[drop] || 0) + 1; renderHotbar(); }
    broken++;
    if (broken === 1) fact(0);
    if (b === B.FOSSIL && !factShown.fossil) { factShown.fossil = true; say('Un hareng fossile ! Miam… enfin, presque.'); }
  }
  function place() {
    const t = targetTile();
    if (!t || !t.inReach || at(t.tx, t.ty) !== B.AIR || t.ty < 0) return;
    const type = HOTBAR[sel];
    if (!(inv[type] > 0)) { say('Plus de ' + INFO[type].name.toLowerCase() + ' ! Creuse pour en récupérer.'); return; }
    const neighbours = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => at(t.tx + dx, t.ty + dy) !== B.AIR);
    if (!neighbours) return;
    // pas dans Tux
    const l = t.tx * T, r = l + T, top = t.ty * T, bot = top + T;
    if (P.x < r && P.x + P.w > l && P.y < bot && P.y + P.h > top) return;
    set(t.tx, t.ty, type);
    inv[type]--; renderHotbar();
    placed++;
    if (placed === 1) fact(1);
  }

  // ---------------------------------------------------------- le saviez-vous
  const FACTS = [
    ['Le saviez-vous ?', "Minecraft a été créé par le Suédois Markus Persson, dit « Notch ». La toute première version jouable date de mai 2009."],
    ['Construire, le cœur du jeu', "Il n'y a pas de but imposé : les joueurs ont reconstruit des villes entières, des ordinateurs qui calculent… et même des écoles."],
    ['18 novembre 2011', "La version 1.0 est présentée à la MineCon, à Las Vegas. Le jeu quitte enfin sa phase « bêta »."],
    ['Le plus vendu de l\'histoire', "Avec plus de 300 millions d'exemplaires vendus (chiffre de 2023), c'est le jeu vidéo le plus vendu de tous les temps."],
    ['2014', "Microsoft rachète Mojang, le studio de Minecraft, pour 2,5 milliards de dollars."],
    ['À l\'école', "Une édition « Education » sert à apprendre la programmation, la chimie ou l'histoire en classe."],
  ];
  const factShown = {};
  const factsBox = document.getElementById('facts');
  function fact(i) {
    if (factShown[i]) return;
    factShown[i] = true;
    const [title, text] = FACTS[i];
    const el = document.createElement('div');
    el.className = 'fact';
    el.innerHTML = `<b>📜 ${title}</b>${text}`;
    factsBox.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 450); }, 7500);
    while (factsBox.children.length > 2) factsBox.firstChild.remove();
  }
  const DEPTH_FACTS = [[6, 2], [16, 3], [26, 4], [36, 5]];

  // ------------------------------------------------------------------ bulle
  const sayEl = document.getElementById('say');
  let sayUntil = 0;
  function say(text, ms = 2600) { sayEl.textContent = text; sayEl.hidden = false; sayUntil = performance.now() + ms; }

  // -------------------------------------------------------------- boussole
  const compass = document.getElementById('compass');
  function updateCompass() {
    const tx = Math.floor((P.x + P.w / 2) / T), ty = Math.floor((P.y + P.h / 2) / T);
    const dx = circuit.x - tx, dy = circuit.y - ty;
    const dist = Math.round(Math.hypot(dx, dy));
    const ang = Math.atan2(dy, dx);
    const arrows = ['→', '↘', '↓', '↙', '←', '↖', '↑', '↗'];
    const a = arrows[(Math.round(ang / (Math.PI / 4)) + 8) % 8];
    compass.textContent = dist <= 1 ? '★ ici !' : `${a} ${dist} blocs`;
  }

  // ------------------------------------------------------------------ boucle
  let last;
  function frame(ts) {
    const dt = last === undefined ? 0 : Math.min((ts - last) / 1000, 1 / 30);
    last = ts;
    if (!paused && !ended) update(dt);
    if (!frozen) updateCam(false);
    render(ts);
    requestAnimationFrame(frame);
  }

  function update(dt) {
    const dir = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0);
    P.vx = dir * SPEED;
    if (dir) P.facing = dir;
    if (jumpQueued && P.ground) { P.vy = -JUMP; P.ground = false; }
    jumpQueued = false;
    P.vy = Math.min(P.vy + GRAV * dt, 900);

    // déplacement horizontal puis vertical, avec collisions sur la grille
    let nx = P.x + P.vx * dt;
    let hit = collides(nx, P.y);
    if (hit) nx = P.vx > 0 ? hit.tx * T - P.w : (hit.tx + 1) * T;
    P.x = Math.max(0, Math.min(W * T - P.w, nx));
    let ny = P.y + P.vy * dt;
    hit = collides(P.x, ny);
    const wasGround = P.ground;
    P.ground = false;
    if (hit) {
      if (P.vy > 0) { ny = hit.ty * T - P.h; P.ground = true; if (!wasGround && P.vy > 300) P.land = .1; }
      else ny = (hit.ty + 1) * T;
      P.vy = 0;
    }
    P.y = ny;
    P.anim += dt;
    P.land = Math.max(0, P.land - dt);

    // creuser
    const t = targetTile();
    if (mining && t && t.inReach && at(t.tx, t.ty) !== B.AIR && INFO[at(t.tx, t.ty)].hard !== Infinity) {
      if (!mineTarget || mineTarget.tx !== t.tx || mineTarget.ty !== t.ty) { mineTarget = t; mineProgress = 0; }
      mineProgress += dt / INFO[at(t.tx, t.ty)].hard;
      if (mineProgress >= 1) { breakBlock(t.tx, t.ty); mineProgress = 0; mineTarget = null; }
    } else { mineProgress = 0; mineTarget = null; }

    // particules
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.vy += GRAV * .6 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      if (p.life <= 0) parts.splice(i, 1);
    }

    // anecdotes en profondeur
    const depth = Math.floor((P.y + P.h) / T) - surf[Math.max(0, Math.min(W - 1, Math.floor(P.x / T)))];
    for (const [d, i] of DEPTH_FACTS) if (depth >= d) fact(i);
    updateCompass();
  }

  // ------------------------------------------------------------------ rendu
  const clouds = Array.from({ length: 14 }, () => ({ x: rand() * W * T, y: -T * 4 + rand() * T * 7, w: 3 + Math.floor(rand() * 5), s: 6 + rand() * 10 }));
  function render(ts) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    // ciel
    const sky = ctx.createLinearGradient(0, 0, 0, vh);
    sky.addColorStop(0, '#5fa8e6'); sky.addColorStop(1, '#bfe3fb');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, vw, vh);
    // soleil carré et nuages en blocs (parallaxe)
    ctx.fillStyle = '#fff6c4'; ctx.fillRect(vw * .78 - cam.x * .05, 60 - cam.y * .05, 56, 56);
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    for (const c of clouds) {
      const cx = ((c.x + ts / 1000 * c.s - cam.x * .5) % (W * T * .6 + vw)) - T * 6, cy = c.y - cam.y * .5 + 120;
      ctx.fillRect(cx, cy, c.w * T * .6, T * .6); ctx.fillRect(cx + T * .6, cy - T * .3, (c.w - 2) * T * .6, T * .4);
    }

    const x0 = Math.floor(cam.x / T), x1 = Math.ceil((cam.x + vw) / T), y0 = Math.floor(cam.y / T), y1 = Math.ceil((cam.y + vh) / T);
    for (let ty = Math.max(0, y0); ty <= Math.min(H - 1, y1); ty++) {
      for (let tx = Math.max(0, x0); tx <= Math.min(W - 1, x1); tx++) {
        const b = map[ty * W + tx];
        const sx = Math.round(tx * T - cam.x), sy = Math.round(ty * T - cam.y);
        const underground = ty > surf[tx];
        if (b === B.AIR) {
          if (underground) ctx.drawImage(CAVE_BG, sx, sy, T, T);
          else continue;
        } else ctx.drawImage(TEX[b], sx, sy, T, T);
        // obscurité qui augmente avec la profondeur
        const dark = Math.max(0, Math.min(.72, (ty - surf[tx] - 3) * .035)) + (b === B.AIR && underground ? .25 : 0);
        if (dark > 0) { ctx.fillStyle = `rgba(5,8,18,${dark})`; ctx.fillRect(sx, sy, T, T); }
        if (b === B.CIRCUIT) {
          // la carte brille pour qu'on la repère
          const glow = .35 + Math.sin(ts / 250) * .25;
          ctx.strokeStyle = `rgba(255,220,90,${glow})`; ctx.lineWidth = 3; ctx.strokeRect(sx - 2, sy - 2, T + 4, T + 4);
        }
      }
    }

    // bloc visé
    const t = targetTile();
    if (t && t.inReach && !paused && !ended) {
      const sx = t.tx * T - cam.x, sy = t.ty * T - cam.y;
      ctx.strokeStyle = 'rgba(0,0,0,.8)'; ctx.lineWidth = 2; ctx.strokeRect(sx + 1, sy + 1, T - 2, T - 2);
      if (mineTarget && mineProgress > 0) {
        // fissures
        ctx.strokeStyle = 'rgba(0,0,0,.75)'; ctx.lineWidth = 2;
        const stages = Math.ceil(mineProgress * 5);
        ctx.beginPath();
        const cx = sx + T / 2, cy = sy + T / 2;
        const rays = [[-12, -10], [10, -12], [12, 8], [-9, 13], [2, -14]];
        for (let i = 0; i < stages; i++) { ctx.moveTo(cx, cy); ctx.lineTo(cx + rays[i][0], cy + rays[i][1]); }
        ctx.stroke();
      }
    }

    // particules
    for (const p of parts) { ctx.fillStyle = p.color; ctx.fillRect(p.x - cam.x, p.y - cam.y, p.s, p.s); }

    // Tux
    if (sheet.complete && sheet.naturalWidth) {
      let row, col, flip = P.facing < 0;
      if (!P.ground) { if (P.vy < 0) { row = 3; col = P.vy < -380 ? 2 : P.vy < -200 ? 3 : P.vy < -60 ? 4 : 5; } else { row = 4; col = P.vy < 100 ? 0 : P.vy < 260 ? 1 : P.vy < 450 ? 2 : 3; } }
      else if (P.land > 0) { row = 4; col = 5; }
      else if (P.vx !== 0) { row = P.facing < 0 ? 2 : 1; col = Math.floor(P.anim * 10) % 6; flip = false; }
      else { row = 0; col = Math.floor(P.anim * 4) % 6; }
      const S = 52, sx = Math.round(P.x + P.w / 2 - S / 2 - cam.x), sy = Math.round(P.y + P.h - 47 - cam.y);
      ctx.save();
      if (flip) { ctx.translate(sx + S, sy); ctx.scale(-1, 1); ctx.drawImage(sheet, col * 128, row * 128, 128, 128, 0, 0, S, S); }
      else ctx.drawImage(sheet, col * 128, row * 128, 128, 128, sx, sy, S, S);
      ctx.restore();
    }

    // bulle de Tux
    if (!sayEl.hidden) {
      if (performance.now() > sayUntil) sayEl.hidden = true;
      sayEl.style.left = (P.x + P.w / 2 - cam.x) + 'px';
      sayEl.style.top = (P.y - cam.y - 12) + 'px';
    }
  }

  // ------------------------------------------------------------------ fin
  function finale() {
    if (ended) return;
    ended = true;
    mining = false;
    say("Une carte électronique ?! On dirait… un ordinateur entier, grand comme une carte bancaire !", 4000);
    setTimeout(() => {
      // petite capture du monde pour la salle suivante (l'écran branché au Raspberry Pi)
      try {
        // vue de la surface (plus jolie qu'une grotte sombre) pour l'écran du Pi
        const px = SPAWN_X * T;
        cam.x = Math.max(0, Math.min(W * T - vw, px - vw / 2));
        cam.y = surf[SPAWN_X] * T - vh * .55;
        render(performance.now());
        const s = document.createElement('canvas');
        const k = Math.min(1, 640 / canvas.width);
        s.width = Math.round(canvas.width * k); s.height = Math.round(canvas.height * k);
        s.getContext('2d').drawImage(canvas, 0, 0, s.width, s.height);
        sessionStorage.setItem('museum.blocSnapshot', s.toDataURL('image/jpeg', .75));
        frozen = true;
      } catch {}
      Transition.go('2012-raspberry-pi.html', 'pixel');
    }, 2600);
  }
  document.getElementById('skip').addEventListener('click', () => {
    if (ended) return;
    // on téléporte Tux juste au-dessus de la carte et on la casse
    P.x = circuit.x * T + (T - P.w) / 2; P.y = (circuit.y - 2) * T;
    for (let dy = -3; dy < 0; dy++) set(circuit.x, circuit.y + dy, B.AIR);
    updateCam(true);
    setTimeout(() => { burst(circuit.x, circuit.y, COLOR[B.CIRCUIT]); set(circuit.x, circuit.y, B.AIR); finale(); }, 500);
  });

  // cartel repliable
  const cartel = document.getElementById('cartel'), ct = document.getElementById('cartelToggle');
  ct.addEventListener('click', () => { const c = cartel.classList.toggle('closed'); ct.textContent = c ? '+' : '—'; ct.setAttribute('aria-expanded', String(!c)); });

  updateCam(true);
  setTimeout(() => say('Une carte électronique est enfouie tout au fond. Creusons !', 3500), 900);
  requestAnimationFrame(frame);
})();
