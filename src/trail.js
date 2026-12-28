/* 휴대폰의 뒤로 가기. 게임 중에 누르면 사이트를 나가지 않고 첫 화면으로 돌아간다.
   첫 화면을 벗어날 때 방문 기록을 한 칸만 쌓고, 돌아오면 그 칸을 치운다. 시험은 test/phone.test.mjs */
function makeTrail(h, home) {
  let deep = false, want = false, due = false;
  const sync = () => {
    due = false;
    if (want === deep) return;
    deep = want;
    if (deep) h.pushState({ step: 1 }, ''); else h.back();
  };
  h.replaceState({ step: 0 }, '');
  return {
    // 화면이 바뀔 때마다 부른다. 한 번에 여러 번 바뀌면 마지막 화면만 본다
    at(first) { want = !first; if (!due) { due = true; queueMicrotask(sync); } },
    pop(e) {
      // 쪽 안의 링크로 옮긴 때는 state가 비어 있다
      if (!deep || !e.state || e.state.step !== 0) return;
      deep = want = false;
      home();
    },
  };
}
