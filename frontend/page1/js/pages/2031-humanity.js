'use strict';
/* =====================================================================
   2031 · Humanity 2.0 (FICTION)
   Un portail d'emploi : les métiers de bureau passent un à un en
   « REMPLACÉ PAR IA ». Postuler ? Refus instantané du recruteur IA.
   Il reste les métiers du concret… et Tux, mascotte à plein temps.
   ===================================================================== */
(() => {
  const $ = id => document.getElementById(id);
  // [icône, métier, détail, type]  type : desk = sera remplacé, human = reste, tux = le poste de Tux
  const JOBS = [
    ['📊', 'Comptable', 'Cabinet Banquise & Associés · CDI', 'desk'],
    ['⚖️', 'Juriste', 'Service contentieux · CDI', 'desk'],
    ['📞', 'Téléconseiller', 'Centre d\'appels · temps plein', 'desk'],
    ['💻', 'Développeur web', 'Start-up · télétravail', 'desk'],
    ['✍️', 'Traducteur', 'Agence internationale · freelance', 'desk'],
    ['📰', 'Journaliste', 'La Gazette de la Banquise · CDD', 'desk'],
    ['🎨', 'Graphiste', 'Studio de communication · CDI', 'desk'],
    ['🔧', 'Plombier', 'Artisan · partout en France', 'human'],
    ['🩺', 'Infirmier·e', 'Hôpital de la Banquise · CDI', 'human'],
    ['🐧', 'Mascotte à plein temps', 'Linux · depuis 1996 · poste occupé', 'tux'],
  ];
  const REFUSALS = [
    'Votre candidature a été analysée en 0,003 s. Profil insuffisamment optimisé. Ce poste est désormais assuré par Omnia.',
    'Merci pour votre intérêt ! Malheureusement, vous dormez 8 h par nuit. Notre IA, 0 h.',
    'Après analyse de 4 milliards de CV, aucun humain ne correspond. Nous gardons le vôtre « au cas où » (jamais).',
    'Votre lettre de motivation a été jugée « trop humaine ». Souhaitez-vous la faire réécrire par Omnia ?',
  ];

  const list = $('list');
  list.innerHTML = JOBS.map((j, i) => `
    <li class="job ${j[3] === 'human' ? 'human' : ''} ${j[3] === 'tux' ? 'tux' : ''}" data-i="${i}">
      <span class="ico">${j[0]}</span>
      <span class="info"><b>${j[1]}</b><small>${j[2]}</small></span>
      ${j[3] === 'human' ? '<span class="tag">Encore humain</span>' : ''}
      <span class="stamp">REMPLACÉ PAR IA</span>
      <button ${j[3] === 'tux' ? 'disabled' : ''}>${j[3] === 'tux' ? 'Pris' : 'Postuler'}</button>
    </li>`).join('');

  // les emplois de bureau tombent un par un
  const desks = [...list.querySelectorAll('.job')].filter(li => JOBS[li.dataset.i][3] === 'desk');
  let fallen = 0;
  const fallNext = () => {
    if (fallen >= desks.length) return;
    const li = desks[fallen++];
    li.classList.add('gone');
    li.querySelector('button').textContent = 'Fermé';
    $('auto').textContent = Math.round(fallen / desks.length * 100) + ' %';
    if (fallen === desks.length) setTimeout(showTux, 900);
  };
  let timer = setInterval(() => { if (!window.Guide?.isOpen) fallNext(); if (fallen >= desks.length) clearInterval(timer); }, 4200);
  setTimeout(fallNext, 1500);

  // postuler → refus instantané
  let replies = 0, refusal = 0;
  list.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn || btn.disabled) return;
    const li = btn.closest('.job');
    const job = JOBS[li.dataset.i];
    btn.disabled = true;
    btn.textContent = 'Envoyé…';
    let text, from;
    if (job[3] === 'human') {
      from = `${job[1]} · Recruteur humain`;
      text = 'Bonjour ! On cherche vraiment du monde, on vous rappelle demain. Bon courage pour l\'apprentissage 💪';
    } else {
      from = `${job[1]} · Omnia Recrutement`;
      text = REFUSALS[refusal++ % REFUSALS.length];
      if (!li.classList.contains('gone')) { desks.splice(desks.indexOf(li), 1); desks.splice(fallen, 0, li); fallNext(); }
    }
    setTimeout(() => {
      const box = $('replies');
      if (!replies) box.innerHTML = '';
      replies++;
      $('count').textContent = replies;
      box.insertAdjacentHTML('afterbegin', `<p class="mail"><b>${from}</b>${text}</p>`);
      btn.textContent = job[3] === 'human' ? '✓ Retenu' : '✗ Refusé';
    }, job[3] === 'human' ? 1200 : 120);
  });

  let tuxShown = false;
  function showTux() {
    if (tuxShown) return;
    tuxShown = true;
    $('tuxCard').hidden = false;
    Guide.say('Moi ? Toujours mascotte à plein temps ! 🐧', { duration: 4000 });
    const txt = 'Moi ? Toujours mascotte à plein temps ! Une IA peut écrire, compter et traduire… mais personne ne veut d\'un logo qui se dandine sans âme. Les métiers qui restent sont ceux qui touchent le réel et les humains. Bon… en 2037, ça monte encore d\'un cran.';
    let i = 0;
    const t = setInterval(() => {
      i += 2;
      $('tuxText').textContent = txt.slice(0, i);
      if (i >= txt.length) { clearInterval(t); $('next').hidden = false; }
    }, 18);
  }
  $('next').addEventListener('click', e => Museum.go('2037-presidents', 'iris', { x: e.clientX, y: e.clientY }));
})();
