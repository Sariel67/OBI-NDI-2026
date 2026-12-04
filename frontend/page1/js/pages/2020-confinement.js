'use strict';
/* =====================================================================
   2020 · Confinement
   1. La télé : édition spéciale du 16 mars 2020, « Nous sommes en guerre ».
   2. Un appel entrant : le cours de NSI passe en visio.
   3. La visio : plein de versions de Tux, et il faut suivre le cours
      (micro, caméra, main levée, discussion, partage d'écran). Dans sa
      propre vignette, on déplace Tux jusqu'au bureau pour faire son devoir.
   4. On raccroche : une conversation avec Gnou annonce… l'IA (2022).
   ===================================================================== */
(() => {
  const $ = id => document.getElementById(id);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let guideOpen = false;
  addEventListener('museum:guide', e => { guideOpen = e.detail.open; });

  // ================================================================ 1. télé
  let tvSkipped = false;
  const sub = $('subtitle');
  async function line(text, ms, caption = false) {
    if (tvSkipped) return;
    sub.classList.toggle('caption', caption);
    sub.textContent = '';
    for (let i = 0; i <= text.length; i++) {
      if (tvSkipped) return;
      sub.textContent = text.slice(0, i);
      await sleep(caption ? 16 : 34);
    }
    await sleep(ms);
  }
  let warCount = 0;
  async function war(ms) {
    warCount++;
    $('counter').hidden = false;
    $('count').textContent = warCount;
    $('counter').animate([{ transform: 'scale(1.5)' }, { transform: 'none' }], 300);
    await line('« Nous sommes en guerre. »', ms);
  }
  async function tv() {
    await sleep(Transition.pending ? 900 : 300);
    await line('« Françaises, Français, mes chers compatriotes… »', 900);
    await war(1300);
    await line('(Dès demain midi, les déplacements seront très fortement réduits.)', 1500, true);
    await war(1000);
    await line('(Écoles, collèges, lycées et universités sont fermés.)', 1300, true);
    await war(600); await war(500); await war(450); await war(800);
    await line('(Le confinement va durer 55 jours, jusqu\'au 11 mai 2020.)', 1700, true);
    if (!tvSkipped) toIncoming();
  }
  $('skipTv').addEventListener('click', () => { tvSkipped = true; toIncoming(); });

  // ================================================================ 2. appel entrant
  let ringing = null, audio = null;
  function ring() {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const beep = (t, f) => {
        const o = audio.createOscillator(), g = audio.createGain();
        o.frequency.value = f; o.type = 'sine';
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .02); g.gain.linearRampToValueAtTime(0, t + .18);
        o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .2);
      };
      const play = () => { const t = audio.currentTime + .05; beep(t, 880); beep(t + .22, 660); beep(t + .44, 880); };
      play(); ringing = setInterval(play, 1600);
    } catch {}
  }
  let incomingShown = false;
  function toIncoming() {
    if (incomingShown) return;
    incomingShown = true;
    $('incoming').hidden = false;
    ring();
  }
  let declines = 0;
  $('decline').addEventListener('click', async () => {
    declines++;
    $('incoming').hidden = true;
    clearInterval(ringing);
    await sleep(1200);
    $('incNote').textContent = declines === 1 ? 'Le prof rappelle… (l\'école à la maison, c\'est obligatoire 😅)' : 'Il rappelle ENCORE. Tu ne peux pas y échapper.';
    $('incoming').hidden = false;
    ring();
  });
  $('accept').addEventListener('click', () => {
    clearInterval(ringing);
    $('incoming').hidden = true;
    $('sceneTv').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }).onfinish = () => { $('sceneTv').hidden = true; };
    startCall();
  });

  // ================================================================ 3. visio
  const S = { mic: false, cam: false, hand: false, hw: 0, stars: 3, ended: false, need: null, chatAnswer: null };
  const callStart = { t: 0 };
  function setStars(n) { S.stars = Math.max(0, n); $('stars').textContent = '★'.repeat(S.stars) + '☆'.repeat(3 - S.stars); }

  const profBubble = $('profBubble');
  let timerAnim = null;
  function prof(text, { timer = 0 } = {}) {
    profBubble.hidden = false;
    profBubble.innerHTML = text + (timer ? '<i class="timer"></i>' : '');
    profBubble.style.animation = 'none'; void profBubble.offsetWidth; profBubble.style.animation = '';
    timerAnim?.cancel();
    if (timer) timerAnim = profBubble.querySelector('.timer').animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: timer, fill: 'forwards' });
    chatLog(`<b>M. Tux :</b> ${text}`);
  }
  function chatLog(html) { const p = document.createElement('p'); p.innerHTML = html; $('chatLog').appendChild(p); $('chatLog').scrollTop = 1e6; }

  // attendre une action précise, avec un temps limite (relancé tant que l'élève ne réagit pas)
  let resolveNeed = null;
  function waitFor(need, ms = 9000) {
    S.need = need;
    document.querySelectorAll('.toolbar button').forEach(b => b.classList.toggle('want', b.dataset.act === need));
    return new Promise(res => {
      let timeout;
      const arm = () => { timeout = setTimeout(async () => {
        if (guideOpen) { arm(); return; }
        setStars(S.stars - 1);
        prof('Allô ? Tu es là ? 😐 Je répète…', { timer: ms });
        arm();
      }, ms); };
      arm();
      resolveNeed = () => { clearTimeout(timeout); S.need = null; resolveNeed = null; document.querySelectorAll('.toolbar .want').forEach(b => b.classList.remove('want')); timerAnim?.cancel(); res(); };
    });
  }
  const done = need => { if (S.need === need && resolveNeed) resolveNeed(); };

  function act(a) {
    if (a === 'mic') {
      S.mic = !S.mic;
      $('btnMic').classList.toggle('off', !S.mic); $('btnMic').classList.toggle('on', S.mic);
      $('meMic').textContent = S.mic ? '🎤' : '🔇';
      $('tileMe').classList.toggle('speaking', S.mic);
      if (S.mic) done('mic');
    } else if (a === 'cam') {
      S.cam = !S.cam;
      $('btnCam').classList.toggle('off', !S.cam); $('btnCam').classList.toggle('on', S.cam);
      $('camOff').hidden = S.cam;
      if (S.cam) done('cam');
    } else if (a === 'hand') {
      S.hand = !S.hand;
      $('btnHand').classList.toggle('on', S.hand);
      $('meMic').textContent = (S.mic ? '🎤' : '🔇') + (S.hand ? ' ✋' : '');
      if (S.hand) done('hand');
    } else if (a === 'chat') {
      $('chat').hidden = !$('chat').hidden;
      if (S.need === 'chat') $('chat').hidden = false;
    } else if (a === 'share') {
      if (S.need !== 'share') { chatLog('<i>Tu partages ton écran… on voit ton fond d\'écran avec des harengs 🐟</i>'); return; }
      if (S.hw < 60) { prof(`Ton devoir n'est fait qu'à ${S.hw} % ! Va à ton bureau (touche E) et reviens partager.`); return; }
      chatLog(`<i>Tu partages ton écran : devoir fait à ${S.hw} % ✔</i>`);
      done('share');
    } else if (a === 'leave') {
      if (!S.ended) { setStars(S.stars - 1); prof('Hé ! Le cours n\'est pas fini ! 😤'); return; }
      leaveCall();
    }
  }
  document.querySelectorAll('.toolbar button').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
  $('chatClose').addEventListener('click', () => { $('chat').hidden = true; });

  function askChat(question, choices, answer) {
    $('chat').hidden = false;
    const box = $('chatChoices');
    box.innerHTML = choices.map(c => `<button>${c}</button>`).join('');
    box.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      chatLog(`<b>Toi :</b> ${b.textContent}`);
      if (b.textContent === answer) { box.innerHTML = ''; done('chat'); }
      else { setStars(S.stars - 1); prof('Non… 0b veut dire « binaire » : 1×4 + 0×2 + 1×1. Réessaie !'); }
    }));
  }

  async function lesson() {
    await sleep(900);
    prof('Bonjour à tous ! Euh… toi, tu es en muet. Allume ton micro pour dire bonjour !', { timer: 9000 });
    await waitFor('mic');
    chatLog('<b>Toi :</b> Bonjour monsieur !');
    prof('Parfait ! Maintenant allume ta caméra, s\'il te plaît.', { timer: 9000 });
    await waitFor('cam');
    prof('Merci. Tux_en_pyjama… tu dors ? 😑');
    await sleep(2600);
    prof('Question : qui sait ce que fait la fonction print() ? Levez la main !', { timer: 9000 });
    await waitFor('hand');
    prof('Oui, toi ! … Bonne réponse : elle affiche du texte. Baisse la main maintenant 😄');
    await sleep(2600);
    if (S.hand) act('hand');
    prof('Dans la discussion : combien vaut 0b101 en décimal ?', { timer: 12000 });
    askChat('0b101 ?', ['3', '5', '101'], '5');
    await waitFor('chat', 12000);
    prof('Exact, 5 ! Bravo.');
    // un élève disparaît
    await sleep(1800);
    const laggy = document.querySelector('.tile.laggy');
    laggy.querySelector('.name').textContent = 'Tux (connexion instable) a quitté la réunion';
    laggy.querySelector('.v-tux').style.opacity = 0;
    chatLog('<i>Tux (connexion instable) a quitté la réunion.</i>');
    await sleep(1800);
    prof('Pour finir : partage ton écran pour me montrer ton devoir !', { timer: 20000 });
    if (S.hw < 60) setTimeout(() => { if (S.need === 'share' && S.hw < 60) Guide.say('Déplace Tux jusqu\'au bureau (Q/D) et appuie sur E pour avancer le devoir !', { duration: 5000 }); }, 2500);
    await waitFor('share', 20000);
    prof(`C'est tout pour aujourd'hui. Note : ${'★'.repeat(S.stars) || 'aïe'}. Bon confinement, lavez-vous les mains ! 👋`);
    S.ended = true;
    $('btnLeave').classList.add('want');
  }

  // ---------------------------------------------------------- ma vignette : Tux et son devoir
  const room = $('room'), meTux = $('meTux'), meSprite = $('meSprite'), desk = $('workdesk');
  const me = { x: .35, dir: 0, facing: 1, anim: 0, cheer: 0 };
  const held = new Set();
  const KEYS = { q: -1, a: -1, arrowleft: -1, d: 1, arrowright: 1 };
  addEventListener('keydown', e => {
    if ($('call').hidden || guideOpen || e.target.matches?.('input, textarea')) return;
    const k = e.key.toLowerCase();
    if (k in KEYS) { held.add(k); e.preventDefault(); }
    if (k === 'e' || k === 'enter') work();
  });
  addEventListener('keyup', e => held.delete(e.key.toLowerCase()));
  addEventListener('blur', () => held.clear());
  const nearDesk = () => me.x > .58;
  function work() {
    if (!nearDesk()) { chatLog('<i>(Va jusqu\'au bureau pour travailler.)</i>'); return; }
    S.hw = Math.min(100, S.hw + 10);
    $('hw').textContent = S.hw;
    me.cheer = .3;
    desk.querySelector('.laptop').animate([{ filter: 'brightness(2)' }, { filter: 'none' }], 250);
  }
  room.addEventListener('click', e => {
    // un clic dans la vignette : Tux va à cet endroit
    const r = room.getBoundingClientRect();
    me.target = Math.max(0, Math.min(.75, (e.clientX - r.left) / r.width - .12));
  });
  let lastT;
  function roomLoop(t) {
    const dt = lastT ? Math.min(.05, (t - lastT) / 1000) : 0; lastT = t;
    let dir = 0;
    for (const k of held) dir += KEYS[k];
    if (dir) me.target = null;
    else if (me.target != null) { const d = me.target - me.x; if (Math.abs(d) < .01) me.target = null; else dir = Math.sign(d); }
    dir = Math.sign(dir);
    me.x = Math.max(0, Math.min(.75, me.x + dir * .35 * dt));
    if (dir) me.facing = dir;
    me.anim += dt; me.cheer = Math.max(0, me.cheer - dt);
    let row, col;
    if (me.cheer > 0) { row = 3; col = 4 + Math.floor(me.anim * 8) % 2; }
    else if (dir) { row = dir > 0 ? 1 : 2; col = Math.floor(me.anim * 10) % 6; }
    else { row = 0; col = Math.floor(me.anim * 4) % 6; }
    meSprite.style.backgroundPosition = `${col * 20}% ${row * 25}%`;
    meSprite.style.transform = (!dir && me.facing < 0 && me.cheer <= 0) ? 'scaleX(-1)' : '';
    meTux.style.left = (me.x * 100) + '%';
    desk.classList.toggle('near', nearDesk());
    requestAnimationFrame(roomLoop);
  }

  let clockTimer;
  function startCall() {
    $('call').hidden = false;
    callStart.t = Date.now();
    clockTimer = setInterval(() => {
      const s = Math.floor((Date.now() - callStart.t) / 1000);
      $('callTime').textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    }, 1000);
    requestAnimationFrame(roomLoop);
    lesson();
  }

  // ================================================================ 4. la conversation
  async function leaveCall() {
    clearInterval(clockTimer);
    $('call').animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.95)' }], { duration: 350, fill: 'forwards' }).onfinish = () => { $('call').hidden = true; };
    $('messenger').hidden = false;
    const log = $('msgLog'), typing = $('msgTyping');
    const msg = (cls, text) => { const m = document.createElement('div'); m.className = 'm ' + cls; m.textContent = text; log.appendChild(m); log.scrollTop = 1e6; };
    const CONV = [
      ['in', 't\'as compris quelque chose au cours ?'],
      ['out', 'pas du tout 😭 et j\'ai encore 3 devoirs'],
      ['in', 'moi je vais demander à une IA de les faire 😏'],
      ['out', 'une quoi ?'],
      ['in', 'une intelligence artificielle. un robot qui écrit comme un humain, il répond à tout'],
      ['out', 'ça existe pas ton truc'],
      ['in', 'pas encore… attends deux ans 😉'],
    ];
    await sleep(700);
    for (const [cls, text] of CONV) {
      if (cls === 'in') { typing.hidden = false; await sleep(900 + text.length * 18); typing.hidden = true; }
      else await sleep(700 + text.length * 12);
      msg(cls, text);
    }
    await sleep(1200);
    msg('sys', '— deux ans plus tard —');
    await sleep(1600);
    Museum.go('2022-chatgpt', 'zoom', { x: innerWidth / 2, y: innerHeight / 2 });
  }

  tv();
})();
