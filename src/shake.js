// 흔들기 찬스. 5일에 한 번, 방을 고르기 전에 그날 나온 방들의 열차를 흔들어 본다. 화면을 모르는 규칙만 둔다
// 가장 붐빌 때 한 칸에 탄 사람이 정원의 몇 %인지에 따라 움직임을 셋으로 나눈다
const SHAKE = [
  { k: 0, word: '우르르', title: '우르르 움직여요!', line: '가장 붐빌 때도 정원을 넘지 않아요.' },
  { k: 1, word: '조금씩', title: '조금씩 움직여요!', line: '가장 붐빌 때 정원보다 조금 더 타요.' },
  { k: 2, word: '꿈쩍 안 함', title: '꿈쩍도 안 해요!', line: '가장 붐빌 때 정원보다 30% 넘게 더 타요.' },
];
// cm는 게임 안에서 사람들이 움직이는 거리다. 잰 값이 아니라 혼잡도로 정한 값이라, 얼마나 세게 흔들었는지와 상관없이 같다
const shakeOf = peak => {
  const p = Math.round(peak), cm = p <= 100 ? 28 + (100 - p) * .5 : p <= 130 ? 28 - (p - 100) * .6 : 10 - (p - 130) * .18;
  return { ...SHAKE[p <= 100 ? 0 : p <= 130 ? 1 : 2], cm: Math.max(1, Math.round(cm)) };
};
// day: 찬스를 쓴 날(-1이면 아직), now: 오늘, rooms: 예산으로 고를 수 있는 방의 수. 쓴 날에는 다시 열어 볼 수 있다
const canShake = (day, now, rooms) => rooms > 1 && (day < 0 || day === now);
const movedOf = v => `사람들이 ${v.k === 2 ? '겨우 ' : ''}${v.cm}cm 움직였어요.`;
// 흔들어 본 방들의 반응이 모두 같았나. 그런 날에는 알게 된 것이 없으므로 찬스를 쓰지 않은 것으로 친다
const sameAll = l => new Set(l.map(v => v.k)).size < 2 && Math.max(...l.map(v => v.cm)) - Math.min(...l.map(v => v.cm)) < 10;
// 가장 붐빌 때의 혼잡도(%)들 → 반응이 벌어진 정도. 2면 우르르 움직이는 방과 꿈쩍도 안 하는 방이 함께 있다
const spreadOf = peaks => { const k = peaks.map(p => shakeOf(p).k); return Math.max(...k) - Math.min(...k); };
// 휴대폰의 움직임이나 손가락 밀기를 흔들림으로 바꾼다. 좌우로 번갈아 세 번 흔들리면 열린다
function shaker() {
  let slow = null, target = 0, side = 0;
  return {
    push: 0, turns: 0,
    get open() { return this.turns >= 3; },
    // 돌려주는 값은 좌우로 빨라진 정도(m/s²). 움직임을 읽을 수 없는 기기면 null
    feel(e) {
      const a = e.acceleration, g = e.accelerationIncludingGravity;
      let x = a ? a.x : null;
      if (!Number.isFinite(x)) {
        // 중력이 섞인 값만 주는 기기: 천천히 변하는 부분을 빼고 쓴다
        x = g ? g.x : null;
        if (!Number.isFinite(x)) return null;
        slow = slow === null ? x : slow + (x - slow) * .08;
        x -= slow;
      }
      // 손떨림은 세지 않는다. 휴대폰이 오른쪽으로 빨라지면 사람은 왼쪽으로 쏠린다
      if (Math.abs(x) > 1.6) target = Math.max(-1.3, Math.min(1.3, -x / 9));
      return x;
    },
    pull(v) { target = Math.max(-1.3, Math.min(1.3, v)); },
    step(dt) {
      this.push += (target - this.push) * Math.min(1, dt * 16);
      target *= Math.pow(.0006, dt);
      const d = Math.sign(this.push);
      if (Math.abs(this.push) > .25 && d !== side) { side = d; this.turns++; }
    },
  };
}
// 열차를 미는 손. 마우스는 열차 위에서 움직이기만 해도 되고, 손가락은 대고 있는 동안만 센다
function swing() {
  let at = null;
  return {
    held: false,
    down(x) { at = x; this.held = true; },
    up() { at = null; this.held = false; },
    leave() { if (!this.held) at = null; },
    move(type, x) {
      if (type !== 'mouse' && !this.held) return 0;
      const d = at === null ? 0 : x - at;
      at = x;
      return Math.abs(d) > 1 ? d / 9 : 0;
    },
  };
}
// 쏠리는 힘. 옆 사람과 붙어 있을수록 서로 받쳐 주어 덜 움직인다. M: 1m의 화면 길이, R: 사람 반지름
function pushCrowd(crowd, push, dt, M, R) {
  const near = (R * 2.25) ** 2, force = Math.max(-1, Math.min(1, push)) * M * 7.4 * dt;
  for (const p of crowd) {
    let n = 0;
    for (const q of crowd) if (q !== p && (q.x - p.x) ** 2 + (q.y - p.y) ** 2 < near) n++;
    const own = .8 + (p.k * .618 % 1) * .4; // 사람마다 조금씩 다르게 쏠린다
    p.vx = (p.vx || 0) + (force * own / (1 + n * n * .55) - (p.vx || 0)) * Math.min(1, dt * (9 + p.k % 5));
    p.x += p.vx;
  }
}
