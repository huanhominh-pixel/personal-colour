// Trang cài đặt cho điện thoại: nhận ra loại máy rồi chỉ hiện các bước của máy đó.
export function device(ua, touchPoints = 0) {
  const apple = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touchPoints > 1), android = /Android/.test(ua);
  // Safari và các trình duyệt thật trên iPhone luôn ghi Safari/ trong tên, khung xem của ứng dụng nhắn tin thường không có
  if (/Zalo|FBAN|FBAV|FB_IAB|Instagram|Line\/|; wv\)/i.test(ua) || (/iPhone|iPad|iPod/.test(ua) && !/Safari\//.test(ua))) return { kind: 'inside', android };
  // Android có trình duyệt riêng của hãng, tên mục khác nhau, nên mời mở bằng Chrome cho đúng các bước
  if (android) return { kind: 'android', android, other: !/Chrome\//.test(ua) || /SamsungBrowser|MiuiBrowser|OPR\/|UCBrowser|HuaweiBrowser|VivoBrowser|HeyTapBrowser/.test(ua) };
  if (!apple) return { kind: 'desktop' };
  // Safari trên iPhone đổi chỗ nút Chia sẻ theo từng đời: iOS 27 nằm trong nút ba vạch, iOS 26 trong nút ba chấm, trước đó thì hiện sẵn
  if (!/iPhone;|iPod/.test(ua)) return { kind: 'iphone', bar: 'pad', below: true }; // iPad: nút Chia sẻ ở thanh trên cùng
  const v = /iPhone|iPod/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua) ? Number(ua.match(/Version\/(\d+)/)?.[1]) : 0;
  return { kind: 'iphone', bar: v >= 27 ? 'lines' : v === 26 ? 'dots' : 'share', below: v > 0 }; // below: thanh nút nằm ở đáy màn hình
}
export const chromeLink = (url) => `intent://${url.replace(/^https:\/\//, '')}#Intent;scheme=https;package=com.android.chrome;end`;
// Ứng dụng nhắn tin trên iPhone: Instagram và Messenger có đường riêng, các ứng dụng khác nhận x-safari-https
export const safariLink = (url, ua = '') => /Instagram/.test(ua) ? `instagram://extbrowser/?url=${encodeURIComponent(url)}` : /MessengerForiOS|FBAN\/Messenger/.test(ua) ? `fb-messenger://extbrowser/?url=${encodeURIComponent(url)}` : `x-safari-${url}`;

function setup() {
  const $ = (id) => document.getElementById(id), d = device(navigator.userAgent, navigator.maxTouchPoints), body = document.body, url = location.origin + location.pathname;
  body.dataset.kind = d.kind; body.dataset.ready = ''; if (d.bar) body.dataset.bar = d.bar; if (d.below) body.dataset.tip = d.bar;
  // Trang bị cuộn thì Safari thu nhỏ thanh địa chỉ và giấu nút cần bấm: khung nhìn cao lên, nên đổi lời chỉ dẫn
  let width = innerWidth, least = innerHeight;
  const bar = () => { if (innerWidth !== width) { width = innerWidth; least = innerHeight; } least = Math.min(least, innerHeight); body.toggleAttribute('data-low', innerHeight - least > 25 && (window.visualViewport?.scale ?? 1) < 1.05); };
  if (d.below && d.bar !== 'pad') addEventListener('resize', bar);
  // Chạm vào một bước trong danh sách thì mũi tên nhún để chỉ về nút thật
  for (const p of document.querySelectorAll('.iphone li')) p.onclick = () => { const t = $('tip'); t.classList.remove('nudge'); void t.offsetWidth; t.classList.add('nudge'); };
  const away = safariLink(url, navigator.userAgent), steps = () => { body.dataset.steps = ''; };
  $('safari').href = $('safari1').href = away; $('safari1').hidden = d.android || d.kind !== 'inside'; $('safari').hidden = d.kind !== 'iphone';
  $('chrome').hidden = !d.android; $('chrome2').hidden = !d.other;
  if (d.android) $('chrome').href = $('chrome2').href = chromeLink(url);
  if (d.other) steps();
  $('to-android').onclick = () => { steps(); body.dataset.kind = 'android'; delete body.dataset.tip; }; $('to-iphone').onclick = () => { body.dataset.kind = 'iphone'; if (d.below) body.dataset.tip = d.bar; };
  $('print').onclick = () => print();
  $('copy').onclick = async () => {
    try { await navigator.clipboard.writeText(url); } catch { const t = Object.assign(document.createElement('textarea'), { value: url }); document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); }
    $('copy').textContent = 'Copied. Now paste it into your browser';
  };
  const button = $('install'), label = button.textContent, finish = () => { $('done').hidden = false; delete body.dataset.tip; button.hidden = true; body.dataset.kind = 'done'; };
  let ask = null, waiting = false;
  const run = async () => {
    const e = ask; ask = null;
    try { await e.prompt(); } catch { ask = e; button.disabled = false; button.textContent = 'Tap again to install'; return; } // chờ lâu quá thì Chrome đòi một lần chạm mới
    button.textContent = label; button.disabled = false;
    if ((await e.userChoice).outcome !== 'accepted') { steps(); button.hidden = true; }
  };
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ask = e; button.hidden = false; $('slow').hidden = true; if (waiting) { waiting = false; run(); } });
  addEventListener('appinstalled', finish);
  // Trên Android nút luôn hiện. Chrome chưa sẵn sàng thì chờ, quá 6 giây thì chỉ cách làm tay.
  if (d.kind === 'android' && !d.other) button.hidden = false;
  button.onclick = () => {
    if (ask) return run();
    waiting = true; button.disabled = true; button.textContent = 'Getting ready, a few seconds';
    setTimeout(() => { if (!waiting) return; waiting = false; button.disabled = false; button.textContent = label; button.hidden = true; $('slow').hidden = false; steps(); }, 6000);
  };
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone === true) finish();
  // Tải sẵn ứng dụng để cài xong là dùng được cả khi mất mạng
  if (d.kind === 'android' && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch((e) => console.error(e));
}
if (typeof document !== 'undefined') setup();
