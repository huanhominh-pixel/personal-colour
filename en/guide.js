// Lời văn và gợi ý ứng dụng sinh từ số đo và từ tọa độ của nhánh. Đây là quy ước nghề, không phải kết quả nghiên cứu.
import { SEASONS, colorsOf } from './seasons.js';
import { TUNING } from './color.js';
import { labOfHex, vn } from './indices.js';

const names = (a) => a.map((c) => c.name.toLowerCase()).join(', ');
// Đoán nhóm tóc từ độ sáng đo được. Chuyên gia sửa được trong tab Kết luận.
export function hairGroup(m) {
  const L = m.features?.hair?.[0]; if (L === undefined) return 'black';
  return Object.entries(TUNING.hairL).sort((a, b) => Math.abs(a[1] - L) - Math.abs(b[1] - L))[0][0];
}
// Màu tóc dùng để tính: số đo, trừ khi chuyên gia đã chọn nhóm khác thì điểm đo coi như sai
export function hairLab(m, tests = {}) {
  const v = m.features?.hair, set = TUNING.hairL[tests.hair];
  return v && (set === undefined || hairGroup(m) === tests.hair) ? v : [set ?? TUNING.hairL.black, 0, 0];
}
export const hairLight = (m, tests) => hairLab(m, tests)[0];
// Độ chênh sáng giữa da và trung bình của tóc, mắt
export function contrastOf(m, tests) {
  const gap = m.L - (hairLight(m, tests) + m.eyeL) / 2;
  return { gap, level: gap >= 50 ? 'high' : gap >= 30 ? 'medium' : 'low', name: gap >= 50 ? 'high' : gap >= 30 ? 'medium' : 'low' };
}
export function toneOf(hue) {
  const d = hue - TUNING.hueNeutral;
  return Math.abs(d) < 2 ? 'almost neutral' : `${Math.abs(d) < 6 ? 'slightly' : 'clearly'} ${d > 0 ? 'warm' : 'cool'}`;
}

export function guideFor(id, level) {
  const s = SEASONS[id], [w, l, c] = s.at, warm = w > 0, clear = c > 0.35, soft = c < -0.35, dark = l < -0.35, metal = s.metal;
  const dressing = level === 'high' ? 'Keep the two main pieces more than 40 L* points apart.' : level === 'medium' ? 'Keep the two main pieces about 25 to 40 L* points apart.' : 'Combine colours of similar lightness, less than 25 L* points apart.';
  return [
    ['Clothing', `Near the face: ${names(s.face.slice(0, 3))}. Neutrals: ${names(s.base.slice(0, 2))}. ${dressing}`],
    ['Jewellery', `${metal}. Choose ${level === 'high' ? 'statement' : level === 'medium' ? 'medium' : 'fine, delicate'} pieces to balance the contrast of the features.`],
    ['Gemstones', warm ? (dark || soft ? 'Amber, smoky quartz, tiger’s eye.' : 'Coral, turquoise, golden topaz.') : (dark || clear ? 'Sapphire, cool ruby, emerald.' : 'Aquamarine, rose quartz, grey pearl.')],
    ['Makeup', `Lips: ${warm ? (soft ? 'earthy rose, soft terracotta' : dark ? 'brick, russet' : 'coral, warm pink') : (soft ? 'dusty pink, soft berry' : dark ? 'cool burgundy, plum' : clear ? 'cool red, bright pink' : 'lotus pink, powder pink')}. ${clear ? 'Sheer finish, with well-defined brows and lashes.' : soft ? 'Soft matte finish, with smoothly blended edges.' : 'Medium coverage, with gentle transitions.'}`],
    ['Hair', `${warm ? 'Warm brown, chestnut, copper tones' : 'Cool brown, ash brown, black'}. ${level === 'high' ? 'Keep the hair dark to preserve the contrast.' : 'Avoid large changes in hair lightness.'} Measure again after colouring.`],
    ['Glasses', warm ? `Gold, tortoiseshell or ${dark || soft ? 'earthy brown' : 'honey brown'} frames.` : `Silver, ${dark || clear ? 'charcoal or black' : 'smoke grey or clear'} frames.`],
    ['Bags and shoes', `Choose from the neutrals: ${names(s.base)}. Hardware in ${warm ? 'gold' : 'silver'}.`],
    ['Watches', warm ? 'Gold or bronze case, cream dial, brown strap.' : 'Steel or silver case, white or dark blue dial, black or grey strap.'],
    ['Keep away from the face', `${names(s.avoid)}. If you love them, wear them as trousers, shoes or bags.`.replace(/^./, (x) => x.toUpperCase())],
  ];
}

// Ba cặp phối: mỗi màu gần mặt đi với màu nền có độ chênh sáng hợp mức tương phản của khách nhất.
export function combosFor(id, level) {
  const s = SEASONS[id], L = (c) => labOfHex(c.hex)[0], want = { high: 60, medium: 32, low: 15 }[level], used = new Set();
  const darkest = colorsOf(id).toSorted((a, b) => L(a) - L(b))[0];
  return s.face.slice(0, 3).map((top) => {
    const score = (b) => Math.abs(Math.abs(L(top) - L(b)) - want) + (used.has(b.name) ? 6 : 0);
    const base = s.base.toSorted((a, b) => score(a) - score(b))[0]; used.add(base.name);
    const gap = Math.abs(L(top) - L(base)), low = level === 'high' && gap < 40;
    // Khi món đậm nhất đã có trong cặp, cần thêm món sáng để tạo độ chênh
    const lightest = colorsOf(id).toSorted((a, b) => L(b) - L(a))[0], extra = [darkest, lightest].filter((x) => x.name !== top.name && x.name !== base.name).toSorted((a, b) => Math.max(...[top, base].map((x) => Math.abs(L(x) - L(b)))) - Math.max(...[top, base].map((x) => Math.abs(L(x) - L(a)))))[0];
    return { top, base, gap, advice: low ? `Add one ${L(extra) < 50 ? 'dark' : 'light'} piece, for example ${extra.name.toLowerCase().replaceAll(" ", "\u00a0")}, to reach enough contrast.` : '' };
  });
}

export function headline(result, confidence) {
  const a = SEASONS[result.primary].name, b = SEASONS[result.secondary].name;
  return confidence === 'open' ? `${a}, with a hint of ${b}` : a;
}
export function summary(m, result, tests) {
  const c = contrastOf(m, tests), skin = m.L >= 68 ? 'Light skin' : m.L >= 55 ? 'Medium skin' : 'Deep skin', s = SEASONS[result.primary];
  return `${skin}, undertone ${toneOf(m.hue)}, ${c.name} contrast. The skin is ${vn(c.gap, 0)} L* points away from the average of the hair and eyes. Best colour direction: ${s.look}.`;
}
