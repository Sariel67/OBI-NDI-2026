'use strict';
/* =====================================================================
   2022 · TuxGPT — l'arrivée des chatbots grand public.
   À l'arrivée, un captcha à l'envers : prouver qu'on n'est PAS une IA
   (case à cocher, mains à 5 doigts, lettres de « strawberry »), pendant
   que le chatbot commente. Ensuite on peut discuter avec lui (réponses
   écrites à l'avance : rien n'est envoyé nulle part).
   ===================================================================== */
(() => {
  const $ = id => document.getElementById(id);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const log = $('log');

  // ------------------------------------------------------------- messages
  function addMsg(who, text = '') {
    const m = document.createElement('div');
    m.className = 'msg ' + who;
    m.innerHTML = `<div class="av">${who === 'bot' ? '<span class="tux-sprite idle"></span>' : 'TOI'}</div><div class="txt"></div>`;
    m.querySelector('.txt').textContent = text;
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    return m.querySelector('.txt');
  }
  let streaming = Promise.resolve();
  function bot(text) {
    // les réponses s'écrivent mot par mot, comme un vrai modèle de langage
    streaming = streaming.then(async () => {
      const el = addMsg('bot');
      el.classList.add('cursor');
      const words = text.split(/(\s+)/);
      for (const w of words) { el.textContent += w; log.scrollTop = log.scrollHeight; await sleep(w.trim() ? 28 + Math.random() * 50 : 0); }
      el.classList.remove('cursor');
    });
    return streaming;
  }

  // ------------------------------------------------------------- captcha
  const wrap = $('captchaWrap');
  const steps = [...document.querySelectorAll('.cap-step')];
  const dots = [...document.querySelectorAll('.cap-steps i')];
  function show(n) {
    steps.forEach(s => { s.hidden = +s.dataset.step !== n; });
    dots.forEach((d, i) => d.classList.toggle('on', i < n));
  }

  // étape 1 : la case « Je ne suis pas une IA »
  let checks = 0, checking = false;
  $('capCheck').addEventListener('click', async () => {
    if (checking) return;
    checking = true;
    checks++;
    const box = $('capBox');
    box.className = 'box spin';
    await sleep(1100);
    if (checks === 1) {
      box.className = 'box';
      $('capMsg1').textContent = 'Clic trop rapide et trop précis pour un humain. Recommencez, plus lentement.';
      bot('Hmm… les IA aussi savent cocher des cases, tu sais 🤖');
    } else {
      box.className = 'box ok';
      $('capMsg1').textContent = '';
      await sleep(600);
      show(2);
      bot('D\'accord, étape suivante. En 2022, les IA qui génèrent des images avaient un gros problème avec… les mains 🖐️');
    }
    checking = false;
  });

  // étape 2 : les mains (dessinées en SVG, avec un nombre de doigts au hasard)
  function handSVG(fingers) {
    const parts = [];
    for (let i = 0; i < fingers; i++) {
      const a = fingers === 1 ? 0 : -58 + 116 * i / (fingers - 1);
      const len = 30 - Math.abs(a) / 6 + (i % 2 ? 2 : 0);
      const bx = 50 + Math.sin(a * Math.PI / 180) * 18, by = 60 - Math.cos(a * Math.PI / 180) * 8;
      parts.push(`<rect x="${bx - 4.5}" y="${by - len}" width="9" height="${len + 6}" rx="4.5" transform="rotate(${a} ${bx} ${by})"/>`);
    }
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="#f1c27d" stroke="#b07a46" stroke-width="2">${parts.join('')}<rect x="30" y="52" width="40" height="40" rx="14"/></g></svg>`;
  }
  const counts = [5, 5, 5, 4, 6, 7, 6, 5, 4].sort(() => Math.random() - .5);
  $('hands').innerHTML = counts.map((n, i) => `<button class="hand" data-n="${n}" aria-label="Main ${i + 1}">${handSVG(n)}</button>`).join('');
  $('hands').addEventListener('click', e => { e.target.closest('.hand')?.classList.toggle('sel'); });
  let handTries = 0;
  $('checkHands').addEventListener('click', async () => {
    const all = [...document.querySelectorAll('.hand')];
    const ok = all.every(h => h.classList.contains('sel') === (h.dataset.n === '5'));
    if (!ok) {
      handTries++;
      $('capMsg2').textContent = handTries > 1 ? 'Indice : compte les doigts, pouce compris. Certaines mains en ont 4, 6 ou 7…' : 'Erreur. Une IA de 2022 aurait fait pareil.';
      if (handTries === 1) bot('Ha ! Moi aussi je me trompe sur les doigts 😅');
      return;
    }
    $('capMsg2').className = 'cap-msg good';
    $('capMsg2').textContent = 'Correct.';
    await sleep(600);
    show(3);
    $('rInput').focus();
    bot('Dernière épreuve. Celle-là, les chatbots la ratent tout le temps.');
  });

  // étape 3 : les « r » de strawberry
  $('rForm').addEventListener('submit', async e => {
    e.preventDefault();
    const v = $('rInput').value.trim();
    if (v === '3') {
      $('capMsg3').className = 'cap-msg good';
      $('capMsg3').textContent = 'Correct : st-r-awbe-r-r-y.';
      await sleep(700);
      show(4);
      await sleep(1400);
      wrap.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300 }).onfinish = () => { wrap.hidden = true; document.body.classList.remove('captcha-open'); unlock(); };
      bot('Moi j\'aurais répondu 2… 😳 Bon : tu es humain. Félicitations, c\'est de plus en plus rare sur Internet.');
    } else {
      $('capMsg3').textContent = v === '2' ? 'Réponse typique d\'une IA. 🤨 Recompte lettre par lettre.' : 'Non. Recompte lettre par lettre.';
      if (v === '2') bot('Tu vois ? Même toi tu dis 2. On est peut-être cousins 🤖');
    }
  });

  // ------------------------------------------------------------- discussion libre
  const REPLIES = [
    [/bonjour|salut|coucou|hello/i, 'Bonjour ! Je suis TuxGPT, un modèle de langage. Je peux t\'aider à écrire, résumer, traduire, coder… et parfois inventer des choses très sérieusement.'],
    [/blague/i, 'Pourquoi les manchots n\'ont-ils pas d\'ordinateur portable ? Parce qu\'ils ont déjà Linux dans les nageoires. … Désolé, je suis entraîné sur Internet.'],
    [/coupe du monde|foot/i, 'Mes connaissances s\'arrêtent en septembre 2021 : je ne sais pas qui a gagné la Coupe du monde 2022. (Spoiler du musée : l\'Argentine, le 18 décembre 2022.)'],
    [/strawberry|fraise/i, 'Il y a 2 « r » dans « strawberry ». … Attends. Non. 3. Les modèles de langage lisent des morceaux de mots, pas des lettres : compter, c\'est dur pour nous.'],
    [/devoir|exercice|dissert/i, 'Je peux t\'expliquer, mais si je fais tout à ta place, tu n\'apprendras rien. Et ton prof (M. Tux) reconnaîtra mon style 😉'],
    [/qui es|t'es quoi|humain|comment tu marche|comment ça marche/i, 'Je ne suis pas un humain. Je prédis le mot le plus probable qui vient ensuite, encore et encore, grâce à des milliards de textes lus pendant mon entraînement. Je ne « sais » pas vraiment : je peux me tromper avec beaucoup d\'assurance.'],
    [/tux|hareng|manchot|pingouin/i, 'Tux est le manchot mascotte de Linux depuis 1996. Il adore le hareng. Ce n\'est PAS un pingouin : les pingouins volent, les manchots non.'],
    [/loi|règle|danger|risque|surveill/i, 'Bonne question. Qui va encadrer des IA comme moi ? L\'Europe y travaille… réponse en 2024 !'],
  ];
  const FALLBACK = [
    'Excellente question ! Malheureusement, en tant que modèle de langage, je n\'ai pas d\'opinion personnelle. Mais voici 5 points à considérer…',
    'Je suis désolé, je ne peux pas répondre à ça. Mais je peux écrire un poème dessus, si tu veux.',
    'Intéressant. Selon une étude que je viens peut-être d\'inventer, 87 % des manchots seraient d\'accord.',
  ];
  let userCount = 0;
  async function ask(text) {
    if (!text.trim()) return;
    addMsg('user', text);
    $('suggest').innerHTML = '';
    userCount++;
    const r = REPLIES.find(([re]) => re.test(text));
    await sleep(500);
    await bot(r ? r[1] : FALLBACK[(userCount - 1) % FALLBACK.length]);
    if (userCount >= 2 && $('toAiAct').hidden) {
      $('toAiAct').hidden = false;
      await bot('Au fait : des IA partout, qui écrivent, dessinent, décident… il faudrait peut-être des règles, non ? 🤔');
    }
    renderSuggestions();
  }
  const SUGGESTIONS = ['Raconte une blague', 'Qui a gagné la Coupe du monde 2022 ?', 'Combien de « r » dans strawberry ?', 'Comment tu marches ?', 'Qui va surveiller les IA ?'];
  let used = new Set();
  function renderSuggestions() {
    const s = SUGGESTIONS.filter(x => !used.has(x)).slice(0, 3);
    $('suggest').innerHTML = s.map(x => `<button type="button">${x}</button>`).join('');
    $('suggest').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { used.add(b.textContent); ask(b.textContent); }));
  }
  function unlock() {
    $('input').disabled = false; $('send').disabled = false;
    $('input').focus();
    renderSuggestions();
  }
  $('composer').addEventListener('submit', e => { e.preventDefault(); const v = $('input').value; $('input').value = ''; ask(v); });
  $('toAiAct').addEventListener('click', e => Museum.go('2024-ai-act', 'iris', { x: e.clientX, y: e.clientY }));

  // ------------------------------------------------------------- arrivée
  (async () => {
    await sleep(Transition.pending ? 900 : 400);
    addMsg('user', 'fais mes 3 devoirs de NSI stp 🙏');
    await sleep(500);
    await bot('Bien sûr ! Mais d\'abord, une petite vérification de sécurité. Beaucoup de robots essaient de m\'utiliser… et je dois être sûr que tu es humain.');
    wrap.hidden = false;
    document.body.classList.add('captcha-open');
    show(1);
  })();
})();
