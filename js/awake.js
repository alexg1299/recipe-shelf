// Keeps the screen on while a book is open. The browser drops this whenever
// you switch apps, so it is asked for again when you come back.
let want = false, lock = null, asking = false, tell = () => {};

async function ask() {
  if (!want || lock || asking || document.visibilityState !== 'visible') return;
  if (!navigator.wakeLock) return tell('unsupported');
  asking = true;
  try {
    const got = await navigator.wakeLock.request('screen');
    if (!want) { got.release(); return; }
    lock = got;
    got.addEventListener('release', () => { if (lock === got) lock = null; });
    tell('on');
  } catch { tell('refused'); } finally { asking = false; }
}
export function keepAwake(on) {
  want = on;
  if (on) return ask();
  lock?.release(); lock = null;
}
export function onAwakeChange(fn) { tell = fn; }
document.addEventListener('visibilitychange', ask);
// Some phones only allow it after a tap.
document.addEventListener('click', ask);
