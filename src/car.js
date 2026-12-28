/* 그림. 한 칸(길이 19.5m, 폭 3.12m) 가운데 문 하나 둘레만 실제 비율로 보여 준다. 문과 의자 폭은 어림이다. */
const CAR = { len: 19.5, wide: 3.12, wall: .1, door: 1.3, bench: .5, seat: .45, seats: 54 };
const cv = $('car'), g = cv.getContext('2d');
let W = 0, H = 0, D = 1, M = 100, R = 20, zone = {}, seats = [], spots = [], crowd = [], leaving = [], kit = null, open = 0, share = .2, base = null, baseLine = '';
const rand = (() => {
  let s = 7;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
})(), pickOf = l => l[(rand() * l.length) | 0];
const COATS = ['#1d1e24', '#262932', '#1d1e24', '#343844', '#22304f', '#1d1e24', '#454a37', '#5f2a35', '#8a8f99', '#d9d2c3', '#6d5743', '#262932'];
const HAIR = ['#15110e', '#1e1611', '#2b1e15', '#15110e', '#4a4643', '#5a3d27'], SKIN = ['#eac6a6', '#dfb391', '#f0d0b2'];
const CAPS = ['#2d3a55', '#7a2f34', '#3a3d42', '#c9bda6', '#4d5a3c'], BAGS = ['#2b2d33', '#4a3a2c', '#39465c', '#5d6157'];
const mix = (h, k) => {
  const t = k < 0 ? 0 : 255, a = Math.abs(k);
  return '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - a) + t * a).toString(16).padStart(2, '0')).join('');
};
const oval = (x, cx, cy, rx, ry, c, a) => {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, rx, ry, a || 0, 0, 7);
  x.fill();
};
const slab = (x, a, b, w, h, r, c) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };

