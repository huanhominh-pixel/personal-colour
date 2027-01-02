// Tủ đồ: từ nhánh màu đã nhận ra, gợi ý trọn bộ vải, trang sức, giày và đồng hồ theo dịp mặc.
// Ghép món đồ với nhánh là quy ước nghề. Ảnh trong anh/phu-kien là ảnh chụp thật, riêng giày được nhuộm thử theo mã màu.
import { SEASONS, fullPalette } from './seasons.js';
import { contrastOf } from './guide.js';
import { labOfHex, hexOfLab } from './indices.js';
import { fabricsOf, fabricBlock, swatch } from './fabric.js';
import { el, duo, tint } from './dom.js';

export const OCCASIONS = { daily: 'Hằng ngày', work: 'Công sở', party: 'Dự tiệc', weekend: 'Cuối tuần' };
// Thứ tự bề mặt vải ưu tiên cho từng dịp, chọn trong ba loại hợp với nhánh
const WEAVE = { daily: ['tron', 'gac', 'len', 'dom', 'voan', 'bong'], work: ['cheo', 'soi', 'tron', 'satin', 'lanh'], party: ['bong', 'satin', 'nhung', 'voan', 'tam', 'lanh'], weekend: ['jean', 'lanh', 'len', 'tam', 'gac', 'cheo'] };
export const METALS = { gold: { name: 'Vàng', img: 'vang' }, rose: { name: 'Vàng hồng', img: 'hong' }, silver: { name: 'Bạc, vàng trắng', img: 'bac' } };
export const metalsOf = (id) => (SEASONS[id].at[0] > 0 ? ['gold', 'rose', 'silver'] : ['silver', 'rose', 'gold']);
const SIZE = { low: ['nho', 'Nhỏ, nét mảnh'], medium: ['vua', 'Vừa phải'], high: ['lon', 'Nổi bật'] }, STEPS = ['low', 'medium', 'high'];
const WATCH = {
  gold: { daily: ['dh-vang-so', 'Dây kim loại mảnh'], work: ['dh-vang-ngay', 'Mặt vuông nhỏ'], party: ['dh-vang-tiec', 'Dạng lắc tay'], weekend: ['dh-vang-choi', 'Dây da màu ấm'] },
  rose: { daily: ['dh-hong-ngay', 'Dây lưới'], work: ['dh-hong-so', 'Dây da nhạt'], party: ['dh-hong-tiec', 'Mặt hồng ánh'], weekend: ['dh-the-thao', 'Mặt điện tử'] },
  silver: { daily: ['dh-bac-ngay', 'Dây thép'], work: ['dh-bac-so', 'Dây lưới, mặt trơn'], party: ['dh-bac-tiec', 'Dây thép bóng'], weekend: ['dh-bac-choi', 'Dây cao su đen'] },
};
const STONES = {
  xuan_sang: ['sang', ['Thạch anh hồng', 'F4C6C0'], ['Ngọc trai kem', 'F4E8D4'], ['Peridot nhạt', 'C6DB84']],
  xuan_am: ['am', ['Citrine', 'E9A83A'], ['San hô', 'F2765A'], ['Ngọc lam', '3DB8B0']],
  xuan_trong: ['trong', ['Ngọc lục bảo', '14945A'], ['Hoàng ngọc vàng', 'F5C242'], ['Opal lửa', 'FF6A35']],
  ha_sang: ['sang', ['Aquamarine', 'A9D6E0'], ['Ngọc trai trắng', 'EDEBE8'], ['Thạch anh tím nhạt', 'C9B8E0']],
  ha_lanh: ['lanh', ['Amethyst nhạt', 'A08CC8'], ['Sapphire nhạt', '6F92C4'], ['Ngọc trai xám', 'C5C8CF']],
  ha_diu: ['lanh', ['Đá mặt trăng', 'D3DAE2'], ['Labradorite', '7C8F9C'], ['Fluorite tím dịu', '9C8FB2']],
  thu_diu: ['diu', ['Mã não nâu', 'A8764F'], ['Ngọc bích nhạt', '93A886'], ['Thạch anh khói', '8A7260']],
  thu_am: ['am', ['Hổ phách', 'C9781F'], ['Mắt hổ', '8E5A26'], ['Mã não cam đỏ', 'B9472A']],
  thu_sau: ['am', ['Garnet', '7A1F26'], ['Mắt hổ', '8E5A26'], ['Ngọc bích đậm', '2F5A3C']],
  dong_sau: ['sau', ['Sapphire đậm', '14244F'], ['Mã não đen', '17181C'], ['Ruby đậm', '7E1030']],
  dong_lanh: ['lanh', ['Sapphire lam', '1F4FA8'], ['Đá trắng trong', 'EEF2F6'], ['Amethyst đậm', '5A2E8C']],
  dong_trong: ['trong', ['Spinel đỏ', 'D2143A'], ['Ngọc lục bảo', '14945A'], ['Đá trắng trong', 'EEF2F6']],
};
export const stonesOf = (id) => ({ img: `da-${STONES[id][0]}`, list: STONES[id].slice(1).map(([name, hex]) => ({ name, hex: '#' + hex })) });
const SHOES = [['giay-bet', 'Giày bệt'], ['giay-khoi', 'Gót khối'], ['giay-got', 'Gót cao']];

