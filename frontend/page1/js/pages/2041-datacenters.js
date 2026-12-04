'use strict';
/* =====================================================================
   2041 · Surchauffe (FICTION)
   Canicule : les serveurs chauffent, on clique pour les refroidir, mais
   l'eau s'épuise et la température monte. Inévitablement, tout s'éteint.
   ===================================================================== */
(() => {
  const $ = id => document.getElementById(id);
  const N = 24;
  const racks = $('racks');
  racks.innerHTML = Array.from({ length: N }, (_, i) => `<div class="rack" data-i="${i}" data-tux-act data-tux-platform><span class="t"></span></div>`).join('');
  const els = [...racks.children];
  const heat = els.map(() => 40 + Math.random() * 15);   // température de chaque baie
  const off = els.map(() => false);
  let room = 38, water = 100, running = true, ended = false;

  const QUERIES = ['Rédige mon mail de démission', 'Résume ce film en 3 mots', 'Fais mes devoirs de maths', 'Génère une photo de chat en astronaute',
    'Quel temps fera-t-il demain ?', 'Écris un poème sur la banquise', 'Optimise le budget national', 'Traduis ceci en 40 langues',
    'Trouve-moi un appart à 300 €', 'Pourquoi il fait si chaud ?', 'Planifie ma semaine', 'Réponds à ma grand-mère'];
  const log = (t, err) => {
    const p = document.createElement('p');
    p.textContent = t; if (err) p.className = 'err';
    $('log').prepend(p);
    while ($('log').children.length > 30) $('log').lastChild.remove();
  };

  racks.addEventListener('click', e => {
    const r = e.target.closest('.rack');
    if (!r || !running) return;
    const i = +r.dataset.i;
    if (off[i]) return;
    if (water <= 0) { log('⚠ Plus d\'eau de refroidissement !', true); return; }
    heat[i] = Math.max(35, heat[i] - 30);
    water = Math.max(0, water - 2.2);
    const s = document.createElement('span');
    s.className = 'splash'; s.textContent = '💧';
    s.style.left = e.offsetX + 'px'; s.style.top = e.offsetY + 'px';
    r.appendChild(s);
    s.animate([{ transform: 'scale(.5)', opacity: 1 }, { transform: 'translateY(-30px) scale(1.4)', opacity: 0 }], 600).onfinish = () => s.remove();
  });

  let last = performance.now(), qTimer = 0, elapsed = 0;
  function frame(now) {
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    if (running && !window.Guide?.isOpen) {
      elapsed += dt;
      room += dt * (0.55 + elapsed * 0.012);     // la salle chauffe de plus en plus vite
      const rate = 3 + (room - 38) * 0.35;
      els.forEach((el, i) => {
        if (off[i]) return;
        heat[i] += dt * rate * (0.5 + Math.random());
        if (heat[i] > 100) {
          off[i] = true;
          log(`✖ Baie ${String(i + 1).padStart(2, '0')} : arrêt d'urgence (surchauffe)`, true);
        }
        el.className = 'rack' + (off[i] ? ' off' : heat[i] > 80 ? ' hot' : heat[i] > 60 ? ' warm' : '');
        el.firstChild.textContent = off[i] ? '' : Math.round(heat[i]) + '°';
      });
      const online = off.filter(o => !o).length;
      $('online').textContent = `${online} / ${N}`;
      $('temp').textContent = Math.round(room) + ' °C';
      $('tempBar').style.width = Math.min(100, (room - 30) / 40 * 100) + '%';
      $('water').textContent = Math.round(water) + ' %';
      $('waterBar').style.width = water + '%';
      document.body.style.setProperty('--heat', Math.min(1, (room - 38) / 30));
      document.body.classList.toggle('hot', room > 50);
      qTimer -= dt;
      if (qTimer <= 0) {
        qTimer = 0.25 + (N - online) * 0.06;
        const q = QUERIES[Math.random() * QUERIES.length | 0];
        log(online > N / 3 ? `→ « ${q} » ✓` : `→ « ${q} » … délai dépassé`, online <= N / 3);
      }
      if (online === 0) end();
    }
    if (!ended) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // Tux passe en courant avec un ventilateur (inutile)
  setTimeout(() => {
    const t = $('tuxRun');
    t.animate([{ left: '-100px' }, { left: 'calc(100% + 100px)' }], { duration: 5000, easing: 'linear' });
    Guide.say('Le technicien a apporté un ventilateur ! …Ah. Il est branché sur le serveur.', { duration: 4000 });
  }, 9000);

  function end() {
    running = false; ended = true;
    Music.fadeOut?.(1500);
    log('✖✖✖ OMNIA HORS LIGNE ✖✖✖', true);
    setTimeout(() => {
      $('blackout').hidden = false;
      const lines = 'Le 21 juillet 2041, plus aucune IA ne répond.\nPlus de traductions, plus de lois générées, plus de recrutements automatiques.\nLe silence.\n\n…Tu t\'endors.';
      let i = 0;
      const iv = setInterval(() => {
        i++;
        $('boText').textContent = lines.slice(0, i);
        if (i >= lines.length) { clearInterval(iv); $('next').hidden = false; }
      }, 40);
    }, 1400);
  }
  $('next').addEventListener('click', () => Museum.go('2046-antarctique', 'black'));
})();
