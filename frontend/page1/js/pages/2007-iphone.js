/* =====================================================================
   2007 · iPhone & 2008 · Android — deux téléphones côte à côte.
   Tux saute d'un écran à l'autre ; l'appli MySpace se « zippe » dans
   son icône (iframe de index.html), l'appli Bitcoin mène à 2009.
   ===================================================================== */
'use strict';
// =====================================================================
//  Données
// =====================================================================
const APPS = [
  { id: 'myspace',  name: 'MySpace',   bg: 'linear-gradient(#ff7cc8,#b0106c)' },
  { id: 'messages', name: 'Messages',  bg: 'linear-gradient(#8ef07a,#2fa61c)' },
  { id: 'calendar', name: 'Calendrier', custom: 'calendar' },
  { id: 'photos',   name: 'Photos',    bg: 'linear-gradient(#9fd8ff,#2a6fd0)' },
  { id: 'camera',   name: 'Appareil',  bg: 'linear-gradient(#5d646c,#16191c)' },
  { id: 'videos',   name: 'Vidéos',    bg: 'linear-gradient(#5a5a5a,#0e0e0e)' },
  { id: 'stocks',   name: 'Bourse',    bg: 'linear-gradient(#34404d,#0b1118)' },
  { id: 'maps',     name: 'Plans',     bg: 'linear-gradient(#e2f1c9,#8fbf63)' },
  { id: 'weather',  name: 'Météo',     bg: 'linear-gradient(#8fd0ff,#2b68d4)' },
  { id: 'clock',    name: 'Horloge',   custom: 'clock', bg: 'linear-gradient(#3a3a3a,#000)' },
  { id: 'calc',     name: 'Calculette', bg: 'linear-gradient(#6a6a6a,#1c1c1c)' },
  { id: 'notes',    name: 'Notes',     bg: 'linear-gradient(#fff7b0,#f0cf3c)' },
  { id: 'settings', name: 'Réglages',  bg: 'linear-gradient(#c3c8ce,#596069)' },
];
const DOCK = [
  { id: 'phone', name: 'Téléphone', bg: 'linear-gradient(#8ef07a,#2b9b18)' },
  { id: 'mail',  name: 'Mail',      bg: 'linear-gradient(#a9d6ff,#1f6fe0)' },
  { id: 'web',   name: 'Web',       bg: 'linear-gradient(#bfe6ff,#2f86e6)' },
  { id: 'music', name: 'Musique',   bg: 'linear-gradient(#ffc36b,#ec6d0c)' },
];
// icônes dessinées en SVG (pas d'emoji : rendu identique sur tous les systèmes)
const ring = (n, f) => Array.from({ length: n }, (_, i) => f(i * 360 / n)).join('');
const SVG = {
  myspace: '<path d="M28.5 46S11 35.5 11 23.5A8.5 8.5 0 0 1 28.5 19a8.5 8.5 0 0 1 17.5 4.5C46 35.5 28.5 46 28.5 46z" fill="#111" stroke="#ffd0ea" stroke-width="2.5"/>',
  messages: '<path d="M28.5 12c-11 0-19.5 6.8-19.5 15 0 4.7 2.8 8.9 7.2 11.6-.5 3.1-2.3 5.8-4.7 7.5 4.5 0 8.3-1.8 10.8-4.5 2 .5 4 .8 6.2.8 11 0 19.5-6.8 19.5-15S39.5 12 28.5 12z" fill="#fff"/>',
  photos: ring(12, a => `<ellipse cx="28.5" cy="16" rx="3.6" ry="9" fill="#ffd21a" stroke="#e7a400" stroke-width=".8" transform="rotate(${a} 28.5 28.5)"/>`) + '<circle cx="28.5" cy="28.5" r="8" fill="#6b3d0f"/><circle cx="28.5" cy="28.5" r="5" fill="#8a5418"/>',
  camera: '<rect x="8" y="19" width="41" height="25" rx="4" fill="#e3e3e3"/><rect x="20" y="14" width="17" height="7" rx="2" fill="#cfcfcf"/><circle cx="28.5" cy="31.5" r="9.5" fill="#2a2a2a" stroke="#9a9a9a" stroke-width="2"/><circle cx="28.5" cy="31.5" r="5" fill="#4f86c0"/><circle cx="26.5" cy="29.5" r="1.6" fill="#fff"/>',
  videos: '<path d="M22 9l6.5 7 6.5-7" stroke="#bbb" stroke-width="2" fill="none"/><rect x="9" y="16" width="39" height="29" rx="5" fill="#d9d9d9"/><rect x="13" y="20" width="31" height="21" rx="3" fill="#c3302a"/><path d="M25 24.5v12l10-6z" fill="#fff"/>',
  stocks: '<path d="M8 41h41M8 31h41M8 21h41" stroke="#53677b" stroke-width="1"/><polyline points="8,39 15,33 21,36 29,24 36,28 49,13" fill="none" stroke="#63f04a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>',
  maps: '<path d="M0 44C12 38 18 46 30 40" stroke="#7fbde8" stroke-width="9" fill="none"/><path d="M-2 36L59 18M19 -2L33 59" stroke="#fff" stroke-width="6"/><path d="M-2 36L59 18" stroke="#f3c93a" stroke-width="2.5"/><path d="M37 30v-9" stroke="#444" stroke-width="2"/><circle cx="37" cy="16" r="6" fill="#e5322b" stroke="#fff" stroke-width="1.5"/>',
  weather: ring(8, a => `<rect x="21" y="5" width="2" height="6" rx="1" fill="#ffe27a" transform="rotate(${a} 22 21)"/>`) + '<circle cx="22" cy="21" r="8.5" fill="#ffd84a"/><path d="M17 46h25a8.5 8.5 0 0 0 0-17 11.5 11.5 0 0 0-22 3.3A7 7 0 0 0 17 46z" fill="#fff"/>',
  calc: [['+', 9, 9, '#f39a32'], ['−', 31, 9, '#f39a32'], ['×', 9, 31, '#d9d9d9'], ['=', 31, 31, '#d9d9d9']].map(([t, x, y, c]) =>
    `<rect x="${x}" y="${y}" width="17" height="17" rx="3" fill="${c}"/><text x="${x + 8.5}" y="${y + 13.5}" font-family="Arial,sans-serif" font-weight="bold" font-size="15" text-anchor="middle" fill="${c === '#f39a32' ? '#fff' : '#222'}">${t}</text>`).join(''),
  notes: '<rect width="57" height="11" fill="#8a5a2a"/><path d="M0 11h57" stroke="#5a3a1a" stroke-width="2"/><path d="M8 22h41M8 30h41M8 38h41M8 46h28" stroke="#b39a3c" stroke-width="1.3"/>',
  settings: ring(9, a => `<rect x="25.5" y="9" width="6" height="9" rx="1.5" fill="#e8e8e8" transform="rotate(${a} 28.5 28.5)"/>`) + '<circle cx="28.5" cy="28.5" r="13" fill="#e8e8e8"/><circle cx="28.5" cy="28.5" r="6" fill="#5a6169"/>',
  phone: '<path d="M20 11c-2.3-1.1-5 .2-6.2 2.4-3.2 6.4 0 15.6 7.3 22.9s16.5 10.5 22.9 7.3c2.2-1.2 3.5-3.9 2.4-6.2l-3.8-5c-1.1-1.5-3.2-2-4.7-1l-3.2 2.1c-3.3-1.6-7-5.3-8.6-8.6l2.1-3.2c1-1.5.5-3.6-1-4.7z" fill="#fff"/>',
  mail: '<rect x="8" y="16" width="41" height="27" rx="2" fill="#fff"/><path d="M9 17l19.5 15L48 17" fill="none" stroke="#8aa8c8" stroke-width="2"/>',
  web: '<circle cx="28.5" cy="28.5" r="16.5" fill="#2f7fde" stroke="#fff" stroke-width="2"/><ellipse cx="28.5" cy="28.5" rx="7" ry="16.5" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M12 28.5h33M14.5 20h28M14.5 37h28" stroke="#fff" stroke-width="1.6"/>',
  music: '<path d="M23 15l19-4.5V37a6.2 6.2 0 1 1-3.2-5.4V18.3l-12.6 3V41a6.2 6.2 0 1 1-3.2-5.4z" fill="#fff"/>',
};
const ALL = [...APPS, ...DOCK];
const settings = { doubleJump: true, tuxVisible: true, pinkWallpaper: false };
const photos = ['🐧','🧊','🐟','❄️','🏔️','🌅','🐋','🦭','⛄','🌌','🍣','🖤'];
const store = {
  get(k, d) { try { const v = localStorage.getItem('tuxphone.' + k); return v === null ? d : v; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('tuxphone.' + k, v); } catch {} },
};
const pad = n => String(n).padStart(2, '0');
const PHONE_YEAR = 2007;
function phoneDate() { const d = new Date(); d.setFullYear(PHONE_YEAR); return d; }
const MOIS_COURT = ['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// =====================================================================
//  Écran d'accueil
// =====================================================================
const screen = document.getElementById('screen');
function iconHTML(a) {
  let inner;
  if (a.custom === 'calendar') inner = '<div class="cal"><b class="cal-wd"></b><span class="cal-num"></span></div>';
  else if (a.custom === 'clock') inner = '<div class="face"><i class="h"></i><i class="m"></i><i class="sec"></i></div>';
  else inner = `<svg viewBox="0 0 57 57" width="57" height="57" aria-hidden="true">${SVG[a.id]}</svg>`;
  const label = a.name.split(' ').map(w => `<span class="w">${w}</span>`).join(' ');
  return `<div class="app-icon" data-app="${a.id}">
    <div class="icon" style="background:${a.bg || '#fff'}">${inner}</div>
    <div class="label">${label}</div></div>`;
}
document.getElementById('grid').innerHTML = APPS.map(iconHTML).join('');
document.getElementById('dock').innerHTML = DOCK.map(iconHTML).join('');
screen.querySelectorAll('.app-icon').forEach(el => el.addEventListener('click', () => openApp(el.dataset.app, el)));

const JOURS = ['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
const MOIS = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
function tickClock() {
  const d = phoneDate();
  document.getElementById('statusTime').textContent = `${d.getDate()} ${MOIS_COURT[d.getMonth()]} 2007 · ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  document.querySelector('.cal-wd').textContent = JOURS[d.getDay()];
  document.querySelector('.cal-num').textContent = d.getDate();
  document.querySelectorAll('.face').forEach(f => {
    const s = d.getSeconds(), m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60;
    f.querySelector('.h').style.transform = `rotate(${h * 30}deg)`;
    f.querySelector('.m').style.transform = `rotate(${m * 6}deg)`;
    f.querySelector('.sec').style.transform = `rotate(${s * 6}deg)`;
  });
  const big = document.getElementById('bigTime');
  if (big) big.textContent = d.toLocaleTimeString('fr-FR');
}
setInterval(tickClock, 1000); tickClock();

function fitStage() {
  const s = Math.min(1, (innerHeight - 20) / 820, (innerWidth - 20) / 1024);
  document.getElementById('stage').style.setProperty('--s', s.toFixed(3));
}
addEventListener('resize', fitStage); fitStage();

// =====================================================================
//  Applications
// =====================================================================
const appEl = document.getElementById('app'), appBody = document.getElementById('appBody'), appTitle = document.getElementById('appTitle');
let currentApp = null, appTimers = [];
function every(fn, ms) { appTimers.push(setInterval(fn, ms)); }

function openApp(id, iconEl) {
  if (id === 'myspace') { zipOpen(); return; }
  const a = ALL.find(x => x.id === id);
  if (iconEl) {
    const r = iconEl.querySelector('.icon');
    const ox = localRect(r).l + 28, oy = localRect(r).t + 28 - 20;
    appEl.style.transformOrigin = `${ox}px ${oy}px`;
  }
  currentApp = id;
  appTitle.textContent = a.name;
  appBody.innerHTML = '';
  appBody.scrollTop = 0;
  (RENDER[id] || (() => appBody.innerHTML = '<p style="padding:20px">Bientôt !</p>'))();
  appEl.classList.add('open');
  held.clear();
}
function closeApp() {
  if (!currentApp) return;
  appTimers.forEach(clearInterval); appTimers = [];
  appEl.classList.remove('open');
  currentApp = null;
  last = undefined;
}
document.getElementById('homeBtn').addEventListener('click', closeApp);
document.getElementById('appBack').addEventListener('click', closeApp);

const RENDER = {
  messages() {
    const thread = [
      ['in', 'Gnou', 'tu viens à la soirée sur la banquise ce soir ?'],
      ['out', '', 'grave !! je ramène du hareng 🐟'],
      ['in', 'Gnou', 'parfait, Petit Démon apporte la musique'],
    ];
    appBody.innerHTML = `
      <div id="msgs" style="background:#dbe2ed;min-height:calc(100% - 46px);padding:10px 8px;display:flex;flex-direction:column;gap:8px"></div>
      <form id="msgForm" style="position:sticky;bottom:0;display:flex;gap:6px;padding:7px;background:linear-gradient(#e6e8eb,#c3c8ce);border-top:1px solid #999">
        <input id="msgIn" autocomplete="off" placeholder="Message" style="flex:1;border-radius:14px;border:1px solid #999;padding:5px 10px;font:inherit;font-size:14px">
        <button style="border-radius:6px;border:1px solid #2a5a12;background:linear-gradient(#8fd86c,#3c9a1c);color:#fff;font-weight:bold">Envoyer</button>
      </form>`;
    const box = document.getElementById('msgs');
    const add = (dir, text) => {
      const b = document.createElement('div');
      b.textContent = text;
      b.style.cssText = `max-width:75%;padding:7px 11px;border-radius:16px;font-size:14px;box-shadow:inset 0 1px 0 rgba(255,255,255,.7),0 1px 1px rgba(0,0,0,.25);` +
        (dir === 'out' ? 'align-self:flex-end;background:linear-gradient(#d6f7a8,#99dc5c)' : 'align-self:flex-start;background:linear-gradient(#fff,#e2e2e2)');
      box.appendChild(b); appBody.scrollTop = appBody.scrollHeight;
    };
    thread.forEach(([d, , t]) => add(d, t));
    const replies = ['🐧🐧🐧', 'mdr', 'ça marche chez moi', 'sudo oui', 'trop bien !!', '🐟 ?'];
    document.getElementById('msgForm').addEventListener('submit', e => {
      e.preventDefault();
      const i = document.getElementById('msgIn');
      if (!i.value.trim()) return;
      add('out', i.value); i.value = '';
      setTimeout(() => add('in', replies[Math.floor(Math.random() * replies.length)]), 700);
    });
  },

  calendar() {
    const d = phoneDate(), y = d.getFullYear(), m = d.getMonth();
    const first = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
    let cells = '';
    for (let i = 0; i < first; i++) cells += '<div></div>';
    for (let i = 1; i <= days; i++) {
      const today = i === d.getDate();
      cells += `<div style="height:40px;display:grid;place-items:center;border:1px solid #c9ccd1;font-weight:bold;${today ? 'background:linear-gradient(#6fa3e8,#2a64c2);color:#fff' : 'background:linear-gradient(#f7f7f7,#e4e6e9);color:#334'}">${i}</div>`;
    }
    appBody.innerHTML = `
      <div style="text-align:center;font-weight:bold;font-size:20px;padding:8px;background:linear-gradient(#f4f4f6,#d4d6da)">${MOIS[m]} ${y}</div>
      <div style="display:grid;grid-template-columns:repeat(7,1fr);font-size:10px;text-align:center;background:#d4d6da;color:#555;padding-bottom:2px">
        <span>lun</span><span>mar</span><span>mer</span><span>jeu</span><span>ven</span><span>sam</span><span>dim</span></div>
      <div style="display:grid;grid-template-columns:repeat(7,1fr)">${cells}</div>
      <ul class="list"><li><span>🐧 Nuit de l'Info</span><small>toute la nuit</small></li><li><span>🐟 Livraison de hareng</span><small>08:00</small></li></ul>`;
  },

  photos() {
    const draw = () => {
      appBody.innerHTML = `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:2px;padding:2px;background:#000;min-height:100%">${
        photos.map((p, i) => `<div data-i="${i}" style="aspect-ratio:1;display:grid;place-items:center;font-size:34px;cursor:pointer;background:hsl(${i * 37 % 360} 55% 45%)">${p}</div>`).join('')}</div>`;
      appBody.querySelectorAll('[data-i]').forEach(t => t.onclick = () => {
        const i = +t.dataset.i;
        appBody.innerHTML = `<div style="height:100%;background:#000;display:grid;place-items:center;font-size:140px;cursor:pointer;background:radial-gradient(hsl(${i * 37 % 360} 55% 45%),#000)">${photos[i]}</div>`;
        appBody.firstChild.onclick = draw;
      });
    };
    draw();
  },

  camera() {
    appBody.innerHTML = `
      <div id="vf" style="height:calc(100% - 70px);background:radial-gradient(#5a7a8f,#0c141a);display:grid;place-items:center;font-size:90px;position:relative">🐧
        <div style="position:absolute;inset:30px;border:1px solid rgba(255,255,255,.5)"></div></div>
      <div style="height:70px;background:linear-gradient(#555,#111);display:grid;place-items:center">
        <button id="shoot" style="width:110px;height:44px;border-radius:22px;border:1px solid #000;background:linear-gradient(#eee,#999);font-size:22px;cursor:pointer">📷</button></div>`;
    const subjects = ['🐧','🦭','🐟','⛄','🐋','🧊'];
    document.getElementById('shoot').onclick = () => {
      const vf = document.getElementById('vf');
      vf.animate([{ filter: 'brightness(4)' }, { filter: 'none' }], 300);
      const s = vf.firstChild.textContent = subjects[Math.floor(Math.random() * subjects.length)];
      photos.push(s);
    };
  },

  videos() {
    appBody.innerHTML = '<ul class="list">' + [
      ['🎬', 'La Marche des manchots', '1:25:03'], ['🧊', 'Glisser sur le ventre : tuto', '4:12'],
      ['🐟', 'Top 10 des harengs', '9:58'], ['💻', 'Compiler un noyau en 3 h', '3:02:44'],
    ].map(([e, t, d]) => `<li><span style="font-size:26px">${e}</span><span style="flex:1"><b>${t}</b></span><small>${d}</small></li>`).join('') + '</ul>';
  },

  stocks() {
    const rows = [['TUX', 1991], ['GNU', 1983], ['HRNG', 42.5], ['ICE', 0.99], ['KRNL', 6.12]];
    const draw = () => {
      appBody.innerHTML = `<div style="background:#000;min-height:100%;padding:8px">${rows.map(r => {
        const ch = (Math.random() * 6 - 2.5);
        r[1] = Math.max(.01, r[1] * (1 + ch / 100));
        return `<div style="display:flex;align-items:center;padding:9px 6px;border-bottom:1px solid #333;color:#fff;font-weight:bold">
          <span style="flex:1">${r[0]}</span><span style="width:90px;text-align:right">${r[1].toFixed(2)}</span>
          <span style="width:70px;margin-left:10px;text-align:right;padding:3px 6px;border-radius:5px;background:${ch >= 0 ? 'linear-gradient(#6fd64a,#2c8e12)' : 'linear-gradient(#f06a5c,#b3170c)'}">${ch >= 0 ? '+' : ''}${ch.toFixed(2)}%</span></div>`;
      }).join('')}<p style="color:#888;font-size:11px;text-align:center">Cours 100 % inventés · mis à jour toutes les 2 s</p></div>`;
    };
    draw(); every(draw, 2000);
  },

  maps() {
    appBody.innerHTML = `<div style="height:100%;position:relative;background:
      linear-gradient(90deg,transparent 46%,#fff 46% 50%,transparent 50%),
      linear-gradient(transparent 60%,#fff 60% 64%,transparent 64%),
      linear-gradient(30deg,transparent 30%,#f8e69a 30% 33%,transparent 33%),
      repeating-linear-gradient(0deg,#e9e5dc 0 38px,#dcd7cc 38px 40px),
      #e9e5dc">
      <div style="position:absolute;left:8%;top:10%;width:38%;height:30%;background:#b9dcf2;border-radius:40% 60% 50% 40%"></div>
      <div style="position:absolute;right:8%;bottom:8%;width:30%;height:22%;background:#c7e3b0;border-radius:10px"></div>
      <div style="position:absolute;left:49%;top:55%;transform:translate(-50%,-100%);text-align:center">
        <div style="background:#fff;border-radius:8px;padding:4px 8px;font-size:12px;font-weight:bold;box-shadow:0 2px 4px #0006">🐧 Banquise de Tux</div>
        <div style="font-size:28px;line-height:1">📍</div></div></div>`;
  },

  weather() {
    const cities = [['Antarctique', -24, '❄️', 'Neige légère'], ['Paris', 6, '🌧️', 'Pluie'], ['Helsinki', -3, '🌨️', 'Neige'], ['Tokyo', 11, '⛅', 'Nuageux']];
    appBody.innerHTML = `<div style="min-height:100%;padding:12px;background:linear-gradient(#4b86d6,#1d3f80)">${cities.map(([c, t, e, d]) =>
      `<div style="display:flex;align-items:center;gap:10px;padding:12px;margin-bottom:10px;border-radius:12px;color:#fff;background:linear-gradient(rgba(255,255,255,.35),rgba(255,255,255,.08));box-shadow:inset 0 1px 0 rgba(255,255,255,.5)">
        <span style="font-size:36px">${e}</span><span style="flex:1"><b style="font-size:18px">${c}</b><br><small style="opacity:.8">${d}</small></span>
        <b style="font-size:34px;font-weight:normal">${t}°</b></div>`).join('')}</div>`;
  },

  clock() {
    const zones = [['Paris', 'Europe/Paris'], ['Tokyo', 'Asia/Tokyo'], ['New York', 'America/New_York'], ['Pôle Sud', 'Antarctica/McMurdo']];
    appBody.innerHTML = `<div style="background:#000;color:#fff;min-height:100%;padding:14px;text-align:center">
      <div class="face" style="width:150px;height:150px;margin:6px auto 10px;box-shadow:0 0 0 4px #888"><i class="h" style="height:40px;width:6px;margin-left:-3px"></i><i class="m" style="height:60px;width:4px;margin-left:-2px"></i><i class="sec" style="height:66px"></i></div>
      <div id="bigTime" style="font-size:34px;font-weight:bold;margin-bottom:12px"></div>
      <div id="zones"></div></div>`;
    const draw = () => document.getElementById('zones').innerHTML = zones.map(([n, z]) =>
      `<div style="display:flex;justify-content:space-between;padding:8px 4px;border-top:1px solid #333"><span>${n}</span><b>${new Date().toLocaleTimeString('fr-FR', { timeZone: z, hour: '2-digit', minute: '2-digit' })}</b></div>`).join('');
    draw(); every(draw, 1000); tickClock();
  },

  calc() {
    let cur = '0', prev = null, op = null, fresh = true;
    const keys = ['C','±','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','.','='];
    appBody.innerHTML = `<div style="background:#1a1a1a;min-height:100%;padding:10px">
      <div id="disp" style="background:linear-gradient(#cfd8c8,#a9b5a0);color:#111;font:bold 40px Helvetica,Arial;text-align:right;padding:10px 12px;border-radius:6px;margin-bottom:10px;box-shadow:inset 0 2px 4px #0008;overflow:hidden">0</div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:7px">${keys.map(k =>
        `<button data-k="${k}" style="height:52px;${k === '0' ? 'grid-column:span 2;' : ''}border-radius:8px;border:1px solid #000;font:bold 22px Helvetica,Arial;color:#fff;cursor:pointer;background:${'÷×−+='.includes(k) ? 'linear-gradient(#f9a443,#d36a06)' : 'linear-gradient(#5c5c5c,#2a2a2a)'}">${k}</button>`).join('')}</div></div>`;
    const disp = document.getElementById('disp');
    const calc = (a, b, o) => o === '+' ? a + b : o === '−' ? a - b : o === '×' ? a * b : b === 0 ? NaN : a / b;
    const show = () => { const n = parseFloat(cur); disp.textContent = isNaN(n) ? 'Erreur' : String(+n.toPrecision(10)).slice(0, 11); };
    appBody.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      const k = b.dataset.k;
      if (/[0-9]/.test(k)) { cur = fresh || cur === '0' ? k : cur + k; fresh = false; }
      else if (k === '.') { if (fresh) { cur = '0.'; fresh = false; } else if (!cur.includes('.')) cur += '.'; }
      else if (k === 'C') { cur = '0'; prev = op = null; fresh = true; }
      else if (k === '±') cur = String(-parseFloat(cur));
      else if (k === '%') cur = String(parseFloat(cur) / 100);
      else if (k === '=') { if (op !== null) { cur = String(calc(prev, parseFloat(cur), op)); op = null; fresh = true; } }
      else { if (op !== null && !fresh) cur = String(calc(prev, parseFloat(cur), op)); prev = parseFloat(cur); op = k; fresh = true; }
      show();
    });
  },

  notes() {
    appBody.innerHTML = `<textarea id="note" style="width:100%;height:100%;border:0;resize:none;outline:none;padding:6px 14px 6px 34px;
      font:20px/30px 'Marker Felt','Comic Sans MS','Chalkboard',cursive;color:#3a2a0a;
      background:linear-gradient(90deg,transparent 26px,#e9a6a6 26px 27px,transparent 27px 29px,#e9a6a6 29px 30px,transparent 30px),
      repeating-linear-gradient(#fdf6c3 0 29px,#b9cde3 29px 30px);background-attachment:local"></textarea>`;
    const t = document.getElementById('note');
    t.value = store.get('note', 'Liste de courses :\n- hareng\n- encore du hareng\n- clé USB avec une distro\n\nNe pas oublier la Nuit de l\'Info !');
    t.addEventListener('input', () => store.set('note', t.value));
  },

  settings() {
    const opts = [['doubleJump', 'Double saut de Tux'], ['tuxVisible', 'Tux sur l\'écran'], ['pinkWallpaper', 'Fond rose goth']];
    appBody.innerHTML = `<div class="pinstripe">
      <div class="group">${opts.map(([k, l]) => `<div class="row"><span>${l}</span>
        <div class="toggle ${settings[k] ? 'checked' : ''}" data-k="${k}"><span class="knob"></span></div></div>`).join('')}</div>
      <div class="group"><div class="row"><span>Modèle</span><span style="color:#385487;font-weight:normal">TuxPhone 1</span></div>
      <div class="row"><span>Version</span><span style="color:#385487;font-weight:normal">1.0 (Banquise)</span></div>
      <div class="row"><span>Noyau</span><span style="color:#385487;font-weight:normal">Linux 🐧</span></div></div></div>`;
    appBody.querySelectorAll('.toggle').forEach(t => t.onclick = () => {
      const k = t.dataset.k; settings[k] = !settings[k]; t.classList.toggle('checked', settings[k]); applySettings();
    });
  },

  phone() {
    let num = '';
    const keys = [['1',''],['2','ABC'],['3','DEF'],['4','GHI'],['5','JKL'],['6','MNO'],['7','PQRS'],['8','TUV'],['9','WXYZ'],['*',''],['0','+'],['#','']];
    appBody.innerHTML = `<div style="background:#111;min-height:100%;padding:8px">
      <div id="dial" style="height:54px;color:#fff;font-size:30px;text-align:center;padding-top:8px;background:linear-gradient(#444,#111);border-radius:6px;margin-bottom:8px;overflow:hidden"></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px">${keys.map(([k, s]) =>
        `<button data-k="${k}" style="height:58px;border:1px solid #000;border-radius:6px;background:linear-gradient(#6b7078,#2a2d31);color:#fff;cursor:pointer"><b style="font-size:24px">${k}</b><br><small style="font-size:9px;color:#bbb">${s}</small></button>`).join('')}</div>
      <button id="call" class="btn-big" style="margin-top:8px;background:linear-gradient(#7ad85a,#2a8c12)">📞 Appeler</button></div>`;
    const dial = document.getElementById('dial');
    appBody.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { num = (num + b.dataset.k).slice(-14); dial.textContent = num; });
    document.getElementById('call').onclick = () => { dial.textContent = num ? '🐧 ne répond pas…' : 'Compose un numéro'; num = ''; };
  },

  mail() {
    const mails = [
      ['Gnou', 'Re: GNU/Tux', 'On en a déjà parlé, c\'est GNU/Tux. Bisous.'],
      ['Nuit de l\'Info', 'Le sujet est en ligne !', 'Bonne nuit de code à toute l\'équipe 🌙 N\'oubliez pas de dormir (un peu).'],
      ['Poissonnerie', 'Votre commande de hareng', 'Vos 400 harengs seront livrés demain à 8 h sur la banquise.'],
      ['MySpace', 'Nouveau commentaire !', 'Petit Démon a commenté votre profil : « cousin !!! »'],
    ];
    const list = () => {
      appBody.innerHTML = '<ul class="list">' + mails.map(([f, s], i) => `<li data-i="${i}"><span><b>${f}</b><br><small>${s}</small></span><small>›</small></li>`).join('') + '</ul>';
      appBody.querySelectorAll('[data-i]').forEach(li => li.onclick = () => {
        const [f, s, b] = mails[li.dataset.i];
        appBody.innerHTML = `<div style="padding:12px"><small>De :</small> <b>${esc(f)}</b><h3 style="margin:8px 0">${esc(s)}</h3><p>${esc(b)}</p><p><a href="#" id="backMail">‹ Boîte de réception</a></p></div>`;
        document.getElementById('backMail').onclick = e => { e.preventDefault(); list(); };
      });
    };
    list();
  },

  web() {
    appBody.innerHTML = `<div style="padding:6px;background:linear-gradient(#e6e8eb,#bcc2c9);border-bottom:1px solid #888">
        <div style="background:#fff;border:1px solid #888;border-radius:6px;padding:4px 8px;font-size:13px;color:#555">http://banquise.local/</div></div>
      <div style="padding:14px"><h2 style="margin:0 0 10px">🐧 Signets</h2>
      <ul class="list" style="border:1px solid #ccc;border-radius:8px">
        <li data-go="../index.html"><span>🖤 2006 — MySpace de Tux</span><small>›</small></li>
        <li><span>🧊 banquise.local</span><small>›</small></li>
        <li><span>🐟 hareng-express.fr</span><small>›</small></li></ul></div>`;
    appBody.querySelector('[data-go]').onclick = e => location.href = e.currentTarget.dataset.go;
  },

  music() {
    const songs = [['Nuit Polaire', 'Les Manchots', 214], ['Glisse sur la glace', 'Tux & Gnou', 187], ['Kernel Panic (remix)', 'Petit Démon', 241], ['Le Hareng', 'Banquise FM', 162]];
    let playing = -1, t = 0;
    appBody.innerHTML = `<ul class="list" id="songs">${songs.map(([n, a, d], i) =>
      `<li data-i="${i}"><span><b>${n}</b><br><small>${a}</small></span><small>${Math.floor(d / 60)}:${pad(d % 60)}</small></li>`).join('')}</ul>
      <div id="now" style="position:sticky;bottom:0;padding:10px;background:linear-gradient(#444,#111);color:#fff;font-size:13px">Touchez un morceau ▶</div>`;
    const now = document.getElementById('now');
    const draw = () => {
      if (playing < 0) return;
      const [n, a, d] = songs[playing];
      t = Math.min(t + 1, d);
      now.innerHTML = `▶ <b>${n}</b> — ${a}<div style="height:5px;background:#555;border-radius:3px;margin-top:6px"><div style="height:100%;width:${t / d * 100}%;background:linear-gradient(#ffc36b,#ec6d0c);border-radius:3px"></div></div>`;
    };
    appBody.querySelectorAll('[data-i]').forEach(li => li.onclick = () => { playing = +li.dataset.i; t = 0; draw(); });
    every(draw, 1000);
  },
};

