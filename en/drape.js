// Phiếu thử vải: danh sách cặp vải và cách tính gợi ý. Dùng chung cho trang chuyên gia và máy chủ.
import { nearestSeasons } from './color.js';

const p = (id, a, ah, b, bh) => ({ id, a: { name: a, hex: '#' + ah }, b: { name: b, hex: '#' + bh } });
// Đổi tên và mã màu ở đây cho khớp bộ vải thật của bạn. Giữ nguyên id sau khi đã có phiếu.
export const AXES = [
  { id: 'warmth', name: 'Temperature', a: 'Warm', b: 'Cool', pairs: [
    p('w1', 'Orange-red', 'D9432F', 'Cherry red', 'C0143C'), p('w2', 'Peach pink', 'F5A58C', 'Powder pink', 'EBA3BC'),
    p('w3', 'Turmeric yellow', 'E3AE2B', 'Lemon yellow', 'E6DD55'), p('w4', 'Caramel brown', 'A9713A', 'Grey-brown', '7F6C70')] },
  { id: 'light', name: 'Lightness', a: 'Light', b: 'Deep', pairs: [
    p('l1', 'Pale pink', 'F3C9CC', 'Burgundy', '6E1E2C'), p('l2', 'Pale blue', 'BFD6E8', 'Navy', '1B2A52'), p('l3', 'Light beige', 'E8DCC6', 'Dark brown', '4A3226')] },
  { id: 'clarity', name: 'Chroma', a: 'Clear', b: 'Soft', pairs: [
    p('c1', 'Bright red', 'D8202F', 'Dusty red', 'A65B57'), p('c2', 'Bright green', '1DA765', 'Sage', '8BA58F'), p('c3', 'Bright blue', '1F6FE0', 'Slate blue', '7F95AA')] },
];
export const PAIR_IDS = AXES.flatMap((x) => x.pairs.map((q) => q.id));
export const MIN_PER_AXIS = 2;

export const CHOICES = {
  daylight: { q: 'Lighting', o: { window: 'Beside a window in daylight', lamp: 'Daylight lamp, 5,000 to 6,500 K', other: 'Other light' } },
  makeup: { q: 'Face', o: { bare: 'Bare face', makeup: 'Wearing makeup' } },
  certainty: { q: 'Your level of certainty', o: { high: 'Certain', medium: 'Moderate', low: 'Undecided' } },
};
export const standard = (s) => s.daylight !== 'other' && s.makeup === 'bare';

// Điểm mỗi trục từ -1 đến 1. Trả về null khi chưa đủ cặp vải.
export function suggest(answers) {
  const score = {};
  for (const x of AXES) {
    const v = x.pairs.map((q) => ({ a: 1, b: -1, same: 0 })[answers[q.id]]).filter((n) => n !== undefined);
    if (v.length < MIN_PER_AXIS) return null;
    score[x.id] = v.reduce((s, n) => s + n, 0) / v.length;
  }
  const ranked = nearestSeasons(score.warmth, score.light, score.clarity);
  return { score, primary: ranked[0].id, secondary: ranked[1].id };
}

export const GROUPS = { xuan: 'Spring', ha: 'Summer', thu: 'Autumn', dong: 'Winter' };
export const groupOf = (season) => season.split('_')[0];
export const EYES = { black: 'Black', darkbrown: 'Dark brown', brown: 'Brown', light: 'Light-coloured' };

export const CONSENT_VERSION = '2026-12';
export const CONSENT_HOW = { screen: 'Client reads and confirms on the device', paper: 'Client signs a paper form' };
export const CONSENT = {
  use: 'I am 18 or over and agree to the storage of my name, contact details, skin colour measurements and fabric test record for my personal colour consultation. My photo is not stored.',
  research: 'I agree to the use of my measurements and results, without my name or contact details, to improve the software.',
  rights: 'I can view, correct or withdraw my consent, or ask for my record to be deleted, at any time. The second item is optional and does not affect the consultation.',
};
