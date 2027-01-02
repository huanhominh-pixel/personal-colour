// Gợi ý chất liệu vải theo mười hai nhánh. Ghép vải với nhánh là quy ước nghề, suy từ cách bề mặt vải phản chiếu ánh sáng.
// Ảnh vải trong anh/vai là ảnh chụp thật đã đổi sang xám: xám giữa là màu nhuộm, sáng hơn hoặc tối hơn là nếp và sợi.
import { SEASONS, fullPalette } from './seasons.js';
import { el, duo, tint } from './dom.js';

// Mỗi loại: tên, sợi thường gặp, ảnh bề mặt, mã sợi để lọc theo nhu cầu, thin là vải mỏng nhẹ
const F = {
  voan: { name: 'Voan', fibre: 'lụa, polyester', tex: 'voan', of: ['silk', 'poly'], thin: true },
  cotton_mong: { name: 'Cotton mỏng', fibre: 'cotton', tex: 'tron', of: ['cotton'], thin: true },
  lanh_mong: { name: 'Lanh mỏng', fibre: 'lanh, lanh pha cotton', tex: 'gac', of: ['linen'], thin: true },
  satin_mo: { name: 'Satin mờ', fibre: 'lụa, cupro', tex: 'satin', of: ['silk'] },
  cotton_min: { name: 'Cotton mịn', fibre: 'cotton', tex: 'tron', of: ['cotton'], thin: true },
  satin_nhe: { name: 'Satin nhẹ', fibre: 'lụa, viscose', tex: 'satin', of: ['silk'] },
  cotton_bong: { name: 'Cotton bóng', fibre: 'cotton làm bóng', tex: 'tron', of: ['cotton'], thin: true },
  cheo_min: { name: 'Vải chéo mịn', fibre: 'cotton, len', tex: 'cheo', of: ['cotton', 'wool'] },
  satin_bong: { name: 'Satin bóng', fibre: 'lụa, polyester', tex: 'bong', of: ['silk', 'poly'] },
  cotton_trang: { name: 'Cotton dệt dày', fibre: 'cotton', tex: 'tron', of: ['cotton'] },
  lanh_tho: { name: 'Lanh thô', fibre: 'sợi lanh', tex: 'lanh', of: ['linen'], thin: true },
  cheo: { name: 'Vải chéo', fibre: 'cotton', tex: 'cheo', of: ['cotton'] },
  len_dan: { name: 'Len đan', fibre: 'len, cotton', tex: 'len', of: ['wool', 'cotton'] },
  len_dom: { name: 'Len đốm màu', fibre: 'len pha nhiều sợi', tex: 'dom', of: ['wool'] },
  len_ke: { name: 'Len kẻ', fibre: 'sợi len', tex: 'soi', of: ['wool'] },
  nhung_tam: { name: 'Nhung tăm', fibre: 'cotton', tex: 'tam', of: ['cotton'] },
  lyocell: { name: 'Lyocell', fibre: 'bột gỗ', tex: 'tron', of: ['lyocell'], thin: true },
  len_min: { name: 'Len mịn', fibre: 'len merino, cashmere', tex: 'cheo', of: ['wool'] },
  nhung: { name: 'Nhung', fibre: 'lụa, viscose', tex: 'nhung', of: ['silk'] },
  lanh_giat: { name: 'Lanh giặt', fibre: 'sợi lanh', tex: 'gac', of: ['linen'], thin: true },
  denim: { name: 'Denim mềm', fibre: 'cotton', tex: 'jean', of: ['cotton'] },
  satin_day: { name: 'Satin dày', fibre: 'lụa, polyester', tex: 'bong', of: ['silk', 'poly'] },
  tho: { name: 'Vải thô mộc', fibre: 'cotton, lanh', tex: 'tho', of: ['cotton', 'linen'] },
};
// Ba loại nên chọn, một loại đối chứng, bề mặt cần tìm, loại nên để xa mặt
const PICK = {
  xuan_sang: [['voan', 'cotton_mong', 'lanh_mong'], 'nhung', 'Mỏng, mềm, ánh ấm nhẹ', 'Nhung, da dày, dạ nặng'],
  xuan_am: [['lanh_tho', 'cheo', 'len_dan'], 'satin_bong', 'Thấy sợi, nhẹ, khô', 'Satin bóng ánh bạc'],
  xuan_trong: [['satin_nhe', 'cotton_bong', 'cheo_min'], 'lanh_giat', 'Phẳng, sáng, ít xù', 'Lanh giặt, denim bạc'],
  ha_sang: [['voan', 'satin_mo', 'cotton_min'], 'tho', 'Mỏng, mịn, ánh ngọc trai', 'Dạ dày, vải thô màu mộc'],
  ha_lanh: [['satin_mo', 'lyocell', 'len_min'], 'tho', 'Mịn, rủ, bóng vừa', 'Vải thô màu mộc, da lộn'],
  ha_diu: [['lanh_giat', 'denim', 'len_min'], 'satin_bong', 'Mờ, mềm, màu như đã giặt', 'Satin bóng, vải ánh kim'],
  thu_diu: [['lanh_tho', 'len_ke', 'len_dom'], 'satin_bong', 'Mờ, thấy sợi, ấm tay', 'Lụa bóng, polyester bóng'],
  thu_am: [['len_dom', 'len_ke', 'nhung_tam'], 'satin_bong', 'Nổi sợi, dày, mờ', 'Satin bóng, voan trong'],
  thu_sau: [['nhung_tam', 'len_ke', 'len_dan'], 'voan', 'Dày, nổi, tối ấm', 'Voan nhạt, cotton mỏng'],
  dong_sau: [['nhung', 'satin_day', 'len_min'], 'voan', 'Dày, mịn, tối lạnh', 'Lanh mộc, voan nhạt'],
  dong_lanh: [['satin_bong', 'len_min', 'nhung'], 'lanh_tho', 'Mịn, dày, bóng hoặc rất tối', 'Lanh mộc, len xù'],
  dong_trong: [['satin_bong', 'cheo_min', 'cotton_trang'], 'len_dan', 'Phẳng, sắc nét, bóng rõ', 'Len xù, vải pha xám'],
};
export const fabricsOf = (id) => { const [best, against, look, far] = PICK[id]; return { best: best.map((k) => F[k]), against: F[against], look, far }; };

