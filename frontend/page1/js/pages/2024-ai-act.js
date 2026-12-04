'use strict';
/* =====================================================================
   2024 · Règlement européen sur l'IA (AI Act)
   Un jeu de tri : chaque IA va dans un étage de la pyramide des risques
   (glisser-déposer à la souris ou au doigt, ou clic puis clic).
   ===================================================================== */
(() => {
  const $ = id => document.getElementById(id);
  const TIERS = ['Risque inacceptable', 'Haut risque', 'Risque limité', 'Risque minimal'];
  const CARDS = [
    ['🏛️', 'Notation sociale des citoyens par l\'État', 0, "Interdit : noter les gens selon leur comportement pour leur donner (ou retirer) des droits."],
    ['📹', 'Reconnaissance faciale en direct dans la rue', 0, "Interdit pour la police, sauf rares exceptions encadrées par un juge (recherche d'une victime d'enlèvement, menace terroriste…)."],
    ['🧸', 'Jouet qui pousse un enfant à faire des choses dangereuses', 0, "Interdit : manipuler des personnes vulnérables."],
    ['📄', 'IA qui trie les CV pour un recrutement', 1, "Haut risque : elle peut discriminer et décider de l'avenir de quelqu'un. Il faut la tester, la documenter et garder un humain dans la boucle."],
    ['🎓', 'IA qui corrige les copies d\'examen', 1, "Haut risque : l'éducation et l'évaluation des élèves font partie des domaines sensibles."],
    ['🏦', 'IA qui décide d\'accorder un crédit', 1, "Haut risque : un refus peut changer une vie, il faut pouvoir l'expliquer et le contester."],
    ['💬', 'Chatbot du service client', 2, "Risque limité : il doit dire clairement que c'est une IA, pas un humain."],
    ['🎭', 'Vidéo truquée (deepfake) générée par IA', 2, "Risque limité : le contenu doit être signalé comme généré par une IA."],
    ['📧', 'Filtre anti-spam', 3, "Risque minimal : aucune obligation particulière."],
    ['🎮', 'Ennemis contrôlés par IA dans un jeu vidéo', 3, "Risque minimal : aucune obligation particulière."],
  ];
  const placed = new Map();   // index de carte → étage
  const deck = $('deck');
  const order = CARDS.map((_, i) => i).sort(() => Math.random() - .5);
  deck.innerHTML = order.map(i => `<button class="card" data-i="${i}" data-tux-act="pointer"><span class="e">${CARDS[i][0]}</span>${CARDS[i][1]}</button>`).join('');
  const updateLeft = () => {
    $('left').textContent = `(${CARDS.length - placed.size} restantes)`;
    $('check').disabled = placed.size < CARDS.length;
  };
  updateLeft();

  // ----------------------------------------------------------- placer
  let checked = false;
  function place(card, tier) {
    if (checked) return;
    document.querySelector(`.tier[data-tier="${tier}"] .slot`).appendChild(card);
    placed.set(+card.dataset.i, tier);
    card.classList.remove('sel');
    selected = null;
    $('pyramid').classList.remove('picking');
    updateLeft();
  }
  let selected = null;
  function select(card) {
    if (checked) return;
    document.querySelectorAll('.card.sel').forEach(c => c.classList.remove('sel'));
    selected = selected === card ? null : card;
    selected?.classList.add('sel');
    $('pyramid').classList.toggle('picking', !!selected);
  }
  document.querySelectorAll('.tier').forEach(t => t.addEventListener('click', e => {
    if (selected && !e.target.closest('.card')) place(selected, +t.dataset.tier);
  }));

  // glisser-déposer (pointeurs : souris et tactile)
  let drag = null;
  document.addEventListener('pointerdown', e => {
    const card = e.target.closest('.card');
    if (!card || checked) return;
    drag = { card, x: e.clientX, y: e.clientY, moved: false, ghost: null };
  });
  document.addEventListener('pointermove', e => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    if (!drag.moved) {
      drag.moved = true;
      drag.ghost = drag.card.cloneNode(true);
      drag.ghost.classList.add('drag');
      document.body.appendChild(drag.ghost);
      drag.card.style.opacity = .3;
    }
    drag.ghost.style.left = e.clientX - 40 + 'px';
    drag.ghost.style.top = e.clientY - 20 + 'px';
    const over = document.elementFromPoint(e.clientX, e.clientY)?.closest('.tier');
    document.querySelectorAll('.tier').forEach(t => t.classList.toggle('hover', t === over));
  });
  document.addEventListener('pointerup', e => {
    if (!drag) return;
    const d = drag; drag = null;
    if (!d.moved) { if (!d.card.closest('.tier') || !selected) select(d.card); return; }
    d.ghost.remove();
    d.card.style.opacity = '';
    const over = document.elementFromPoint(e.clientX, e.clientY)?.closest('.tier');
    document.querySelectorAll('.tier').forEach(t => t.classList.remove('hover'));
    if (over) place(d.card, +over.dataset.tier);
  });

  // ----------------------------------------------------------- vérifier
  $('check').addEventListener('click', () => {
    if (checked) return;
    checked = true;
    let good = 0;
    const wrong = [];
    placed.forEach((tier, i) => {
      const card = document.querySelector(`.card[data-i="${i}"]`);
      const ok = CARDS[i][2] === tier;
      if (ok) good++; else wrong.push(i);
      card.classList.add(ok ? 'good' : 'bad', 'checked');
      card.title = CARDS[i][3];
    });
    $('score').textContent = `${good} / ${CARDS.length} bien classées`;
    $('check').textContent = '↺ Recommencer';
    $('check').disabled = false;
    $('check').onclick = () => location.reload();
    const box = document.createElement('div');
    box.className = 'explain';
    box.innerHTML = `<h3>${good === CARDS.length ? 'Parfait ! Tu ferais un bon législateur européen 🇪🇺' : 'Les explications'}</h3><ul>` +
      CARDS.map((c, i) => `<li class="${wrong.includes(i) ? 'bad' : ''}"><b>${c[1]}</b> → ${TIERS[c[2]]}. ${c[3]}</li>`).join('') + '</ul>';
    document.querySelector('.deck-wrap').appendChild(box);
    $('future').classList.add('ready');
    Guide.say(good >= 8 ? 'Bien joué ! Maintenant… et si on regardait le futur ?' : 'Pas facile, hein ? Lis les explications, puis direction le futur !', { duration: 4500 });
  }, { once: true });

  $('toFuture').addEventListener('click', e => Museum.go('2028-fusion', 'warp', { x: e.clientX, y: e.clientY }));
})();
