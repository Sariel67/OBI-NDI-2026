'use strict';
/* =====================================================================
   2037 · Président symbolique (FICTION)
   Les vraies décisions sont « réservées à l'IA ». Seuls les gestes
   symboliques marchent encore : couper un ruban, serrer des mains,
   saluer, poser pour la photo.
   ===================================================================== */
(() => {
  const $ = id => document.getElementById(id);
  const TASKS = [
    ['💶', 'Voter le budget de l\'État', 'locked', 'Budget déjà optimisé par Omnia-Gouvernance à 03h12.'],
    ['✂️', 'Inaugurer le nouveau pont', 'ribbon', 'Le ruban est coupé ! (Le pont a été conçu, financé et construit par l\'IA.)'],
    ['📜', 'Signer une nouvelle loi', 'locked', 'Les lois sont générées, testées et votées automatiquement.'],
    ['🤝', 'Serrer la main d\'un chef d\'État', 'hands', 'Poignée de main parfaite. Les deux présidents sont aussi décoratifs l\'un que l\'autre.'],
    ['🪖', 'Décider de la défense nationale', 'locked', 'Accès refusé. Niveau d\'habilitation : « humain ».'],
    ['👋', 'Saluer la foule', 'wave', 'La foule applaudit. Elle a reçu une notification lui demandant d\'applaudir.'],
    ['🏥', 'Réformer les hôpitaux', 'locked', 'Réforme déjà en cours depuis 2035. Vous en serez informé·e.'],
    ['📸', 'Poser pour la photo officielle', 'photo', 'Clic ! Photo retouchée par l\'IA : vous souriez davantage.'],
  ];
  const grid = $('grid');
  grid.innerHTML = TASKS.map((t, i) =>
    `<button class="task ${t[2] === 'locked' ? 'locked' : ''}" data-i="${i}"><span class="e">${t[0]}</span>${t[1]}</button>`).join('');
  const PEOPLE = ['🧍', '🧍‍♀️', '🧍‍♂️', '🐧', '🧍‍♀️', '🧍', '🧍‍♂️', '🧍‍♀️', '🐧', '🧍', '🧍‍♂️', '🧍‍♀️', '🧍'];
  $('crowd').innerHTML = PEOPLE.map(p => `<span style="animation-delay:${Math.random()}s">${p}</span>`).join('');

  const cap = t => { $('caption').textContent = t; };
  const tux = $('tuxPres');
  let done = 0, busy = false;

  function confetti(n = 60) {
    const scene = $('scene');
    for (let i = 0; i < n; i++) {
      const c = document.createElement('span');
      c.className = 'confetti';
      c.style.left = Math.random() * 100 + '%';
      c.style.background = `hsl(${Math.random() * 360} 90% 55%)`;
      scene.appendChild(c);
      c.animate([{ transform: 'translateY(0) rotate(0)' }, { transform: `translateY(260px) rotate(${Math.random() * 720}deg)` }],
        { duration: 1500 + Math.random() * 1200, delay: Math.random() * 400, easing: 'ease-in' }).onfinish = () => c.remove();
    }
  }
  const cheer = ms => {
    $('crowd').classList.add('cheer');
    tux.className = 'tux-sprite cheer';
    setTimeout(() => { $('crowd').classList.remove('cheer'); tux.className = 'tux-sprite idle'; }, ms);
  };

  grid.addEventListener('click', e => {
    const btn = e.target.closest('.task');
    if (!btn || busy) return;
    const t = TASKS[btn.dataset.i];
    if (t[2] === 'locked') {
      btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake');
      cap('⛔ ' + t[3]);
      return;
    }
    if (btn.classList.contains('ok')) return;
    busy = true;
    if (t[2] === 'ribbon') { tux.style.left = '50%'; $('ribbon').classList.add('cut'); confetti(90); cheer(1800); }
    if (t[2] === 'hands') { tux.style.left = '30%'; setTimeout(() => { tux.style.left = '50%'; }, 900); cheer(1000); }
    if (t[2] === 'wave') { cheer(2200); confetti(30); }
    if (t[2] === 'photo') {
      const flash = document.createElement('div');
      flash.style.cssText = 'position:absolute;inset:0;background:#fff';
      $('scene').appendChild(flash);
      flash.animate([{ opacity: 1 }, { opacity: 0 }], 600).onfinish = () => flash.remove();
    }
    cap('✅ ' + t[3]);
    btn.classList.add('ok');
    done++;
    $('done').textContent = `${done} / 4 tâches symboliques`;
    setTimeout(() => { busy = false; if (done === 4) finish(); }, 1200);
  });

  function finish() {
    $('end').hidden = false;
    $('end').scrollIntoView({ behavior: 'smooth', block: 'center' });
    const txt = ' Tu as rempli ta journée : un ruban, une poignée de main, un salut, une photo. Bravo… Mais si plus aucun humain ne décide, à qui on demande des comptes ? Et toutes ces IA tournent dans des datacenters géants, qui chauffent, qui chauffent…';
    let i = 0;
    const iv = setInterval(() => {
      i += 2;
      $('endText').textContent = txt.slice(0, i);
      if (i >= txt.length) { clearInterval(iv); $('next').hidden = false; }
    }, 18);
  }
  $('next').addEventListener('click', e => Museum.go('2041-datacenters', 'white', { x: e.clientX, y: e.clientY }));
})();