/* 사람 하나. 1이 1cm이고 위쪽을 본다. 겨울 롱패딩을 입어 성별과 나이는 드러나지 않는다 */
function sleeve(x, c, pts, w) {
  const go = () => { x.beginPath(); x.moveTo(...pts[0]); x.quadraticCurveTo(...pts[1], ...pts[2]); };
  x.lineCap = 'round'; x.strokeStyle = mix(c, -.45); x.lineWidth = w + 1.6; go(); x.stroke();
  x.strokeStyle = c; x.lineWidth = w; go(); x.stroke();
  x.strokeStyle = mix(c, .16); x.lineWidth = w * .34; go(); x.stroke();
  x.lineCap = 'butt';
  x.strokeStyle = 'rgba(0,0,0,.3)';
  x.lineWidth = w;
  x.setLineDash([1, 5.4]);
  go();
  x.stroke();
  x.setLineDash([]);
}
const hand = (x, a, b, skin) => { oval(x, a, b, 4.4, 4, mix(skin, -.25)); oval(x, a, b, 3.7, 3.4, skin); };
function torso(x, o) {
  const c = o.coat;
  oval(x, 0, 3, 22.5, 16.5, mix(c, -.5)); oval(x, 0, 2.4, 21.5, 15.5, mix(c, -.28));
  x.save();
  x.beginPath();
  x.moveTo(-24.5, 1);
  x.bezierCurveTo(-24.5, -9, -13, -11.5, 0, -11.5);
  x.bezierCurveTo(13, -11.5, 24.5, -9, 24.5, 1);
  x.bezierCurveTo(24.5, 11, 12, 13.5, 0, 13.5);
  x.bezierCurveTo(-12, 13.5, -24.5, 11, -24.5, 1);
  x.fillStyle = c; x.fill(); x.clip();
  const l = x.createRadialGradient(0, -1, 5, 0, 1, 25);
  l.addColorStop(0, 'rgba(255,255,255,.2)');
  l.addColorStop(.55, 'rgba(255,255,255,.05)');
  l.addColorStop(1, 'rgba(0,0,0,.34)');
  x.fillStyle = l;
  x.fillRect(-26, -14, 52, 30);
  x.lineWidth = .9;
  for (const k of [-1, 1]) for (const q of [12.5, 17, 21]) {
    x.strokeStyle = 'rgba(0,0,0,.24)';
    x.beginPath();
    x.moveTo(k * q, -13);
    x.quadraticCurveTo(k * (q + 3.6), 1, k * (q - 1), 15);
    x.stroke();
    x.strokeStyle = 'rgba(255,255,255,.11)';
    x.beginPath();
    x.moveTo(k * (q + 1.5), -13);
    x.quadraticCurveTo(k * (q + 5.1), 1, k * (q + .5), 15);
    x.stroke();
  }
  x.restore();
}
function head(x, o) {
  const y = o.nod || -1;
  if (o.hat !== 'hood') {
    oval(x, 0, 8, 11.5, 6.5, mix(o.coat, -.3));
    if (o.fur) {
      x.lineCap = 'round';
      x.setLineDash([.1, 1.7]);
      x.strokeStyle = o.fur;
      x.lineWidth = 3.8;
      x.beginPath();
      x.ellipse(0, 6.4, 11.4, 8, 0, .1, 3.04);
      x.stroke();
      x.setLineDash([]);
    }
  }
  if (o.hat === 'hood') {
    oval(x, 0, y + 1.6, 12.4, 12.8, mix(o.coat, -.4));
    oval(x, 0, y + 1.8, 11.4, 11.8, mix(o.coat, .05));
    x.strokeStyle = 'rgba(0,0,0,.3)';
    x.lineWidth = 1;
    x.beginPath();
    x.moveTo(0, y + 13);
    x.lineTo(0, y - 7);
    x.stroke();
    oval(x, 0, y - 9.4, 7.4, 3.2, o.skin);
    x.lineCap = 'round';
    x.setLineDash([.1, 2.8]);
    x.strokeStyle = o.fur || '#cbb48c';
    x.lineWidth = 4.4;
    x.beginPath();
    x.ellipse(0, y - 1.4, 10.4, 9.4, 0, 3.4, 6.03);
    x.stroke();
    x.setLineDash([]);
    return;
  }
  if (o.hat === 'long') { oval(x, 0, y + 8, 9.6, 10.5, mix(o.hair, -.2)); }
  oval(x, -8.3, y + .6, 1.8, 2.8, mix(o.skin, -.12)); oval(x, 8.3, y + .6, 1.8, 2.8, mix(o.skin, -.12));
  oval(x, 0, y - 1, 7.8, 9.6, o.skin); oval(x, 0, y - 10.4, 1.7, 2, mix(o.skin, -.1));
  if (o.hat === 'cap') {
    x.fillStyle = mix(o.cap, -.3);
    x.beginPath();
    x.ellipse(0, y - 7, 8.4, 9, 0, 3.14, 6.29);
    x.fill();
    oval(x, 0, y + .8, 9, 9.4, o.cap);
    x.strokeStyle = 'rgba(0,0,0,.25)';
    x.lineWidth = .8;
    for (let k = 0; k < 6; k++) {
      x.beginPath();
      x.moveTo(0, y + .8);
      x.lineTo(Math.cos(k * 1.047) * 8.8, y + .8 + Math.sin(k * 1.047) * 9.2);
      x.stroke();
    }
    oval(x, 0, y + .8, 1.3, 1.3, mix(o.cap, -.3));
    return;
  }
  if (o.hat === 'beanie') {
    oval(x, 0, y + .4, 9.6, 10.2, mix(o.cap, -.3));
    oval(x, 0, y + .8, 8.6, 9.1, o.cap);
    oval(x, -2.4, y - 1.8, 4.6, 4.2, 'rgba(255,255,255,.12)');
    x.strokeStyle = 'rgba(0,0,0,.13)';
    x.lineWidth = .7;
    for (let k = 0; k < 22; k++) {
      const a = k * .2856;
      x.beginPath();
      x.moveTo(Math.cos(a) * 2.4, y + .8 + Math.sin(a) * 2.6);
      x.lineTo(Math.cos(a) * 9.2, y + .6 + Math.sin(a) * 9.8);
      x.stroke();
    }
    return;
  }
  oval(x, 0, y + 1.2, 8.7, 9.5, o.hair); // 머리카락과 가마
  x.save(); x.beginPath(); x.ellipse(0, y + 1.2, 8.7, 9.5, 0, 0, 7); x.clip(); x.lineWidth = .55;
  for (let k = 0; k < 40; k++) {
    const a = k * .157, w = (k * 7) % 5;
    x.strokeStyle = w < 2 ? 'rgba(255,236,214,.13)' : 'rgba(0,0,0,.2)';
    x.beginPath();
    x.moveTo(.6 + Math.cos(a) * .8, y + 4 + Math.sin(a) * .8);
    x.quadraticCurveTo(Math.cos(a + .12) * 5, y + 3 + Math.sin(a + .12) * 5, Math.cos(a + .2) * 9.4, y + 1.2 + Math.sin(a + .2) * 10.2);
    x.stroke();
  }
  const l = x.createRadialGradient(-2.4, y - 2.4, .6, 0, y + 1, 10);
  l.addColorStop(0, 'rgba(255,244,228,.26)');
  l.addColorStop(.45, 'rgba(255,244,228,.05)');
  l.addColorStop(1, 'rgba(0,0,0,.3)');
  x.fillStyle = l;
  x.fillRect(-10, y - 10, 20, 22);
  x.restore();
  if (o.phones) {
    x.strokeStyle = '#e8e8ea';
    x.lineCap = 'round';
    x.lineWidth = 2.2;
    x.beginPath();
    x.moveTo(-9, y + 1);
    x.quadraticCurveTo(0, y - .6, 9, y + 1);
    x.stroke();
    slab(x, -11.4, y - 3, 4, 8, 2, '#d4d4d8');
    slab(x, 7.4, y - 3, 4, 8, 2, '#d4d4d8');
  }
}
function phone(x, y) {
  slab(x, -4.4, y - 7.6, 8.8, 15.6, 1.8, '#0c0d10');
  slab(x, -3.6, y - 6.7, 7.2, 13.6, 1, '#dbe7f7');
  slab(x, -2.8, y - 5.4, 5.6, 4, .6, '#8fb0d8');
  slab(x, -2.8, y - .4, 5.6, 1.1, .4, '#9aa6b5');
  slab(x, -2.8, y + 1.8, 4, 1.1, .4, '#9aa6b5');
}
function stand(x, o) {
  oval(x, -7, -11, 4.2, 7, '#141519'); oval(x, 7, -11, 4.2, 7, '#141519');
  if (o.pack) {
    slab(x, -13.5, 8, 27, 18, 7, mix(o.pack, -.4));
    slab(x, -12.5, 8, 25, 16.6, 6, o.pack);
    slab(x, -8.5, 16, 17, 6.6, 2.5, mix(o.pack, .13));
  }
  const L = o.pose, sk = o.skin, c = o.coat;
  if (L === 'phone' || L === 'strap') {
    sleeve(x, c, [[-19, 0], [-27, -12], [-6, -21]], 11.5);
    if (L === 'phone') sleeve(x, c, [[19, 0], [27, -12], [6, -21]], 11.5);
    phone(x, -24);
    hand(x, -4.8, -21, sk);
    if (L === 'phone') hand(x, 4.8, -21, sk);
  }
  if (L === 'front') {
    slab(x, -13, -29, 26, 18, 6, mix(o.bag, -.4));
    slab(x, -12, -28.4, 24, 16, 5, o.bag);
    slab(x, -7.5, -26.4, 15, 6, 2, mix(o.bag, .15));
    sleeve(x, c, [[-19, 0], [-29, -12], [-10, -21]], 11.5);
    sleeve(x, c, [[19, 0], [29, -12], [10, -21]], 11.5);
    hand(x, -8, -21, sk);
    hand(x, 8, -21, sk);
  }
  if (L === 'down') {
    sleeve(x, c, [[-19, 0], [-29, 0], [-23, 11]], 11.5);
    sleeve(x, c, [[19, 0], [28, -6], [17, -14]], 11.5);
    hand(x, 15, -15, sk);
  }
  torso(x, o); head(x, o);
  if (L === 'strap') { sleeve(x, c, [[18, -2], [27, -12], [17, -23]], 10.5); hand(x, 16, -25, sk); }
}
function sit(x, o) {
  const t = o.leg; x.lineCap = 'round';
  for (const k of [-1, 1]) {
    oval(x, k * 8, -45, 4.2, 7.4, '#141519');
    oval(x, k * 8, -47, 3, 4, '#2c2e35');
    x.strokeStyle = mix(t, -.4);
    x.lineWidth = 14.4;
    x.beginPath();
    x.moveTo(k * 8, -8);
    x.lineTo(k * 8.4, -33);
    x.stroke();
    x.strokeStyle = t;
    x.lineWidth = 12.6;
    x.beginPath();
    x.moveTo(k * 8, -8);
    x.lineTo(k * 8.4, -33);
    x.stroke();
    x.strokeStyle = 'rgba(255,255,255,.1)';
    x.lineWidth = 4;
    x.beginPath();
    x.moveTo(k * 7, -14);
    x.lineTo(k * 7.4, -32);
    x.stroke();
  }
  slab(x, -17.5, -18, 35, 22, 8, mix(o.coat, -.2));
  if (o.bag) {
    slab(x, -13, -27, 26, 17, 5, mix(o.bag, -.4));
    slab(x, -12, -26, 24, 15, 4, o.bag);
    slab(x, -7, -24, 14, 5, 2, mix(o.bag, .15));
  }
  sleeve(x, o.coat, [[-17, 0], [-24, -11], [-6, -17]], 11); sleeve(x, o.coat, [[17, 0], [24, -11], [6, -17]], 11);
  if (o.phone) phone(x, -20); hand(x, -4.8, -17.5, o.skin); hand(x, 4.8, -17.5, o.skin);
  x.save(); x.scale(.9, 1); torso(x, o); x.restore(); head(x, { ...o, nod: -3.5 });
}
const looks = () => {
  const hat = pickOf(['', '', '', 'long', 'long', 'hood', 'beanie', 'cap', '']);
  return { coat: pickOf(COATS), hair: pickOf(HAIR), skin: pickOf(SKIN), cap: pickOf(CAPS), hat, fur: rand() < .28 ? pickOf(['#cbb48c', '#a8937a', '#8d8578']) : '', phones: !hat && rand() < .28 };
};
function stamp(draw, o, half) { // 미리 그려 둔 사람
  const c = document.createElement('canvas'), n = Math.ceil(half * 2 * M / 100 * D);
  c.width = c.height = n;
  const x = c.getContext('2d');
  x.scale(n / (half * 2), n / (half * 2));
  x.translate(half, half);
  draw(x, o);
  return c;
}

