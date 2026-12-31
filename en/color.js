// Đo màu và xếp mùa. Không phụ thuộc trình duyệt nên kiểm thử được bằng Node.
import { SEASONS } from './seasons.js';

// Các ngưỡng khởi điểm. Chỉnh ở đây sau khi so với kết quả thử vải thật.
export const TUNING = {
  hueNeutral: 58,   // góc sắc (Lab) của da được coi là trung tính
  hueSpan: 10,      // lệch bao nhiêu độ thì coi là ấm hoặc lạnh hẳn
  skinLMid: 62, skinLSpan: 13,
  contrastMid: 53, contrastSpan: 14, // chênh lệch sáng giữa da và tóc, mắt; mốc giữa đặt cho người tóc đen
  paperY: 0.85,    // độ phản xạ của giấy trắng
  hairL: { black: 14, darkbrown: 21, brown: 34, light: 60 },
  weight: { photo: 1, photoNoPaper: 0.4, metal: 0.4, white: 0.4, drape: 2 },
};

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
// Số phần tử chẵn thì lấy trung bình hai trị giữa. Lấy một trị sẽ luôn nghiêng về phía lớn hơn.
export const median = (a) => { const s = [...a].sort((x, y) => x - y), i = s.length >> 1; return s.length % 2 ? s[i] : (s[i - 1] + s[i]) / 2; };
export const toLinear = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };

export function linearToLab([r, g, b]) {
  const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  const x = f((0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047);
  const y = f(0.2126729 * r + 0.7151522 * g + 0.072175 * b);
  const z = f((0.0193339 * r + 0.119192 * g + 0.9503041 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

// Trung vị từng kênh sau khi bỏ 25% điểm tối nhất và 25% sáng nhất (tránh bóng và vệt loá).
export function robustLinear(pixels) {
  if (pixels.length < 12) return null;
  const l = pixels.map((p) => p.map(toLinear)).sort((a, b) => (a[0] + 2 * a[1] + a[2]) - (b[0] + 2 * b[1] + b[2]));
  const mid = l.slice(l.length >> 2, l.length - (l.length >> 2));
  return [0, 1, 2].map((k) => median(mid.map((p) => p[k])));
}

// Cân màu theo vùng giấy trắng khách chạm vào.
export function whiteBalance(pixels) {
  if (!pixels) return { gains: [1, 1, 1], used: false };
  const clipped = pixels.filter((p) => Math.min(...p) >= 252).length / pixels.length;
  if (clipped > 0.4) return { error: 'The paper area is overexposed. Tap another spot or retake the photo in softer light.' };
  const w = robustLinear(pixels);
  if (!w || Math.max(...w) < 0.12) return { error: 'This area is too dark to be white paper.' };
  if (Math.max(...w) / Math.max(Math.min(...w), 0.001) > 3) return { error: 'This area is too strongly coloured to be white paper.' };
  const y = 0.2127 * w[0] + 0.7152 * w[1] + 0.0722 * w[2];
  const exposure = clamp(TUNING.paperY / y, 0.7, 1.7);
  return { gains: w.map((v) => (y / v) * exposure), used: true, cast: Math.max(...w) / Math.min(...w) };
}

// samples: { left, right, forehead, eye, neck?, lip?, brow?, hair? } là danh sách điểm ảnh [r,g,b].
// Cổ, môi, mày và tóc chỉ để đối chiếu, không tham gia số gộp của da.
export function measure(samples, wb) {
  const lab = (px) => { const v = robustLinear(px || []); return v && linearToLab(v.map((x, i) => clamp(x * wb.gains[i], 0, 1))); };
  const of = (...keys) => Object.fromEntries(keys.map((k) => [k, lab(samples[k])]));
  const regions = of('left', 'right', 'forehead', 'neck'), features = of('eye', 'lip', 'brow', 'hair');
  const parts = [regions.left, regions.right, regions.forehead].filter(Boolean);
  if (parts.length < 2) return { error: 'Not enough skin could be sampled. Please take a front-facing photo with the forehead and cheeks uncovered.' };
  const [L, a, b] = [0, 1, 2].map((k) => median(parts.map((p) => p[k])));
  const { eye } = features, { left: l, right: r } = regions;
  const warnings = [];
  if (l && r && Math.abs(l[0] - r[0]) > 12) warnings.push('The two cheeks are lit unevenly. Please turn the face towards the window.');
  if (L < 30) warnings.push('The photo is slightly dark.');
  if (L > 88) warnings.push('The photo is slightly overexposed.');
  if (wb.used && wb.cast > 1.6) warnings.push('The light has a strong colour cast. Daylight is recommended for a retake.');
  if (!wb.used) warnings.push('Without white-paper calibration, the result is less certain.');
  return { L, a, b, hue: Math.atan2(b, a) * 180 / Math.PI, chroma: Math.hypot(a, b), eyeL: eye ? clamp(eye[0], 5, 60) : 20, wb: wb.used, warnings, regions, features };
}

export function nearestSeasons(warmth, light, clarity) {
  return Object.entries(SEASONS).map(([id, s]) => {
    const [w, v, c] = s.at;
    return { id, d: Math.sqrt(1.3 * (w - warmth) ** 2 + (v - light) ** 2 + 0.7 * (c - clarity) ** 2) };
  }).sort((x, y) => x.d - y.d);
}

export function classify(m, tests) {
  const T = TUNING, W = T.weight;
  const votes = [[clamp((m.hue - T.hueNeutral) / T.hueSpan, -1, 1), m.wb ? W.photo : W.photoNoPaper]];
  const vote = (key, plus, minus) => { if (tests[key] === plus) votes.push([1, W[key]]); if (tests[key] === minus) votes.push([-1, W[key]]); };
  vote('metal', 'gold', 'silver'); vote('white', 'cream', 'white'); vote('drape', 'warm', 'cool');
  const total = votes.reduce((s, v) => s + v[1], 0);
  const warmth = votes.reduce((s, v) => s + v[0] * v[1], 0) / total;

  const hairL = T.hairL[tests.hair] ?? T.hairL.black;
  const skin = clamp((m.L - T.skinLMid) / T.skinLSpan, -1, 1);
  const light = clamp(0.75 * skin + 0.25 * clamp((hairL - 26) / 20, -1, 1), -1, 1);
  const contrast = m.L - (hairL + m.eyeL) / 2;
  const clarity = clamp(0.65 * (contrast - T.contrastMid) / T.contrastSpan + 0.35 * (m.chroma - 20) / 7, -1, 1);

  const ranked = nearestSeasons(warmth, light, clarity);

  const margin = ranked[1].d - ranked[0].d;
  const conflict = votes.some((v) => v[0] > 0.3) && votes.some((v) => v[0] < -0.3);
  let score = (m.wb ? 1 : 0) + (tests.drape === 'warm' || tests.drape === 'cool' ? 1 : 0) + (margin > 0.12 ? 1 : 0) - (conflict ? 1 : 0) - (m.warnings.length > (m.wb ? 0 : 1) ? 1 : 0);
  return { primary: ranked[0].id, secondary: ranked[1].id, warmth, light, clarity, conflict,
    confidence: score >= 3 ? 'high' : score >= 1 ? 'medium' : 'low' };
}

export const CONFIDENCE = { high: 'Fairly certain', medium: 'Moderate', low: 'Needs more testing' };
