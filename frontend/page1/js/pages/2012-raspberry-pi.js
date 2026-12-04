'use strict';
/* =====================================================================
   2012 · Raspberry Pi — l'établi.
   - Le monde de blocs de 2011 rétrécit jusque dans l'écran branché au Pi
     (Minecraft: Pi Edition, 2013, tournait vraiment dessus).
   - Chaque composant de la carte est cliquable, et Tux peut marcher dessus.
   - Terminal : on allume une LED par la GPIO, puis on branche un module GPS
     qui repère… un Tux sauvage → Pokémon GO (2016).
   ===================================================================== */
(() => {
  const $ = id => document.getElementById(id);
  const stage = $('stage'), wrap = $('stageWrap'), desk = $('desk');

  // ------------------------------------------------- alerte « Tux sauvage »
  // Grande alerte plein écran (radar, bandes qui clignotent, point d'exclamation)
  // avant de partir vers 2016. On clique (ou Tux appuie sur Entrée) pour y aller.
  let alerted = false;
  function wildAlert() {
    if (alerted) return;
    alerted = true;
    const box = document.createElement('div');
    box.className = 'wild-alert';
    box.setAttribute('role', 'alertdialog');
    box.setAttribute('aria-label', 'Un Tux sauvage a été repéré');
    box.innerHTML = `
      <div class="wa-flash"></div>
      <div class="wa-bands"><i></i><i></i><i></i><i></i><i></i><i></i></div>
      <div class="wa-card">
        <div class="wa-radar"><div class="wa-sweep"></div><div class="wa-blip"></div><div class="wa-me"></div></div>
        <div class="wa-bang">!</div>
        <h2>Un Tux sauvage<br>est détecté !</h2>
        <p>Module GPS : signal à <b>40 m</b> de ta position.<br>Sortir le chercher dans la rue ? On est en <b>2016</b>…</p>
        <button class="next-btn wa-go">📍 Partir à sa recherche ▶</button>
      </div>`;
    document.body.appendChild(box);
    try { beep(); } catch {}
    box.querySelector('.wa-go').addEventListener('click', e => {
      Transition.go('2016-pokemon-go.html', 'iris', { x: e.clientX, y: e.clientY });
    });
    setTimeout(() => box.querySelector('.wa-go').focus({ preventScroll: true }), 900);
  }
  function beep() {   // petit « bip-bip » de détecteur (WebAudio, aucun fichier)
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A || window.Music?.muted) return;
    const ac = new A();
    [0, .18, .36].forEach((t, i) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'square'; o.frequency.value = i === 2 ? 1320 : 990;
      g.gain.setValueAtTime(.06, ac.currentTime + t); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + t + .15);
      o.connect(g).connect(ac.destination); o.start(ac.currentTime + t); o.stop(ac.currentTime + t + .16);
    });
  }

  // ------------------------------------------------- mise à l'échelle
  let scale = 1;
  function fit() {
    scale = Math.min(1, (innerWidth - 16) / 1200);
    stage.style.transform = `scale(${scale})`;
    stage.style.marginLeft = Math.max(0, (innerWidth - 1200 * scale) / 2) + 'px';
    wrap.style.height = stage.offsetHeight * scale + 'px';
    drawWires();
  }

  // ------------------------------------------------- broches GPIO (26 sur le Model B de 2012)
  const pinsEl = $('pins');
  for (let row = 0; row < 2; row++) for (let c = 0; c < 13; c++) {
    const i = document.createElement('i');
    i.dataset.pin = row === 0 ? (c + 1) * 2 : c * 2 + 1;   // rangée du haut : broches paires
    pinsEl.appendChild(i);
  }
  const pin = n => pinsEl.querySelector(`[data-pin="${n}"]`);

  // ------------------------------------------------- fils (SVG)
  let gpsWired = false;
  const local = el => {
    const r = el.getBoundingClientRect(), d = desk.getBoundingClientRect();
    return { x: (r.left - d.left + r.width / 2) / scale, y: (r.top - d.top + r.height / 2) / scale, r, d };
  };
  function wire(from, to, color, lift = 70) {
    const a = local(from), b = local(to);
    const midY = Math.min(a.y, b.y) - lift;
    return `<path d="M${a.x} ${a.y} C ${a.x} ${midY}, ${b.x} ${midY}, ${b.x} ${b.y}" stroke="${color}"/>`;
  }
  function drawWires() {
    const led = $('led');
    let svg = wire(pin(7), led, '#e33', 90) + wire(pin(6), $('breadboard').querySelector('.resistor'), '#222', 60);
    if (gpsWired) {
      const g = $('gps');
      svg += wire(pin(2), g, '#e8a317', 120) + wire(pin(8), g, '#2a8cff', 140) + wire(pin(10), g, '#22c55e', 160);
    }
    $('wires').innerHTML = svg;
    pin(7).classList.add('wired'); pin(6).classList.add('wired');
    if (gpsWired) [2, 8, 10].forEach(n => pin(n).classList.add('wired'));
  }

  // ------------------------------------------------- fiches des composants
  const PARTS = {
    soc: ['Processeur Broadcom BCM2835', "Le cerveau : un processeur ARM11 à 700 MHz et une puce graphique capable de lire de la vidéo HD. La mémoire vive (256 Mo, puis 512 Mo) est empilée juste au-dessus. À l'origine, cette puce était faite pour des box TV."],
    gpio: ['Broches GPIO (26 broches)', "Des broches d'entrée/sortie qu'on pilote en programmant : LED, boutons, capteurs, moteurs… C'est ce qui fait du Pi l'ordinateur des bricoleurs. Ici, la broche 7 allume la LED de la plaque d'essai."],
    usb: ['2 ports USB', "Pour brancher le clavier et la souris. Le Pi n'a ni écran, ni clavier, ni boîtier : on récupère ce qu'on a à la maison."],
    eth: ['Prise réseau (Ethernet)', "10/100 Mbit/s par câble. Pas de Wi-Fi en 2012 : il n'arrivera qu'avec le Raspberry Pi 3, en 2016."],
    hdmi: ['Sortie HDMI', "N'importe quelle télé ou écran récent devient l'écran de l'ordinateur. Le câble noir va vers le moniteur, à gauche."],
    rca: ['Sortie vidéo composite', "La prise jaune, pour les vieilles télés à tube. Pratique dans les écoles qui n'avaient pas d'écran HDMI."],
    audio: ['Prise jack 3,5 mm', "La sortie son, pour des écouteurs ou des enceintes."],
    power: ['Alimentation micro-USB', "Un simple chargeur de téléphone (5 V) suffit. Le Pi consomme quelques watts, moins qu'une ampoule."],
    sd: ['Carte SD : le disque dur', "Pas de disque dur : le système d'exploitation (Linux, donc moi 🐧) est installé sur une carte SD. On change de carte, on change d'ordinateur."],
    lan: ['Puce LAN9512', "Elle gère les ports USB et la prise réseau, et les relie au processeur."],
    leds: ['Les voyants', "Rouge : alimentation. Vert : la carte SD travaille. Les autres : l'activité réseau."],
    csi: ['Connecteur caméra (CSI)', "Pour une petite caméra. Le module caméra officiel sort en 2013."],
    dsi: ['Connecteur écran (DSI)', "Pour brancher directement un petit écran plat."],
    breadboard: ['Plaque d\'essai', "On y branche des composants sans soudure. Ici : une LED et une résistance reliées à la GPIO. Lance « python3 led.py » dans le terminal !"],
    gps: ['Module GPS', "Il écoute les satellites pour calculer sa position. Lance « cgps » dans le terminal pour l'utiliser."],
  };
  let focused = null;
  function showInfo(key, el) {
    const [title, text] = PARTS[key] || [];
    if (!title) return;
    $('infoTitle').textContent = title;
    $('infoText').textContent = text;
    focused?.classList.remove('focus');
    focused = el || document.querySelector(`[data-part="${key}"]`);
    focused?.classList.add('focus');
    $('info').animate([{ transform: 'scale(.97)' }, { transform: 'none' }], 200);
  }
  document.querySelectorAll('.part').forEach(el => el.addEventListener('click', e => { e.stopPropagation(); showInfo(el.dataset.part, el); }));

  // ------------------------------------------------- LED
  const led = $('led'), act = $('ledAct');
  let ledOn = false;
  function setLed(v) { ledOn = v; led.classList.toggle('on', v); }
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  // ------------------------------------------------- terminal
  const out = $('termOut'), input = $('termInput'), chips = $('termChips');
  let busy = false;
  function print(text, cls = '') {
    const line = document.createElement('div');
    if (cls) line.className = cls;
    line.textContent = text;
    out.appendChild(line);
    out.scrollTop = out.scrollHeight;
    act.classList.add('on'); setTimeout(() => act.classList.remove('on'), 80);
  }
  async function printSlow(lines, ms = 160) { for (const l of lines) { print(...[].concat(l)); await sleep(ms); } }

  let ledRuns = 0;
  const COMMANDS = {
    help: async () => printSlow([
      'Commandes : python3 led.py · gps · cgps · minecraft-pi · uname -a · whoami · ls · clear',
    ], 0),
    'python3 led.py': async () => {
      await printSlow([
        ['# led.py — fait clignoter la LED branchée sur la broche 7', 'dim'],
        ['import RPi.GPIO as GPIO, time', 'dim'],
        ['GPIO.setup(7, GPIO.OUT)', 'dim'],
        ['for i in range(5): GPIO.output(7, True); time.sleep(.3); GPIO.output(7, False)', 'dim'],
      ], 120);
      for (let i = 0; i < 5; i++) { setLed(true); await sleep(280); setLed(false); await sleep(220); }
      print('LED clignotée 5 fois. Avec trois lignes de Python, on contrôle le monde réel !', 'warn');
      ledRuns++;
      if (ledRuns === 1) {
        await sleep(400);
        print('Et si on branchait un module GPS pour savoir où on est ?', 'warn');
        setChips();
      }
    },
    gps: async () => {
      if (gpsWired) { print('Le module GPS est déjà branché. Lance « cgps ».', 'warn'); return; }
      print('Branchement du module GPS sur les broches 2 (5 V), 8 (TX) et 10 (RX)…');
      const g = $('gps');
      g.hidden = false;
      gpsWired = true;
      await sleep(650);
      drawWires();
      game?.measure();
      print('Module détecté sur /dev/ttyAMA0 ✔');
      showInfo('gps', g);
      setChips();
    },
    cgps: async () => {
      if (!gpsWired) { print('cgps: aucun GPS détecté. Branche d\'abord le module (commande « gps »).', 'err'); return; }
      const gl = $('gpsLed');
      gl.className = 'gps-led search';
      print('Recherche de satellites…');
      for (const n of [0, 2, 3, 5, 7, 9]) { await sleep(420); print(`  satellites en vue : ${n}${n >= 4 ? '  (position calculable)' : ''}`, 'dim'); }
      gl.className = 'gps-led fix';
      print('FIX 3D ✔  précision ±3 m', 'warn');
      await sleep(500);
      print('⚠ ALERTE : un Tux sauvage a été repéré à 40 m de ta position !', 'warn');
      await sleep(600);
      wildAlert();
    },
    'minecraft-pi': async () => {
      print('Lancement de Minecraft: Pi Edition… (sorti en février 2013, gratuit, et on pouvait le programmer en Python !)');
      $('monitorScreen').animate([{ filter: 'brightness(3)' }, { filter: 'none' }], 500);
    },
    'uname -a': async () => print('Linux raspberrypi 3.2.27+ #1 PREEMPT armv6l GNU/Linux'),
    whoami: async () => print('pi   (et Tux, juste à côté 🐧)'),
    ls: async () => print('led.py  Desktop  python_games  hareng.txt'),
    'cat hareng.txt': async () => print('🐟🐟🐟 (le fichier préféré de Tux)'),
    clear: async () => { out.innerHTML = ''; },
    sudo: async () => print('Nous espérons que vous avez reçu le sermon habituel de l\'administrateur système local…', 'dim'),
  };
  COMMANDS['led'] = COMMANDS['python3 led.py'];
  COMMANDS['cgps -s'] = COMMANDS.cgps;

  async function run(cmd) {
    cmd = cmd.trim();
    if (!cmd || busy) return;
    busy = true;
    print('pi@raspberrypi ~ $ ' + cmd, 'cmd');
    const f = COMMANDS[cmd] || (cmd.startsWith('sudo') ? COMMANDS.sudo : null);
    if (f) await f();
    else print(`bash: ${cmd.split(' ')[0]}: commande introuvable (essaie « help »)`, 'err');
    busy = false;
  }
  $('termForm').addEventListener('submit', e => { e.preventDefault(); run(input.value); input.value = ''; });

  function setChips() {
    const list = ['python3 led.py'];
    if (ledRuns > 0 && !gpsWired) list.push('gps');
    if (gpsWired) list.push('cgps');
    list.push('minecraft-pi', 'uname -a', 'help');
    const highlight = gpsWired ? 'cgps' : ledRuns > 0 ? 'gps' : 'python3 led.py';
    chips.innerHTML = list.map(c => `<button type="button" class="${c === highlight ? 'hl' : ''}">${c === 'gps' ? '🛰 brancher le module GPS' : c}</button>`).join('');
    chips.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => run(list[i])));
  }
  setChips();
  printSlow([
    ['Raspbian GNU/Linux 7 · Raspberry Pi Model B · 256 Mo', 'dim'],
    ['Bienvenue ! Tape une commande ou clique sur les boutons ci-dessous.', ''],
  ], 0);

  // ------------------------------------------------- Tux jouable
  const LINES = { soc: '700 MHz !', gpio: 'clic clac la LED', sd: 'Linux, c\'est moi', usb: 'USB 2.0', eth: 'pas de Wi-Fi…', hdmi: 'vers l\'écran →' };
  let game = null;
  function startTux() {
    game = TuxPlatformer.create({
      world: desk,
      platforms: '.board, .part, .monitor-screen, .monitor-foot',
      size: 48,
      hitbox: { l: 15, r: 33, top: 8, feet: 44 },
      speed: 210, jump: 600, airJump: 560,
      spawn(api) {
        const s = api.docRect(document.querySelector('.soc'));
        return { x: s.l + 30, y: api.docRect($('board')).t - api.HB.feet - 40 };
      },
      onAct(ground, api) {
        const el = ground?.el?.closest('.part');
        if (!el) { api.bubble(api.x, api.y - 10, '?'); return; }
        const k = el.dataset.part;
        showInfo(k, el);
        if (k === 'gpio' || k === 'breadboard') { setLed(!ledOn); api.bubble(api.x, ground.t - 26, ledOn ? 'LED allumée 💡' : 'LED éteinte'); }
        else if (k === 'gps' && gpsWired) run('cgps');
        else if (LINES[k]) api.bubble(api.x, ground.t - 26, LINES[k]);
      },
      onLand(p, impact, api) { if (impact > 300 && p.el.matches('.part')) api.replay(p.el, 'squish'); },
      onBonk(p, api) { api.particles(api.x + api.SIZE / 2, p.b - 4, 4, '01⚡'); },
    });
  }

  // ------------------------------------------------- intro : le monde de 2011 entre dans l'écran
  function intro() {
    let snap = null;
    try { snap = sessionStorage.getItem('museum.blocSnapshot'); } catch {}
    const shot = $('introShot'), mon = $('monitorShot');
    if (!snap) { $('monitorScreen').classList.add('fallback'); return; }
    mon.src = snap;
    shot.src = snap;
    shot.hidden = false;
    const go = () => {
      const r = $('monitorScreen').getBoundingClientRect();
      const a = shot.animate([
        { transform: 'none', opacity: 1 },
        { transform: `translate(${r.left + 14 * scale}px, ${r.top + 14 * scale}px) scale(${(r.width - 28 * scale) / innerWidth}, ${(r.height - 36 * scale) / innerHeight})`, opacity: 1 },
      ], { duration: 1100, delay: Transition.pending ? 900 : 300, easing: 'cubic-bezier(.6,0,.25,1)', fill: 'forwards' });
      a.onfinish = () => { shot.hidden = true; mon.classList.add('on'); print('Le monde de blocs tourne sur l\'écran branché au Pi ✔', 'warn'); };
    };
    if (shot.complete) go(); else shot.onload = go;
  }

  addEventListener('resize', fit);
  fit();
  intro();
  startTux();
  addEventListener('load', () => { fit(); game?.measure(); });
  addEventListener('resize', () => game?.measure());
})();