// Trọn bộ cho một dịp. level là độ tương phản đo được trên gương mặt, quyết định cỡ trang sức: dự tiệc tăng một cỡ, dịp khác giảm một cỡ.
export function outfitOf(id, occ, level) {
  const s = SEASONS[id], { best } = fabricsOf(id), fabric = WEAVE[occ].map((t) => best.find((f) => f.tex === t)).find(Boolean) || best[0], metal = metalsOf(id)[0], deep = s.base.toSorted((a, b) => labOfHex(a.hex)[0] - labOfHex(b.hex)[0]);
  const size = STEPS[Math.max(0, Math.min(2, STEPS.indexOf(level) + (occ === 'party' ? 1 : -1)))], top = { daily: s.face[0], work: s.face[1], party: s.accent[0], weekend: s.face[2] }[occ];
  const shoe = { daily: { img: 'giay-bet', name: 'Giày bệt', color: deep[1] }, work: { img: 'giay-khoi', name: 'Gót khối', color: deep[0] }, party: metal === 'gold' ? { img: 'giay-vang', name: 'Sandal ánh vàng' } : { img: 'giay-bac', name: 'Sandal ánh bạc' }, weekend: { img: 'giay-the-thao', name: 'Giày thể thao trắng' } }[occ];
  return { fabric, top, metal, size, shoe, watch: WATCH[metal][occ] };
}

// Nhuộm giày: giữ nếp sáng tối của ảnh gốc, chỉ đổi màu trong vùng mặt nạ
export function dyeShoe(px, mask, hex) {
  const to = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), out = new Uint8ClampedArray(px), L = (i) => 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2], all = [];
  for (let i = 0; i < px.length; i += 4) if (mask[i] > 230) all.push(L(i));
  const mid = all.sort((a, b) => a - b)[Math.floor(all.length * 0.6)] || 1;
  for (let i = 0; i < px.length; i += 4) { const k = mask[i] / 255; if (k < 0.02) continue; const x = L(i) / mid - 1; for (let j = 0; j < 3; j++) { const v = x < 0 ? to[j] * Math.max(0, 1 + x * 0.95) : to[j] + (255 - to[j]) * Math.min(0.75, x * 0.34); out[i + j] = px[i + j] * (1 - k) + v * k; } }
  return out;
}
const src = (name) => `anh/phu-kien/${name}.jpg`, kept = new Map();
function pixels(name) {
  if (!kept.has(name)) kept.set(name, (async () => { const img = new Image(); img.src = src(name); await img.decode(); const c = el('canvas', { width: img.naturalWidth, height: img.naturalHeight }), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); return x.getImageData(0, 0, c.width, c.height); })().catch((e) => { kept.delete(name); throw e; }));
  return kept.get(name);
}
function shoePic(name, hex, label) {
  const c = el('canvas', { width: 720, height: 720, className: 'item' }); c.setAttribute('role', 'img'); c.setAttribute('aria-label', label);
  Promise.all([pixels(name), pixels(name + '-m')]).then(([a, m]) => c.getContext('2d').putImageData(new ImageData(dyeShoe(a.data, m.data, hex), a.width, a.height), 0, 0)).catch((e) => console.error(e));
  return c;
}
const pic = (name, alt) => el('img', { className: 'item', src: src(name), alt, loading: 'lazy', width: 720, height: 720 });
const p = (textContent, className = 'quiet') => el('p', { className, textContent }), h3 = (textContent) => el('h3', { textContent });
const press = (key, props, on, ...kids) => { const b = el('button', { type: 'button', ...props }, ...kids); b.dataset.k = key; b.setAttribute('aria-pressed', !!on); return b; };
const low = (t) => t.toLowerCase();
const dots = (list) => el('ul', { className: 'dots' }, ...list.map((x) => el('li', {}, tint(x.hex), el('span', { textContent: x.name }))));
const fig = (image, name, note, mark, no) => el('figure', {}, image, el('figcaption', {}, el('b', { textContent: name }), el('small', { textContent: note }), mark && el('span', { className: no ? 'mark no' : 'mark', textContent: mark })));