// =====================================================================
//  Zip : l'appli MySpace (la vraie page 1) se ferme dans son icône / s'ouvre depuis elle
// =====================================================================
const EASE_CLOSE = 'cubic-bezier(.55,0,.35,1)', EASE_OPEN = 'cubic-bezier(.3,.6,.25,1)';
function iconTarget() {
  const r = document.querySelector('[data-app="myspace"] .icon').getBoundingClientRect();
  const sx = r.width / innerWidth, sy = r.height / innerHeight;
  return {
    t: `translate(${r.left}px, ${r.top}px) scale(${sx}, ${sy})`,
    radius: `${12 / sx}px / ${12 / sy}px`,
  };
}
function makeZip(scroll) {
  const z = document.createElement('div');
  z.className = 'zip';
  z.innerHTML = `<iframe src="../index.html?embed=1&sy=${scroll}" tabindex="-1" aria-hidden="true"></iframe>`;
  document.body.appendChild(z);
  return z;
}
function whenLoaded(z, cb) {
  let done = false;
  const go = () => { if (!done) { done = true; setTimeout(cb, 80); } };
  z.querySelector('iframe').addEventListener('load', go);
  setTimeout(go, 1500);
}
function zipClose(scroll) {
  const z = makeZip(scroll);
  zipping = true;
  whenLoaded(z, () => {
    const { t, radius } = iconTarget();
    const anim = z.animate([
      { transform: 'none', borderRadius: '0px', opacity: 1, offset: 0 },
      { opacity: 1, offset: .75 },
      { transform: t, borderRadius: radius, opacity: 0, offset: 1 },
    ], { duration: 480, easing: EASE_CLOSE, fill: 'forwards' });
    anim.onfinish = () => { z.remove(); zipping = false; last = undefined; replay(document.querySelector('[data-app="myspace"] .icon'), 'squish'); };
  });
}
function zipOpen() {
  if (zipping) return;
  zipping = true;
  held.clear();
  const z = makeZip(0);
  const { t, radius } = iconTarget();
  z.style.transform = t; z.style.borderRadius = radius; z.style.opacity = 0;
  whenLoaded(z, () => {
    const anim = z.animate([
      { transform: t, borderRadius: radius, opacity: 0 },
      { opacity: 1, offset: .25 },
      { transform: 'none', borderRadius: '0px', opacity: 1 },
    ], { duration: 460, easing: EASE_OPEN, fill: 'forwards' });
    anim.onfinish = () => { location.href = '../index.html'; };
  });
}
let zipping = false;

