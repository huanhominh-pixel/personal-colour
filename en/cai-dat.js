// Trang cài đặt cho điện thoại: nhận ra loại máy rồi chỉ hiện các bước của máy đó.
export function device(ua, touchPoints = 0) {
  const apple = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touchPoints > 1), android = /Android/.test(ua);
  if (/Zalo|FBAN|FBAV|FB_IAB|Instagram|Line\/|; wv\)/i.test(ua)) return { kind: 'inside', android };
  // Android có trình duyệt riêng của hãng, tên mục khác nhau, nên mời mở bằng Chrome cho đúng các bước
  if (android) return { kind: 'android', android, other: !/Chrome\//.test(ua) || /SamsungBrowser|MiuiBrowser|OPR\/|UCBrowser|HuaweiBrowser|VivoBrowser|HeyTapBrowser/.test(ua) };
  return apple ? { kind: 'iphone', crios: /CriOS/.test(ua) } : { kind: 'desktop' };
}
export const chromeLink = (url) => `intent://${url.replace(/^https:\/\//, '')}#Intent;scheme=https;package=com.android.chrome;end`;

function setup() {
  const $ = (id) => document.getElementById(id), d = device(navigator.userAgent, navigator.maxTouchPoints), body = document.body, url = location.origin + location.pathname;
  body.dataset.kind = d.kind; if (d.crios) body.dataset.crios = '';
  $('chrome').hidden = !d.android; $('chrome2').hidden = !d.other;
  if (d.android) $('chrome').href = $('chrome2').href = chromeLink(url);
  $('to-android').onclick = () => { body.dataset.kind = 'android'; }; $('to-iphone').onclick = () => { body.dataset.kind = 'iphone'; };
  $('print').onclick = () => print();
  $('copy').onclick = async () => {
    try { await navigator.clipboard.writeText(url); } catch { const t = Object.assign(document.createElement('textarea'), { value: url }); document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); }
    $('copy').textContent = 'Copied. Now paste it into your browser';
  };
  const finish = () => { $('done').hidden = false; $('direct').hidden = true; };
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone === true) finish();
  let ask = null;
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ask = e; $('direct').hidden = false; });
  addEventListener('appinstalled', finish);
  $('install').onclick = async () => { const e = ask; if (!e) return; ask = null; await e.prompt(); if ((await e.userChoice).outcome !== 'accepted') $('direct').hidden = true; };
  // Tải sẵn ứng dụng để cài xong là dùng được cả khi mất mạng
  if (d.kind === 'android' && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch((e) => console.error(e));
}
if (typeof document !== 'undefined') setup();
