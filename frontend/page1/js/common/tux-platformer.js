'use strict';
/* =====================================================================
   Moteur de plateforme partagé : Tux se promène sur les éléments d'une
   page HTML (encadrés, titres, cartes…), shoote dans les mots, se cogne
   la tête sous les blocs. Utilisé par MySpace, Bitcoin, Raspberry Pi,
   RGPD et le désert de 2046.

   const game = TuxPlatformer.create({
     world: document.querySelector('.window'),   // limites du terrain
     platforms: '.box, h1',                       // sur quoi on peut marcher
     textZones: '.box p',                         // mots qu'on peut shooter
     size: 64, hitbox: { l, r, top, feet },
     spawn: api => ({ x, y }),
     onLand(p, impact, api), onBonk(p, api), onAct(ground, api), onStep(dt, api),
     extraPlatforms: api => [ { el, l, r, t, b } ],
   });
   ===================================================================== */
(function () {
  const DEFAULT_KEYS = {
    q: 'left', a: 'left', arrowleft: 'left',
    d: 'right', arrowright: 'right',
    ' ': 'jump', z: 'jump', w: 'jump', arrowup: 'jump',
    s: 'down', arrowdown: 'down',
    e: 'act', enter: 'act',
  };
  const IDLE = [300, 160, 90, 160, 240, 460];
  const IDLE_TOTAL = IDLE.reduce((a, b) => a + b, 0);
  const idleFrame = t => { let r = t % IDLE_TOTAL; for (let i = 0; i < IDLE.length; i++) { if (r < IDLE[i]) return i; r -= IDLE[i]; } return 0; };

  function create(opts) {
    const SIZE = opts.size || 56;
    const HB = opts.hitbox || { l: SIZE * .3, r: SIZE * .7, top: SIZE * .16, feet: SIZE * .91 };
    const GRAVITY = opts.gravity ?? 1900, JUMP = opts.jump ?? 640, AIR_JUMP = opts.airJump ?? 640, SPEED = opts.speed ?? 220;
    const KEYMAP = Object.assign({}, DEFAULT_KEYS, opts.keys || {});
    const world = opts.world;

    // ---------- élément Tux ----------
    let tux = document.getElementById('tux');
    if (!tux) {
      tux = document.createElement('div');
      tux.id = 'tux';
      tux.className = 'tuxp';
      tux.setAttribute('aria-hidden', 'true');
      tux.innerHTML = '<div class="shadow"></div><div class="sprite"></div>';
      document.body.appendChild(tux);
    }
    tux.style.width = tux.style.height = SIZE + 'px';
    const sprite = tux.querySelector('.sprite');
    const shadow = tux.querySelector('.shadow');
    const caps = {};
    document.querySelectorAll('.hint kbd[data-k]').forEach(k => caps[k.dataset.k] = k);

    // ---------- clavier ----------
    const held = new Set();
    let jumpQueued = false, dropQueued = false, actQueued = false;
    const typing = ev => ev.target.matches?.('input, textarea, select, [contenteditable]');
    addEventListener('keydown', e => {
      if (typing(e) || paused()) return;
      const k = KEYMAP[e.key.toLowerCase()];
      if (!k || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      if (!held.has(k)) {
        if (k === 'jump') jumpQueued = true;
        if (k === 'down') dropQueued = true;
        if (k === 'act') actQueued = true;
      }
      held.add(k); caps[k]?.classList.add('on');
    });
    addEventListener('keyup', e => {
      const k = KEYMAP[e.key.toLowerCase()];
      if (!k) return;
      held.delete(k); caps[k]?.classList.remove('on');
    });
    const releaseAll = () => { held.clear(); Object.values(caps).forEach(c => c.classList.remove('on')); };
    addEventListener('blur', releaseAll);

    let guideOpen = false, userPaused = false;
    addEventListener('museum:guide', e => { guideOpen = e.detail.open; releaseAll(); });
    const paused = () => guideOpen || userPaused || (opts.enabled && !opts.enabled());

    // ---------- mots : chacun devient un <span class="w"> ----------
    function wrapWords(selector) {
      if (!selector) return;
      document.querySelectorAll(selector).forEach(zone => {
        const walker = document.createTreeWalker(zone, NodeFilter.SHOW_TEXT);
        const nodes = [];
        while (walker.nextNode()) {
          const n = walker.currentNode;
          if (n.textContent.trim() && !n.parentElement.closest('.w, script, style, button, input, textarea, select')) nodes.push(n);
        }
        nodes.forEach(node => {
          const frag = document.createDocumentFragment();
          node.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const span = document.createElement('span');
            span.className = 'w';
            span.textContent = part;
            frag.appendChild(span);
          });
          node.replaceWith(frag);
        });
      });
    }
    wrapWords(opts.textZones);

    // ---------- géométrie (coordonnées du document) ----------
    let platforms = [], words = [], bounds;
    const docRect = el => {
      const r = el.getBoundingClientRect();
      return { l: r.left + scrollX, r: r.right + scrollX, t: r.top + scrollY, b: r.bottom + scrollY };
    };
    function measure() {
      platforms = opts.platforms ? [...document.querySelectorAll(opts.platforms)]
        .filter(el => el.offsetParent !== null || el === document.body)
        .map(el => ({ el, ...docRect(el) })) : [];
      words = [...document.querySelectorAll('.w')].map(el => {
        const old = words.find?.(w => w.el === el);
        if (old && old.kicked) return old;
        return { el, ...docRect(el), kicked: false, touching: old?.touching ?? false, returnAt: 0 };
      });
      if (opts.bounds) bounds = opts.bounds(api);
      else { const w = docRect(world); bounds = { l: w.l, r: w.r, t: w.t, floor: w.b }; }
      if (opts.extraPlatforms) platforms.push(...opts.extraPlatforms(api));
    }

    // ---------- effets ----------
    function replay(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
    function particles(px, py, n = 4, chars = '✦★') {
      for (let i = 0; i < n; i++) {
        const p = document.createElement('span');
        p.className = 'particle';
        p.textContent = chars[Math.floor(Math.random() * chars.length)];
        p.style.left = px + (Math.random() * 20 - 10) + 'px';
        p.style.top = py + 'px';
        p.style.setProperty('--px', (Math.random() * 40 - 20) + 'px');
        document.body.appendChild(p);
        setTimeout(() => p.remove(), 800);
      }
    }
    function bubble(bx, by, text, ms = 1300) {
      const b = document.createElement('span');
      b.className = 'bubble';
      b.textContent = text;
      b.style.left = bx + 'px';
      b.style.top = by + 'px';
      document.body.appendChild(b);
      setTimeout(() => b.remove(), ms);
    }

    // ---------- état ----------
    let x = 0, y = 0, vx = 0, vy = 0, ground = null, facing = 'right';
    let airJumps = 0, dropUntil = 0, ignored = null;
    let anim = 0, landTimer = 0;
    const lastBonk = new Map();
    function spawn() {
      const p = opts.spawn ? opts.spawn(api) : { x: bounds.l + 20, y: bounds.t };
      x = p.x; y = p.y; vx = vy = 0; ground = null;
    }

    const api = {
      tux, SIZE, HB, held,
      get x() { return x; }, set x(v) { x = v; },
      get y() { return y; }, set y(v) { y = v; },
      get vx() { return vx; }, set vx(v) { vx = v; },
      get vy() { return vy; }, set vy(v) { vy = v; },
      get ground() { return ground; }, set ground(v) { ground = v; },
      get facing() { return facing; }, set facing(v) { facing = v; },
      get platforms() { return platforms; }, get bounds() { return bounds; },
      docRect, measure, spawn, replay, particles, bubble,
      pause(v = true) { userPaused = v; releaseAll(); },
      get paused() { return paused(); },
      /** coordonnées du centre de Tux à l'écran */
      screenCenter() { return { x: x + SIZE / 2 - scrollX, y: y + SIZE / 2 - scrollY }; },
    };

    // ---------- boucle ----------
    let last;
    function step(ts) {
      const dt = last === undefined ? 0 : Math.min((ts - last) / 1000, 1 / 30);
      last = ts;
      if (paused()) { jumpQueued = dropQueued = actQueued = false; draw(0); requestAnimationFrame(step); return; }
      const now = performance.now();
      opts.onStep?.(dt, api);

      const dir = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0);
      vx = dir * SPEED;
      if (dir) facing = dir > 0 ? 'right' : 'left';

      if (jumpQueued && ground) { vy = -JUMP; ground = null; airJumps = 1; }
      else if (jumpQueued && !ground && airJumps > 0) { vy = -AIR_JUMP; airJumps--; particles(x + SIZE / 2, y + HB.feet, 3, '✦'); }
      jumpQueued = false;
      if (dropQueued && ground && ground.el) { ignored = ground; dropUntil = now + 250; ground = null; vy = 60; }
      dropQueued = false;
      if (actQueued) opts.onAct?.(ground, api);
      actQueued = false;

      const prevFeet = y + HB.feet, prevHead = y + HB.top;
      x += vx * dt;
      x = Math.min(Math.max(x, bounds.l - HB.l), bounds.r - HB.r);

      if (ground) {
        if (x + HB.r < ground.l || x + HB.l > ground.r || (ground.el && ground.el.isConnected === false)) ground = null;
        else y = ground.t - HB.feet;
      }
      if (!ground) {
        vy += GRAVITY * dt;
        y += vy * dt;
        const feet = y + HB.feet, head = y + HB.top, hl = x + HB.l, hr = x + HB.r;
        if (vy >= 0) {
          let best = null;
          for (const p of platforms) {
            if (p === ignored && now < dropUntil) continue;
            if (p.solid === false) continue;
            if (hr <= p.l || hl >= p.r) continue;
            if (prevFeet <= p.t + 1 && feet >= p.t && (!best || p.t < best.t)) best = p;
          }
          if (!best && feet >= bounds.floor) best = { el: null, l: bounds.l, r: bounds.r, t: bounds.floor };
          if (best) {
            if (best.el) opts.onLand?.(best, vy, api);
            if (vy > 500) particles(x + SIZE / 2, best.t - 6, 3, '✦');
            y = best.t - HB.feet; vy = 0; ground = best; landTimer = 110;
          }
        } else {
          for (const p of platforms) {
            if (!p.el || hr <= p.l || hl >= p.r) continue;
            if (prevHead >= p.b && head < p.b && now - (lastBonk.get(p.el) || 0) > 300) {
              lastBonk.set(p.el, now);
              replay(p.el, 'bump');
              opts.onBonk?.(p, api);
            }
          }
        }
      }
      if (y + HB.top < bounds.t) { y = bounds.t - HB.top; if (vy < 0) vy = 0; }
      if (y > bounds.floor + 400) spawn();

      // mots percutés : un mot éjecté reste en l'air tant que Tux le touche
      const hl = x + HB.l - 2, hr = x + HB.r + 2, ht = y + HB.top, hb = y + HB.feet - 4;
      for (const w of words) {
        const touching = !(w.r < hl || w.l > hr || w.b < ht || w.t > hb);
        if (touching && !w.kicked && !w.touching) {
          const push = vx !== 0 ? Math.sign(vx) : (w.l + w.r) / 2 < x + SIZE / 2 ? -1 : 1;
          w.el.style.setProperty('--dx', push * (25 + Math.random() * 35) + 'px');
          w.el.style.setProperty('--dy', -(15 + Math.random() * 30) + 'px');
          w.el.style.setProperty('--r', push * (90 + Math.random() * 270) + 'deg');
          w.el.classList.add('kicked');
          w.kicked = true;
        }
        if (w.kicked) {
          if (touching) w.returnAt = 0;
          else if (!w.returnAt) w.returnAt = now + 600;
          else if (now >= w.returnAt) { w.el.classList.remove('kicked'); w.kicked = false; w.returnAt = 0; }
        }
        w.touching = touching;
      }

      // caméra : garde Tux à l'écran
      if (opts.camera !== false) {
        const sy = y + SIZE / 2 - scrollY;
        if (sy > innerHeight * 0.7) scrollTo(scrollX, scrollY + (sy - innerHeight * 0.7) * 0.15);
        else if (sy < innerHeight * 0.25 && scrollY > 0) scrollTo(scrollX, scrollY - (innerHeight * 0.25 - sy) * 0.15);
      }

      draw(dt);
      requestAnimationFrame(step);
    }

    let drawn = '';
    function draw(dt) {
      anim += dt * 1000;
      landTimer = Math.max(0, landTimer - dt * 1000);
      let row, col, flip = false;
      if (!ground) {
        if (vy < 0) { row = 3; col = vy < -450 ? 2 : vy < -250 ? 3 : vy < -80 ? 4 : 5; }
        else { row = 4; col = vy < 120 ? 0 : vy < 300 ? 1 : vy < 500 ? 2 : 3; }
        flip = facing === 'left';
      } else if (landTimer > 0) {
        row = 4; col = 5; flip = facing === 'left';
      } else if (vx !== 0) {
        row = facing === 'left' ? 2 : 1; col = Math.floor(anim / 100) % 6;
      } else {
        row = 0; col = idleFrame(anim); flip = facing === 'left';
      }
      tux.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
      sprite.style.transform = flip ? 'scaleX(-1)' : '';
      if (shadow) shadow.style.opacity = ground ? '1' : '0.4';
      const f = row + '/' + col;
      if (f !== drawn) { drawn = f; sprite.style.backgroundPosition = `${col * 20}% ${row * 25}%`; }
    }

    function start() {
      measure();
      spawn();
      addEventListener('resize', () => { measure(); ground = null; });
      addEventListener('load', measure);
      document.fonts?.ready.then(measure);
      requestAnimationFrame(step);
    }
    api.start = start;
    if (opts.autostart !== false) start();
    return api;
  }

  window.TuxPlatformer = { create };
})();
