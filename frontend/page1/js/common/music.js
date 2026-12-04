'use strict';
/* =====================================================================
   Musique de fond : assets/music/<id-de-la-page>.mp3, en boucle.
   Si le fichier n'existe pas, rien ne se passe. Les navigateurs bloquent
   le son avant la première interaction : on démarre au premier clic ou
   à la première touche. Le choix « muet » est retenu d'une salle à l'autre.
   ===================================================================== */
(function () {
  const KEY = 'museum.muted';
  let muted = false;
  try { muted = localStorage.getItem(KEY) === '1'; } catch {}
  let audio = null, available = false, started = false;
  const listeners = new Set();

  function init() {
    if (document.documentElement.classList.contains('embed')) return;
    const id = document.body.dataset.music || document.body.dataset.page;
    if (!id || !window.Museum) return;
    audio = new Audio(Museum.asset(`music/${id}.mp3`));
    audio.loop = true;
    audio.volume = 0.55;
    audio.preload = 'auto';
    audio.addEventListener('canplay', () => { available = true; notify(); }, { once: true });
    audio.addEventListener('error', () => { available = false; audio = null; notify(); }, { once: true });
    const kick = () => { if (!started && !muted) play(); };
    addEventListener('pointerdown', kick, { capture: true });
    addEventListener('keydown', kick, { capture: true });
  }
  function play() {
    if (!audio || muted) return;
    audio.play().then(() => { started = true; notify(); }).catch(() => {});
  }
  function notify() { listeners.forEach(f => f()); }

  window.Music = {
    get available() { return !!audio && available; },
    get muted() { return muted; },
    toggle() {
      muted = !muted;
      try { localStorage.setItem(KEY, muted ? '1' : '0'); } catch {}
      if (muted) audio?.pause(); else play();
      notify();
    },
    fadeOut(ms = 600) {
      if (!audio || audio.paused) return;
      const v0 = audio.volume, t0 = performance.now();
      const step = t => {
        const k = Math.min(1, (t - t0) / ms);
        audio.volume = v0 * (1 - k);
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    },
    onChange(f) { listeners.add(f); },
  };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', init);
  else init();
})();
