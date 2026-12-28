// 내 컴퓨터의 크롬을 창 없이 띄워 화면을 찍거나 잰다. 설치할 것은 없다. 공유 그림(og.mjs)과 휴대폰 점검(phone.mjs)이 함께 쓴다
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

export async function openChrome(port) {
  const server = spawn(process.execPath, [new URL('../serve.mjs', import.meta.url).pathname, port], { stdio: 'ignore' });
  const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--hide-scrollbars', '--no-first-run', '--user-data-dir=' + mkdtempSync(tmpdir() + '/og-'), 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const close = () => { chrome.kill(); server.kill(); };
  const root = await new Promise((ok, no) => {
    let t = '';
    chrome.stderr.on('data', d => { t += d; const m = t.match(/ws:\/\/([^/]+)/); if (m) ok(m[1]); });
    setTimeout(() => no(new Error('크롬이 뜨지 않았습니다')), 15000).unref();
  }).catch(e => { close(); throw e; });
  const tab = async size => {
    const page = await (await fetch(`http://${root}/json/new?about:blank`, { method: 'PUT' })).json(), ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise(r => ws.addEventListener('open', r));
    let id = 0;
    const wait = new Map(), errors = [];
    ws.addEventListener('message', e => {
      const m = JSON.parse(e.data);
      if (m.id) { wait.get(m.id)(m); wait.delete(m.id); } else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description);
    });
    const send = (method, params = {}) => new Promise((ok, no) => {
      const i = ++id;
      wait.set(i, m => m.error ? no(new Error(method + ' ' + m.error.message)) : ok(m.result));
      ws.send(JSON.stringify({ id: i, method, params }));
    });
    const run = async x => {
      const r = await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    };
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Emulation.setFocusEmulationEnabled', { enabled: true });
    await send('Emulation.setDeviceMetricsOverride', size);
    return { send, run, errors };
  };
  return { tab, close };
}