function applySettings() {
  tux.style.display = settings.tuxVisible ? '' : 'none';
  screen.style.background = settings.pinkWallpaper ? 'radial-gradient(ellipse at 50% 20%, #ff4fb0, #3a0024 75%)' : '';
}

// =====================================================================
//  TuxDroid : Android de 2008
// =====================================================================
const DROID_YEAR = 2008;
const dscreen = document.getElementById('dscreen');
const DAPPS = [
  { id: 'dphone',  name: 'Téléphone', svg: '<rect x="6" y="4" width="32" height="36" rx="5" fill="#d8dadd" stroke="#8a8d92"/><path d="M15 10c-1.5-.6-3 .2-3.8 1.5-2 4 0 9.6 4.4 14s10 6.4 14 4.4c1.3-.8 2.1-2.3 1.5-3.8l-2.3-3c-.7-1-2-1.2-3-.6l-1.9 1.3c-2-1-4.2-3.2-5.2-5.2l1.3-1.9c.6-1 .4-2.3-.6-3z" fill="#2f9b1e"/>' },
  { id: 'dsms',    name: 'SMS',       svg: '<path d="M22 6C12 6 5 12 5 19.5c0 4 2.2 7.5 5.8 9.8L9 37l8.5-4.6c1.4.3 2.9.5 4.5.5 10 0 17-6 17-13.5S32 6 22 6z" fill="#9be15d" stroke="#4f8f1f" stroke-width="1.5"/><circle cx="16" cy="18" r="2" fill="#2d5d10"/><circle cx="28" cy="18" r="2" fill="#2d5d10"/><path d="M15 23q7 6 14 0" stroke="#2d5d10" stroke-width="2" fill="none" stroke-linecap="round"/>' },
  { id: 'dweb',    name: 'Navigateur', svg: '<circle cx="22" cy="22" r="17" fill="#3d8ef0" stroke="#164d9e" stroke-width="2"/><path d="M12 14c5 1 6 5 10 5s4 6 1 8-3 7-6 7M28 8c-1 4 3 5 6 6M31 26c3 0 5 3 4 6" stroke="#7fdc5a" stroke-width="4" fill="none" stroke-linecap="round"/>' },
  { id: 'dbtc',    name: 'Bitcoin',   svg: '<circle cx="22" cy="22" r="18" fill="#f7931a" stroke="#b4650a" stroke-width="1.5"/><circle cx="22" cy="22" r="14.5" fill="none" stroke="#ffc46b" stroke-width="1"/><g transform="rotate(14 22 22)"><path d="M17 12h7.5a5 5 0 0 1 0 10H17zM17 22h8.5a5 5 0 0 1 0 10H17z" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M17 10v24M20 8v4M24 8v4M20 32v4M24 32v4" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></g>' },
  { id: 'dmarket', name: 'Boutique',  svg: '<path d="M8 14h28l-3 25H11z" fill="#ff9a1f" stroke="#b85d00" stroke-width="1.5"/><path d="M15 16v-4a7 7 0 0 1 14 0v4" stroke="#7a4a10" stroke-width="2.5" fill="none"/><path d="M8 14h28v4H8z" fill="#ffd08a"/>' },
  { id: 'dmusic',  name: 'Musique',   svg: '<circle cx="22" cy="22" r="17" fill="url(#cd)" stroke="#777"/><defs><radialGradient id="cd"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#cfe8ff"/><stop offset=".75" stop-color="#ffd1f0"/><stop offset="1" stop-color="#b8c2cc"/></radialGradient></defs><circle cx="22" cy="22" r="5" fill="#666"/><circle cx="22" cy="22" r="2" fill="#000"/>' },
  { id: 'dcam',    name: 'Appareil',  svg: '<rect x="4" y="12" width="36" height="24" rx="4" fill="#4a4d52" stroke="#222"/><rect x="14" y="8" width="14" height="6" rx="2" fill="#6a6d72"/><circle cx="22" cy="24" r="8" fill="#111" stroke="#aaa" stroke-width="2"/><circle cx="22" cy="24" r="4" fill="#3d73b8"/><circle cx="34" cy="16" r="2" fill="#f5d33a"/>' },
  { id: 'dset',    name: 'Réglages',  svg: '<path d="M30 6a8 8 0 0 0-8.5 10.6L7 31a3.5 3.5 0 0 0 5 5l14.4-14.5A8 8 0 0 0 37 13l-5 5-4.5-1-1-4.5 5-5A8 8 0 0 0 30 6z" fill="#c9ccd1" stroke="#6a6d72" stroke-width="1.5"/>' },
];
document.getElementById('dGrid').innerHTML = DAPPS.map(a => `<div class="d-app" data-dapp="${a.id}">
  <div class="d-ic"><svg viewBox="0 0 44 44" width="44" height="44" aria-hidden="true">${a.svg}</svg></div>
  <span class="d-label">${a.name.split(' ').map(w => `<span class="w">${w}</span>`).join(' ')}</span></div>`).join('');

