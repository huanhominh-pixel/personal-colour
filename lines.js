// Dàn chữ: CSS chia đều các dòng, còn ở đây giữ chữ đầu câu đi cùng chữ kế tiếp, để không có một chữ lẻ đứng cuối dòng.
const NB = '\u00a0';
export const bind = (t) => t.replace(/([.?!:]) (\S{1,9}) (?=\S)/g, `$1 $2${NB}`);
// Dùng cho báo cáo: chỉ đụng tới chữ, không đụng tới thẻ
export const bindHtml = (h) => h.replace(/>[^<]+</g, bind);
export function keepLines(root) {
  const fix = (n) => { const w = document.createTreeWalker(n, 4); let t = n.nodeType === 3 ? n : w.nextNode(); while (t) { if (!t.parentElement?.closest('script, style, textarea, svg')) { const v = bind(t.data); if (v !== t.data) t.data = v; } t = w.nextNode(); } };
  fix(root); new MutationObserver((l) => { for (const m of l) for (const n of m.addedNodes) fix(n); }).observe(root, { childList: true, subtree: true });
}
