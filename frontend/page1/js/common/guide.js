'use strict';
/* =====================================================================
   Tux, guide du musée : présent sur toutes les pages.
   - Clic sur Tux (le Tux jouable #tux, ou le petit Tux dans le coin)
     → fenêtre qui explique la salle, avec la frise pour naviguer.
   - Touche H ou ? : ouvre / ferme la fenêtre.
   - Guide.say('texte') : bulle de dialogue de Tux.
   Un événement « museum:guide » (detail.open) est envoyé à l'ouverture
   et à la fermeture : les mini-jeux s'en servent pour se mettre en pause.
   ===================================================================== */
(function () {
  if (document.documentElement.classList.contains('embed')) return;

  let panel, pill, isOpen = false, corner = null, view = 'info';
  const $ = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function tuxTarget() {
    return document.querySelector('[data-tux-guide]') || document.getElementById('tux');
  }

  function build() {
    const entry = Museum.current();
    if (!entry) return;

    // ---- pastille de l'année, en haut à droite
    pill = $('button', 'guide-pill' + (entry.fiction ? ' fiction' : ''),
      `<span class="guide-pill-year">${entry.year}</span><span class="guide-pill-title">${esc(entry.title)}</span><span class="guide-pill-tux" aria-hidden="true"></span>`);
    pill.title = 'Ouvrir le guide (H)';
    pill.addEventListener('click', () => toggle());
    document.body.appendChild(pill);

    // ---- Tux cliquable
    //  data-guide-corner : petit Tux dans le coin ; data-guide-pill-only : seulement la pastille
    //  (salles où Tux est déjà un personnage du jeu, pour qu'il n'y ait qu'un seul Tux)
    const target = tuxTarget();
    if (target && !document.body.hasAttribute('data-guide-corner')) attach(target);
    else if (!document.body.hasAttribute('data-guide-pill-only')) {
      corner = $('button', 'guide-corner', '<span class="tux-sprite idle"></span>');
      corner.setAttribute('aria-label', 'Tux, ton guide : clique pour savoir où tu es');
      corner.addEventListener('click', () => toggle());
      document.body.appendChild(corner);
    }

    // ---- la fenêtre
    panel = $('div', 'guide-panel');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', 'Guide du musée');
    panel.innerHTML = `
      <div class="guide-card">
        <button class="guide-close" aria-label="Fermer">×</button>
        <div class="guide-head">
          <div class="guide-portrait"><span class="tux-sprite idle"></span></div>
          <div>
            <div class="guide-year">${entry.year}${entry.fiction ? ' <span class="guide-fiction">FICTION</span>' : ''}</div>
            <h2 class="guide-title">${esc(entry.title)}</h2>
          </div>
        </div>
        <div class="guide-body"></div>
        <div class="guide-actions">
          <button class="guide-btn" data-act="prev">◀ Précédent</button>
          <button class="guide-btn" data-act="map">🗺 Frise</button>
          <button class="guide-btn" data-act="music" hidden>🔊</button>
          <button class="guide-btn primary" data-act="next">Suivant ▶</button>
        </div>
      </div>`;
    document.body.appendChild(panel);
    panel.addEventListener('click', e => { if (e.target === panel) close(); });
    panel.querySelector('.guide-close').addEventListener('click', close);
    panel.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
    if (!Museum.prev()) panel.querySelector('[data-act="prev"]').disabled = true;
    if (!Museum.next()) panel.querySelector('[data-act="next"]').textContent = '↺ Recommencer';

    const syncMusic = () => {
      const b = panel.querySelector('[data-act="music"]');
      b.hidden = !window.Music?.available;
      b.textContent = window.Music?.muted ? '🔇 Son' : '🔊 Son';
    };
    window.Music?.onChange(syncMusic); syncMusic();

    addEventListener('keydown', e => {
      if (e.target.matches?.('input, textarea, select, [contenteditable]')) return;
      if (e.key === 'Escape' && isOpen) { close(); e.stopImmediatePropagation(); return; }
      if ((e.key === 'h' || e.key === 'H' || e.key === '?') && !e.ctrlKey && !e.metaKey) { toggle(); e.preventDefault(); }
    }, true);

    // première visite de la salle : Tux se présente
    let seen = false;
    try { seen = sessionStorage.getItem('museum.seen.' + entry.id) === '1'; sessionStorage.setItem('museum.seen.' + entry.id, '1'); } catch {}
    if (!seen) setTimeout(() => say('Clique sur moi si tu es perdu !', { duration: 3800 }), 1400);
  }

  /** Branche le guide sur un Tux apparu après coup (et retire le Tux du coin). */
  function attach(el) {
    if (!el || el.dataset.guideAttached) return;
    el.dataset.guideAttached = '1';
    el.classList.add('guide-clickable');
    el.addEventListener('click', e => { e.stopPropagation(); toggle(); });
    if (corner) { corner.remove(); corner = null; }
  }

  function renderInfo() {
    const e = Museum.current();
    view = 'info';
    const body = panel.querySelector('.guide-body');
    body.innerHTML = `<p class="guide-text"></p><div class="guide-todo"><b>Ici, tu peux :</b> ${esc(e.todo)}</div>`;
    typewrite(body.querySelector('.guide-text'), e.guide);
    panel.querySelector('[data-act="map"]').textContent = '🗺 Frise';
  }

  function renderMap() {
    view = 'map';
    const cur = Museum.current().id;
    const body = panel.querySelector('.guide-body');
    let fictionShown = false;
    body.innerHTML = '<ol class="guide-map">' + Museum.TIMELINE.map(e => {
      let sep = '';
      if (e.fiction && !fictionShown) { fictionShown = true; sep = '<li class="guide-map-sep">🔮 Le futur (fiction)</li>'; }
      return sep + `<li><button data-go="${e.id}" class="${e.id === cur ? 'here' : ''} ${e.fiction ? 'fiction' : ''}">
        <b>${e.year}</b><span>${esc(e.title)}</span>${e.id === cur ? '<i>tu es ici</i>' : ''}</button></li>`;
    }).join('') + '</ol>';
    body.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', ev => {
      if (b.dataset.go === cur) { close(); return; }
      const r = b.getBoundingClientRect();
      Museum.go(b.dataset.go, 'iris', { x: r.left + r.width / 2, y: r.top + r.height / 2 });
    }));
    panel.querySelector('[data-act="map"]').textContent = '← Infos';
  }

  let typing = 0;
  function typewrite(el, text) {
    const id = ++typing;
    el.textContent = '';
    let i = 0;
    const tick = () => {
      if (id !== typing) return;
      i = Math.min(text.length, i + 2);
      el.textContent = text.slice(0, i);
      if (i < text.length) setTimeout(tick, 14);
    };
    tick();
    el.onclick = () => { typing++; el.textContent = text; };
  }

  function act(a) {
    if (a === 'map') return view === 'map' ? renderInfo() : renderMap();
    if (a === 'music') return window.Music?.toggle();
    if (a === 'prev') { const p = Museum.prev(); if (p) Museum.go(p.id, 'iris'); }
    if (a === 'next') { const n = Museum.next(); Museum.go(n ? n.id : Museum.TIMELINE[0].id, n ? 'iris' : 'white'); }
  }

  function open() {
    if (!panel || isOpen) return;
    isOpen = true;
    renderInfo();
    panel.classList.add('open');
    dispatchEvent(new CustomEvent('museum:guide', { detail: { open: true } }));
    panel.querySelector('.guide-btn.primary').focus({ preventScroll: true });
  }
  function close() {
    if (!isOpen) return;
    isOpen = false;
    typing++;
    panel.classList.remove('open');
    dispatchEvent(new CustomEvent('museum:guide', { detail: { open: false } }));
  }
  function toggle() { isOpen ? close() : open(); }

  // ---------------------------------------------------------------- bulles
  let bubble = null, bubbleTimer = 0, follow = 0;
  function say(text, { duration = 3200, html: asHtml = false, onClick } = {}) {
    hush();
    bubble = $('div', 'guide-bubble');
    if (asHtml) bubble.innerHTML = text; else bubble.textContent = text;
    if (onClick) { bubble.classList.add('clickable'); bubble.addEventListener('click', onClick); }
    document.body.appendChild(bubble);
    const place = () => {
      const anchor = corner || tuxTarget() || pill;
      if (!bubble || !anchor) return;
      const r = anchor.getBoundingClientRect();
      const bw = bubble.offsetWidth, bh = bubble.offsetHeight;
      let left = r.left + r.width / 2 - bw / 2;
      left = Math.max(8, Math.min(innerWidth - bw - 8, left));
      let top = r.top - bh - 10;
      if (top < 8) top = r.bottom + 10;
      bubble.style.left = left + 'px';
      bubble.style.top = top + 'px';
      follow = requestAnimationFrame(place);
    };
    place();
    if (duration) bubbleTimer = setTimeout(hush, duration);
    return bubble;
  }
  function hush() {
    clearTimeout(bubbleTimer);
    cancelAnimationFrame(follow);
    bubble?.remove();
    bubble = null;
  }

  window.Guide = { open, close, toggle, say, hush, attach, get isOpen() { return isOpen; } };
  // les scripts « defer » des pages s'exécutent avant DOMContentLoaded : on attend
  // cet événement pour que le Tux jouable (#tux) existe déjà quand on s'y accroche
  if (document.readyState !== 'complete') addEventListener('DOMContentLoaded', build);
  else build();
})();
