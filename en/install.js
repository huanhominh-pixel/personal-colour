// Cài ứng dụng lên máy, và báo khi có bản mới. Bản mới chỉ thay khi người dùng bấm, để không mất việc đang làm.
// Câu hướng dẫn đúng với trình duyệt đang dùng. Link mở trong Zalo, Facebook thì phải chuyển sang Chrome mới cài và lưu tệp được.
export function guide(ua, touchPoints = 0) {
  const apple = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touchPoints > 1), android = /Android/.test(ua);
  if (/Zalo|FBAN|FBAV|FB_IAB|Instagram|Line\//i.test(ua)) return { embedded: true, text: `You are viewing this inside a messaging app. Tap the menu in the corner of the screen, choose to open it in ${apple ? 'Safari or Chrome' : 'Chrome'}, then install the app and save reports there.` };
  if (apple) return { embedded: false, text: /CriOS/.test(ua) ? 'In Chrome, tap the Share button in the address bar, then choose Add to Home Screen.' : 'Tap the Share button, then choose Add to Home Screen.' };
  return { embedded: false, text: android ? 'Open Chrome’s three-dot menu, choose Add to Home screen, then choose Install.' : 'In Chrome, click the install icon at the end of the address bar. Or open the three-dot menu, choose Cast, save and share, then choose Install page as app.' };
}
export function setupInstall({ buttons, hint, update }) {
  const inApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const how = guide(navigator.userAgent, navigator.maxTouchPoints), phone = matchMedia('(pointer: coarse)').matches;
  let ask = null;
  const show = (on) => { for (const b of buttons) b.hidden = !on; };
  if (!inApp && phone) show(true);
  if (!inApp && how.embedded) { hint.textContent = how.text; hint.hidden = false; }
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ask = e; show(true); });
  addEventListener('appinstalled', () => { show(false); hint.hidden = true; });
  for (const b of buttons) b.onclick = async () => {
    if (ask) { const e = ask; ask = null; await e.prompt(); if ((await e.userChoice).outcome === 'accepted') show(false); else ask = null; return; }
    if (phone) { location.href = new URL('cai-dat.html', import.meta.url).href; return; } // trang hướng dẫn có hình, đúng loại máy
    hint.textContent = how.text; hint.hidden = false; hint.scrollIntoView({ block: 'nearest' });
  };
  if (!('serviceWorker' in navigator)) return;
  let asked = false;
  const offer = (w) => { update.hidden = false; update.onclick = () => { asked = true; update.disabled = true; w.postMessage('update'); }; };
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (asked) location.reload(); });
  navigator.serviceWorker.register('sw.js').then((r) => {
    if (r.waiting && navigator.serviceWorker.controller) offer(r.waiting);
    r.addEventListener('updatefound', () => { const w = r.installing; w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w); }); });
  }).catch((e) => console.error(e));
}
