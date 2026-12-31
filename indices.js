// Chỉ số màu dùng trong nghề và các phép thử độ vững. Không phụ thuộc trình duyệt.
import { classify, nearestSeasons, linearToLab, toLinear, median } from './color.js';

const DEG = 180 / Math.PI;
export const hueOf = ([, a, b]) => Math.atan2(b, a) * DEG;
export const chromaOf = ([, a, b]) => Math.hypot(a, b);
// Góc phân loại da ITA°. Dùng atan2 để b* gần 0 không làm phép chia lỗi.
export const itaOf = ([L, , b]) => Math.atan2(L - 50, b) * DEG;
export const deltaE = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]);
export const itaGroup = (ita) => (ita > 55 ? 'rất sáng' : ita > 41 ? 'sáng' : ita > 28 ? 'trung bình' : ita > 10 ? 'rám' : ita > -30 ? 'nâu' : 'sâu');
export const labOfHex = (hex) => linearToLab([1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16))));

// Đổi Lab về mã màu để vẽ mẫu da, môi, mày, tóc đúng như số đo.
export function hexOfLab([L, a, b]) {
  const y = (L + 16) / 116, g = (t) => (t ** 3 > 216 / 24389 ? t ** 3 : (116 * t - 16) * 27 / 24389), X = 0.95047 * g(y + a / 500), Y = L > 8 ? y ** 3 : L * 27 / 24389, Z = 1.08883 * g(y - b / 200);
  const rgb = [3.2404542 * X - 1.5371385 * Y - 0.4985314 * Z, -0.969266 * X + 1.8760108 * Y + 0.041556 * Z, 0.0556434 * X - 0.2040259 * Y + 1.0572252 * Z];
  return "#" + rgb.map((v) => { v = Math.min(1, Math.max(0, v)); return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)).toString(16).padStart(2, "0"); }).join("").toUpperCase();
}

// Số gộp của mặt từ hai má và trán. Cổ không tham gia vì thường nằm trong bóng cằm.
export function combine(regions, keys = ['left', 'right', 'forehead']) {
  const v = keys.map((k) => regions[k]).filter(Boolean); if (!v.length) return null;
  const [L, a, b] = [0, 1, 2].map((k) => median(v.map((x) => x[k])));
  return { L, a, b, hue: hueOf([L, a, b]), chroma: chromaOf([L, a, b]) };
}

export function ranking(m, tests) {
  const { warmth, light, clarity } = classify(m, tests);
  return nearestSeasons(warmth, light, clarity);
}

const OTHER_HAIR = { black: 'brown', darkbrown: 'brown', brown: 'darkbrown', light: 'brown' };
// Tính lại kết quả khi đổi từng giả định, để biết kết luận có đứng vững không.
export function sensitivity(m, tests) {
  const r = m.regions || {}, has = (...k) => k.every((x) => r[x]), one = (...k) => ({ ...m, ...combine(r, k) });
  const cases = [['base', m, tests], has('left', 'right', 'forehead') && ['noForehead', one('left', 'right'), tests], has('left') && ['left', one('left'), tests], has('right') && ['right', one('right'), tests],
    ['darker', { ...m, L: m.L - 5 }, tests], ['lighter', { ...m, L: m.L + 5 }, tests], ['hair', m, { ...tests, hair: OTHER_HAIR[tests.hair] || 'brown' }]];
  return cases.filter(Boolean).map(([id, x, t]) => { const q = ranking(x, t); return { id, primary: q[0].id, secondary: q[1].id, margin: q[1].d - q[0].d }; });
}

// Nhiều ảnh của cùng một khách: nhánh đầu có giống nhau không, góc sắc dao động bao nhiêu.
export function compareShots(list, tests) {
  const primaries = list.map((m) => ranking(m, tests)[0].id), hues = list.map((m) => m.hue);
  return { agree: new Set(primaries).size <= 1, primaries, hueSpread: list.length ? Math.max(...hues) - Math.min(...hues) : 0 };
}

// Số kiểu Việt Nam: dấu phẩy thập phân, dấu trừ thật.
export const vn = (x, d = 1) => (Object.is(Number(x.toFixed(d)), -0) ? 0 : x).toFixed(d).replace('.', ',').replace('-', '−');
