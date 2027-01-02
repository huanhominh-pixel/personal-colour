// Gom ảnh, font và số đo thành báo cáo PDF, rồi lưu vào thư mục, chia sẻ hoặc tải về.
import { AXES } from './drape.js';
import { outfitsFor } from './look.js';
import { drawDrape } from './segment.js';
import { buildReport, clothsFor } from './report-file.js';
import { toPdf } from './pdf.js';
import { clothUrl } from './fabric.js';

const uri = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r.readAsDataURL(blob); });
let fonts;
// Lấy đúng các khối @font-face trong fonts.css rồi nhúng file phông vào báo cáo
const loadFonts = () => (fonts ??= fetch('fonts.css').then((r) => r.text()).then(async (css) => { for (const u of new Set(css.match(/fonts\/[\w-]+\.woff2/g))) { const res = await fetch(u); if (!res.ok) throw new Error('font'); css = css.replaceAll(u, await uri(new Blob([await res.arrayBuffer()], { type: 'font/woff2' }))); } return css; })
  .catch(() => { fonts = undefined; return ''; }));
export const pause = () => new Promise((r) => setTimeout(r));
const jpeg = (layer, hex, width) => { const c = document.createElement('canvas'); c.width = width; return drawDrape(c, layer, hex).toDataURL('image/jpeg', 0.86); };

// c: khách đang mở. a: kết quả của analyse(c).
export async function makeReport(c, a) {
  const images = {}, plain = () => { const s = c.source, k = document.createElement('canvas'); k.width = 700; k.height = Math.round(s.height * 700 / s.width); k.getContext('2d').drawImage(s, 0, 0, k.width, k.height); return k.toDataURL('image/jpeg', 0.86); };
  // Không tách được trang phục thì báo cáo dùng ô màu thay ảnh đổi màu áo
  if (c.layer) for (const x of AXES) for (const p of x.pairs.slice(0, 2)) for (const k of [p.a, p.b]) { images[k.hex] = jpeg(c.layer, k.hex, 340); await pause(); }
  if (c.layer) for (const o of outfitsFor(a.checked.primary)) { images[o.near.hex] ??= jpeg(c.layer, o.near.hex, 340); await pause(); }
  // Ảnh vải không tải được thì báo cáo dùng ô màu
  const cloths = {}; for (const { tex, hex, width } of clothsFor(a.checked.primary)) { try { cloths[tex + hex] ??= await clothUrl(tex, hex, width); } catch (e) { console.error(e); } await pause(); }
  return buildReport({ label: c.label, age: c.age, date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), worn: !!c.layer?.usable, photo: c.layer ? jpeg(c.layer, null, 700) : plain(), images, cloths,
    drapes: c.drapes, m: c.m, result: a.result, checked: a.checked, reviewed: a.reviewed, goals: Object.keys(c.goals || {}).length === 4 ? c.goals : undefined, expert: c.expert, font: await loadFonts() });
}

export async function saveToFolder(name, html) {
  const pdf = await toPdf(html);
  const res = await fetch(`/api/inbox/report?name=${encodeURIComponent(name)}`, { method: 'POST', headers: { 'Content-Type': 'application/pdf' }, body: pdf }), d = await res.json();
  if (!res.ok) throw new Error(d.error);
  return `Saved to khach-hang/bao-cao/${d.file}`;
}
// Điện thoại, máy tính bảng: hệ điều hành chỉ cho mở bảng chia sẻ ngay sau một cú chạm, mà dựng báo cáo mất vài giây.
// Vì vậy báo cáo được dựng trước, rồi người dùng chạm lần nữa để lưu hoặc gửi.
const touch = () => matchMedia('(pointer: coarse)').matches;
export async function deliver(c, html) {
  if (c.inbox) return { text: await saveToFolder(c.inbox, html) };
  const name = `${c.label.replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'client'}-report`; let file;
  // Trình duyệt quá cũ không vẽ được PDF thì vẫn trao báo cáo, kèm cách tự lưu PDF
  try { file = new File([await toPdf(html)], `${name}.pdf`, { type: 'application/pdf' }); }
  catch (e) { console.error(e); save(new File([html], `${name}.html`, { type: 'text/html' })); return { bad: true, text: 'This browser could not create a PDF, so the report was downloaded as a web page. Open the file, choose Print, then choose Save as PDF.' }; }
  return touch() && navigator.canShare?.({ files: [file] }) ? { file, text: 'The report is ready.' } : { text: save(file) };
}
export function save(file) {
  const url = URL.createObjectURL(file), link = Object.assign(document.createElement('a'), { href: url, download: file.name }); document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return `Downloaded ${file.name}`;
}
// Trả về null khi người dùng tự đóng bảng chia sẻ
export async function share(file) {
  try { await navigator.share({ files: [file], title: 'Personal Colour report' }); return 'The report was passed to the app you chose.'; } catch (e) { return e.name === 'AbortError' ? null : save(file); }
}
