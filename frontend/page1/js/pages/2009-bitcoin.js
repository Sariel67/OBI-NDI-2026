/* =====================================================================
   2009 · Bitcoin — résumé du white paper, démo de minage, mini-chaîne,
   et Tux jouable (avec un ascenseur dans la marge de droite).
   ===================================================================== */
'use strict';
// ---------- SHA-256 (synchrone, pour miner vite) ----------
const K = new Uint32Array([0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2]);
const enc = new TextEncoder();
const W = new Uint32Array(64);
function sha256(str) {
  const msg = enc.encode(str), l = msg.length, n = ((l + 9 + 63) >> 6) << 6;
  const buf = new Uint8Array(n); buf.set(msg); buf[l] = 0x80;
  const dv = new DataView(buf.buffer); dv.setUint32(n - 4, l * 8); dv.setUint32(n - 8, Math.floor(l / 0x20000000));
  let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a, h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
  for (let o = 0; o < n; o += 64) {
    for (let i = 0; i < 16; i++) W[i] = dv.getUint32(o + i * 4);
    for (let i = 16; i < 64; i++) {
      const a = W[i - 15], b = W[i - 2];
      const s0 = (a >>> 7 | a << 25) ^ (a >>> 18 | a << 14) ^ (a >>> 3);
      const s1 = (b >>> 17 | b << 15) ^ (b >>> 19 | b << 13) ^ (b >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) | 0;
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let i = 0; i < 64; i++) {
      const S1 = (e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7);
      const t1 = (h + S1 + ((e & f) ^ (~e & g)) + K[i] + W[i]) | 0;
      const S0 = (a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10);
      const t2 = (S0 + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    h0 = (h0 + a) | 0; h1 = (h1 + b) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0; h4 = (h4 + e) | 0; h5 = (h5 + f) | 0; h6 = (h6 + g) | 0; h7 = (h7 + h) | 0;
  }
  return [h0, h1, h2, h3, h4, h5, h6, h7].map(v => (v >>> 0).toString(16).padStart(8, '0')).join('');
}
const showHash = (h, zeros) => h.replace(new RegExp(`^(0{${zeros}})`), '<span class="z">$1</span>');

// ---------- démo de minage ----------
const $ = id => document.getElementById(id);
let mining = false, tuxFrame = 0;
function mine() {
  if (mining) return;
  mining = true;
  const data = $('data').value, zeros = +$('diff').value, target = '0'.repeat(zeros);
  let nonce = 0; const t0 = performance.now();
  const chunk = () => {
    if (!mining) return;
    for (let i = 0; i < 4000; i++, nonce++) {
      const h = sha256(data + nonce);
      if (h.startsWith(target)) {
        mining = false;
        const s = (performance.now() - t0) / 1000;
        $('hash').innerHTML = showHash(h, zeros);
        $('stats').innerHTML = `<b>Bloc trouvé ! 🎉</b> Nonce : <b>${nonce}</b> · Essais : ${(nonce + 1).toLocaleString('fr-FR')} · ${s.toFixed(2)} s · ${Math.round((nonce + 1) / s).toLocaleString('fr-FR')} hash/s`;
        $('tuxm').style.backgroundPosition = '100% 100%';
        return;
      }
      if (i === 3999) $('hash').textContent = h;
    }
    tuxFrame = (tuxFrame + 1) % 6;
    $('tuxm').style.transform = `rotate(${tuxFrame % 2 ? -40 : 15}deg)`;
    $('stats').textContent = `Nonce : ${nonce.toLocaleString('fr-FR')} · Tux cherche un hash qui commence par ${zeros} zéros…`;
    requestAnimationFrame(chunk);
  };
  chunk();
}
$('go').onclick = mine;
$('stop').onclick = () => { mining = false; $('stats').textContent = 'Minage arrêté.'; $('tuxm').style.backgroundPosition = '0 0'; };

// ---------- mini-chaîne (difficulté 3 pour que ce soit rapide) ----------
const DIFF = 3, T = '0'.repeat(DIFF);
const blocks = [
  { data: 'Genèse · 03/01/2009' },
  { data: 'Satoshi → Hal : 10 BTC' },
  { data: 'Tux → Gnou : 1 hareng' },
];
function sealAll() {
  let prev = '0'.repeat(64);
  for (const b of blocks) {
    b.prev = prev; b.nonce = 0;
    while (!(b.hash = sha256(b.prev + b.data + b.nonce)).startsWith(T)) b.nonce++;
    prev = b.hash;
  }
}
function renderChain() {
  let prevOk = true, prev = '0'.repeat(64);
  $('chain').innerHTML = blocks.map((b, i) => {
    const h = sha256(prev + b.data + b.nonce);
    const ok = prevOk && h.startsWith(T) && b.prev === prev;
    prevOk = ok; prev = h;
    return `<div class="cblock ${ok ? '' : 'bad'}"><b>Bloc ${i}</b> <span class="ok">${ok ? '✔ valide' : '✘ invalide'}</span>
      <input data-i="${i}" value="${b.data.replace(/"/g, '&quot;')}">
      <code>nonce : ${b.nonce}</code><code>hash : ${showHash(h, DIFF)}</code></div>`;
  }).join('') + `<button class="tb orange" id="remine" style="align-self:center">⛏ Re-miner la chaîne</button>`;
  $('chain').querySelectorAll('input').forEach(inp => inp.oninput = () => {
    blocks[inp.dataset.i].data = inp.value;
    const pos = inp.selectionStart; renderChain();
    const again = $('chain').querySelector(`input[data-i="${inp.dataset.i}"]`); again.focus(); again.setSelectionRange(pos, pos);
  });
  $('remine').onclick = () => { sealAll(); renderChain(); };
}
sealAll(); renderChain();

// =====================================================================
//  Tux jouable
// =====================================================================
(() => {
  const LINES = ['₿ ?', 'double dépense ? non !', 'hash hash hash', 'je vérifie le bloc', '0000… presque !'];

  // ascenseur : une plateforme qui monte et descend dans la marge grise
  const lift = document.createElement('div'); lift.className = 'lift'; lift.textContent = '▲ ▼';
  const rail = document.createElement('div'); rail.className = 'lift-rail';
  document.body.append(rail, lift);
  const liftP = { el: lift, lift: true, l: 0, r: 0, t: 0, b: 0 };
  let liftRange = { top: 0, bot: 0 }, liftDir = -1, liftWait = 1;

  function placeLift(api) {
    const pr = api.docRect(document.querySelector('.pages')), pa = api.docRect(document.querySelector('.paper'));
    liftP.l = Math.min(pa.r + 6, pr.r - 52); liftP.r = liftP.l + 46;
    liftRange = { top: pa.t + 30, bot: api.bounds.floor };
    if (!liftP.t) liftP.t = liftRange.bot;
    liftP.t = Math.min(Math.max(liftP.t, liftRange.top), liftRange.bot);
    liftP.b = liftP.t + 14;
    rail.style.transform = `translate(${(liftP.l + liftP.r) / 2 - 1}px, ${liftRange.top}px)`;
    rail.style.height = (liftRange.bot - liftRange.top + 14) + 'px';
    lift.style.width = (liftP.r - liftP.l) + 'px';
    return [liftP];
  }

  const game = TuxPlatformer.create({
    world: document.querySelector('.viewer'),
    platforms: '.titlebar, .toolbar, .side a, .side .thumb, .paper, .paper h1, .paper h2, .paper .note, .paper .figure .blk, .timeline li, .headline, .miner, .miner .row, .hash, .cblock',
    textZones: '.paper h1, .paper .author, .paper .meta, .paper h2, .paper p, .paper .note, .timeline li, .side a, .side h4',
    size: 56,
    hitbox: { l: 17, r: 39, top: 9, feet: 51 },
    speed: 220,
    extraPlatforms: placeLift,
    spawn(api) {
      const h = api.docRect(document.querySelector('.paper h1'));
      return { x: h.l + 20, y: h.t - api.HB.feet - 30 };
    },
    onStep(dt, api) {
      const before = liftP.t;
      if (liftWait > 0) liftWait -= dt;
      else {
        liftP.t += liftDir * 230 * dt;
        if (liftP.t <= liftRange.top) { liftP.t = liftRange.top; liftDir = 1; liftWait = 1.5; }
        if (liftP.t >= liftRange.bot) { liftP.t = liftRange.bot; liftDir = -1; liftWait = 1.5; }
      }
      liftP.b = liftP.t + 14;
      lift.style.transform = `translate(${liftP.l}px, ${liftP.t}px)`;
      // si l'ascenseur monte sous les pieds de Tux, il l'emporte
      const feet = api.y + api.HB.feet;
      if (api.ground !== liftP && api.vy >= 0 && liftP.t < before && api.x + api.HB.r > liftP.l && api.x + api.HB.l < liftP.r && feet >= liftP.t && feet <= before + 2) {
        api.ground = liftP; api.vy = 0;
      }
    },
    onAct(ground, api) {
      if (!ground || !ground.el) return;
      const m = ground.el.closest('.miner'), c = ground.el.closest('.cblock, .chain');
      if (m) { document.getElementById('go').click(); api.bubble(api.x, ground.t - 26, 'je mine ! ⛏'); }
      else if (c) { document.getElementById('remine')?.click(); api.bubble(api.x, ground.t - 26, 'chaîne re-minée ⛓'); setTimeout(api.measure, 50); }
      else api.bubble(api.x, ground.t - 26, LINES[Math.floor(Math.random() * LINES.length)]);
    },
    onLand(p, impact, api) {
      if (impact < 250) return;
      if (p.el.matches('.blk, .cblock')) {
        api.replay(p.el, 'bump');
        api.bubble(api.x + 6, p.t - 26, LINES[Math.floor(Math.random() * LINES.length)]);
      } else if (p.el.matches('.miner, .note, .headline')) api.replay(p.el, 'squish');
    },
    onBonk(p, api) {
      api.particles(api.x + api.SIZE / 2, p.b - 4, 5, '₿✦0');
      if (p.el.matches('.blk')) api.bubble(api.x, p.b - 30, 'bloc validé ✔');
    },
  });
  // la mini-chaîne se redessine quand on l'édite : on remesure
  new MutationObserver(() => setTimeout(game.measure, 30)).observe(document.getElementById('chain'), { childList: true });
})();
