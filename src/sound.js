// 소리. 「내릴게요!」 목소리(AI 음성 합성)만 파일이고, 나머지는 브라우저가 그 자리에서 만든다. 첫 단추를 누르기 전에는 나지 않고, 마이크를 켠 동안에는 내 소리를 세지 않게 모두 멈춘다
// 한 칸에 탄 사람이 많을수록 웅성거림이 커진다. pct: 정원의 몇 %인지
const murmurOf = pct => Math.max(0, Math.min(1, (pct - 30) / 120));
// [소리의 높이(Hz), 시작(초), 길이(초), 크기, 모양, 끝 높이]
const TUNES = {
  // 문이 열릴 때
  door: [[784, 0, .32, .3, 'sine'], [659, .2, .5, .3, 'sine']],
  // 밀어도 꿈쩍 안 할 때
  stuck: [[150, 0, .16, .9, 'triangle', 62], [95, .03, .14, .5, 'sine', 50]],
  // 조금 움직일 때
  budge: [[180, 0, .1, .6, 'triangle', 110], [240, .09, .12, .4, 'triangle', 160]],
  // 내렸을 때
  out: [[523, 0, .14, .28, 'triangle'], [659, .1, .14, .28, 'triangle'], [784, .2, .36, .32, 'triangle']],
  // 숫자가 올라갈 때와 다 올라갔을 때
  tick: [[1150, 0, .03, .1, 'square']],
  sum: [[392, 0, .5, .35, 'triangle'], [587, .02, .6, .28, 'triangle']],
  // 전단지를 고를 때, 도장을 찍을 때
  slip: [[620, 0, .05, .25, 'triangle', 380]],
  stamp: [[130, 0, .2, 1, 'triangle', 48], [900, 0, .03, .16, 'square', 300]],
};
// 방을 고르고 결과를 볼 때 작게 나오는 멜로디. 이 게임을 위해 새로 지었다. [음(0은 쉼), 박]을 이어 적고, 한 마디는 네 박이다
const SONG = { beat: 60 / 74, lead: [
  69, 1.5, 72, .5, 69, 1, 67, 1, 67, 1.5, 64, .5, 60, 2, 65, 1, 67, .5, 69, 1.5, 74, 1, 72, 3, 0, 1,
  70, 1.5, 69, .5, 67, 1, 65, 1, 69, 1, 72, 1, 65, 2, 67, 1, 69, .5, 70, 1.5, 69, 1, 67, 3, 0, 1,
  69, 1.5, 72, .5, 69, 1, 67, 1, 67, 1.5, 64, .5, 60, 2, 65, 1, 67, .5, 69, 1.5, 74, 1, 76, 1, 72, 2, 0, 1,
  70, 1.5, 69, .5, 67, 1, 65, 1, 69, 1, 72, 1, 65, 2, 70, 1, 69, .5, 67, 1.5, 64, 1, 65, 3, 0, 1,
], low: [[41, 57, 60], [40, 55, 60], [38, 53, 57], [36, 52, 55], [46, 50, 53], [45, 53, 57], [43, 50, 58], [36, 52, 58], [41, 57, 60], [40, 55, 60], [38, 53, 57], [36, 52, 55], [46, 50, 53], [45, 53, 57], [43, 50, 58], [41, 53, 57]] };
// 적어 둔 멜로디를 [시작 박, 음, 길이(박), 크기]의 목록으로 편다
function notesOf({ lead, low }) {
  const l = []; let at = 0;
  for (let i = 0; i < lead.length; i += 2) { if (lead[i]) l.push([at, lead[i], lead[i + 1], .2]); at += lead[i + 1]; }
  low.forEach(([a, b, c], i) => [a, b, c, b].forEach((n, k) => l.push([i * 4 + k, n, k ? 1 : 2, k ? .05 : .11])));
  return { notes: l.sort((x, y) => x[0] - y[0]), beats: at };
}
function sounds(on, voice) {
  let A = null, out, rail, talk, tune, said = [], files, song = notesOf(SONG), next = 0, from = 0, want = 0;
  // 목소리 파일은 미리 받아 두고, 첫 단추를 누를 때 푼다. 받지 못해도 다른 소리는 난다
  const load = () => files ||= (voice || []).map(u => fetch(u).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null));
  if (on) load();
  const note = (hz, t, len, v, type, to, bus) => {
    const o = A.createOscillator(), g = A.createGain();
    o.type = type; o.frequency.setValueAtTime(hz, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + len);
    o.connect(g).connect(bus); o.start(t); o.stop(t + len + .02);
  };
  const bed = (freq, type, q) => {
    const n = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(), b = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), d = b.getChannelData(0);
    for (let i = 0, v = 0; i < d.length; i++) { v = (v + .04 * (Math.random() * 2 - 1)) / 1.02; d[i] = v * 6 * Math.min(1, i / 2000, (d.length - i) / 2000); }
    n.buffer = b; n.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0;
    n.connect(f).connect(g).connect(out); n.start();
    return g.gain;
  };
  const me = {
    on, hush: false,
    // 누른 순간에만 부른다. 브라우저는 누르기 전에 소리를 내지 못하게 한다
    wake() {
      if (!me.on || me.hush) return;
      try {
        if (!A) { A = new (window.AudioContext || window.webkitAudioContext)(); out = A.createGain(); out.gain.value = .8; out.connect(A.destination); rail = bed(210, 'lowpass', .5); talk = bed(620, 'bandpass', .8); tune = A.createGain(); tune.gain.value = 0; tune.connect(out); said = load().map(p => p.then(b => b && A.decodeAudioData(b)).catch(() => null)); }
        if (A.state !== 'running') A.resume();
      } catch { A = null; }
    },
    play(name, wait = 0) {
      if (!A || !me.on || me.hush) return;
      for (const [hz, at, len, v, type, to] of TUNES[name]) note(hz, A.currentTime + wait + at, len, v, type, to, out);
    },
    // 「내릴게요!」. 여러 번 말할수록 조금 크고 높아진다. k: 몇 번째 말인지
    say(k) {
      if (!A || !said.length || !me.on || me.hush) return;
      const at = A.currentTime;
      said[(k - 1) % said.length].then(b => {
        if (!b || A.currentTime - at > .4) return;
        const n = A.createBufferSource(), g = A.createGain();
        n.buffer = b; n.playbackRate.value = 1 + Math.min(4, k - 1) * .025; g.gain.value = .7 + Math.min(4, k - 1) * .1;
        n.connect(g).connect(out); n.start();
      });
    },
    // 멜로디. 켜져 있는 동안 0.4초 앞까지의 음만 미리 맡긴다. 오래 멈췄다 오면 처음부터 한다
    music(on) {
      if (!A) return;
      const k = on && me.on && !me.hush ? 1 : 0, now = A.currentTime;
      if (k !== want) { want = k; tune.gain.setTargetAtTime(k * .5, now, k ? .5 : .25); if (k) { next = 0; from = now + .2; } }
      while (k && from + song.notes[next][0] * SONG.beat < now + .4) {
        const [at, n, len, v] = song.notes[next], t = Math.max(now, from + at * SONG.beat), hz = 440 * 2 ** ((n - 69) / 12), s = Math.max(.9, len * SONG.beat * 1.5);
        note(hz, t, s, v, 'triangle', 0, tune); note(hz * 2, t, s * .5, v * .25, 'sine', 0, tune);
        if (++next === song.notes.length) { next = 0; from += song.beats * SONG.beat; }
      }
    },
    // 달리는 소리와 웅성거림. run: 0 또는 1, pct: 혼잡도
    air(run, pct) {
      if (!A) return;
      const k = me.on && !me.hush ? 1 : 0;
      rail.setTargetAtTime(k * run * .07, A.currentTime, .25); talk.setTargetAtTime(k * murmurOf(pct) * .07, A.currentTime, .2);
    },
    stop() { if (A) A.suspend(); },
  };
  return me;
}
