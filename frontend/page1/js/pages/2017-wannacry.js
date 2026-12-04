'use strict';
/* =====================================================================
   2017 · WannaCry — juste après la capture de Tux (2016), le téléphone
   est pris en otage : fichiers chiffrés, chaînes, cadenas, erreurs en
   cascade. Tux arrive, paie avec ses bitcoins minés en 2009, brise les
   chaînes… puis explique pourquoi il ne faut jamais faire ça, et
   comment ce genre d'attaque a mené au RGPD (2018).
   ===================================================================== */
(() => {
  const $ = id => document.getElementById(id);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const body = document.body;

  // la rue de la capture (choisie dans la salle 2016)
  try {
    const s = JSON.parse(sessionStorage.getItem('museum.pogoStreet') || 'null');
    if (s?.name) $('ccStreet').textContent = s.name;
  } catch {}

  // ----------------------------------------------------- minuteurs de la rançon
  let timers = null;
  function startTimers() {
    let left1 = 2 * 86400 + 23 * 3600 + 59 * 60 + 59, left2 = 6 * 86400 + 23 * 3600 + 59 * 60 + 59;
    const fmt = s => [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].map(n => String(n).padStart(2, '0')).join(':');
    const tick = () => { $('clock1').textContent = fmt(left1--); $('clock2').textContent = fmt(left2--); };
    tick(); timers = setInterval(tick, 1000);
  }

  // ----------------------------------------------------- popups d'erreur
  const FILES = ['photos_vacances.jpg', 'capture_tux.dat', 'devoirs_NSI.docx', 'playlist_2016.mp3', 'exposé_final_V3.pptx', 'contacts.vcf', 'mémoire.pdf', 'sauvegarde_minecraft.zip', 'CV_2017.odt', 'dessin.png', 'compta.xlsx', 'notes.txt'];
  const errors = $('errors');
  let errCount = 0, errTimer = null;
  function spawnError() {
    if (errCount >= 14) return;
    const f = FILES[errCount % FILES.length];
    const e = document.createElement('div');
    e.className = 'err';
    e.style.left = Math.random() * Math.max(10, innerWidth - 300) + 'px';
    e.style.top = Math.random() * Math.max(10, innerHeight - 130) + 'px';
    e.innerHTML = `<div class="t"><span>Erreur</span><span>✕</span></div>
      <div class="b"><span class="i">✕</span><span>Impossible d'ouvrir « ${f}.WNCRY ».<br>Le fichier est chiffré.</span></div><button class="ok" tabindex="-1">OK</button>`;
    errors.appendChild(e);
    errCount++;
  }

  // ----------------------------------------------------- chaînes et cadenas
  const chainsBox = $('chains');
  const CHAINS = [28, -28, 6, -64];
  async function slamChains() {
    for (const [i, a] of CHAINS.entries()) {
      const c = document.createElement('div');
      c.className = 'chain';
      c.dataset.angle = a;
      chainsBox.appendChild(c);
      const from = i % 2 ? 1 : -1;
      await new Promise(res => c.animate([
        { transform: `rotate(${a}deg) translateX(${from * 120}vmax)` },
        { transform: `rotate(${a}deg) translateX(0)` },
      ], { duration: 360, easing: 'cubic-bezier(.5,0,.2,1.3)', fill: 'forwards' }).onfinish = res);
      body.classList.remove('shake'); void body.offsetWidth; body.classList.add('shake');
      await sleep(180);
    }
    const lock = document.createElement('div');
    lock.className = 'big-lock'; lock.id = 'bigLock';
    lock.innerHTML = '<div class="shackle"></div><div class="lbody"></div>';
    chainsBox.appendChild(lock);
    lock.animate([{ transform: 'translateY(-70vh)' }, { transform: 'translateY(0)' }], { duration: 420, easing: 'cubic-bezier(.5,0,.6,1.4)' });
    await sleep(420);
    body.classList.remove('shake'); void body.offsetWidth; body.classList.add('shake');
  }

  function breakChains() {
    const cx = innerWidth / 2, cy = innerHeight / 2, L = Math.max(innerWidth, innerHeight) * 1.6;
    chainsBox.querySelectorAll('.chain').forEach(c => {
      const a = +c.dataset.angle * Math.PI / 180;
      c.remove();
      for (let s = -L / 2; s < L / 2; s += 120) {
        const p = document.createElement('div');
        p.className = 'chain piece';
        const x = cx + Math.cos(a) * (s + 60) - 60, y = cy + Math.sin(a) * (s + 60) - 17;
        p.style.left = x + 'px'; p.style.top = y + 'px';
        chainsBox.appendChild(p);
        const rot = +c.dataset.angle, spin = (Math.random() - .5) * 400, dx = (Math.random() - .5) * 300;
        p.animate([
          { transform: `rotate(${rot}deg)` },
          { transform: `translate(${dx * .3}px, -40px) rotate(${rot + spin * .2}deg)`, offset: .15 },
          { transform: `translate(${dx}px, ${innerHeight + 200}px) rotate(${rot + spin}deg)` },
        ], { duration: 1100 + Math.random() * 500, easing: 'cubic-bezier(.4,0,.9,.6)', fill: 'forwards', delay: Math.random() * 150 });
      }
    });
    const lock = $('bigLock');
    if (lock) {
      lock.classList.add('open');
      lock.animate([{ transform: 'none' }, { transform: 'translateY(-30px) rotate(-10deg)', offset: .2 }, { transform: `translateY(${innerHeight}px) rotate(70deg)` }], { duration: 1300, delay: 300, easing: 'ease-in', fill: 'forwards' });
    }
  }

  // ----------------------------------------------------- Tux
  const hero = $('hero'), heroSprite = $('heroSprite'), story = $('story');
  const HERO = 120;
  let hx = -HERO, hy = 0;
  function placeHero(x, y) { hx = x; hy = y; hero.style.transform = `translate(${x}px, ${y}px)`; }
  function walkTo(x, y, ms) {
    heroSprite.className = 'tux-sprite ' + (x < hx ? 'walk-left' : 'walk');
    const x0 = hx, y0 = hy, t0 = performance.now();
    return new Promise(res => {
      const f = now => {
        const t = Math.min(1, (now - t0) / ms);
        placeHero(x0 + (x - x0) * t, y0 + (y - y0) * t + Math.sin(t * Math.PI * 8) * -4);
        if (t < 1) requestAnimationFrame(f); else { heroSprite.className = 'tux-sprite idle'; res(); }
      };
      requestAnimationFrame(f);
    });
  }
  function speak(html, { wait = true, ms = 0 } = {}) {
    story.innerHTML = html + (wait ? '<span class="more">cliquer pour continuer ▸</span>' : '');
    story.hidden = false;
    story.style.animation = 'none'; void story.offsetWidth; story.style.animation = '';
    const place = () => {
      const bw = story.offsetWidth, bh = story.offsetHeight;
      let left = hx + HERO / 2 - bw / 2;
      left = Math.max(10, Math.min(innerWidth - bw - 10, left));
      let top = hy - bh - 6;
      if (top < 50) top = hy + HERO + 6;
      story.style.left = left + 'px'; story.style.top = top + 'px';
    };
    place();
    if (!wait) return sleep(ms);
    return new Promise(res => { story.onclick = e => { if (e.target.closest('.next-btn')) return; story.onclick = null; res(); }; });
  }

  async function coinsTo(el) {
    const r = el.getBoundingClientRect();
    const tx = r.left + r.width * .5, ty = r.top + r.height / 2;
    for (let i = 0; i < 8; i++) {
      const c = document.createElement('div');
      c.className = 'coin'; c.textContent = '₿';
      document.body.appendChild(c);
      const sx = hx + HERO / 2, sy = hy + HERO * .4;
      const dur = 650;
      const t0 = performance.now();
      const f = now => {
        const t = Math.min(1, (now - t0) / dur);
        const x = sx + (tx - sx) * t - 15, y = sy + (ty - sy) * t - Math.sin(Math.PI * t) * 160 - 15;
        c.style.transform = `translate(${x}px, ${y}px) rotate(${t * 540}deg) scale(${1 - t * .4})`;
        if (t < 1) requestAnimationFrame(f); else c.remove();
      };
      requestAnimationFrame(f);
      await sleep(130);
    }
    await sleep(500);
  }

  // ----------------------------------------------------- scénario
  let rescueStarted = false;
  $('btnCheck').addEventListener('click', () => {
    if (rescueStarted) return;
    const e = document.createElement('div');
    e.className = 'err';
    e.style.left = '50%'; e.style.top = '30%'; e.style.marginLeft = '-145px';
    e.innerHTML = '<div class="t"><span>Wana Decrypt0r</span><span>✕</span></div><div class="b"><span class="i">!</span><span>Aucun paiement reçu.<br>Dépêchez-vous.</span></div><button class="ok" tabindex="-1">OK</button>';
    errors.appendChild(e);
  });

  async function run() {
    // 1. le téléphone de 2016 se fait chiffrer
    await sleep(Transition.pending ? 1000 : 500);
    $('miniScreen').classList.add('corrupt');
    for (const s of $('ccFiles').children) { await sleep(260); s.textContent += '.WNCRY'; s.classList.add('enc'); }
    await sleep(400);

    // 2. la rançon prend tout l'écran
    body.classList.add('infected');
    $('miniPhone').animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(.3) rotate(-20deg)', opacity: 0 }], { duration: 500, fill: 'forwards', easing: 'ease-in' });
    const ransom = $('ransom');
    ransom.hidden = false;
    ransom.classList.add('appear');
    startTimers();
    await sleep(450);
    errTimer = setInterval(spawnError, 380);
    await slamChains();

    // 3. Tux à la rescousse
    await sleep(2600);
    rescueStarted = true;
    clearInterval(errTimer);
    hero.hidden = false;
    const addr = $('addr');
    const ar = addr.getBoundingClientRect();
    const groundY = Math.min(innerHeight - HERO - 10, ar.bottom + 40);
    placeHero(-HERO, groundY);
    await walkTo(Math.max(20, ar.left - HERO * .9), groundY, 1700);
    await speak('Pas de panique ! Il me reste des bitcoins minés en 2009 😎', { wait: false, ms: 1800 });
    story.hidden = true;
    $('rProgress').hidden = false;
    $('addr').parentElement.classList.add('receiving');
    const coins = coinsTo(addr);
    for (let p = 0; p <= 100; p += 5) { $('rBar').style.width = p + '%'; await sleep(60); }
    await coins;
    $('rProgText').textContent = 'Paiement reçu : 0,17 ₿ ✔';
    $('btnDecrypt').disabled = false;
    $('btnDecrypt').classList.add('ok');
    clearInterval(timers);
    await sleep(700);
    $('btnDecrypt').textContent = 'Déchiffrement…';
    $('rLock').classList.add('open');

    // 4. tout se brise
    breakChains();
    const errs = [...errors.children];
    for (const e of errs) { e.classList.add('closing'); await sleep(60); }
    await sleep(500);
    errors.innerHTML = '';
    ransom.classList.add('leave');
    body.classList.remove('infected');
    await sleep(900);
    ransom.hidden = true;
    chainsBox.innerHTML = '';

    // 5. la leçon
    heroSprite.className = 'tux-sprite cheer';
    await walkTo(innerWidth / 2 - HERO / 2 + 120, innerHeight * .62, 900);
    heroSprite.className = 'tux-sprite cheer';
    $('after').hidden = false;
    await speak('Ouf ! Tes fichiers sont sauvés.<br><b>Mais attention :</b> en vrai, on ne paie <b>jamais</b> une rançon. Rien ne garantit qu\'on récupère ses fichiers, et ça finance les criminels.');
    heroSprite.className = 'tux-sprite idle';
    await speak('Le <b>12 mai 2017</b>, WannaCry a infecté plus de 200 000 ordinateurs dans 150 pays. Des hôpitaux britanniques ont dû reporter des opérations, des usines Renault se sont arrêtées.');
    await speak('Il utilisait une faille de Windows découverte par les services secrets américains… puis volée et publiée. Le correctif existait depuis mars : les ordinateurs <b>à jour</b> étaient protégés.');
    await speak('Il a été freiné par un jeune chercheur britannique qui a enregistré, presque par hasard, un nom de domaine qui servait d\'interrupteur au virus : le <b>« kill switch »</b>.');
    heroSprite.className = 'tux-sprite cheer';
    await speak('Ces attaques et ces fuites de données ont convaincu l\'Europe : nos données personnelles méritent une vraie protection. Un an plus tard arrive… le <b>RGPD</b> !<br><button class="next-btn" id="toRgpd">▶ 2018 : le RGPD</button>', { wait: false, ms: 0 });
    $('toRgpd').addEventListener('click', e => Museum.go('2018-rgpd', 'zoom', { x: e.clientX, y: e.clientY }));
    await sleep(1200);
    hero.hidden = true;
    window.TuxRoam?.start({ x: hx + HERO / 2 - 28, y: hy + HERO - 60 });
  }
  run();
})();