// clavier physique
const KB_ROWS = [
  [['q','1'],['w','2'],['e','3'],['r','4'],['t','5'],['y','6'],['u','7'],['i','8'],['o','9'],['p','0']],
  [['a','@'],['s','#'],['d','$'],['f','%'],['g','&'],['h','*'],['j','('],['k',')'],['l','!'],['backspace','','⌫','wide']],
  [['shift','','⇧','wide'],['z'],['x'],['c'],['v'],['b'],['n'],['m'],[',',';'],['enter','','↵','wide']],
  [['alt','','alt','wide'],['sym','','sym','wide'],[' ','','','space'],['arrowleft','','◀'],['arrowup','','▲'],['arrowdown','','▼'],['arrowright','','▶']],
];
document.getElementById('kb').innerHTML = KB_ROWS.map(r => `<div class="kb-row">${r.map(([k, sup = '', label, cls = '']) =>
  `<div class="key ${cls}" data-key="${k}">${label ?? k.toUpperCase()}${sup ? `<sup>${sup}</sup>` : ''}</div>`).join('')}</div>`).join('');
const kbKeys = new Map([...document.querySelectorAll('.key')].map(k => [k.dataset.key, k]));
addEventListener('keydown', e => kbKeys.get(e.key.toLowerCase())?.classList.add('down'));
addEventListener('keyup', e => kbKeys.get(e.key.toLowerCase())?.classList.remove('down'));
addEventListener('blur', () => kbKeys.forEach(k => k.classList.remove('down')));

