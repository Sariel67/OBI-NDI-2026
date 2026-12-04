'use strict';
/* =====================================================================
   Transitions entre les salles du musée.
   À charger dans le <head> (sans defer) : si on arrive d'une autre salle,
   l'écran reste couvert dès le premier rendu, puis l'animation d'entrée
   se joue quand la page est prête.

   Transition.go(url, type, { x, y })   type : iris | zoom | glitch | pixel | tv | black | white | warp
   <a href="…" data-transition="pixel">  fonctionne aussi tout seul.
   ===================================================================== */
(function () {
  const KEY = 'museum.transition';
  const COLOR = { iris: '#000', zoom: '#fff', glitch: '#000', pixel: '#000', tv: '#000', black: '#000', white: '#fff', warp: '#fff' };
  const html = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let pending = null;
  const embedded = new URLSearchParams(location.search).has('embed');
  if (!embedded) try {
    pending = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    sessionStorage.removeItem(KEY);
  } catch { pending = null; }
  if (pending && Date.now() - pending.t > 10000) pending = null;
  if (pending) {
    html.classList.add('tr-enter');
    html.style.setProperty('--tr-color', COLOR[pending.type] || '#000');
  }

  function overlay(color) {
    const o = document.createElement('div');
    o.className = 'tr-overlay';
    o.style.background = color;
    document.body.appendChild(o);
    return o;
  }
  const finished = a => new Promise(r => { a.onfinish = r; a.oncancel = r; });
  const wait = ms => new Promise(r => setTimeout(r, ms));

  function pixelGrid(o, cols) {
    o.style.background = 'transparent';
    const rows = Math.ceil(cols * innerHeight / innerWidth);
    o.style.display = 'grid';
    o.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    o.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
    const cells = [];
    for (let i = 0; i < cols * rows; i++) {
      const c = document.createElement('i');
      c.style.background = '#000';
      o.appendChild(c);
      cells.push(c);
    }
    return cells;
  }

  function glitchSlices(o) {
    for (let i = 0; i < 14; i++) {
      const s = document.createElement('i');
      const h = 2 + Math.random() * 9;
      s.style.cssText = `position:absolute;left:0;right:0;top:${Math.random() * 100}%;height:${h}%;` +
        `background:${['#f0f', '#0ff', '#f00', '#fff', '#0f0'][i % 5]};mix-blend-mode:difference;opacity:.85`;
      o.appendChild(s);
      s.animate([
        { transform: `translateX(${Math.random() * 60 - 30}%)` },
        { transform: `translateX(${Math.random() * 60 - 30}%)` },
        { transform: `translateX(${Math.random() * 60 - 30}%)` },
      ], { duration: 120 + Math.random() * 160, iterations: Infinity, direction: 'alternate' });
    }
  }

  // ---------------------------------------------------------- sortie
  async function playOut(type, x, y) {
    const body = document.body;
    const origin = `${x}px ${y}px`;
    if (reduced) type = 'black';
    switch (type) {
      case 'iris': {
        const o = overlay('#000');
        await finished(o.animate([
          { clipPath: `circle(0px at ${x}px ${y}px)` },
          { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${x}px ${y}px)` },
        ], { duration: 650, easing: 'cubic-bezier(.6,0,.4,1)', fill: 'forwards' }));
        break;
      }
      case 'zoom': {
        body.style.transformOrigin = origin;
        const o = overlay('#fff'); o.style.opacity = 0;
        body.animate([{ transform: 'scale(1)', filter: 'blur(0)' }, { transform: 'scale(4)', filter: 'blur(6px)' }],
          { duration: 700, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' });
        await finished(o.animate([{ opacity: 0 }, { opacity: 0, offset: .45 }, { opacity: 1 }], { duration: 700, fill: 'forwards' }));
        break;
      }
      case 'glitch': {
        const o = overlay('transparent');
        glitchSlices(o);
        body.animate([
          { filter: 'none', transform: 'none' },
          { filter: 'hue-rotate(90deg) saturate(4)', transform: 'translate(-8px, 3px) skewX(4deg)' },
          { filter: 'invert(1)', transform: 'translate(10px,-4px)' },
          { filter: 'hue-rotate(-120deg) contrast(3)', transform: 'translate(-4px, 0) skewX(-6deg)' },
          { filter: 'brightness(0)', transform: 'none' },
        ], { duration: 900, easing: 'steps(9)', fill: 'forwards' });
        await wait(820);
        o.style.background = '#000';
        await wait(120);
        break;
      }
      case 'pixel': {
        const o = overlay('transparent');
        const cells = pixelGrid(o, 18);
        cells.forEach(c => { c.style.opacity = 0; c.style.transition = 'opacity .08s'; });
        const order = cells.slice().sort(() => Math.random() - .5);
        const per = 600 / order.length;
        order.forEach((c, i) => setTimeout(() => { c.style.opacity = 1; }, i * per));
        await wait(720);
        o.style.background = '#000';
        break;
      }
      case 'tv': {
        html.style.background = '#000';
        const o = overlay('#000'); o.style.opacity = 0;
        body.style.transformOrigin = '50% 50%';
        await finished(body.animate([
          { transform: 'scale(1,1)', filter: 'brightness(1)' },
          { transform: 'scale(1,.006)', filter: 'brightness(4)', offset: .55 },
          { transform: 'scale(0,.006)', filter: 'brightness(8)' },
        ], { duration: 650, easing: 'ease-in', fill: 'forwards' }));
        o.style.opacity = 1;
        await wait(120);
        break;
      }
      case 'warp': {
        const o = overlay('transparent');
        o.style.background = 'repeating-conic-gradient(from 0deg at 50% 50%, rgba(255,255,255,.9) 0 1deg, transparent 1deg 7deg)';
        o.style.opacity = 0;
        await finished(o.animate([
          { opacity: 0, transform: 'scale(.2) rotate(0deg)' },
          { opacity: 1, transform: 'scale(3) rotate(25deg)', background: '#fff' },
        ], { duration: 900, easing: 'ease-in', fill: 'forwards' }));
        o.style.background = '#fff';
        break;
      }
      case 'white':
      case 'black':
      default: {
        const o = overlay(COLOR[type] || '#000'); o.style.opacity = 0;
        await finished(o.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, fill: 'forwards' }));
      }
    }
  }

  // ---------------------------------------------------------- entrée
  async function playIn(type) {
    const body = document.body;
    const color = COLOR[type] || '#000';
    const o = overlay(color);
    html.classList.remove('tr-enter');
    if (reduced) type = 'black';
    await wait(60);
    switch (type) {
      case 'iris': {
        const cx = innerWidth / 2, cy = innerHeight / 2, R = Math.hypot(innerWidth, innerHeight);
        o.style.background = 'transparent';
        o.style.boxShadow = '0 0 0 200vmax #000';
        o.style.borderRadius = '50%';
        o.style.inset = 'auto';
        o.style.left = cx + 'px'; o.style.top = cy + 'px';
        await finished(o.animate([
          { width: '0px', height: '0px', transform: 'translate(-50%,-50%)' },
          { width: 2 * R + 'px', height: 2 * R + 'px', transform: 'translate(-50%,-50%)' },
        ], { duration: 750, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' }));
        break;
      }
      case 'zoom':
        body.animate([{ transform: 'scale(.82)', filter: 'blur(4px)' }, { transform: 'none', filter: 'none' }], { duration: 650, easing: 'cubic-bezier(.2,.7,.3,1)' });
        await finished(o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 650, fill: 'forwards' }));
        break;
      case 'glitch':
        glitchSlices(o);
        o.style.background = 'transparent';
        body.animate([
          { filter: 'invert(1) hue-rotate(90deg)', transform: 'translateX(10px)' },
          { filter: 'contrast(3) hue-rotate(-60deg)', transform: 'translateX(-8px) skewX(5deg)' },
          { filter: 'none', transform: 'none' },
        ], { duration: 500, easing: 'steps(6)' });
        await wait(500);
        break;
      case 'pixel': {
        const cells = pixelGrid(o, 18);
        cells.forEach(c => { c.style.transition = 'opacity .08s'; });
        const order = cells.slice().sort(() => Math.random() - .5);
        const per = 600 / order.length;
        order.forEach((c, i) => setTimeout(() => { c.style.opacity = 0; }, i * per));
        await wait(720);
        break;
      }
      case 'tv':
        html.style.background = '#000';
        o.remove();
        body.style.transformOrigin = '50% 50%';
        await finished(body.animate([
          { transform: 'scale(0,.006)', filter: 'brightness(8)' },
          { transform: 'scale(1,.006)', filter: 'brightness(4)', offset: .4 },
          { transform: 'scale(1,1)', filter: 'brightness(1)' },
        ], { duration: 650, easing: 'ease-out' }));
        html.style.background = '';
        return;
      default:
        await finished(o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, fill: 'forwards' }));
    }
    o.remove();
  }

  let leaving = false;
  window.Transition = {
    pending,
    async go(url, type = 'iris', opts = {}) {
      if (leaving) return;
      leaving = true;
      const x = opts.x ?? innerWidth / 2, y = opts.y ?? innerHeight / 2;
      try { sessionStorage.setItem(KEY, JSON.stringify({ type: opts.enter || type, t: Date.now() })); } catch {}
      window.Music?.fadeOut(600);
      await playOut(type, x, y);
      location.href = url;
    },
    playIn,
  };

  const start = () => {
    if (pending) playIn(pending.type);
    document.addEventListener('click', e => {
      const a = e.target.closest?.('a[data-transition]');
      if (!a || e.ctrlKey || e.metaKey || e.button) return;
      e.preventDefault();
      Transition.go(a.href, a.dataset.transition, { x: e.clientX, y: e.clientY });
    });
  };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start);
  else start();
  // retour arrière du navigateur (bfcache) : on ne reste pas bloqué sur un écran noir
  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    leaving = false;
    document.querySelectorAll('.tr-overlay').forEach(o => o.remove());
    document.body.getAnimations?.().forEach(a => a.cancel());
    html.style.background = '';
  });
})();
