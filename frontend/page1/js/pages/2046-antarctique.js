'use strict';
/* =====================================================================
   2046 · Réveil (FICTION)
   On se réveille dans un désert brûlant. On active la localisation :
   zoom arrière sur le globe… on est au pôle Sud. En Antarctique.
   ===================================================================== */
(() => {
  const $ = id => document.getElementById(id);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  async function type(el, text, speed = 30) {
    for (let i = 0; i <= text.length; i++) { el.textContent = text.slice(0, i); await sleep(speed); }
  }

  (async () => {
    await sleep(1200);
    await type($('narr'), '…Où suis-je ?');
    await sleep(900);
    $('zzz').remove();
    $('tuxWake').classList.add('up');
    await sleep(900);
    const r = $('tuxWake').getBoundingClientRect();
    $('tuxWake').remove();
    window.TuxRoam?.start({ x: r.left + r.width / 2 - 28, y: r.bottom - 60 });
    await type($('narr'), 'Du sable à perte de vue. 31 °C. Pas une goutte d\'eau. Tux non plus ne reconnaît rien…');
    await sleep(1000);
    $('phone').hidden = false;
  })();

  $('locate').addEventListener('click', async () => {
    $('locate').disabled = true;
    $('locate').textContent = '📡 Recherche GPS…';
    await sleep(1400);
    $('desert').classList.add('go');
    await sleep(1600);
    $('desert').hidden = true;
    $('globeWrap').hidden = false;
    await sleep(2300);
    const c = $('coords');
    await type(c, '90° 00′ 00″ S\n0° 00′ 00″ E', 50);
    await sleep(700);
    await type(c, '90° 00′ 00″ S\n0° 00′ 00″ E\nPÔLE SUD · ANTARCTIQUE', 40);
    await sleep(800);
    // flash-back : la glace d'avant, puis sa disparition
    const g = $('globe');
    g.classList.add('melt');
    c.textContent += '\n(en 2026, tout ceci était de la glace…)';
    await sleep(1500);
    g.classList.add('gone');
    await sleep(3200);
    $('globeWrap').hidden = true;
    document.body.classList.add('end');
    $('outro').hidden = false;
    window.scrollTo(0, 0);
    Guide.say('C\'était de la fiction… mais pas le climat. À toi d\'écrire la suite !', { duration: 6000 });
  });

  $('restart').addEventListener('click', e => Museum.go('2006-myspace', 'white', { x: e.clientX, y: e.clientY }));
})();
