'use strict';
/* =====================================================================
   2006 · MySpace — le profil de Tux_LeManchot
   Chargé dans le <head> : le mode « embed » (page affichée dans le
   TuxPhone pendant l'animation de zip) doit être connu avant le rendu.
   ===================================================================== */
const EMBED = new URLSearchParams(location.search).has('embed');
if (EMBED) {
  document.documentElement.classList.add('embed');
  const sy = +new URLSearchParams(location.search).get('sy') || 0;
  addEventListener('DOMContentLoaded', () => scrollTo(0, sy));
  addEventListener('load', () => scrollTo(0, sy));
}

addEventListener('DOMContentLoaded', () => {
  // ---------- paillettes qui suivent la souris ----------
  const SPARKLES = ['✝', '♥', '✦', '☾', '🖤'];
  let lastSparkle = 0;
  document.addEventListener('mousemove', e => {
    const now = Date.now();
    if (now - lastSparkle < 70) return;
    lastSparkle = now;
    const el = document.createElement('span');
    el.className = 'sparkle';
    el.textContent = SPARKLES[Math.floor(Math.random() * SPARKLES.length)];
    el.style.left = e.clientX + 'px';
    el.style.top = e.clientY + 'px';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  });

  // ---------- lecteur « Profile Song » ----------
  let playing = false;
  const btn = document.getElementById('play'), prog = document.getElementById('prog'), time = document.getElementById('time');
  function updateProgress() {
    const currentTime = window.Music?.currentTime ?? 0;
    const duration = window.Music?.duration ?? 0;
    if (!Number.isFinite(duration) || duration <= 0) {
      prog.style.width = '0%';
      time.textContent = '0:00';
      return;
    }
    prog.style.width = (currentTime / duration * 100) + '%';
    const seconds = Math.floor(currentTime);
    time.textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  }
  window.Music?.onChange(updateProgress);
  btn.onclick = () => {
    playing = !playing;
    btn.textContent = playing ? '❚❚' : '▶';
    btn.setAttribute('aria-label', playing ? 'Mettre la musique en pause' : 'Lire la musique');
    if (window.Music?.available && window.Music.muted === playing) window.Music.toggle();
    updateProgress();
  };

  if (EMBED) return;

  // ---------- Tux jouable ----------
  const FRIEND_LINES = ['♥ fwiend !', 'trop bien !', 'XD', 'thx for the add !', '🖤'];
  let exiting = false;
  function exitApp(scroll) {
    if (exiting) return;
    exiting = true;
    game.pause();
    location.href = 'pages/2007-iphone.html?from=myspace&sy=' + Math.round(scroll ?? scrollY);
  }

  const game = TuxPlatformer.create({
    world: document.querySelector('.window'),
    platforms: '.topbar, .nav, h1.name, .box, .network, .pic, .player, .friend, .comment, .footer',
    textZones: '.content h1.name, .details, .contact, .table-info, .network, .player > span:first-of-type, .blog p, .about p, .friend, .comment > div:last-child, .footer',
    size: 64,
    hitbox: { l: 20, r: 44, top: 10, feet: 58 },
    speed: 230,
    spawn(api) {
      const h = api.docRect(document.querySelector('h1.name'));
      return { x: h.l + 10, y: h.t - api.HB.feet - 40 };
    },
    onLand(p, impact, api) {
      if (impact < 250) return;
      if (p.el.matches('.friend')) {
        api.replay(p.el, 'bump');
        api.bubble(api.x + 10, p.t - 26, FRIEND_LINES[Math.floor(Math.random() * FRIEND_LINES.length)], 1200);
      } else if (p.el.matches('.box, .network, .pic, .player, .comment')) {
        api.replay(p.el, 'squish');
      }
    },
    onBonk(p, api) {
      api.particles(api.x + api.SIZE / 2, p.b - 4, 5, '♥✦✝');
      if (p.el.matches('.pic')) api.bubble(api.x, p.b - 30, 'aïe ma photo !', 1200);
    },
    onStep(dt, api) {
      // la porte de sortie en bas à droite : retour à l'écran d'accueil du TuxPhone
      const b = api.bounds;
      if (api.y + api.HB.feet >= b.floor - 34 && api.x + api.HB.r >= b.r - 6) exitApp();
    },
  });
  document.querySelector('.pic img')?.addEventListener('load', game.measure);
  document.getElementById('exitDoor').addEventListener('click', e => { e.preventDefault(); exitApp(); });
});
