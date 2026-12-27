import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NET, ID } from '../scripts/lib/engine.mjs';
const engine = new Function('NET', readFileSync('src/net.js', 'utf8') + readFileSync('src/core.js', 'utf8') + ';return { makeRoute, tally, newRide, glide };')(NET);
// 다음 주에 어떤 동네가 나와도 되게 모든 역에서 본다
const site = JSON.parse(readFileSync('site.json')), homes = NET.st.filter(x => x.length > 1).map(x => x[0]);
const run = (a, b) => { const r = engine.makeRoute(ID.get(a), ID.get(b)), s = engine.newRide(r, 1, true); let t = 0, top = 0, low = 1; const peak = r.seg.indexOf(engine.tally(r, 1).top); while (!s.done && t < 60) { if (s.i === peak && s.phase === 'ride') top += 1 / 60; engine.glide(s, 1 / 60); low = Math.min(low, s.gap); t += 1 / 60; } return { t, top, low, done: s.done }; };

test('보기만 하는 열차는 어느 길이든 13초 안에 도착하고, 가장 붐비는 구간은 1초 넘게 보여 준다', () => {
  for (const o of site.offices) for (const h of homes) { const b = o.name || o; if (h === b) continue; const x = run(h, b); assert.equal(x.done, 'arrived', h + b); assert.ok(x.t < 13, `${h} ${b} ${x.t.toFixed(1)}초`); assert.ok(x.top >= 1, `${h} ${b} ${x.top.toFixed(2)}초`); }
});
test('보기만 하는 열차는 아무것도 누르지 않아도 놓치지 않고, 붐비는 길에서는 틈이 없어진다', () => {
  assert.ok(run('가양', '강남').low < .1); assert.ok(run('구의', '마곡').low > .3);
});