function droidDate() { const d = new Date(); d.setFullYear(DROID_YEAR); return d; }
const JOURS_COURT = ['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'];
function tickDroid() {
  const d = droidDate();
  document.getElementById('dTime').textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  document.getElementById('dDate').textContent = `${JOURS_COURT[d.getDay()]} ${d.getDate()} ${MOIS_COURT[d.getMonth()]} 2008`;
  const s = d.getSeconds(), m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60;
  const f = document.querySelector('.d-face');
  f.querySelector('.h').style.transform = `rotate(${h * 30}deg)`;
  f.querySelector('.m').style.transform = `rotate(${m * 6}deg)`;
  f.querySelector('.sec').style.transform = `rotate(${s * 6}deg)`;
}
setInterval(tickDroid, 1000); tickDroid();

// --- applis Android ---
const dApp = document.getElementById('dApp'), dBody = document.getElementById('dBody'), dTitle = document.getElementById('dTitle');
let droidApp = null, droidTimers = [];
function openDroid(id, from) {
  const a = DAPPS.find(q => q.id === id) || { name: 'Toutes les applis', svg: '' };
  if (from) {
    const r = from.getBoundingClientRect(), s = dscreen.getBoundingClientRect(), k = s.width / 400;
    dApp.style.transformOrigin = `${(r.left + r.width / 2 - s.left) / k}px ${(r.top + r.height / 2 - s.top) / k - 18}px`;
  }
  droidApp = id;
  dTitle.innerHTML = `<svg width="18" height="18" viewBox="0 0 44 44">${a.svg}</svg>${a.name}`;
  dBody.innerHTML = ''; dBody.scrollTop = 0;
  DROID_RENDER[id]();
  dApp.classList.add('open');
  held.clear();
}
function closeDroid() {
  if (!droidApp) return;
  droidTimers.forEach(clearInterval); droidTimers = [];
  dApp.classList.remove('open');
  droidApp = null;
  last = undefined;
}
document.querySelectorAll('.d-app').forEach(el => el.addEventListener('click', () => openDroid(el.dataset.dapp, el)));
document.getElementById('dTray').addEventListener('click', e => openDroid('drawer', e.currentTarget));
document.querySelectorAll('[data-hw]').forEach(b => b.addEventListener('click', () => {
  if (b.dataset.hw === 'call') { if (droidApp !== 'dphone') { closeDroid(); openDroid('dphone'); } }
  else closeDroid();
}));

