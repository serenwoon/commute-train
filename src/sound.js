// 소리. 녹음한 파일 없이 브라우저가 그 자리에서 만든다. 첫 단추를 누르기 전에는 나지 않고, 마이크를 켠 동안에는 내 소리를 세지 않게 모두 멈춘다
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
function sounds(on) {
  let A = null, out, rail, talk;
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
        if (!A) { A = new (window.AudioContext || window.webkitAudioContext)(); out = A.createGain(); out.gain.value = .8; out.connect(A.destination); rail = bed(210, 'lowpass', .5); talk = bed(620, 'bandpass', .8); }
        if (A.state !== 'running') A.resume();
      } catch { A = null; }
    },
    play(name) {
      if (!A || !me.on || me.hush) return;
      for (const [hz, at, len, v, type, to] of TUNES[name]) {
        const t = A.currentTime + at, o = A.createOscillator(), g = A.createGain();
        o.type = type; o.frequency.setValueAtTime(hz, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + len);
        o.connect(g).connect(out); o.start(t); o.stop(t + len + .02);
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
