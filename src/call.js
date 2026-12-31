// 「내릴게요!」 첫 장면. 소리의 크기만 재고, 무슨 말인지는 알아듣지 않는다. 소리를 저장하거나 보내는 코드는 없다
// 내릴 때까지 말하는 횟수. 회사 역에 도착할 때 한 칸에 탄 사람이 정원의 몇 %인지로 정한 게임 규칙이고, 잰 값이 아니다
const callsOf = pct => 1 + Math.max(0, Math.ceil((Math.round(pct) - 80) / 15));
// k번째 말한 뒤 문까지 간 비율. 마지막에는 문밖으로 나간다
const stepOut = (k, all) => k >= all ? 1.35 : k / all * .72;
const callWord = (k, all) => k >= all ? `${k === 1 ? '한 번에' : `${k}번 만에`} 내렸어요!` : k === 1 ? '꿈쩍도 안 해요!' : k === all - 1 ? '거의 다 왔어요!' : '조금 비켜 줬어요!';
// 소리의 크기(0~1)를 받아 말 한 번을 센다. 주변 소음보다 뚜렷하게 큰 소리가 0.12초 넘게 이어져야 하고, 「내릴게요」 한 마디를 두 번으로 세지 않는다
function caller() {
  let floor = .01, loud = 0, rest = 0, held = false, hush = 0;
  return {
    level: 0,
    feel(v, dt) {
      const bar = Math.max(.03, floor * 3);
      this.level = Math.min(1, v / (bar * 4));
      rest = Math.max(0, rest - dt);
      if (v < bar * .6) { hush += dt; floor += (v - floor) * Math.min(1, dt * 2); if (hush > .18) { held = false; loud = 0; } } else hush = 0;
      // 계속 시끄러운 곳에서는 기준이 천천히 올라간다
      if (v >= bar * .6) floor += (v - floor) * Math.min(1, dt * .12);
      loud = v > bar ? loud + dt : Math.max(0, loud - dt * 2);
      if (held || rest || loud < .12) return false;
      held = true; rest = .7; loud = 0;
      return true;
    },
  };
}
// 말하면 둘레 사람들이 잠깐 나를 돌아본다. far: 돌아보는 거리(px)
function lookBack(crowd, me, far) {
  for (const p of crowd) if (Math.hypot(p.x - me.x, p.y - me.y) < far) { if (p.a1 === undefined) p.a1 = p.a; p.look = .9; }
}
function turnHeads(crowd, me, dt) {
  for (const p of crowd) {
    if (p.a1 === undefined) continue;
    p.look -= dt;
    const want = p.look > 0 ? Math.atan2(me.y - p.y, me.x - p.x) + Math.PI / 2 : p.a1, d = Math.atan2(Math.sin(want - p.a), Math.cos(want - p.a));
    p.a += d * Math.min(1, dt * 11);
    if (p.look <= 0 && Math.abs(d) < .02) { p.a = p.a1; delete p.a1; }
  }
}
