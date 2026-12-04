'use strict';
/* =====================================================================
   2019 · 5G — une salle courte : on appuie sur GO, le compteur s'affole,
   « l'année 2020 » se télécharge en un clin d'œil… et une édition
   spéciale du journal télévisé coupe tout (2020).
   ===================================================================== */
(() => {
  const $ = id => document.getElementById(id);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let started = false;

  function setSpeed(mbps) {
    // échelle logarithmique : 1 Mb/s → 0, 2 000 Mb/s → plein
    const k = Math.min(1, Math.log10(Math.max(1, mbps)) / Math.log10(2000));
    $('needle').style.transform = `rotate(${-90 + 180 * k}deg)`;
    $('arc').style.strokeDashoffset = 377 * (1 - k);
    if (mbps >= 1000) { $('value').textContent = (mbps / 1000).toFixed(2).replace('.', ','); $('unit').textContent = 'Gb/s'; }
    else { $('value').textContent = Math.round(mbps); $('unit').textContent = 'Mb/s'; }
  }

  async function go() {
    if (started) return;
    started = true;
    $('go').classList.add('gone');
    // 4G d'abord…
    for (let v = 0; v <= 95; v += 5) { setSpeed(v); await sleep(30); }
    await sleep(500);
    // …puis 5G !
    $('netType').textContent = '5G';
    $('netType').classList.add('five');
    document.body.classList.add('fast');
    const t0 = performance.now();
    await new Promise(res => {
      const f = now => {
        const t = Math.min(1, (now - t0) / 900);
        setSpeed(95 + (1840 - 95) * (1 - (1 - t) ** 3) + Math.random() * 40 * t);
        if (t < 1) requestAnimationFrame(f); else res();
      };
      requestAnimationFrame(f);
    });
    // Tux file à travers l'écran
    $('streak').animate([{ transform: 'translateX(-200px)' }, { transform: `translateX(${innerWidth + 200}px)` }], { duration: 650, easing: 'cubic-bezier(.6,0,.4,1)' });
    $('dl').classList.add('on');
    $('dlBar').animate([{ width: '0%' }, { width: '100%' }], { duration: 400, fill: 'forwards', easing: 'linear' });
    await sleep(450);
    $('dlName').textContent = 'annee_2020.zip · 4,2 Go · téléchargé en 0,4 s ✔';
    $('compare').classList.add('on');
    await sleep(900);
    $('fact').classList.add('on');
    await sleep(3200);
    $('dlName').textContent = '📺 Une édition spéciale interrompt le téléchargement…';
    await sleep(1300);
    Museum.go('2020-confinement', 'tv');
  }
  $('go').addEventListener('click', go);
  addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
})();
