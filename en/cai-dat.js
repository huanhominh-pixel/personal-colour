// Trang cài đặt cho điện thoại: nhận ra loại máy rồi chỉ hiện các bước của máy đó.
export function device(ua, touchPoints = 0) {
  const apple = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touchPoints > 1), android = /Android/.test(ua);
  if (/Zalo|FBAN|FBAV|FB_IAB|Instagram|Line\/|; wv\)/i.test(ua)) return { kind: 'inside', android };
  // Android có trình duyệt riêng của hãng, tên mục khác nhau, nên mời mở bằng Chrome cho đúng các bước
  if (android) return { kind: 'android', android, other: !/Chrome\//.test(ua) || /SamsungBrowser|MiuiBrowser|OPR\/|UCBrowser|HuaweiBrowser|VivoBrowser|HeyTapBrowser/.test(ua) };
  if (!apple) return { kind: 'desktop' };
  // Safari trên iPhone đổi chỗ nút Chia sẻ theo từng đời: iOS 27 nằm trong nút ba vạch, iOS 26 trong nút ba chấm, trước đó và trên iPad thì hiện sẵn
  const v = /iPhone|iPod/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua) ? Number(ua.match(/Version\/(\d+)/)?.[1]) : 0;
  return { kind: 'iphone', bar: v >= 27 ? 'lines' : v === 26 ? 'dots' : 'share', below: v > 0 }; // below: thanh nút nằm ở đáy màn hình
}
export const chromeLink = (url) => `intent://${url.replace(/^https:\/\//, '')}#Intent;scheme=https;package=com.android.chrome;end`;

function setup() {
  const $ = (id) => document.getElementById(id), d = device(navigator.userAgent, navigator.maxTouchPoints), body = document.body, url = location.origin + location.pathname;
  body.dataset.kind = d.kind; if (d.bar) body.dataset.bar = d.bar; if (d.below) body.dataset.tip = d.bar;
  // Chạm vào hình thì mũi tên nhún để chỉ xuống nút thật
  for (const p of document.querySelectorAll('.iphone .pic')) p.onclick = () => { const t = $('tip'); t.classList.remove('nudge'); void t.offsetWidth; t.classList.add('nudge'); };
  $('chrome').hidden = !d.android; $('chrome2').hidden = !d.other;
  if (d.android) $('chrome').href = $('chrome2').href = chromeLink(url);
  $('to-android').onclick = () => { body.dataset.kind = 'android'; delete body.dataset.tip; }; $('to-iphone').onclick = () => { body.dataset.kind = 'iphone'; if (d.below) body.dataset.tip = d.bar; };
  $('print').onclick = () => print();
  $('copy').onclick = async () => {
    try { await navigator.clipboard.writeText(url); } catch { const t = Object.assign(document.createElement('textarea'), { value: url }); document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); }
    $('copy').textContent = 'Copied. Now paste it into your browser';
  };
  const finish = () => { $('done').hidden = false; delete body.dataset.tip; $('install').hidden = true; };
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone === true) finish();
  let ask = null;
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ask = e; $('install').hidden = false; });
  addEventListener('appinstalled', finish);
  $('install').onclick = async () => { const e = ask; if (!e) return; ask = null; await e.prompt(); if ((await e.userChoice).outcome !== 'accepted') $('install').hidden = true; };
  // Tải sẵn ứng dụng để cài xong là dùng được cả khi mất mạng
  if (d.kind === 'android' && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch((e) => console.error(e));
}
if (typeof document !== 'undefined') setup();