/* 자리 */
const Y = m => zone.y + m * M; // 문 가운데에서 m미터
function layout() {
  const b = $('stage').getBoundingClientRect(); if (!b.width || !b.height) return;
  W = b.width; H = b.height; D = Math.min(3, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D;
  M = (W - 16) / CAR.wide; R = M * .205;
  const edge = 8 + CAR.wall * M;
  zone = { y: H / 2, h: CAR.door * M, l: edge, r: W - edge, bl: edge + CAR.bench * M, br: W - edge - CAR.bench * M };
  zone.t = zone.y - zone.h / 2;
  zone.b = zone.y + zone.h / 2;
  seats = []; let k = 0;
  for (const side of [-1, 1]) for (const dir of [-1, 1]) for (let i = 0; i < 7; i++) {
    const y = zone.y + dir * (zone.h / 2 + M * (.06 + CAR.seat * (i + .5)));
    if (y < -M * .3 || y > H + M * .3) continue;
    seats.push({ x: side < 0 ? zone.l + M * .19 : zone.r - M * .19, y, side, pink: side < 0 && dir > 0 && i === 0, t: (k++ * .618 + .3) % 1, v: (k * 5) % 12 });
  }
  // 서는 자리: 통로와 문간. 보이는 넓이만큼만 사람을 세운다
  const aisle = CAR.wide - 2 * (CAR.wall + CAR.bench), nook = 2 * CAR.bench * CAR.door, pad = .5;
  share = ((H / M + pad * 2) * aisle + nook) / (CAR.len * aisle + 4 * nook);
  spots = [];
  for (let i = 1; spots.length < 110 && i < 2000; i++) {
    const x = zone.l + R * .7 + ((i * .7548776662) % 1) * (zone.r - zone.l - R * 1.4), y = -pad * M + ((i * .569840291) % 1) * (H + 2 * pad * M), door = y > zone.t + R * .5 && y < zone.b - R * .5;
    if (door || (x > zone.bl + R * .5 && x < zone.br - R * .5)) spots.push([x, y, door]);
  }
  const poses = ['phone', 'phone', 'strap', 'down', 'front', 'phone', 'strap', 'down'];
  kit = { stand: Array.from({ length: 32 }, (_, i) => {
    const o = looks(), pose = poses[i % 8];
    return { pose, im: stamp(stand, { ...o, pose, bag: pickOf(BAGS), pack: pose !== 'front' && rand() < .22 ? pickOf(BAGS) : '' }, 38) };
  }),
    sit: Array.from({ length: 12 }, (_, i) => stamp(sit, { ...looks(), leg: pickOf(['#23252c', '#2f3b52', '#3a3a3d', '#50483f']), bag: i % 3 === 0 ? pickOf(BAGS) : '', phone: i % 3 !== 0 }, 58)) };
  baseLine = ''; for (const p of crowd) home(p);
}
function home(p) {
  const s = spots[p.k % spots.length]; p.hx = s[0]; p.hy = s[1];
  const nearL = !s[2] && p.hx < zone.bl + M * .42, nearR = !s[2] && p.hx > zone.br - M * .42, turn = (rand() - .5) * .5;
  if (nearL) p.hx = zone.bl + M * .4; if (nearR) p.hx = zone.br - M * .4;
  p.a = (nearL ? -Math.PI / 2 : nearR ? Math.PI / 2 : [Math.PI / 2, Math.PI / 2, 0, Math.PI, -Math.PI / 2][(p.k * 3) % 5]) + turn;
  const want = nearL || nearR ? q => q.pose === 'strap' || q.pose === 'phone' : q => q.pose !== 'strap';
  let v = (p.k * 7) % 32;
  while (!want(kit.stand[v])) v = (v + 1) % 32;
  p.v = v;
}
const wantOf = n => Math.max(0, Math.round((n - CAR.seats) * share));
function board(n, now) {
  const want = wantOf(n);
  if (crowd.length < want) {
    const used = new Set(crowd.map(p => p.k)); let k = 0; while (used.has(k)) k++;
    const p = { k, x: W + rand() * M * .4, y: zone.y + (rand() - .5) * zone.h * .5, in: now };
    home(p);
    if (now) { p.x = p.hx; p.y = p.hy; } crowd.push(p);
    return true;
  }
  if (crowd.length > want) { off(crowd.reduce((a, b) => b.x > a.x ? b : a)); return true; }
  return false;
}
function off(p) { crowd.splice(crowd.indexOf(p), 1); p.a = Math.PI / 2; leaving.push(p); }
// 내가 타기 전부터 타고 있던 사람들
function already(k) {
  const n = Math.round(wantOf(load()) * k);
  let i = 0;
  while (crowd.length < n && i++ < 200) board(load(), true);
  return Math.round(load() * k);
}
// 문이 열리면 문가에 있던 몇 사람이 내리고 그만큼 새로 탄다
function swapSome() {
  for (let i = 0; i < 2 && crowd.length > 8; i++) off(crowd.reduce((a, b) => b.x - Math.abs(b.y - zone.y) > a.x - Math.abs(a.y - zone.y) ? b : a));
}
const me = { x: 0, y: 0, tx: 0 };
const gapR = gap => R * 1.25 + gap * Math.min(M * .84, H * .25, 104);
function crowdStep(gap, dt, sway, shut) {
  const rr = gapR(gap) + R * .75, pull = (1 - Math.pow(.02, dt)) * .8;
  for (const p of crowd) {
    if (shut) p.in = true;
    if (!p.in) {
      p.x -= Math.max(M * 3 * dt, (p.x - p.hx) * pull);
      p.y += (zone.y - p.y) * pull * .3;
      if (p.x < zone.r - R) p.in = true;
    } else { p.x += (p.hx - p.x) * pull + sway; p.y += (p.hy - p.y) * pull; }
  }
  for (let it = 0; it < 4; it++) {
    for (let i = 0; i < crowd.length; i++) for (let j = i + 1; j < crowd.length; j++) {
      const p = crowd[i], z = crowd[j];
      let dx = z.x - p.x, dy = z.y - p.y, d = Math.hypot(dx, dy) || .01, m = R * 1.96 - d;
      if (m > 0) {
        m *= .5 / d;
        dx *= m;
        dy *= m;
        p.x -= dx;
        p.y -= dy;
        z.x += dx;
        z.y += dy;
      }
    }
    for (const p of crowd) {
      const dx = p.x - me.x, dy = p.y - me.y, d = Math.hypot(dx, dy) || .01, q = rr * (dx * lean > 0 ? 1 - .42 * Math.abs(lean * dx / d) : 1);
      if (d < q) { const m = (q - d) / d; p.x += dx * m; p.y += dy * m; }
      if (!p.in) { p.y = clamp(p.y, zone.t + R * .8, zone.b - R * .8); continue; }
      const door = p.y > zone.t + R * .45 && p.y < zone.b - R * .45;
      p.x = clamp(p.x, door ? zone.l + R * 1.1 : zone.bl + R * .45, door ? zone.r - R * 1.1 : zone.br - R * .45);
      p.y = clamp(p.y, -M, H + M);
    }
  }
  for (const p of leaving) {
    const at = Math.abs(p.y - zone.y) < zone.h * .36;
    p.y += (zone.y - p.y) * Math.min(1, 7 * dt);
    p.x += (at ? 4.2 : 1.2) * M * dt;
  }
  leaving = leaving.filter(p => p.x < W + R * 2);
}

/* 바닥, 의자, 칸막이처럼 움직이지 않는 것 */
function room(line) {
  const c = document.createElement('canvas');
  c.width = W * D;
  c.height = H * D;
  const x = c.getContext('2d');
  x.scale(D, D);
  let s = 11;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const z = zone, u = M / 100;
  x.fillStyle = '#b4b8b3'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#c3c6c0'; x.fillRect(z.l, z.t, z.r - z.l, z.h); // 문간 바닥
  for (let i = 0; i < W * H / 26; i++) {
    x.fillStyle = ['rgba(70,78,74,.2)', 'rgba(255,255,255,.3)', 'rgba(90,96,92,.16)'][i % 3];
    x.fillRect(rnd() * W, rnd() * H, 1.3, 1.3);
  }
  x.strokeStyle = 'rgba(80,88,84,.35)';
  x.lineWidth = 1;
  for (const y of [z.t, z.b]) { x.beginPath(); x.moveTo(z.l, y); x.lineTo(z.r, y); x.stroke(); }
  for (const a of [z.l, z.r - 9 * u]) {
    x.fillStyle = '#8d948f';
    x.fillRect(a, z.t, 9 * u, z.h);
    x.fillStyle = 'rgba(255,255,255,.4)';
    for (let y = z.t + 3; y < z.b; y += 5) x.fillRect(a + 1, y, 9 * u - 2, 1.4);
  } // 문턱
  const pink = seats.find(q => q.pink);
  if (pink) {
    slab(x, z.bl - 2, pink.y - 21 * u, 36 * u, 42 * u, 3, '#ee9fbc');
    slab(x, z.bl + 4 * u, pink.y - 15 * u, 25 * u, 30 * u, 3, 'rgba(255,255,255,.28)');
  }
  for (const side of [-1, 1]) {
    const X = side < 0 ? z.l : z.r, w = CAR.bench * M;
    for (const [a, b] of [[-10, z.t], [z.b, H + 10]]) {
      const x0 = side < 0 ? X : X - w;
      x.fillStyle = 'rgba(20,30,25,.28)';
      x.fillRect(side < 0 ? x0 : x0 - 4, a, w + 4, b - a);
      x.fillStyle = '#dfe3e0';
      x.fillRect(x0, a, w, b - a);
    }
    for (const q of seats) if (q.side === side) {
      const c0 = q.pink ? '#ea6f9d' : '#7f8b99', sx = side < 0 ? X + 1 : X - w + 1, sh = CAR.seat * M - 2.4;
      slab(x, sx, q.y - sh / 2, w - 3, sh, 6 * u, mix(c0, -.3));
      slab(x, sx + (side < 0 ? 9 * u : 1.5), q.y - sh / 2 + 1.5, w - 3 - 10.5 * u, sh - 3, 6 * u, c0);
      slab(x, side < 0 ? sx : sx + w - 3 - 9 * u, q.y - sh / 2 + 1, 9 * u, sh - 2, 3 * u, mix(c0, .14)); // 등받이
      const l = x.createRadialGradient(sx + w / 2, q.y, 2, sx + w / 2, q.y, sh * .62);
      l.addColorStop(0, 'rgba(0,0,0,.2)');
      l.addColorStop(1, 'rgba(255,255,255,.06)');
      x.fillStyle = l;
      x.fillRect(sx + 9 * u, q.y - sh / 2 + 2, w - 12 * u - 3, sh - 4);
    }
    // 벽과 창
    const wx = side < 0 ? 8 : z.r, ww = CAR.wall * M;
    for (const [a, b] of [[0, z.t], [z.b, H]]) {
      x.fillStyle = '#eceeec';
      x.fillRect(wx, a, ww, b - a);
      x.fillStyle = '#9fa8a4';
      x.fillRect(side < 0 ? wx : wx + ww - 2.5, a, 2.5, b - a);
      const i = 16 * u;
      x.fillStyle = '#5f7480';
      if (a === 0) x.fillRect(wx + ww * .32, 0, ww * .36, Math.max(0, b - i));
      else x.fillRect(wx + ww * .32, a + i, ww * .36, b - a - i);
    }
  }
  return c;
}
// 의자 끝 칸막이와 봉, 머리 위 손잡이와 선반. 사람보다 위에 있다
function above(swing) {
  const z = zone, u = M / 100;
  for (const side of [-1, 1]) {
    const X = side < 0 ? z.l : z.r, tip = side < 0 ? z.bl : z.br, dir = -side;
    g.fillStyle = 'rgba(236,240,238,.3)';
    const rack = side < 0 ? X : X - 30 * u;
    for (const [a, b] of [[-5, z.t - 3], [z.b + 3, H + 5]]) for (let i = 0; i < 4; i++) g.fillRect(rack + (4 + i * 7) * u, a, 1.6, b - a); // 선반
    for (const y of [z.t - 1, z.b + 1]) {
      g.fillStyle = 'rgba(214,232,236,.62)';
      g.fillRect(Math.min(X, tip), y - 2.6 * u, Math.abs(tip - X), 5.2 * u);
      g.fillStyle = 'rgba(255,255,255,.75)';
      g.fillRect(Math.min(X, tip), y - 2.6 * u, Math.abs(tip - X), 1.2);
      oval(g, tip + 1.5, y + 2.5, 3.6 * u, 3.6 * u, 'rgba(10,25,18,.3)');
      oval(g, tip, y, 3.2 * u, 3.2 * u, '#8e9794');
      oval(g, tip - 1, y - 1, 1.7 * u, 1.7 * u, '#f6f8f7');
    }
    const rx = tip + dir * 9 * u;
    g.fillStyle = 'rgba(30,40,36,.2)';
    g.fillRect(rx + 1.5, 0, 2.6 * u, H);
    g.fillStyle = '#c9d0cd';
    g.fillRect(rx - 1.3 * u, 0, 2.6 * u, H);
    g.fillStyle = 'rgba(255,255,255,.75)';
    g.fillRect(rx - 1 * u, 0, .8 * u, H);
    g.lineWidth = 1.7 * u;
    for (let y = ((zone.y % (31 * u)) + 31 * u) % (31 * u); y < H; y += 31 * u) {
      const sx = rx + dir * (4.5 * u) + swing * u;
      g.strokeStyle = 'rgba(110,118,114,.9)';
      g.beginPath();
      g.moveTo(rx, y);
      g.lineTo(sx, y);
      g.stroke();
      g.strokeStyle = 'rgba(250,250,246,.95)';
      g.beginPath();
      g.ellipse(sx + dir * 2.6 * u, y, 2.3 * u, 4.6 * u, 0, 0, 7);
      g.stroke();
    }
  }
}
function outside(moving, lamp) { // 창밖: 달릴 때는 굴 벽과 등, 설 때는 승강장
  for (const x of [0, W - 8]) {
    const plat = x > 0 && !moving; g.fillStyle = plat ? '#d9dcd6' : '#171c1a'; g.fillRect(x, 0, 8, H);
    if (plat) { g.fillStyle = '#f0c419'; g.fillRect(x + 4, 0, 4, H); } else if (moving) {
      g.fillStyle = 'rgba(255,238,190,.85)';
      const gap = M * 2.4;
      for (let y = ((lamp * M * 5) % gap) - gap; y < H; y += gap) g.fillRect(x + (x ? 1 : 4), y, 3, M * .34);
    }
  }
}
function doorsAt(side, o) { // 문 두 짝이 벽 속으로 미끄러진다
  const u = M / 100, w = CAR.wall * M, x = side < 0 ? 8 : zone.r, half = zone.h / 2, s = half * .94 * o;
  g.save();
  g.beginPath();
  g.rect(x, zone.t, w, zone.h);
  g.clip();
  g.fillStyle = side > 0 ? '#d9dcd6' : '#171c1a';
  g.fillRect(x, zone.t, w, zone.h);
  for (const [y0, k] of [[zone.t - s, 1], [zone.y + s, -1]]) {
    g.fillStyle = '#c7cdca';
    g.fillRect(x + w * .22, y0, w * .56, half);
    g.fillStyle = '#5f7480';
    g.fillRect(x + w * .36, y0 + half * .2, w * .28, half * .6);
    g.fillStyle = '#1b1e1d';
    g.fillRect(x + w * .18, k > 0 ? y0 + half - 2.6 * u : y0, w * .64, 2.6 * u);
  }
  g.restore(); g.fillStyle = '#8f9995'; for (const y of [zone.t - 3 * u, zone.b]) g.fillRect(x, y, w, 3 * u);
}
const put = (im, x, y, a, half) => {
  const n = half * 2 * M / 100;
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.drawImage(im, -n / 2, -n / 2, n, n);
  g.restore();
};
const shade = (x, y, k) => {
  const l = M / 100;
  oval(g, x + 1.5 * l, y + 3.5 * l, 25 * l * k, 21 * l * k, 'rgba(14,24,20,.26)');
};
const HIDDEN = [0, 0, 0, 0]; // 흔들기 찬스에서는 휴대폰에 방을 보여 주지 않는다
let elbow = 0, lean = 0, tap = 0; // lean: 손을 뗀 쪽(오른쪽 1)으로 사람이 파고든다. tap: 하트를 누르러 간 손
function draw(s, dt, holding) {
  g.setTransform(D, 0, 0, D, 0, 0);
  const line = getComputedStyle($('game')).getPropertyValue('--line').trim(), moving = s.phase === 'ride', u = M / 100;
  if (line !== baseLine) { base = room(line); baseLine = line; }
  g.drawImage(base, 0, 0, W, H); outside(moving, calmMotion ? 0 : clock);
  open += clamp((s.phase === 'door' ? 1 : 0) - open, -dt * 5, dt * 5); doorsAt(-1, 0); doorsAt(1, open);
  const swing = calmMotion || !moving ? 0 : Math.sin(clock * 3.1) * 1.6, sat = load() / CAR.seats;
  for (const q of seats) if (!q.pink && q.t < sat) put(kit.sit[q.v], q.x, q.y, q.side < 0 ? Math.PI / 2 : -Math.PI / 2, 58);
  // 나와 휴대폰
  const rad = gapR(s.gap), hx = me.x, hy = me.y + rad * .54 * clamp(s.gap * 1.3, 0, 1), k = M / 100 * 1.08, pw = clamp(W * .34, 108, 136), ph = pw * 1.28, py = hy - 17 * k - ph / 2;
  elbow += clamp((holding ? 1 : 0) - elbow, -dt * 8, dt * 8);
  tap += clamp((s.liking ? 1 : 0) - tap, -dt * 9, dt * 9);
  lean += clamp((s.liking ? lift || 1 : 0) - lean, -dt * 7, dt * 7);
  shade(hx, hy, 1.1);
  g.save();
  g.translate(hx, hy);
  g.scale(k, k);
  oval(g, -7, -11, 4.2, 7, '#141519');
  oval(g, 7, -11, 4.2, 7, '#141519');
  g.restore();
  g.fillStyle = 'rgba(14,24,20,.3)'; rr(hx - pw / 2 + 3, py - ph / 2 + 6, pw, ph, 15); g.fill();
  g.fillStyle = '#9aa1a6';
  rr(hx - pw / 2 - 1, py - ph / 2 - 1, pw + 2, ph + 2, 15);
  g.fill();
  g.fillStyle = '#0c0d10';
  rr(hx - pw / 2, py - ph / 2, pw, ph, 14);
  g.fill();
  g.save(); g.fillStyle = '#fff'; rr(hx - pw / 2 + 5, py - ph / 2 + 5, pw - 10, ph - 10, 9); g.fill(); g.clip();
  const x0 = hx - pw / 2 + 11, y0 = py - ph / 2, F = '"Gothic A1","Apple SD Gothic Neo",sans-serif', n = s.look ? 0 : roomAt(s), r = s.rooms[n] || HIDDEN, kept = s.liked.includes(n);
  g.textBaseline = 'top'; g.fillStyle = '#e7e8ea'; g.fillRect(hx - pw / 2, y0, pw, 26);
  g.fillStyle = '#1c1d1f';
  g.font = `700 ${pw < 126 ? 11 : 12}px ${F}`;
  g.fillText('실제 계약된 방', x0, y0 + 10);
  if (!(s.look || s.demo)) {
    g.textAlign = 'right';
    g.fillText(`${n + 1}/6`, hx + pw / 2 - 11, y0 + 10);
    g.textAlign = 'left';
  }
  g.font = `900 ${r[3] > 99 ? 17 : 19}px ${F}`;
  if (r !== HIDDEN) g.fillText(`월 ${comma(r[3])}만`, x0, y0 + 33);
  else { g.textAlign = 'center'; g.font = `400 54px "Black Han Sans",${F}`; g.fillText('?', hx, y0 + ph * .5); g.textAlign = 'left'; }
  if (!(s.look || s.demo)) heartAt(hx + pw / 2 - 33, y0 + 104, 25, kept ? 1 : s.like);
  g.font = `500 13px ${F}`;
  if (r !== HIDDEN) card(r).slice(0, Math.floor((ph - 63) / 15.5)).forEach((t, i) => g.fillText(t, x0, y0 + 56 + i * 15.5));
  if (!(s.look || s.demo)) g.fillStyle = '#ffd21f', g.fillRect(hx - pw / 2 + 5, y0 + ph - 9, (pw - 10) * clamp(s.read * 6 - n, 0, 1), 4);
  g.restore();
  g.save(); g.translate(hx, hy); g.scale(k, k); const px = pw / 2 / k - 1, y1 = -23 - elbow * 2, out = 27 + elbow * 13;
  const up = -17 - (ph - 128) / k; // 하트가 있는 높이
  for (const q of [-1, 1]) {
    const t = q === (lift || 1) ? tap : 0, ax = q * Math.min(px, 41), tx = ax + (px - 15 - ax) * t, ty = y1 + (up - y1) * t;
    sleeve(g, '#ffd21f', [[q * 18, 0], [q * (out + t * 4), -4 - elbow * 6 - t * 9], [tx, ty + t * 6]], 12);
    hand(g, tx, ty - 2 + t * 4, '#eac6a6');
    if (t < .5) oval(g, tx - q * 4, ty - 5, 2.2, 4.4, '#eac6a6', q * -.7);
    else oval(g, tx, ty - 3, 2, 5, '#eac6a6');
  }
  torso(g, { coat: '#ffd21f' }); head(g, { coat: '#ffd21f', hair: '#1e1611', skin: '#eac6a6' }); g.restore();
  // 사람들
  const all = crowd.concat(leaving);
  for (const p of all) shade(p.x, p.y, 1);
  for (const p of all) put(kit.stand[p.v].im, p.x, p.y, p.a + swing * .012, 38);
  above(swing);
}
// 지붕. 흔들기 전에는 칸을 덮고, 흔들면 가운데가 갈라져 양옆으로 열린다. k가 1이면 닫힌 것이다
let lid = null, lidOf = '';
function roofOver(k, push) {
  if (k <= 0) return;
  const key = `${W} ${H} ${baseLine}`, gone = (1 - k * k * (3 - 2 * k)) * (W / 2 + 24), x0 = push * M * .09;
  if (key !== lidOf) { lid = lidPic(baseLine); lidOf = key; }
  for (const q of [-1, 1]) {
    const x = q * gone + x0;
    g.save();
    g.beginPath();
    g.rect(q < 0 ? x - 20 : x + W / 2, 0, W / 2 + 20, H);
    g.clip();
    g.drawImage(lid, x - 20, 0, W + 40, H);
    if (k < 1) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + W / 2 - (q < 0 ? 3 : 0), 0, 3, H); }
    g.restore();
  }
}
function lidPic(line) {
  const c = document.createElement('canvas'), u = M / 100, w = W + 40, y = H / 2;
  c.width = w * D; c.height = H * D;
  const x = c.getContext('2d');
  x.scale(D, D);
  const l = x.createLinearGradient(0, 0, w, 0);
  for (const [a, b] of [[0, '#8f9692'], [.13, '#c3c9c4'], [.5, '#e3e7e3'], [.87, '#c3c9c4'], [1, '#8f9692']]) l.addColorStop(a, b);
  x.fillStyle = l; x.fillRect(0, 0, w, H);
  for (let i = 20 + 16 * u; i < w - 20; i += 15 * u) {
    x.fillStyle = 'rgba(40,52,46,.16)'; x.fillRect(i, 0, 1.4, H);
    x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(i + 1.4, 0, 1.2, H);
  }
  x.fillStyle = line; x.fillRect(20, 0, 11 * u, H); x.fillRect(w - 20 - 11 * u, 0, 11 * u, H);
  // 냉방기 두 대와 가운데 물음표
  for (const q of [-1, 1]) {
    const a = w / 2 - 78 * u, b = y + q * 178 * u - 72 * u;
    slab(x, a + 3, b + 5, 156 * u, 144 * u, 12 * u, 'rgba(20,30,25,.28)');
    slab(x, a, b, 156 * u, 144 * u, 12 * u, '#a9b1ac');
    slab(x, a + 4 * u, b + 4 * u, 148 * u, 136 * u, 9 * u, '#cfd5d0');
    for (const z of [-1, 1]) {
      oval(x, w / 2 + z * 36 * u, y + q * 178 * u, 30 * u, 30 * u, '#5d6762');
      for (let i = 1; i < 5; i++) { x.strokeStyle = '#c3cac5'; x.lineWidth = 1.6; x.beginPath(); x.arc(w / 2 + z * 36 * u, y + q * 178 * u, 6.4 * u * i, 0, 7); x.stroke(); }
    }
  }
  oval(x, w / 2, y, 62 * u, 62 * u, line); oval(x, w / 2, y, 52 * u, 52 * u, '#fff');
  x.fillStyle = '#1c1d1f'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `400 ${74 * u}px "Black Han Sans","Gothic A1",sans-serif`;
  x.fillText('?', w / 2, y + 5 * u);
  return c;
}
const HEART = new Path2D('M12 21C12 21 3.6 15.6 1.8 11 .4 7.2 2.6 3.6 6.2 3.4 8.6 3.2 10.8 4.6 12 6.8 13.2 4.6 15.4 3.2 17.8 3.4 21.4 3.6 23.6 7.2 22.2 11 20.4 15.6 12 21 12 21Z');
function heartAt(x, y, size, k) {
  g.save();
  g.translate(x, y);
  g.scale(size / 24, size / 24);
  g.lineWidth = 2.2;
  g.strokeStyle = k ? '#e5325c' : '#7b8a82';
  g.stroke(HEART);
  if (k) {
    g.beginPath();
    g.rect(0, 22 - 20 * k, 24, 24);
    g.clip();
    g.fillStyle = '#e5325c';
    g.fill(HEART);
  }
  g.restore();
}
function rr(x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