// Nhu cầu mặc không phụ thuộc nhánh màu, chỉ phụ thuộc sợi và độ dày
export const NEEDS = {
  hot: { name: 'Trời nóng ẩm', text: 'Lanh, cotton mỏng hoặc lyocell.', ok: (f) => !!f.thin && f.of.some((x) => ['linen', 'cotton', 'lyocell'].includes(x)) },
  cold: { name: 'Phòng lạnh', text: 'Len mịn, lụa hoặc dạ nhẹ.', ok: (f) => !f.thin && f.of.some((x) => ['wool', 'silk'].includes(x)) },
  itch: { name: 'Da dễ ngứa', text: 'Cotton hoặc lụa. Với len, chạm thử vào cổ tay trước.', ok: (f) => f.of.some((x) => ['cotton', 'silk'].includes(x)) },
  iron: { name: 'Ngại ủi', text: 'Len, lụa hoặc polyester.', ok: (f) => f.of.some((x) => ['wool', 'silk', 'poly'].includes(x)) },
};
const FIBRES = [
  ['Cotton', 'Quả cây bông', '18% tổng lượng sợi', '8,5%', 'Mềm, dễ nhăn'],
  ['Lanh', 'Thân cây lanh', 'Châu Âu khoảng 70%, nhiều nhất là Pháp', '12%', 'Mát tay, rất dễ nhăn'],
  ['Len', 'Lông cừu', 'Trung Quốc 20%, Úc 16%', '16%', 'Ấm, có thể gây ngứa'],
  ['Lụa', 'Kén tằm', 'Trung Quốc 53%, Ấn Độ 41%', '11%', 'Bắt màu đẹp, kỵ nắng'],
  ['Viscose', 'Bột gỗ', '5% tổng lượng sợi', '13%', 'Rủ đẹp, hút ẩm tốt'],
  ['Lyocell', 'Bột gỗ', '0,4% tổng lượng sợi', '13%', 'Mịn, rủ'],
  ['Polyester', 'Dầu mỏ', '59% tổng lượng sợi', '0,4%', 'Ít nhăn, hút ẩm kém'],
];
export const TRY = [['Đọc nhãn', 'Xem thành phần sợi, vì cùng một tên vải có thể dệt từ nhiều loại sợi.'], ['Áp sát cằm', 'Đứng cạnh cửa sổ ban ngày, nhìn gương mặt, không nhìn vải.'], ['Vò mười giây', 'Nắm chặt rồi thả ra để biết vải nhăn đến đâu.'], ['Chạm cổ tay', 'Da cổ tay cho biết vải có gây ngứa không.'], ['Giơ lên sáng', 'Thấy rõ bàn tay phía sau thì cần lớp lót.']];

