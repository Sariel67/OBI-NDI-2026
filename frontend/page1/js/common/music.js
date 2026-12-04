'use strict';
/* =====================================================================
   Musique de fond : morceaux locaux de musique/, en boucle.
   Chaque page musicale tente de démarrer sa piste à l'arrivée.
   Le choix « muet » est retenu d'une salle à l'autre.
   ===================================================================== */
(function () {
  const KEY = 'museum.muted';
  const TRACKS = {
    '2006-myspace': 'myspace v2.mp3',
    '2007-iphone': 'apple.mp3',
    '2009-bitcoin': 'Bitcoin music.mp3',
    '2011-minecraft': 'Minecraft song_2.mp3',
    '2012-raspberry-pi': 'raspberry pi.mp3',
    '2016-pokemon-go': 'pokemon go.mp3',
    '2017-wannacry': 'wannacry.mp3',
    '2018-rgpd': 'RGPD.mp3',
    '2019-5g': 'android.mp3',
    '2020-confinement': 'nous sommes en guerre.mp3',
    '2022-chatgpt': 'IA.mp3',
    '2024-ai-act': 'Entrée en vigueur.mp3',
    '2028-fusion': "Doomsd'AI.mp3",
    '2031-humanity': 'humanity2.mp3',
    '2037-presidents': 'President Replaced by AI.mp3',
    '2041-datacenters': 'Datacenter causing Fast Warming.mp3',
    '2046-antarctique': 'sahara type beat.mp3',
  };
  let muted = false;
  try { muted = localStorage.getItem(KEY) === '1'; } catch {}
  let audio = null, available = false, started = false;
  const listeners = new Set();

  function init() {
    if (document.documentElement.classList.contains('embed')) return;
    const id = document.body.dataset.music || document.body.dataset.page;
    const track = TRACKS[id];
    if (!track || !window.Museum) return;
    const pageRoot = new URL(Museum.root || './', location.href);
    // Le dépôt sert les morceaux à sa racine. Le dossier autonome les place avec ses assets.
    const trackDirectory = pageRoot.pathname.endsWith('/frontend/page1/') ? '../../musique/' : 'assets/music/';
    audio = new Audio(new URL(trackDirectory + encodeURIComponent(track), pageRoot).href);
    audio.autoplay = !muted;
    audio.loop = true;
    audio.volume = 0.55;
    audio.preload = 'auto';
    audio.addEventListener('canplay', () => { available = true; notify(); }, { once: true });
    audio.addEventListener('error', () => { available = false; audio = null; notify(); }, { once: true });
    audio.addEventListener('timeupdate', notify);
    const kick = () => { if (!started && !muted) play(); };
    addEventListener('pointerdown', kick, { capture: true });
    addEventListener('keydown', kick, { capture: true });
    const startWhenVisible = () => {
      if (!document.hidden && !started && !muted) play();
    };
    addEventListener('pageshow', startWhenVisible, { once: true });
    document.addEventListener('visibilitychange', startWhenVisible);
    startWhenVisible();
  }
  function play() {
    if (!audio || muted) return;
    audio.play().then(() => { started = true; notify(); }).catch(error => {
      if (error.name === 'NotAllowedError') return;
      console.error('Impossible de lire la musique de cette page.', error);
    });
  }
  function notify() { listeners.forEach(f => f()); }

  window.Music = {
    get available() { return !!audio && available; },
    get muted() { return muted; },
    get currentTime() { return audio?.currentTime || 0; },
    get duration() { return audio?.duration || 0; },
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
