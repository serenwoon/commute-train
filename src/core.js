// 규칙만 모은 곳. 화면을 모른다. 사람 수와 구간 시간은 자료 값이고 나머지 숫자는 재미를 맞추는 값이다.
const RULE = {
  secPerMin: 1.5, slowest: 1.0, longest: 70, // 실제 1분을 몇 초로 줄이나. 긴 길은 70초쯤이 되게 더 줄인다
  skim: 0.4,           // 밀리지 않는 구간은 이만큼만 걸린다
  dwellMin: 0.5,       // 역에 서 있는 시간(가정)
  seats: 160,          // 한 칸 정원
  calm: 62, full: 145, // 이 혼잡도부터 밀리기 시작해서, 여기서 가장 세다
  ride: 0.20, door: 1.05,        // 가만히 있을 때 1초에 닫히는 틈(달릴 때, 문 열렸을 때)
  hold: 0.52, holdDoor: 0.86,    // 누를 때 버티는 힘
  ease: 0.10,                    // 한산할 때 저절로 돌아오는 틈
  tire: 0.62, rest: 0.60,        // 팔 힘이 빠지고 돌아오는 빠르기
  likes: 3, likeSec: 0.55, reach: 0.55, // 찜은 셋까지, 이만큼 누르고 있어야 하고, 그동안 이만큼 더 밀린다
  look: 2.4,           // 방 하나를 적어도 이만큼은 보여 준다(초)
  shoves: 3                      // 이만큼 떠밀리면 못 내린다
};
const people = (c, cap = RULE.seats) => Math.round(cap * c / 100);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const LOOK = { sec: 6, slow: 1.2, top: 1.3, least: .21, door: .36 }; // 보기만 할 때: 역 사이를 지나는 데 쓰는 시간(초)의 합, 첫 역에서 문이 열려 있는 시간, 가장 붐비는 구간을 보여 주는 시간, 한 구간의 가장 짧은 시간, 그 가운데 문이 열려 있는 몫
function newRide(route, slot, look) {
  const legs = route.seg.map(s => ({ line: s[0], from: s[1], to: s[2], min: s[3] / 60, load: s[4 + slot], key: s[7], cap: s[0] === '9' ? 154 : RULE.seats, /* 9호선은 여섯 칸에 922명이 100% */ swap: false }));
  legs.forEach((l, i) => { l.swap = i > 0 && legs[i - 1].key !== l.key; l.skim = l.load < RULE.calm; });
  const eff = legs.reduce((a, l) => a + l.min * (l.skim ? RULE.skim : 1), 0), top = legs.reduce((n, l, i) => l.load > legs[n].load ? i : n, 0), spm = clamp(RULE.longest / eff, RULE.slowest, RULE.secPerMin);
  if (look) legs.forEach((l, i) => {
    l.sec = Math.max(Math.min(LOOK.least, 7 / legs.length), Math.min(.9, LOOK.sec / eff * l.min * (l.skim ? RULE.skim : 1)));
    l.hold = i === top ? LOOK.top : 0;
  });
  return { spm, legs, i: 0, phase: 'door', t: 0, gap: 0.8, arm: 1, spent: false, shoved: 0, safe: 0, read: 0, like: 0, liked: [], done: null, slot, look: !!look };
}
// 문이 열려 있는 동안(door) 다음 구간의 사람이 타고, 그다음 달린다(ride). 갈아탈 때는 swap.
const phaseLen = s => {
  const l = s.legs[s.i];
  if (s.look) return s.phase === 'swap' ? .9 : s.phase === 'door' ? (s.i ? l.sec * LOOK.door : LOOK.slow) : Math.max(l.hold, l.sec * (1 - LOOK.door));
  if (s.phase === 'swap') return 1.6;
  if (s.phase === 'door') return s.i === 0 ? 1.1 : RULE.dwellMin * s.spm * (l.skim ? 0.6 : 1);
  return Math.max(0.35, (l.min - RULE.dwellMin) * s.spm * (l.skim ? RULE.skim : 1));
};
const ROOMS = 6, roomAt = s => Math.max(1, Math.min(ROOMS, Math.ceil(s.read * ROOMS))) - 1;
// press: 두 손 1, 한 손 0.5. like: 하트를 누르고 있나
function step(s, press, dt, like) {
  if (s.done) return s;
  const k = roomAt(s); if (!like) s.let = false;
  const liking = !!like && !s.let && s.phase !== 'swap' && s.liked.length < RULE.likes && !s.liked.includes(k);
  if (like) press = Math.min(press, 0.5); // 하트를 누르려면 한 손을 떼야 한다
  s.like = liking ? s.like + dt / RULE.likeSec : 0; s.liking = liking;
  if (s.like >= 1) { s.liked.push(k); s.like = 0; s.let = true; s.got = true; }
  const l = s.legs[s.i], f = clamp((l.load - RULE.calm) / (RULE.full - RULE.calm), 0, 1);
  if (s.spent && !press && s.arm > 0.25) s.spent = false; // 힘이 다 빠지면 손을 떼야 다시 버틴다
  const on = press > 0 && !s.spent && s.phase !== 'swap' ? press : 0;
  s.holding = on;
  s.arm = clamp(s.arm + (on ? -RULE.tire * on * (0.45 + 0.55 * f) : press ? 0 : RULE.rest) * dt, 0, 1);
  if (s.arm === 0) s.spent = true;
  const door = s.phase === 'door';
  if (s.phase === 'swap') s.gap = clamp(s.gap + 0.5 * dt, 0, 0.85);
  else {
    const squeeze = ((door ? RULE.door : RULE.ride) + (liking ? RULE.reach : 0)) * f, push = on * (door ? RULE.holdDoor : RULE.hold);
    s.gap = clamp(s.gap + (push - squeeze + RULE.ease * (1 - f)) * dt, 0, 1);
    s.safe = Math.max(0, s.safe - dt);
    if (s.gap === 0 && !s.safe) {
      s.shoved++;
      s.gap = 0.34;
      s.safe = 1;
      s.event = 'shove';
      s.like = 0;
      s.let = true;
      if (s.shoved >= RULE.shoves) { s.done = 'missed'; return s; }
    }
  }
  if (s.gap > 0.5 && !liking) s.read = Math.min(1, s.read + dt / Math.max(total(s) * 0.62, ROOMS * RULE.look));
  return on1(s, dt);
}
// 시간을 보내고, 다 되면 다음 역으로
function on1(s, dt) {
  s.t += dt;
  const len = phaseLen(s);
  if (s.t >= len) {
    s.t -= len;
    if (s.phase === 'swap') s.phase = 'door';
    else if (s.phase === 'door') s.phase = 'ride';
    else if (s.i === s.legs.length - 1) s.done = 'arrived';
    else { s.i++; s.phase = s.legs[s.i].swap ? 'swap' : 'door'; }
  }
  return s;
}
// 보기만 할 때: 틈은 붐비는 만큼만 남는다
function glide(s, dt) {
  if (s.done) return s;
  const free = 1 - clamp((s.legs[s.i].load - RULE.calm) / (RULE.full - RULE.calm), 0, 1);
  s.gap += ((s.phase === 'swap' ? .85 : free) - s.gap) * Math.min(1, dt * 5);
  return on1(s, dt);
}
const total = s => s.sum || (s.sum = s.legs.reduce((a, l) => a + l.min * s.spm * (l.skim ? RULE.skim : 1), 0));