// Nhuộm ảnh xám: cùng một công thức với bộ mẫu vải của workshop. Màu đậm cần nếp rõ hơn để còn thấy chất vải.
export function dye(grey, hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), k = c[0] < 70 ? 1.35 : 1, out = new Uint8ClampedArray(grey.length);
  for (let i = 0; i < grey.length; i += 4) { const z = k * (grey[i] - 128) / 180; for (let j = 0; j < 3; j++) out[i + j] = z < 0 ? c[j] * (1 + z) : c[j] + (255 - c[j]) * z * 0.55; out[i + 3] = 255; }
  return out;
}
const greys = new Map();
function grey(tex) {
  if (!greys.has(tex)) greys.set(tex, (async () => { const img = new Image(); img.src = `anh/vai/${tex}.jpg`; await img.decode(); const c = el('canvas', { width: img.naturalWidth, height: img.naturalHeight }), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); return x.getImageData(0, 0, c.width, c.height); })().catch((e) => { greys.delete(tex); throw e; }));
  return greys.get(tex);
}
export function swatch(tex, hex, label) {
  const c = el('canvas', { width: 420, height: 520, className: 'cloth' }); c.style.background = hex; c.setAttribute('role', 'img'); c.setAttribute('aria-label', label);
  grey(tex).then((g) => c.getContext('2d').putImageData(new ImageData(dye(g.data, hex), g.width, g.height), 0, 0)).catch((e) => console.error(e)); // không tải được ảnh vải thì còn lại ô màu
  return c;
}
// Mẫu vải đã nhuộm dạng ảnh JPEG, để nhúng vào báo cáo
export async function clothUrl(tex, hex, width) {
  const g = await grey(tex), full = el('canvas', { width: g.width, height: g.height }), c = el('canvas', { width, height: Math.round(width * g.height / g.width) });
  full.getContext('2d').putImageData(new ImageData(dye(g.data, hex), g.width, g.height), 0, 0); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(full, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.88);
}
const p = (textContent, className = 'quiet') => el('p', { className, textContent });
const press = (key, props, on, ...kids) => { const b = el('button', { type: 'button', ...props }, ...kids); b.dataset.k = key; b.setAttribute('aria-pressed', on); return b; };

// Bốn mẫu vải cùng một màu. state: { hex, need }, pick(màu) và want(nhu cầu) do nơi gọi quyết định
export function fabricBlock(id, state, pick, want) {
  const list = fullPalette(id), now = list.find((x) => x.hex === state.hex) || SEASONS[id].face[0], { best, against, look, far } = fabricsOf(id), need = NEEDS[state.need];
  const fig = (f, away) => el('figure', { className: away ? 'away' : '' }, swatch(f.tex, now.hex, `${f.name}, ${now.name}`), el('figcaption', {}, el('b', { textContent: f.name }), el('small', { textContent: f.fibre }), away ? el('span', { className: 'mark no', textContent: 'Để xa mặt' }) : need?.ok(f) ? el('span', { className: 'mark', textContent: 'Hợp nhu cầu' }) : null));
  return el('div', { className: 'fabric' },
    el('div', { className: 'dyes' }, ...list.map((x) => press(`dye:${x.hex}`, { title: x.name, ariaLabel: x.name, onclick: () => pick(x) }, x.hex === now.hex, tint(x.hex)))),
    el('p', { className: 'dye-name' }, el('b', { textContent: now.name }), ` ${now.hex}`),
    el('div', { className: 'cloths' }, ...best.map((f) => fig(f)), fig(against, true)),
    el('dl', { className: 'verdict' }, ...[['Bề mặt cần tìm', look], ['Để xa mặt', far]].map(([k, v]) => el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: v })))),
    el('div', { className: 'needs' }, el('b', { textContent: 'Bạn cần vải cho' }), el('div', { className: 'chips' }, ...Object.entries(NEEDS).map(([k, n]) => press(`need:${k}`, { textContent: n.name, onclick: () => want(state.need === k ? null : k) }, state.need === k))), need ? p(best.some(need.ok) ? need.text : `${need.text} Ba loại trên chưa hợp, hãy tìm sợi này trong màu của bạn.`) : null));
}
// Dùng trong thư viện: khối tự giữ màu và nhu cầu đang chọn
export function fabricPicker(id) {
  const box = el('div'), state = {}, draw = () => { const k = box.contains(document.activeElement) && document.activeElement.dataset.k; box.replaceChildren(fabricBlock(id, state, (x) => { state.hex = x.hex; draw(); }, (n) => { state.need = n; draw(); })); if (k) box.querySelector(`[data-k="${k}"]`)?.focus({ preventScroll: true }); };
  draw(); return box;
}
export const FABRIC_NOTE = 'Ghép vải với nhánh màu là quy ước nghề, suy từ cách bề mặt phản chiếu ánh sáng. Chưa có nghiên cứu kiểm chứng trực tiếp. Mẫu vải là ảnh chụp thật được đổi màu, chỉ cho thấy bề mặt, không xác nhận thành phần sợi.';