// Bốn ảnh nhỏ ngay sau kết luận, dẫn sang Tủ đồ
export function teaser(c, id, open) {
  const o = outfitOf(id, 'work', contrastOf(c.m, c.tests).level);
  return el('div', { className: 'teaser' }, el('div', { className: 'four-up' }, swatch(o.fabric.tex, o.top.hex, o.fabric.name), pic(`${METALS[o.metal].img}-${SIZE[o.size][0]}`, 'Trang sức'), shoePic(o.shoe.img, o.shoe.color.hex, 'Giày'), pic(o.watch[0], 'Đồng hồ')),
    el('div', {}, el('b', { textContent: `Tủ đồ theo bảng ${SEASONS[id].name}` }), p('Vải, trang sức, giày và đồng hồ cho bốn dịp mặc.'), press('wardrobe', { className: 'btn', textContent: 'Mở tủ đồ', onclick: open })));
}

export function wardrobe(c, id, act) {
  const s = SEASONS[id], w = c.wear || { occ: 'daily', have: {} }, k = contrastOf(c.m, c.tests), o = outfitOf(id, w.occ, k.level), list = fullPalette(id), top = list.find((x) => x.hex === c.stage?.a.hex && c.stage.a.side === s.name) || o.top, set = (patch) => act.set({ wear: { ...w, ...patch } });
  const wear = (x) => act.stage({ ...x, side: s.name }, act.client().stage.b, 'a', false), metals = metalsOf(id), stones = stonesOf(id);
  const skin = { name: 'Gần màu da', hex: hexOfLab([c.m.L, c.m.a, c.m.b]) }, shades = [...s.base, s.accent[0], skin], shoe = shades.find((x) => x.name === w.shoe) || o.shoe.color || s.base[0];
  const shoeColor = o.shoe.color && (shades.find((x) => x.name === w.shoe) || o.shoe.color);
  const four = [
    ['fabric', 'Vải', swatch(o.fabric.tex, top.hex, `${o.fabric.name}, ${top.name}`), o.fabric.name, top.name],
    ['jewel', 'Trang sức', pic(`${METALS[o.metal].img}-${SIZE[o.size][0]}`, `Trang sức ${low(METALS[o.metal].name)}`), METALS[o.metal].name, SIZE[o.size][1]],
    ['shoe', 'Giày', shoeColor ? shoePic(o.shoe.img, shoeColor.hex, `${o.shoe.name}, ${shoeColor.name}`) : pic(o.shoe.img, o.shoe.name), o.shoe.name, shoeColor ? shoeColor.name : w.occ === 'party' ? 'Cùng sắc với trang sức' : 'Đi được với cả bảng'],
    ['watch', 'Đồng hồ', pic(o.watch[0], `Đồng hồ ${low(o.watch[1])}`), METALS[o.metal].name, o.watch[1]],
  ];
  const own = (x) => !!w.have[`${w.occ}:${x}`], miss = four.filter(([x]) => !own(x)).map(([, n]) => low(n)).join(', ');
  return [
    duo('h2', 'Trọn bộ |theo màu của bạn'), p(`Chọn dịp mặc. Vải, trang sức, giày và đồng hồ đổi theo bảng ${s.name}.`),
    el('div', { className: 'chips occ' }, ...Object.entries(OCCASIONS).map(([x, t]) => press(`occ:${x}`, { textContent: t, onclick: () => { set({ occ: x }); wear(outfitOf(id, x, k.level).top); } }, x === w.occ))),
    el('div', { className: 'kit' }, ...four.map(([x, part, image, name, note]) => el('figure', {}, image, el('figcaption', {}, el('small', { className: 'part', textContent: part }), el('b', { textContent: name }), el('small', { textContent: note })), press(`have:${x}`, { className: 'own', textContent: own(x) ? 'Đã có ở nhà' : 'Tôi đã có', onclick: () => set({ have: { ...w.have, [`${w.occ}:${x}`]: !own(x) } }) }, own(x))))),
    el('p', { className: 'kit-note', role: 'status', textContent: !miss ? 'Bạn đã đủ bộ cho dịp này, không cần mua thêm.' : four.some(([x]) => own(x)) ? `Chỉ cần tìm thêm: ${miss}.` : 'Đánh dấu món bạn đã có. Món còn thiếu mới cần tìm.' }),

    h3('Chất liệu vải'), p('Bấm một màu để nhuộm thử bốn mẫu vải. Áo trong ảnh lớn đổi theo cùng màu.'), fabricBlock(id, { hex: top.hex, need: c.need }, wear, (need) => act.set({ need })),

    h3('Trang sức và đá'), p(`Kim loại nằm sát mặt nên đọc như màu cổ áo. Gương mặt tương phản ${k.name}, hợp cỡ ${low(SIZE[k.level][1])}. Ngày thường chọn nhỏ hơn, dự tiệc chọn lớn hơn.`),
    el('div', { className: 'goods three' }, ...metals.map((m, i) => fig(pic(`${METALS[m].img}-${SIZE[k.level][0]}`, `Trang sức ${low(METALS[m].name)}`), METALS[m].name, ['Chọn trước', 'Cầu nối giữa ấm và lạnh', 'Nếu thích, đeo ở tay'][i], ['Nên chọn', 'Dùng được', 'Để xa mặt'][i], i === 2))),
    el('div', { className: 'gem' }, pic(stones.img, 'Đá minh họa cho nhóm màu'), el('div', {}, el('b', { textContent: 'Đá nên tìm' }), dots(stones.list), p('Chọn theo màu nhìn thấy, không theo tên đá. Thủy tinh hay đá bán quý cùng màu vẫn cho hiệu quả tương tự.'))),

    h3('Giày'), p('Bấm một màu để nhuộm thử cả ba kiểu. Màu gần da làm chân trông dài hơn.'),
    el('div', { className: 'shades' }, ...shades.map((x) => press(`shoe:${x.name}`, { onclick: () => set({ shoe: x.name }) }, x === shoe, tint(x.hex), el('span', { textContent: x.name })))),
    el('div', { className: 'goods' }, ...SHOES.map(([img, name]) => fig(shoePic(img, shoe.hex, `${name}, ${shoe.name}`), name, shoe.name)), fig(pic(metals[0] === 'gold' ? 'giay-vang' : 'giay-bac', 'Sandal ánh kim'), metals[0] === 'gold' ? 'Sandal ánh vàng' : 'Sandal ánh bạc', 'Cho dịp tiệc')),

    h3('Đồng hồ'), p(`Vỏ cùng sắc với trang sức: ${low(METALS[metals[0]].name)}. Sai sắc thì đổi dây trước, chưa cần mua chiếc mới.`),
    el('div', { className: 'goods' }, ...Object.entries(OCCASIONS).map(([x, t]) => { const [img, note] = WATCH[metals[0]][x]; return fig(pic(img, `Đồng hồ ${low(note)}`), t, note, x === w.occ && 'Dịp đang chọn'); })),
    el('div', { className: 'strap' }, el('b', { textContent: 'Màu dây nên chọn' }), dots(s.base)),
    p('Ghép vải, kim loại, đá và giày với nhánh màu là quy ước nghề, chưa phải kết quả nghiên cứu. Ảnh minh họa màu và kiểu, màu giày là nhuộm thử trên ảnh. Ảnh: Unsplash và Pexels.', 'source'),
  ];
}
