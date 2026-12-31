// Dàn chữ: CSS chia đều các dòng, còn ở đây giữ chữ đầu câu đi cùng chữ kế tiếp, để không có một chữ lẻ đứng cuối dòng.
// Từ có gạch nối như sub-season không bị ngắt giữa chừng.
const NB = '\u00a0';
export const bind = (t) => t.replace(/([.?!:]) (\S{1,11}) (?=\S)/g, `$1 $2${NB}`).replace(/(\p{L})([-–])(?=\p{L})/gu, '$1$2\u2060');
// Dùng cho báo cáo: chỉ đụng tới chữ, không đụng tới thẻ
export const bindHtml = (h) => h.replace(/>[^<]+</g, bind);
// Trình duyệt chỉ chia đều đoạn ngắn. Đoạn từ sáu dòng trở lên: thu hẹp bề ngang tới mức nhỏ nhất mà số dòng không tăng.
function even(p) {
  p.style.maxWidth = ''; const h = p.offsetHeight, w = p.offsetWidth; if (!h || h < 5.5 * parseFloat(getComputedStyle(p).lineHeight)) return;
  let lo = w * 0.7, hi = w; for (let i = 0; i < 7; i++) { const mid = (lo + hi) / 2; p.style.maxWidth = mid + 'px'; if (p.offsetHeight > h) lo = mid; else hi = mid; }
  p.style.maxWidth = Math.ceil(hi) + 'px';
}
export function keepLines(root) {
  const seen = new WeakMap(), sizes = new ResizeObserver((l) => { for (const { target: box, contentRect: { width } } of l) if (width && seen.get(box) !== width) { seen.set(box, width); for (const p of box.children) if (p.tagName === 'P') even(p); } });
  const watch = (n) => { if (n.nodeType === 1) for (const p of [...(n.matches('p') ? [n] : []), ...n.querySelectorAll('p')]) if (p.parentElement) sizes.observe(p.parentElement); };
  const fix = (n) => { const w = document.createTreeWalker(n, 4); let t = n.nodeType === 3 ? n : w.nextNode(); while (t) { if (!t.parentElement?.closest('script, style, textarea, svg')) { const v = bind(t.data); if (v !== t.data) t.data = v; } t = w.nextNode(); } };
  fix(root); watch(root); new MutationObserver((l) => { for (const m of l) for (const n of m.addedNodes) { fix(n); watch(n); } }).observe(root, { childList: true, subtree: true });
}
