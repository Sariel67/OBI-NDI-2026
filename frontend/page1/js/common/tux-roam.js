'use strict';
/* =====================================================================
   Tux en liberté : sur les salles qui n'ont pas leur propre jeu de
   plateforme, Tux se promène sur l'écran (boutons, cartes, titres…).
     ← → / Q D : marcher     ↑ / Espace : sauter (double saut)
     ↓ / S : descendre d'une plateforme, ou faire défiler la page
     Entrée / E : appuyer sur le bouton que Tux touche
   Activé par <body data-tux-roam>. Options (attributs du <body>) :
     data-tux-platforms="sélecteur"  ce sur quoi Tux peut marcher
     data-tux-size="56"               taille de Tux en pixels
   ===================================================================== */
(function () {
  const DEFAULT_PLATFORMS = 'h1, h2, h3, button, .next-btn, .cartel, .card, img, [data-tux-platform]';

  function hint() {
    if (document.querySelector('.hint') || matchMedia('(pointer: coarse)').matches) return;
    const h = document.createElement('div');
    h.className = 'hint roam-hint';
    h.setAttribute('data-tux-ignore', '');
    h.innerHTML = '<kbd data-k="left">←</kbd><kbd data-k="right">→</kbd> marcher · <kbd data-k="jump">↑</kbd> sauter · <kbd data-k="down">↓</kbd> descendre · <kbd data-k="act">Entrée</kbd> appuyer <button class="roam-x" aria-label="Masquer l\'aide">×</button>';
    h.querySelector('.roam-x').addEventListener('click', () => h.remove());
    document.body.appendChild(h);
    setTimeout(() => h.classList.add('faded'), 12000);
  }

  function start(at) {
    const body = document.body;
    if (!body.hasAttribute('data-tux-roam') || !window.TuxPlatformer || window.roamTux) return window.roamTux;
    hint();
    const size = +body.dataset.tuxSize || 56;
    window.roamTux = TuxPlatformer.create({
      fixed: true,
      size,
      jump: 760, airJump: 700,
      floorOffset: matchMedia('(pointer: coarse)').matches ? 72 : 0,
      platforms: body.dataset.tuxPlatforms || DEFAULT_PLATFORMS,
      spawn: api => at ? { x: at.x, y: at.y } : { x: Math.min(innerWidth - size - 20, 40), y: api.bounds.floor - size - 4 },
      enabled: () => !body.classList.contains('tux-off'),
      onAct: (ground, api) => api.bubble(api.x + size / 4, api.y - 6, '?'),
    });
    return window.roamTux;
  }
  /** data-tux-roam="later" : la page lance Tux elle-même avec TuxRoam.start({ x, y }) */
  window.TuxRoam = { start };
  if (document.body?.dataset.tuxRoam === 'later') return;
  // avant guide.js (DOMContentLoaded) : le guide s'accroche au Tux créé ici
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => start(), { once: true });
  else start();
})();