const DROID_RENDER = {
  dbtc() {
    dBody.innerHTML = `<div style="height:100%;display:grid;place-items:center;align-content:center;gap:8px;background:radial-gradient(#3a2400,#000);color:#ffb54a;font:13px Arial">
      <svg width="64" height="64" viewBox="0 0 44 44">${DAPPS.find(a => a.id === 'dbtc').svg}</svg>
      <b style="font-size:16px;color:#fff">Bitcoin · 31 oct. 2008</b>
      <span id="btcMsg">Téléchargement de bitcoin.pdf…</span>
      <div style="width:220px;height:8px;background:#333;border-radius:4px;overflow:hidden"><div id="btcBar" style="height:100%;width:0;background:linear-gradient(#ffc46b,#f7931a);transition:width 1.1s linear"></div></div></div>`;
    requestAnimationFrame(() => requestAnimationFrame(() => { document.getElementById('btcBar').style.width = '100%'; }));
    setTimeout(() => { document.getElementById('btcMsg').textContent = 'Ouverture du white paper…'; }, 800);
    setTimeout(() => { Transition.go('2009-bitcoin.html', 'zoom', { x: innerWidth / 2, y: innerHeight / 2 }); }, 1250);
  },
  drawer() {
    dBody.innerHTML = `<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:10px 0;padding:10px;background:linear-gradient(#222,#111);min-height:100%">${
      DAPPS.map(a => `<div class="d-app" data-go="${a.id}"><div class="d-ic"><svg viewBox="0 0 44 44" width="44" height="44">${a.svg}</svg></div><span class="d-label">${a.name}</span></div>`).join('')}</div>`;
    dBody.querySelectorAll('[data-go]').forEach(el => el.onclick = () => openDroid(el.dataset.go));
  },
  dphone() {
    let num = '';
    dBody.innerHTML = `<div style="display:flex;height:100%">
      <div style="flex:1;display:grid;place-items:center;background:linear-gradient(#333,#111)"><div id="dDial" style="font-size:24px;letter-spacing:2px;min-height:30px"></div><button class="d-btn" id="dCall" style="background:linear-gradient(#8fe06a,#3c9a1c);color:#fff">☎ Appeler</button></div>
      <div style="width:200px;display:grid;grid-template-columns:repeat(3,1fr);gap:3px;padding:6px;background:#000">${
        '123456789*0#'.split('').map(k => `<button data-k="${k}" style="border:1px solid #444;border-radius:4px;background:linear-gradient(#5a5c60,#2a2b2e);color:#fff;font:bold 18px Arial">${k}</button>`).join('')}</div></div>`;
    const dial = document.getElementById('dDial');
    dBody.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { num = (num + b.dataset.k).slice(-12); dial.textContent = num; });
    document.getElementById('dCall').onclick = () => { dial.textContent = num ? 'Tux est occupé 🐧' : 'Numéro ?'; num = ''; };
  },
  dsms() {
    const threads = [['Gnou', 'on se retrouve sur la banquise ?', '23:10'], ['Petit Démon', 'cousin, t\'as un iPhone ET un Android ??', '22:47'], ['Nuit de l\'Info', 'Le sujet 2008 est en ligne !', '18:00']];
    dBody.innerHTML = '<ul class="d-list">' + threads.map(([n, t, h]) => `<li><svg width="30" height="30" viewBox="0 0 44 44">${DAPPS[1].svg}</svg><span style="flex:1"><b>${n}</b><small>${t}</small></span><small>${h}</small></li>`).join('') + '</ul>';
  },
  dweb() {
    dBody.innerHTML = `<div style="padding:6px;background:#ddd"><div style="background:#fff;border:1px solid #888;border-radius:3px;padding:3px 6px;color:#555;font-size:12px">http://banquise.local/</div></div>
      <ul class="d-list"><li data-go="../index.html"><b>🖤 MySpace de Tux</b><small style="margin-left:auto">2006</small></li>
      <li data-go="2007-iphone.html"><b>📱 TuxPhone</b><small style="margin-left:auto">2007</small></li>
      <li data-go="2009-bitcoin.html"><b>📄 bitcoin.pdf — Satoshi Nakamoto</b><small style="margin-left:auto">2009</small></li>
      <li><b>🐟 hareng-express.fr</b></li></ul>`;
    dBody.querySelectorAll('[data-go]').forEach(li => li.onclick = () => location.href = li.dataset.go);
  },
  dmaps() {
    dBody.innerHTML = `<div style="height:100%;position:relative;background:
      linear-gradient(90deg,transparent 40%,#fff 40% 43%,transparent 43%),linear-gradient(transparent 55%,#ffd75a 55% 58%,transparent 58%),
      repeating-linear-gradient(90deg,#e8e4d8 0 46px,#dcd6c6 46px 48px),#e8e4d8">
      <div style="position:absolute;left:5%;top:8%;width:30%;height:35%;background:#a9d3f0;border-radius:40%"></div>
      <div style="position:absolute;left:41%;top:57%;transform:translate(-50%,-100%);background:#fff;color:#000;border-radius:4px;padding:3px 7px;font-size:11px;font-weight:bold;box-shadow:0 2px 4px #0007">🐧 Banquise · 2008</div></div>`;
  },
  dmarket() {
    const apps = [['Tux Racer', 'Jeux', '★★★★★'], ['Hareng Tracker', 'Outils', '★★★★☆'], ['Glisse Météo', 'Météo', '★★★☆☆'], ['Banquise FM', 'Musique', '★★★★☆']];
    dBody.innerHTML = '<ul class="d-list">' + apps.map(([n, c, r], i) => `<li><svg width="30" height="30" viewBox="0 0 44 44">${DAPPS[4].svg}</svg><span style="flex:1"><b>${n}</b><small>${c} · <span style="color:#f5c518">${r}</span></small></span><button class="d-btn" data-i="${i}">Installer</button></li>`).join('') + '</ul>';
    dBody.querySelectorAll('[data-i]').forEach(b => b.onclick = e => { e.stopPropagation(); b.textContent = 'Installée ✓'; b.disabled = true; });
  },
  dmusic() {
    const songs = [['Nuit Polaire', 'Les Manchots'], ['Kernel Panic (remix)', 'Petit Démon'], ['Le Hareng', 'Banquise FM']];
    dBody.innerHTML = '<ul class="d-list">' + songs.map(([n, a], i) => `<li data-i="${i}"><svg width="30" height="30" viewBox="0 0 44 44">${DAPPS[5].svg}</svg><span><b>${n}</b><small>${a}</small></span></li>`).join('') + '</ul><div id="dNow" style="padding:8px 10px;color:#ffb64a;font-size:12px"></div>';
    dBody.querySelectorAll('[data-i]').forEach(li => li.onclick = () => { document.getElementById('dNow').textContent = '▶ Lecture : ' + songs[li.dataset.i][0]; });
  },
  dcam() {
    dBody.innerHTML = `<div style="display:flex;height:100%"><div id="dVf" style="flex:1;display:grid;place-items:center;font-size:70px;background:radial-gradient(#4f6f80,#0b1218)">🐧</div>
      <div style="width:70px;display:grid;place-items:center;background:linear-gradient(90deg,#333,#111)"><button id="dShoot" style="width:50px;height:50px;border-radius:50%;border:2px solid #888;background:radial-gradient(#eee,#888);font-size:20px">📷</button></div></div>`;
    document.getElementById('dShoot').onclick = () => {
      const vf = document.getElementById('dVf');
      vf.animate([{ filter: 'brightness(4)' }, { filter: 'none' }], 300);
      vf.textContent = ['🐧','🦭','🐟','⛄','🧊'][Math.floor(Math.random() * 5)];
    };
  },
  dset() {
    const opts = [['doubleJump', 'Double saut de Tux'], ['tuxVisible', 'Tux visible'], ['pinkWallpaper', 'Fond rose goth (iPhone)']];
    dBody.innerHTML = '<ul class="d-list">' + opts.map(([k, l]) => `<li data-k="${k}"><span style="flex:1">${l}</span><input type="checkbox" ${settings[k] ? 'checked' : ''} style="width:20px;height:20px;accent-color:#7cd44a;pointer-events:none"></li>`).join('') +
      '<li><span style="flex:1">Version</span><small>TuxDroid 1.0 (2008)</small></li></ul>';
    dBody.querySelectorAll('[data-k]').forEach(li => li.onclick = () => {
      const k = li.dataset.k; settings[k] = !settings[k]; li.querySelector('input').checked = settings[k]; applySettings();
    });
  },
};