export function fabricPage(open) {
  const head = (t) => duo('h2', t), one = (tex, name, text) => el('figure', {}, swatch(tex, '#B54A63', name), el('figcaption', {}, el('b', { textContent: name }), el('small', { textContent: text })));
  return [
    head('Cùng một màu, |khác bề mặt.'), p('Bốn mẫu đều nhuộm màu đỏ dâu #B54A63. Bề mặt vải làm màu trông rực, trầm hoặc dịu đi.'),
    el('div', { className: 'cloths' }, one('bong', 'Satin', 'Bóng, chỗ sáng chỗ tối rõ, màu trông rực hơn.'), one('nhung', 'Nhung', 'Tuyết vải giữ ánh sáng, màu trầm và sâu.'), one('cheo', 'Vải chéo', 'Đường chéo nhỏ, bóng nhẹ, màu đều.'), one('tho', 'Vải thô', 'Thấy sợi, mờ, màu dịu đi.')),
    head('Chất liệu |theo mười hai nhánh.'), p('Chọn một nhánh để thử đủ mười hai màu trên từng loại vải.'),
    el('div', { className: 'weaves' }, ...Object.keys(SEASONS).map((id) => { const { best, look } = fabricsOf(id); return el('button', { type: 'button', onclick: () => open(id, 'vai') }, el('span', { className: 'trio' }, ...best.map((f, i) => swatch(f.tex, SEASONS[id].face[i].hex, `${f.name}, ${SEASONS[id].face[i].name}`))), el('b', { textContent: SEASONS[id].name }), el('span', { textContent: best.map((f) => f.name).join(', ') }), el('small', { textContent: look })); })),
    head('Sợi |đến từ đâu?'), p('Tên vải nói về cách dệt. Thành phần trên nhãn mới cho biết sợi gì.'),
    el('div', { className: 'tw' }, el('table', {}, el('thead', {}, el('tr', {}, ...['Sợi', 'Lấy từ', 'Sản lượng, nơi trồng hoặc nuôi', 'Hút ẩm', 'Cần biết'].map((x) => el('th', { textContent: x })))), el('tbody', {}, ...FIBRES.map((r) => el('tr', {}, ...r.map((x) => el('td', { textContent: x }))))))),
    head('Năm phép thử |tại cửa hàng.'), el('ol', { className: 'need five' }, ...TRY.map(([b, t]) => el('li', {}, el('b', { textContent: b }), p(t, '')))),
    p(FABRIC_NOTE, 'source'),
    p('Nguồn số liệu: Textile Exchange, Materials Market Report 2025 và 2026. Độ hồi ẩm theo GB/T 9994-2018. Bề mặt và màu: Frontiers in Virtual Reality 2023, Tekstil ve Konfeksiyon 2024. Ảnh gốc: Unsplash và Pexels.', 'source'),
  ];
}
