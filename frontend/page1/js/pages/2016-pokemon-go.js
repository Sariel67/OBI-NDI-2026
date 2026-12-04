'use strict';
/* =====================================================================
   2016 · Attrape Tux — un jeu de rue en réalité augmentée.
   1. Une vraie rue est tirée au hasard : carte OpenStreetMap inclinée.
   2. On touche le Tux sauvage → rencontre sur fond Google Street View
      de la même rue (ou décor dessiné si la vue ne charge pas).
   3. On lance la balle d'un geste vers le haut. Une fois Tux attrapé…
      WannaCry (2017) prend le contrôle du téléphone.
   ===================================================================== */
(() => {
  const $ = id => document.getElementById(id);

  // de vraies rues, avec leurs coordonnées (latitude, longitude, cap de la caméra)
  const STREETS = [
    { name: 'Avenue des Champs-Élysées, Paris', lat: 48.8698, lon: 2.3075, heading: 300 },
    { name: 'Abbey Road, Londres', lat: 51.5320, lon: -0.1779, heading: 150 },
    { name: 'Carrefour de Shibuya, Tokyo', lat: 35.6595, lon: 139.7005, heading: 40 },
    { name: 'Times Square, New York', lat: 40.7580, lon: -73.9855, heading: 20 },
    { name: 'Central Park, New York', lat: 40.7712, lon: -73.9742, heading: 200 },
    { name: 'La Rambla, Barcelone', lat: 41.3809, lon: 2.1734, heading: 330 },
    { name: 'Rue Sainte-Catherine, Bordeaux', lat: 44.8405, lon: -0.5738, heading: 0 },
    { name: 'Rue de la République, Lyon', lat: 45.7620, lon: 4.8357, heading: 10 },
    { name: 'Lombard Street, San Francisco', lat: 37.8021, lon: -122.4187, heading: 90 },
    { name: 'Avenida Paulista, São Paulo', lat: -23.5614, lon: -46.6559, heading: 130 },
    { name: 'Vieux-Port, Marseille', lat: 43.2951, lon: 5.3744, heading: 270 },
    { name: 'Grand-Place, Bruxelles', lat: 50.8467, lon: 4.3525, heading: 180 },
  ];
  const streetIdx = Math.floor(Math.random() * STREETS.length);
  const street = STREETS[streetIdx];
  $('streetName').textContent = street.name;

  // ------------------------------------------------------- mise à l'échelle
  function fit() {
    const s = Math.min(1, (innerHeight - 24) / 770, (innerWidth - 20) / 380);
    $('phoneWrap').style.transform = `scale(${s})`;
    $('phoneWrap').style.margin = `${(770 * s - 770) / 2}px ${(380 * s - 380) / 2}px`;
  }
  addEventListener('resize', fit); fit();
  const tickClock = () => { const d = new Date(); $('clock').textContent = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  tickClock(); setInterval(tickClock, 10000);

  // ------------------------------------------------------- carte dessinée
  // Une carte stylisée façon jeu, dessinée dans un <canvas> : elle marche hors
  // ligne. Le hasard est « graine » par le nom de la rue : même rue → même carte.
  function buildMap() {
    const S = 1280, c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d');
    let seed = [...street.name].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);
    const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    g.fillStyle = '#a3e6a6'; g.fillRect(0, 0, S, S);
    // pâtés de maisons plus clairs
    for (let i = 0; i < 40; i++) {
      g.fillStyle = rnd() < .5 ? '#b9edb4' : '#c6f1bf';
      g.fillRect(rnd() * S, rnd() * S, 80 + rnd() * 160, 60 + rnd() * 140);
    }
    // parcs et eau
    for (let i = 0; i < 7; i++) {
      g.fillStyle = i < 5 ? '#6fd17f' : '#5cc4ea';
      g.beginPath();
      const r = 60 + rnd() * 150;
      g.ellipse(rnd() * S, rnd() * S, r, r * (.45 + rnd() * .6), rnd() * Math.PI, 0, Math.PI * 2);
      g.fill();
    }
    // les rues, orientées comme la vraie rue
    g.save();
    g.translate(S / 2, S / 2);
    g.rotate(street.heading * Math.PI / 180);
    const road = (x1, y1, x2, y2, w) => {
      g.lineCap = 'round';
      g.strokeStyle = '#64b77a'; g.lineWidth = w + 6; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
      g.strokeStyle = '#fbf6dc'; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    };
    for (let x = -1000 + rnd() * 80; x < 1000; x += 110 + rnd() * 120) { const j = (rnd() - .5) * 120; road(x, -1000, x + j, 1000, 10); }
    for (let y = -1000 + rnd() * 80; y < 1000; y += 120 + rnd() * 140) { const j = (rnd() - .5) * 160; road(-1000, y, 1000, y + j, 10); }
    road(-1000, 0, 1000, 0, 22);   // la rue où l'on se trouve
    g.restore();
    // quelques arrêts bleus, pour le décor
    for (let i = 0; i < 6; i++) {
      const x = 200 + rnd() * 880, y = 200 + rnd() * 880;
      g.fillStyle = '#2f80ed'; g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke();
    }
    $('tiles').appendChild(c);
  }
  buildMap();

  // la carte tourne doucement, comme quand on marche
  let rot = Math.random() * 360;
  const plane = $('mapPlane');
  setInterval(() => { rot += .05; plane.style.setProperty('--rot', rot + 'deg'); }, 30);

  // le Tux sauvage apparaît à un endroit au hasard devant le joueur
  const wild = $('wildTux');
  wild.style.left = (30 + Math.random() * 40) + '%';
  wild.style.top = (46 + Math.random() * 10) + '%';

  // ------------------------------------------------------- rencontre
  const mapView = $('mapView'), enc = $('encounter'), screen = $('screen');
  const sv = $('sv'), arBg = enc.querySelector('.ar-bg');
  let svLoaded = false;
  function openEncounter() {
    if (!navigator.onLine && !arBg.classList.contains('drawn')) $('arToggle').click();   // hors ligne : décor dessiné
    if (!svLoaded && navigator.onLine) {
      svLoaded = true;
      sv.src = `https://maps.google.com/maps?layer=c&cbll=${street.lat},${street.lon}&cbp=11,${street.heading},0,0,5&output=svembed`;
    }
    // zoom sur Tux, puis bascule vers la vue « caméra »
    const r = wild.getBoundingClientRect(), s = screen.getBoundingClientRect(), k = s.width / W;
    mapView.style.transformOrigin = `${(r.left - s.left + r.width / 2) / k}px ${(r.top - s.top + r.height / 2) / k}px`;
    mapView.animate([{ transform: 'none', filter: 'none' }, { transform: 'scale(3)', filter: 'brightness(3) blur(3px)' }], {
      duration: 550, easing: 'ease-in',
    }).onfinish = () => {
      mapView.hidden = true;
      enc.hidden = false;
      enc.animate([{ filter: 'brightness(3)' }, { filter: 'none' }], 400);
      resetBall();
    };
  }
  wild.addEventListener('click', openEncounter);
  $('run').addEventListener('click', () => { enc.hidden = true; mapView.hidden = false; mapView.getAnimations().forEach(a => a.cancel()); });
  $('arToggle').addEventListener('click', () => {
    const drawn = arBg.classList.toggle('drawn');
    $('arToggle').textContent = drawn ? '📷 Vue de la rue' : '🎨 Vue dessinée';
  });

  // ------------------------------------------------------- Tux qui bouge
  const encTux = $('encTux'), sprite = $('encSprite'), ring = $('ring');
  const W = 352, H = 612;
  const tuxState = { x: W / 2, y: H * .42, hopV: 0, hopY: 0, caught: false, hidden: false };
  let t0 = performance.now();
  function animTux(now) {
    const t = (now - t0) / 1000;
    if (!tuxState.caught && !tuxState.hidden) {
      tuxState.x = W / 2 + Math.sin(t * .9) * 70 + Math.sin(t * 2.3) * 12;
      // petit saut de temps en temps pour esquiver
      if (tuxState.hopY === 0 && Math.random() < .006) tuxState.hopV = -420;
      tuxState.hopV += 1400 / 60;
      tuxState.hopY = Math.min(0, tuxState.hopY + tuxState.hopV / 60);
      if (tuxState.hopY === 0) tuxState.hopV = 0;
      encTux.style.transform = `translate(${tuxState.x - W / 2}px, ${tuxState.hopY}px)`;
      // image du sprite
      let col, row;
      if (tuxState.hopY < 0) { row = tuxState.hopV < 0 ? 3 : 4; col = tuxState.hopV < 0 ? 3 : 1; }
      else { row = 0; col = Math.floor(t * 4) % 6; }
      sprite.style.backgroundPosition = `${col * 20}% ${row * 25}%`;
      // anneau de visée qui rétrécit (plus il est petit, plus le lancer est réussi)
      const k = .3 + .7 * (1 - ((t * .7) % 1));
      ring.style.setProperty('--k', k.toFixed(3));
      ring.style.borderColor = k < .45 ? '#f6ad55' : k < .7 ? '#ecc94b' : '#48bb78';
      tuxState.ring = k;
    }
    requestAnimationFrame(animTux);
  }
  requestAnimationFrame(animTux);

  // ------------------------------------------------------- la balle
  const ball = $('ball'), msg = $('encMsg');
  const BALL0 = { x: W / 2, y: H - 40 - 31 };
  let drag = null, flying = false, hits = 0, ending = false;
  function say(text) { msg.textContent = text; msg.classList.remove('pop'); void msg.offsetWidth; msg.classList.add('pop'); }
  function placeBall(x, y, scale = 1, rotate = 0, opacity = 1) {
    ball.style.left = x + 'px'; ball.style.top = y + 'px'; ball.style.bottom = 'auto';
    ball.style.marginLeft = '-31px'; ball.style.marginTop = '-31px';
    ball.style.transform = `scale(${scale}) rotate(${rotate}deg)`;
    ball.style.opacity = opacity;
  }
  function resetBall() {
    flying = false;
    placeBall(BALL0.x, BALL0.y);
    ball.classList.add('idle');
    ball.classList.remove('flying', 'glow');
  }
  const local = e => { const r = screen.getBoundingClientRect(), k = r.width / W; return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }; };

  ball.addEventListener('pointerdown', e => {
    if (flying || ending) return;
    try { ball.setPointerCapture(e.pointerId); } catch {}
    ball.classList.remove('idle');
    const p = local(e);
    drag = { pts: [{ ...p, t: performance.now() }] };
  });
  ball.addEventListener('pointermove', e => {
    if (!drag) return;
    const p = local(e);
    drag.pts.push({ ...p, t: performance.now() });
    if (drag.pts.length > 8) drag.pts.shift();
    placeBall(p.x, p.y);
  });
  ball.addEventListener('pointerup', e => {
    if (!drag) return;
    const pts = drag.pts; drag = null;
    const a = pts[0], b = pts[pts.length - 1], dt = Math.max(16, b.t - a.t) / 1000;
    const vx = (b.x - a.x) / dt, vy = (b.y - a.y) / dt;
    if (vy > -350) { say('Fais glisser la balle vers le haut, d\'un geste vif !'); resetBall(); return; }
    throwBall(b.x, b.y, vx, vy);
  });
  ball.addEventListener('pointercancel', () => { drag = null; resetBall(); });

  function throwBall(x0, y0, vx, vy) {
    flying = true;
    ball.classList.add('flying');
    const power = Math.min(1.4, -vy / 1600);
    const xl = Math.max(20, Math.min(W - 20, x0 + vx * .28));
    const yl = y0 - power * 520;
    const dur = 620, start = performance.now();
    const ringAtThrow = tuxState.ring;
    const step = now => {
      const t = Math.min(1, (now - start) / dur);
      const x = x0 + (xl - x0) * t, y = y0 + (yl - y0) * t - Math.sin(Math.PI * t) * 110;
      placeBall(x, y, 1 - .45 * t, t * 720);
      if (t < 1) { requestAnimationFrame(step); return; }
      // touché ?
      const tx = tuxState.x, ty = tuxState.y + tuxState.hopY;
      if (Math.abs(xl - tx) < 52 && Math.abs(yl - ty) < 62) hit(xl, yl, ringAtThrow);
      else miss(xl, yl, yl < ty);
    };
    requestAnimationFrame(step);
  }

  function miss(x, y, tooFar) {
    say(tooFar ? 'Trop loin ! Moins fort…' : (y > tuxState.y ? 'Trop court ! Plus fort…' : 'Raté !'));
    const start = performance.now();
    const fall = now => {
      const t = Math.min(1, (now - start) / 500);
      placeBall(x, y + t * t * 260, .55, 720 + t * 200, 1 - t);
      if (t < 1) requestAnimationFrame(fall); else setTimeout(resetBall, 200);
    };
    requestAnimationFrame(fall);
  }

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  async function hit(x, y, k) {
    hits++;
    const grade = k < .45 ? 'Excellent !' : k < .7 ? 'Super !' : 'Bien !';
    say(grade);
    // Tux est aspiré dans la balle
    tuxState.hidden = true;
    encTux.classList.add('flash');
    await sleep(180);
    encTux.animate([{ transform: encTux.style.transform + ' scale(1)', opacity: 1 }, { transform: `translate(${x - W / 2}px, ${y - tuxState.y}px) scale(0)`, opacity: 0 }], { duration: 300, fill: 'forwards' });
    await sleep(320);
    // la balle tombe au sol
    const ground = tuxState.y + 50;
    await new Promise(res => {
      const s = performance.now();
      const f = now => { const t = Math.min(1, (now - s) / 300); placeBall(x, y + (ground - y) * t * t, .55); if (t < 1) requestAnimationFrame(f); else res(); };
      requestAnimationFrame(f);
    });
    const chance = Math.min(1, .45 + (k < .45 ? .35 : k < .7 ? .2 : 0) + (hits - 1) * .3);
    const escapeAt = Math.random() < chance ? 4 : 1 + Math.floor(Math.random() * 3);
    for (let i = 1; i <= 3; i++) {
      say('.'.repeat(i));
      await new Promise(res => ball.animate([{ transform: 'scale(.55) rotate(0)' }, { transform: 'scale(.55) rotate(-22deg)' }, { transform: 'scale(.55) rotate(18deg)' }, { transform: 'scale(.55) rotate(0)' }], { duration: 520 }).onfinish = res);
      await sleep(260);
      if (i === escapeAt) {
        // il s'échappe !
        say('Oh non ! Tux s\'est échappé !');
        encTux.getAnimations().forEach(a => a.cancel());
        encTux.classList.remove('flash');
        tuxState.hidden = false;
        burst(x, ground, '✦');
        resetBall();
        return;
      }
    }
    caught(x, ground);
  }

  function burst(x, y, ch) {
    for (let i = 0; i < 10; i++) {
      const s = document.createElement('span');
      s.className = 'star'; s.textContent = ch;
      s.style.left = x + 'px'; s.style.top = y + 'px';
      enc.appendChild(s);
      const a = Math.random() * Math.PI * 2, d = 50 + Math.random() * 60;
      s.animate([{ transform: 'translate(-50%,-50%) scale(.5)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(1.2)`, opacity: 0 }], { duration: 800, easing: 'ease-out' }).onfinish = () => s.remove();
    }
  }

  async function caught(x, y) {
    ending = true;
    tuxState.caught = true;
    ball.classList.add('glow');
    burst(x, y, '★');
    say('Tux a été attrapé ! 🎉');
    $('ring').style.display = 'none';
    try { sessionStorage.setItem('museum.pogoStreet', JSON.stringify(street)); } catch {}
    await sleep(1800);
    say('Enregistrement de la capture…');
    await sleep(900);
    // le téléphone commence à dérailler…
    screen.animate([{ filter: 'none' }, { filter: 'hue-rotate(160deg) contrast(2)' }, { filter: 'invert(1)' }, { filter: 'none' }], { duration: 400, iterations: 2, easing: 'steps(4)' });
    await sleep(800);
    Transition.go('2017-wannacry.html', 'glitch');
  }
})();