// =====================================================================
//  Tux jouable : il vit dans le « monde » des deux téléphones
// =====================================================================
const SIZE = 48;
const HB = { l: 14, r: 34, top: 7, feet: 43 };
const GRAVITY = 1900, JUMP = 640, AIR_JUMP = 600, SPEED = 150;
const world = document.getElementById('world');
const tux = document.getElementById('tux');
const sprite = tux.querySelector('.sprite');
const shadow = tux.querySelector('.shadow');

// position d'un élément dans un repère (par défaut l'écran de l'iPhone), sans tenir compte des transformations
function localRect(el, root = screen) {
  let l = 0, t = 0, n = el;
  while (n && n !== root) { l += n.offsetLeft; t += n.offsetTop; n = n.offsetParent; }
  return { l, t, r: l + el.offsetWidth, b: t + el.offsetHeight };
}
const wr = el => localRect(el, world);

let platforms = [], words = [], walls = [], ceilings = [], ios, droid, respawnPoint;
function measure() {
  ios = wr(screen);
  droid = wr(dscreen);
  const iphoneBody = wr(document.querySelector('.phone'));
  const droidBody = wr(document.querySelector('.droid-body'));
  const dockTop = wr(document.querySelector('.dock')).t;
  platforms = [
    ...[...screen.querySelectorAll('.icon')].map(el => ({ el, app: el.parentElement.dataset.app, phone: 'ios', ...wr(el) })),
    ...[...dscreen.querySelectorAll('.d-grid .d-ic')].map(el => ({ el, app: el.parentElement.dataset.dapp, phone: 'droid', ...wr(el), t: wr(el).t + 2 })),
    ...['dClock', 'dSearch', 'dTray'].map(id => { const el = document.getElementById(id); return { el, app: id === 'dTray' ? 'drawer' : null, phone: 'droid', ...wr(el) }; }),
    // sols : celui de l'iPhone dépasse à droite sur la coque, celui de l'Android dépasse à gauche
    { el: null, floor: true, l: ios.l, r: iphoneBody.r + 6, t: ios.b - 2, b: ios.b },
    { el: null, floor: true, l: droidBody.l - 4, r: droid.r, t: droid.b - 2, b: droid.b },
  ];
  // murs : chaque écran est fermé, sauf l'ouverture en bas qui mène à l'autre téléphone
  walls = [
    { x: ios.l, t: ios.t, b: ios.b },
    { x: ios.r, t: ios.t, b: dockTop },
    { x: droid.l, t: droid.t, b: droid.b - 58 },
    { x: droid.r, t: droid.t, b: droid.b },
  ];
  ceilings = [
    { y: ios.t + 20, l: ios.l, r: ios.r },
    { y: droid.t + 18, l: droid.l, r: droid.r },
  ];
  words = [...world.querySelectorAll('.label .w, .d-grid .d-label .w')].map(el => {
    const old = words.find(w => w.el === el);
    return old && old.kicked ? old : { el, ...wr(el), kicked: false, touching: false, returnAt: 0 };
  });
  const ms = platforms.find(p => p.app === 'myspace');
  respawnPoint = { x: (ms.l + ms.r) / 2 - SIZE / 2, y: ms.t - HB.feet - 30 };
}

// --- touches ---
const KEYMAP = { q: 'left', a: 'left', arrowleft: 'left', d: 'right', arrowright: 'right', ' ': 'jump', z: 'jump', w: 'jump', arrowup: 'jump', s: 'down', arrowdown: 'down', e: 'open', enter: 'open' };
const held = new Set();
let jumpQueued = false, dropQueued = false, openQueued = false;
addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeApp(); closeDroid(); return; }
  if (currentApp || droidApp || e.target.matches('input, textarea')) return;
  const k = KEYMAP[e.key.toLowerCase()];
  if (!k || e.ctrlKey || e.metaKey || e.altKey) return;
  e.preventDefault();
  if (!held.has(k)) { if (k === 'jump') jumpQueued = true; if (k === 'down') dropQueued = true; if (k === 'open') openQueued = true; }
  held.add(k);
});
addEventListener('keyup', e => { const k = KEYMAP[e.key.toLowerCase()]; if (k) held.delete(k); });
addEventListener('blur', () => held.clear());

