'use strict';
/* =====================================================================
   2028 · La grande fusion (FICTION)
   On signe l'accord : les deux entreprises fusionnent en « Omnia »,
   s'associent au gouvernement américain, et la carte du monde se remplit.
   ===================================================================== */
(() => {
  const $ = id => document.getElementById(id);
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  // carte du monde très simplifiée (1 caractère = 1 point)
  const MAP = [
    '                ####                            ',
    '   ##########   #####     ###  ##############   ',
    ' ##############  ###    ######################  ',
    '  #############        #########################',
    '   ###########         ######################## ',
    '    #########          #####################    ',
    '     #######          ######   ##############   ',
    '      #####          #########  ##########      ',
    '        ###          ##########  ######  #      ',
    '         ###         ###########   ####         ',
    '          #####       #########     ##   #      ',
    '          #######      #######          ###     ',
    '           ######       #####          #####    ',
    '            #####       ####          ######    ',
    '            ####        ###            ####     ',
    '            ###          #                      ',
    '            ##                                  ',
    '             #                                  ',
    '                                                ',
    '   ##########################################   ',
  ];
  const svg = $('map');
  const dots = [];
  MAP.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch !== '#') return;
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('cx', 6 + x * 9.8); c.setAttribute('cy', 6 + y * 9.4); c.setAttribute('r', 2.2);
    svg.appendChild(c);
    dots.push(c);
  }));

  const HEADLINES = [
    'Signé : Anthropic et OpenAI fusionnent et deviennent « Omnia »',
    'Omnia signe un partenariat historique avec le gouvernement américain',
    'Omnia équipe 97 % de l\'humanité : « nous sommes au service de tous »',
  ];
  const NEWS = ' · Les messageries deviennent « Omnia Chat » · L\'ONU confie ses traductions à Omnia · Votre visage devient votre mot de passe universel · Les moteurs de recherche ? « Demandez à Omnia » · Un manchot journaliste pose des questions gênantes ·';

  let signed = false;
  $('sign').addEventListener('click', async () => {
    if (signed) return;
    signed = true;
    $('sign').hidden = true;
    const h = $('headline');
    const setHead = t => { h.textContent = t; h.classList.remove('flash'); void h.offsetWidth; h.classList.add('flash'); };

    // les deux orbes fusionnent
    const w = $('merge').clientWidth;
    $('orbA').style.transform = `translateX(${w / 2 - 65 - w * .04}px)`;
    $('orbB').style.transform = `translateX(${-(w / 2 - 65 - w * .04)}px)`;
    await sleep(1200);
    $('orbA').style.opacity = 0; $('orbB').style.opacity = 0;
    $('orbM').hidden = false;
    $('orbM').animate([{ transform: 'scale(0)' }, { transform: 'scale(1.2)' }, { transform: 'scale(1)' }], { duration: 600, easing: 'ease-out' });
    setHead(HEADLINES[0]);
    await sleep(1800);

    // le gouvernement rejoint l'alliance
    $('orbGov').classList.add('in');
    await sleep(1300);
    $('orbGov').style.transform = 'translateY(-150px) scale(.4)';
    $('orbGov').style.opacity = 0;
    setHead(HEADLINES[1]);
    $('ticker').textContent += NEWS;

    // la carte se remplit
    const order = dots.slice().sort(() => Math.random() - .5);
    const t0 = performance.now(), dur = 5000;
    await new Promise(res => {
      const f = now => {
        const k = Math.min(1, (now - t0) / dur);
        const n = Math.floor(order.length * k * .97);
        for (let i = 0; i < n; i++) order[i].classList.add('on');
        $('pct').textContent = Math.round(k * 97);
        if (k < 1) requestAnimationFrame(f); else res();
      };
      requestAnimationFrame(f);
    });
    setHead(HEADLINES[2]);
    await sleep(1200);

    $('reporter').hidden = false;
    const txt = 'Une seule entreprise, alliée à un seul gouvernement, qui répond à presque toutes les questions de la planète… Si toutes les réponses viennent du même endroit, qui vérifie qu\'elles sont justes ? Et les métiers, dans tout ça ?';
    for (let i = 0; i <= txt.length; i += 2) { $('reporterText').textContent = txt.slice(0, i); await sleep(16); }
    $('next').hidden = false;
  });
  $('next').addEventListener('click', e => Museum.go('2031-humanity', 'glitch', { x: e.clientX, y: e.clientY }));
})();
