'use strict';
/* =====================================================================
   2018 · RGPD — un site d'actu de 2018.
   1. La bannière de cookies : « TOUT ACCEPTER » est énorme, « Tout
      refuser » s'enfuit… (accepter fait pleuvoir des cookies).
   2. Une fois les cookies refusés, Tux saute sur les fiches pour
      découvrir les droits que donne le RGPD.
   ===================================================================== */
(() => {
  const $ = id => document.getElementById(id);
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  // ------------------------------------------------------------- fiches
  const RIGHTS = [
    ['🔍', 'Droit d\'accès', 'Article 15', "Tu peux demander à n'importe quelle entreprise toutes les données qu'elle a sur toi. Elle doit répondre en un mois."],
    ['✏️', 'Droit de rectification', 'Article 16', "Une information fausse sur toi ? L'entreprise doit la corriger."],
    ['🧽', 'Droit à l\'effacement', 'Article 17', "Le « droit à l'oubli » : tu peux demander qu'on supprime tes données quand elles ne sont plus nécessaires."],
    ['📦', 'Portabilité', 'Article 20', "Tu peux récupérer tes données dans un format lisible pour les emporter chez un concurrent."],
    ['✋', 'Droit d\'opposition', 'Article 21', "Tu peux refuser que tes données servent à te démarcher ou à faire de la publicité ciblée."],
    ['🤝', 'Consentement', 'Article 7', "Il doit être libre, clair, et aussi facile à retirer qu'à donner. Une case pré-cochée ne compte pas."],
    ['🚨', 'Fuite de données', 'Article 33', "En cas de piratage, l'entreprise doit prévenir la CNIL dans les 72 heures, et toi aussi si le risque est grave."],
    ['💶', 'Des amendes énormes', 'Article 83', "Jusqu'à 20 millions d'euros ou 4 % du chiffre d'affaires mondial. Record : 1,2 milliard d'euros pour Meta, en 2023."],
    ['🧒', 'Majorité numérique', 'Loi française de 2018', "En France, il faut avoir 15 ans pour accepter seul qu'un réseau social utilise tes données. Avant, il faut l'accord d'un parent."],
  ];
  const cardsEl = $('cards');
  cardsEl.innerHTML = RIGHTS.map(([ico, title, art, text], i) => `
    <article class="card" data-i="${i}">
      <div class="ico">${ico}</div><h3>${title}</h3><div class="art">${art}</div><p>${text}</p>
    </article>`).join('');
  $('total').textContent = RIGHTS.length;
  const found = new Set();
  function reveal(card) {
    if (!card || card.classList.contains('open')) return;
    card.classList.add('open');
    found.add(card.dataset.i);
    $('found').textContent = found.size;
    setTimeout(() => game?.measure(), 480);
    if (found.size === RIGHTS.length) {
      $('end').classList.add('ready');
      Guide.say('Tu connais tous tes droits ! On file vers 2019 ?', { duration: 4000 });
    }
  }
  cardsEl.addEventListener('click', e => reveal(e.target.closest('.card')));

  // ------------------------------------------------------------- bannière
  const PURPOSES = [
    ['Mesure d\'audience', 'Pour savoir combien de temps vous lisez cet article'],
    ['Publicité personnalisée', 'Pour vous montrer ce manteau que vous avez regardé une fois'],
    ['Profilage', 'Pour deviner vos goûts, votre âge, votre humeur…'],
    ['Géolocalisation précise', 'Pour savoir que vous lisez ceci depuis votre canapé'],
    ['Partage avec 847 partenaires', 'Dont « AdTrackr Ltd », « DataHareng Inc. » et 845 autres'],
    ['Intérêt légitime (×312)', 'Activé par défaut, parce que c\'est « légitime »'],
  ];
  const list = $('cList');
  list.innerHTML = PURPOSES.map(([t, s], i) => `<div class="c-row"><span>${t}<small>${s}</small></span><span class="switch" data-i="${i}" role="switch" aria-checked="true" tabindex="0"></span></div>`).join('');
  list.addEventListener('click', e => {
    const sw = e.target.closest('.switch');
    if (!sw) return;
    sw.classList.toggle('off');
    sw.setAttribute('aria-checked', String(!sw.classList.contains('off')));
  });

  const consent = $('consent');
  let consentDone = false;
  document.body.classList.add('locked');
  $('openSettings').addEventListener('click', () => { $('cMain').hidden = true; $('cSettings').hidden = false; });

  // « Tout refuser » s'enfuit deux fois avant de se laisser attraper
  const refuse = $('refuseAll');
  let dodges = 0;
  const DODGE_LINES = ['Vous êtes sûr ? 🥺', 'Vraiment sûr ?? 😢'];
  function dodge() {
    if (dodges >= 2) return;
    const box = $('cActions');
    refuse.classList.add('run');
    const w = box.clientWidth - refuse.offsetWidth;
    refuse.style.left = (dodges === 0 ? Math.max(0, w - 10) : 6) + 'px';
    refuse.style.top = (dodges === 0 ? -50 : 50) + 'px';
    refuse.textContent = DODGE_LINES[dodges];
    dodges++;
  }
  refuse.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') dodge(); });
  refuse.addEventListener('click', e => {
    if (dodges < 2) { e.preventDefault(); dodge(); return; }
    closeConsent(true);
  });
  $('saveSettings').addEventListener('click', () => {
    const allOff = [...list.querySelectorAll('.switch')].every(s => s.classList.contains('off'));
    if (allOff) closeConsent(true); else acceptAll();
  });
  $('acceptAll').addEventListener('click', acceptAll);

  async function acceptAll() {
    consent.hidden = true;
    const rain = $('rain');
    for (let i = 0; i < 70; i++) {
      const c = document.createElement('span');
      c.textContent = '🍪';
      c.style.left = Math.random() * 100 + 'vw';
      rain.appendChild(c);
      c.animate([{ transform: 'translateY(0) rotate(0)' }, { transform: `translateY(${innerHeight + 80}px) rotate(${Math.random() * 720 - 360}deg)` }],
        { duration: 1200 + Math.random() * 1400, delay: Math.random() * 1200, easing: 'cubic-bezier(.5,0,1,1)', fill: 'forwards' });
    }
    Guide.say('Oups… tu viens d\'envoyer tes données à 847 partenaires. Heureusement, avec le RGPD, tu peux retirer ton consentement à tout moment !', { duration: 5200 });
    await sleep(3400);
    rain.innerHTML = '';
    $('cMain').hidden = true; $('cSettings').hidden = false;
    consent.hidden = false;
  }

  function closeConsent(refused) {
    if (consentDone) return;
    consentDone = true;
    consent.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300 }).onfinish = () => { consent.hidden = true; };
    document.body.classList.remove('locked');
    if (refused) {
      Guide.say('Bravo ! Avec le RGPD, refuser doit être aussi simple qu\'accepter. En 2022, la CNIL a mis 150 millions d\'euros d\'amende à Google pour ça.', { duration: 6500 });
    }
    setTimeout(() => game?.measure(), 350);
  }

  // ------------------------------------------------------------- Tux
  const game = TuxPlatformer.create({
    world: $('site'),
    platforms: '.site-header, h1, .intro, .progress, .card, .end',
    size: 56,
    hitbox: { l: 17, r: 39, top: 9, feet: 51 },
    speed: 230,
    enabled: () => consentDone,
    spawn(api) {
      const h = api.docRect(document.querySelector('h1'));
      return { x: h.l + 40, y: h.t - api.HB.feet - 20 };
    },
    onLand(p, impact, api) {
      if (p.el.matches('.card')) {
        const wasOpen = p.el.classList.contains('open');
        reveal(p.el);
        if (!wasOpen) api.bubble(api.x, p.t - 28, p.el.querySelector('h3').textContent + ' !');
        else if (impact > 250) api.replay(p.el, 'squish');
      }
    },
    onBonk(p, api) {
      if (p.el.matches('.card')) reveal(p.el);
      api.particles(api.x + api.SIZE / 2, p.b - 4, 4, '§✦🔒');
    },
    onAct(ground, api) {
      if (ground?.el?.matches('.end')) Museum.go('2019-5g', 'warp');
    },
  });
})();