// --- effets ---
function replay(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
function particles(px, py, n, chars) {
  for (let i = 0; i < n; i++) {
    const p = document.createElement('span');
    p.className = 'particle';
    p.textContent = chars[Math.floor(Math.random() * chars.length)];
    p.style.left = px + (Math.random() * 16 - 8) + 'px';
    p.style.top = py + 'px';
    p.style.setProperty('--px', (Math.random() * 30 - 15) + 'px');
    p.style.zIndex = 51;
    world.appendChild(p);
    setTimeout(() => p.remove(), 700);
  }
}

// --- état ---
let x, y, vx = 0, vy = 0, ground = null, facing = 'right', airJumps = 0;
let ignored = null, dropUntil = 0, anim = 0, landTimer = 0, lastBonk = new Map(), last;
function spawn() { x = respawnPoint.x; y = respawnPoint.y; vx = vy = 0; ground = null; }

function step(ts) {
  const dt = last === undefined ? 0 : Math.min((ts - last) / 1000, 1 / 30);
  last = ts;
  const paused = currentApp || droidApp || zipping || !settings.tuxVisible;
  tux.style.visibility = (currentApp || droidApp) ? 'hidden' : '';
  if (paused) { jumpQueued = dropQueued = openQueued = false; requestAnimationFrame(step); return; }
  const now = performance.now();

  const dir = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0);
  vx = dir * SPEED;
  if (dir) facing = dir > 0 ? 'right' : 'left';

  if (jumpQueued) {
    if (ground) { vy = -JUMP; ground = null; airJumps = settings.doubleJump ? 1 : 0; }
    else if (airJumps > 0) { vy = -AIR_JUMP; airJumps--; particles(x + SIZE / 2, y + HB.feet, 3, '✦'); }
  }
  if (dropQueued && ground && ground.el) { ignored = ground; dropUntil = now + 220; ground = null; vy = 40; }
  if (openQueued && ground && ground.app) {
    const g = ground;
    replay(g.el, 'squish');
    if (g.phone === 'ios') setTimeout(() => openApp(g.app, g.el.parentElement), 120);
    else setTimeout(() => openDroid(g.app, g.el), 120);
  }
  jumpQueued = dropQueued = openQueued = false;

  const prevFeet = y + HB.feet, prevHead = y + HB.top, prevL = x + HB.l, prevR = x + HB.r;
  x += vx * dt;
  // murs
  const top = y + HB.top, bot = y + HB.feet;
  for (const w of walls) {
    if (bot <= w.t || top >= w.b) continue;
    if (prevR <= w.x && x + HB.r > w.x) x = w.x - HB.r;
    else if (prevL >= w.x && x + HB.l < w.x) x = w.x - HB.l;
  }
  x = Math.min(Math.max(x, -HB.l), world.offsetWidth - HB.r);

  if (ground && (x + HB.r < ground.l || x + HB.l > ground.r)) ground = null;
  if (ground) y = ground.t - HB.feet;
  else {
    vy += GRAVITY * dt;
    y += vy * dt;
    const feet = y + HB.feet, head = y + HB.top, hl = x + HB.l, hr = x + HB.r;
    if (vy >= 0) {
      let best = null;
      for (const p of platforms) {
        if (p === ignored && now < dropUntil) continue;
        if (hr <= p.l || hl >= p.r) continue;
        if (prevFeet <= p.t + 1 && feet >= p.t && (!best || p.t < best.t)) best = p;
      }
      if (best) {
        if (best.el && vy > 250) replay(best.el, 'squish');
        if (vy > 500) particles(x + SIZE / 2, best.t - 4, 2, '✦');
        y = best.t - HB.feet; vy = 0; ground = best; landTimer = 100;
      }
    } else {
      for (const p of platforms) {
        if (!p.el || hr <= p.l || hl >= p.r) continue;
        if (prevHead >= p.b && head < p.b && now - (lastBonk.get(p.el) || 0) > 300) {
          lastBonk.set(p.el, now); replay(p.el, 'jiggle'); particles(x + SIZE / 2, p.b - 2, 4, '★✦♪');
        }
      }
      for (const c of ceilings) {
        if (hr <= c.l || hl >= c.r) continue;
        if (prevHead >= c.y && head < c.y) { y = c.y - HB.top; vy = 0; }
      }
    }
  }
  // tombé dans le vide : retour sur l'iPhone
  if (y > world.offsetHeight + 60) { spawn(); particles(x + SIZE / 2, y + 20, 5, '✦★'); }

  // étiquettes percutées (un mot reste éjecté tant que Tux le touche)
  const bl = x + HB.l - 1, br = x + HB.r + 1, bt = y + HB.top, bb = y + HB.feet - 3;
  for (const w of words) {
    const touching = !(w.r < bl || w.l > br || w.b < bt || w.t > bb);
    if (touching && !w.kicked && !w.touching) {
      const push = vx !== 0 ? Math.sign(vx) : (w.l + w.r) / 2 < x + SIZE / 2 ? -1 : 1;
      w.el.style.setProperty('--dx', push * (14 + Math.random() * 20) + 'px');
      w.el.style.setProperty('--dy', -(10 + Math.random() * 18) + 'px');
      w.el.style.setProperty('--r', push * (90 + Math.random() * 270) + 'deg');
      w.el.classList.add('kicked'); w.kicked = true;
    }
    if (w.kicked) {
      if (touching) w.returnAt = 0;
      else if (!w.returnAt) w.returnAt = now + 600;
      else if (now >= w.returnAt) { w.el.classList.remove('kicked'); w.kicked = false; w.returnAt = 0; }
    }
    w.touching = touching;
  }

  draw(dt);
  requestAnimationFrame(step);
}

const IDLE = [300, 160, 90, 160, 240, 460], IDLE_TOTAL = IDLE.reduce((a, b) => a + b, 0);
let drawn = '';
function idleFrame(t) { let r = t % IDLE_TOTAL; for (let i = 0; i < IDLE.length; i++) { if (r < IDLE[i]) return i; r -= IDLE[i]; } return 0; }
function draw(dt) {
  anim += dt * 1000; landTimer = Math.max(0, landTimer - dt * 1000);
  let row, col, flip = false;
  if (!ground) {
    if (vy < 0) { row = 3; col = vy < -450 ? 2 : vy < -250 ? 3 : vy < -80 ? 4 : 5; }
    else { row = 4; col = vy < 120 ? 0 : vy < 300 ? 1 : vy < 500 ? 2 : 3; }
    flip = facing === 'left';
  } else if (landTimer > 0) { row = 4; col = 5; flip = facing === 'left'; }
  else if (vx !== 0) { row = facing === 'left' ? 2 : 1; col = Math.floor(anim / 100) % 6; }
  else { row = 0; col = idleFrame(anim); flip = facing === 'left'; }
  tux.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  sprite.style.transform = flip ? 'scaleX(-1)' : '';
  shadow.style.opacity = ground ? '1' : '.4';
  const f = row + '/' + col;
  if (f !== drawn) { drawn = f; sprite.style.backgroundPosition = `${col * 20}% ${row * 25}%`; }
}

measure();
spawn();
const fromMySpace = new URLSearchParams(location.search).get('from') === 'myspace';
if (fromMySpace) {
  const ms = platforms.find(p => p.app === 'myspace');
  x = (ms.l + ms.r) / 2 - SIZE / 2; y = ms.t - HB.feet; ground = ms; facing = 'right';
  const sy = new URLSearchParams(location.search).get('sy') || 0;
  history.replaceState(null, '', location.pathname);
  zipClose(sy);
}
addEventListener('load', measure);
document.fonts?.ready.then(measure);
requestAnimationFrame(step);
