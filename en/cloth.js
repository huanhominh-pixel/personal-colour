// Đổi màu áo thật trong ảnh thành màu khăn thử. Nếp vải, ánh sáng và tóc giữ của ảnh gốc, da và nền không bị sửa.
// Chỉ tính trên mảng số, không phụ thuộc trình duyệt.
import { toLinear } from './color.js';

const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const BYTE = Uint8ClampedArray.from({ length: 4097 }, (_, i) => { const v = i / 4096; return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)); });
const LIN = Float32Array.from({ length: 256 }, (_, i) => toLinear(i));
const map = (a, f) => { const o = new Float32Array(a.length); for (let i = 0; i < a.length; i++) o[i] = f(a[i], i); return o; };
const quantile = (a, q) => a.sort()[Math.min(a.length - 1, Math.floor(a.length * q))];

// Trung bình trong ô vuông bán kính r, thời gian không phụ thuộc r.
export function box(src, w, h, r) {
  const tmp = new Float32Array(w * h), out = new Float32Array(w * h); r = Math.max(1, Math.round(r));
  for (let y = 0; y < h; y++) {
    const o = y * w; let s = 0, n = 0;
    for (let x = 0; x < Math.min(r, w); x++) { s += src[o + x]; n++; }
    for (let x = 0; x < w; x++) { if (x + r < w) { s += src[o + x + r]; n++; } if (x - r - 1 >= 0) { s -= src[o + x - r - 1]; n--; } tmp[o + x] = s / n; }
  }
  const s = new Float64Array(w); let n = 0;
  for (let y = 0; y < Math.min(r, h); y++) { n++; for (let x = 0; x < w; x++) s[x] += tmp[y * w + x]; }
  for (let y = 0; y < h; y++) {
    if (y + r < h) { n++; const o = (y + r) * w; for (let x = 0; x < w; x++) s[x] += tmp[o + x]; }
    if (y - r - 1 >= 0) { n--; const o = (y - r - 1) * w; for (let x = 0; x < w; x++) s[x] -= tmp[o + x]; }
    const o = y * w; for (let x = 0; x < w; x++) out[o + x] = s[x] / n;
  }
  return out;
}

// Bám mép mặt nạ thô vào mép thật trong ảnh (guided filter).
export function refine(mask, guide, w, h, r, eps = 4e-4) {
  const mI = box(guide, w, h, r), mP = box(mask, w, h, r), cIP = box(map(guide, (v, i) => v * mask[i]), w, h, r), cII = box(map(guide, (v) => v * v), w, h, r);
  const a = map(mI, (m, i) => (cIP[i] - m * mP[i]) / (cII[i] - m * m + eps)), b = map(mI, (m, i) => mP[i] - a[i] * m);
  const A = box(a, w, h, r), B = box(b, w, h, r);
  return map(guide, (v, i) => clamp(A[i] * v + B[i]));
}

// img: điểm ảnh RGBA. masks: hair, face, body, clothes (0..1, cùng cỡ ảnh). fw: bề rộng mặt. chin: tung độ cằm.
export function buildLayer(img, w, h, masks, { fw, chin }) {
  const N = w * h, px = [0, 1, 2].map((k) => { const a = new Float32Array(N); for (let i = 0; i < N; i++) a[i] = LIN[img[i * 4 + k]]; return a; });
  const Y = map(px[0], (_, i) => 0.2127 * px[0][i] + 0.7152 * px[1][i] + 0.0722 * px[2][i]), guide = map(Y, Math.cbrt), r = Math.max(2, 0.025 * fw);
  const garment = map(refine(masks.clothes, guide, w, h, r), (v, i) => smooth(0.18, 0.5, 0.5 * v + 0.5 * masks.clothes[i]));

  // Tóc trên áo: chiếu màu điểm ảnh lên đoạn nối màu nền quanh đó với màu tóc để tách từng sợi.
  const core = map(masks.hair, (v) => (v > 0.85 ? 1 : 0)), away = map(masks.hair, (v) => (v < 0.12 ? 1 : 0)), R = 0.06 * fw;
  const nCore = box(core, w, h, R * 2), nAway = box(away, w, h, R), mean = (c, m, n, rad) => { const s = box(map(c, (v, i) => v * m[i]), w, h, rad); return map(s, (v, i) => v / Math.max(n[i], 1e-4)); };
  const F = px.map((c) => mean(c, core, nCore, R * 2)), B = px.map((c) => mean(c, away, nAway, R)), behind = mean(garment, away, nAway, R), hairG = refine(masks.hair, guide, w, h, r);
  // Mép áo: cùng phép chiếu, giữa màu áo và màu ngay bên ngoài, để không sót viền màu cũ
  const gIn = map(masks.clothes, (v, i) => (v > 0.9 && masks.hair[i] < 0.05 ? 1 : 0)), gOut = map(masks.clothes, (v, i) => (v < 0.08 && masks.hair[i] < 0.1 ? 1 : 0)), Rg = 0.035 * fw;
  const nIn = box(gIn, w, h, Rg), nOut = box(gOut, w, h, Rg), GI = px.map((c) => mean(c, gIn, nIn, Rg)), GO = px.map((c) => mean(c, gOut, nOut, Rg));
  const hair = new Float32Array(N), cover = new Float32Array(N), old = px.map(() => new Float32Array(N));
  for (let i = 0; i < N; i++) {
    let num = 0, den = 0; for (let k = 0; k < 3; k++) { const f = Math.cbrt(F[k][i]), b = Math.cbrt(B[k][i]); num += (Math.cbrt(px[k][i]) - b) * (f - b); den += (f - b) ** 2; }
    const sep = smooth(0.02, 0.09, den) * smooth(0.001, 0.01, nCore[i]) * smooth(0.01, 0.05, nAway[i]);
    const a = Math.max(sep * smooth(0.18, 0.8, num / Math.max(den, 1e-4)) + (1 - sep) * smooth(0.25, 0.75, hairG[i]), smooth(0.93, 0.99, masks.hair[i]));
    hair[i] = a; const t = smooth(0.02, 0.3, a), skin = smooth(0.35, 0.65, masks.face[i] + masks.body[i]);
    let gn = 0, gd = 0; for (let k = 0; k < 3; k++) { const f = Math.cbrt(GI[k][i]), b = Math.cbrt(GO[k][i]); gn += (Math.cbrt(px[k][i]) - b) * (f - b); gd += (f - b) ** 2; }
    const edge = smooth(0.015, 0.06, gd) * smooth(0.01, 0.06, nIn[i]) * smooth(0.01, 0.06, nOut[i]) * (1 - t) * (1 - gIn[i]) * (1 - smooth(0.05, 0.4, masks.hair[i])), g = garment[i] * (1 - edge) + clamp(gn / Math.max(gd, 1e-4)) * edge, part = edge * (1 - smooth(0.85, 1, g));
    cover[i] = (g * (1 - t) + Math.max(garment[i], smooth(0.35, 0.65, behind[i])) * t) * (1 - skin * (1 - g) * (1 - edge));
    for (let k = 0; k < 3; k++) old[k][i] = (px[k][i] * (1 - part) + GI[k][i] * part) * (1 - t) + B[k][i] * t;
  }

  // Áo màu rực: thêm những điểm cùng sắc với áo mà mặt nạ bỏ sót, ví dụ giữa các lọn tóc
  const cu = (i) => (px[0][i] - px[1][i]) / (Y[i] + 0.02), cv = (i) => (px[2][i] - px[1][i]) / (Y[i] + 0.02);
  let gu = 0, gv = 0, gc = 0; for (let i = 0; i < N; i += 3) if (gIn[i]) { gu += cu(i); gv += cv(i); gc++; } gu /= gc || 1; gv /= gc || 1; const len = gu * gu + gv * gv;
  if (len > 0.8) {
    const close = box(gIn, w, h, 0.12 * fw);
    for (let i = 0; i < N; i++) {
      if (close[i] < 0.004 || cover[i] > 0.98 && hair[i] < 0.02) continue;
      const a = cu(i), b = cv(i), along = (a * gu + b * gv) / len, off = Math.abs(a * gv - b * gu) / len;
      const key = smooth(0.3, 0.62, along) * (1 - smooth(0.25, 0.6, off)) * smooth(0.004, 0.03, close[i]) * (1 - smooth(0.5, 0.8, masks.face[i])) * smooth(chin - 0.25 * fw, chin - 0.1 * fw, Math.floor(i / w));
      if (key < 0.01) continue;
      hair[i] *= 1 - key; cover[i] = Math.max(cover[i], key); for (let k = 0; k < 3; k++) old[k][i] = old[k][i] * (1 - key) + px[k][i] * key;
    }
  }

  // Độ sáng thật của vải, so với mức giữa của chính nó
  const inner = []; let area = 0, room = 0;
  for (let y = Math.max(0, Math.round(chin + 0.1 * fw)); y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; room++; if (cover[i] > 0.95 && hair[i] < 0.05) { area++; if ((x + y) % 3 === 0) inner.push(Y[i]); } }
  const ys = Float32Array.from(inner), mid = ys.length ? quantile(ys, 0.55) : 0.5, lo = ys.length ? quantile(ys, 0.02) / mid : 0.5, hi = ys.length ? quantile(ys, 0.98) / mid : 1.2;
  // Vải tối chứa nhiều nhiễu và ít nếp, nên nén biên độ lại
  const gamma = 0.35 + 0.55 * smooth(0.02, 0.25, mid), calm = mid < 0.12 ? box(Y, w, h, 0.006 * fw) : Y;
  const shade = map(Y, (_, i) => { const v = hair[i] > 0.05 || cover[i] < 0.99 ? 0.2127 * old[0][i] + 0.7152 * old[1][i] + 0.0722 * old[2][i] : calm[i]; return clamp(v / mid, lo, hi) ** gamma; });

  // Áo có dùng được không: đủ rộng, một màu, không họa tiết
  const L = map(Y, (v) => Math.log(v + 0.02)), wide = box(L, w, h, 0.05 * fw), u = map(px[0], (_, i) => (px[0][i] - px[1][i]) / (Y[i] + 0.05)), v = map(px[0], (_, i) => (px[2][i] - px[1][i]) / (Y[i] + 0.05));
  let tex = 0, um = 0, vm = 0, n = 0; for (let i = 0; i < N; i += 3) if (cover[i] > 0.95 && hair[i] < 0.05) { tex += Math.abs(L[i] - wide[i]); um += u[i]; vm += v[i]; n++; }
  um /= n || 1; vm /= n || 1; let hue = 0; for (let i = 0; i < N; i += 3) if (cover[i] > 0.95 && hair[i] < 0.05) hue += Math.hypot(u[i] - um, v[i] - vm);
  const stats = { area: area / Math.max(room, 1), texture: tex / (n || 1), colour: hue / (n || 1) / (1 + Math.hypot(um, vm)), mid };
  const reason = mid < 0.012 ? 'The garment is too dark to show the fabric folds.' : stats.area < 0.18 ? 'Too little of the garment is visible in the photo.' : stats.texture > 0.16 || stats.colour > 0.3 ? 'The garment is patterned or multicoloured.' : '';
  return { w, h, img, cover, hair, old, shade, stats, usable: !reason, reason };
}

const linHex = (hex) => [1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16)));
const roll = (v) => (v < 0.85 ? v : 0.85 + 0.15 * (1 - Math.exp(-(v - 0.85) / 0.15)));

// Trả về mảng RGBA mới. Điểm ảnh ngoài áo giữ nguyên từng trị số.
export function paint(layer, hex) {
  const { w, h, img, cover, hair, old, shade } = layer, out = new Uint8ClampedArray(img), c = linHex(hex);
  for (let i = 0; i < w * h; i++) {
    const q = cover[i] * (1 - hair[i]); if (q < 0.004) continue;
    for (let k = 0; k < 3; k++) out[i * 4 + k] = BYTE[Math.round(4096 * clamp(LIN[img[i * 4 + k]] + q * (roll(c[k] * shade[i]) - old[k][i])))];
  }
  return out;
}

// Tìm chỗ đo tóc: tâm gần điểm gợi ý nhất sao cho cả ô bán kính r đều chắc là tóc
export function pickHair(mask, w, h, [wx, wy], r) {
  const R = Math.max(1, Math.round(r)), ok = (x, y) => { for (const [dx, dy] of [[0, 0], [R, 0], [-R, 0], [0, R], [0, -R], [R, R], [-R, R], [R, -R], [-R, -R]]) { const a = x + dx, b = y + dy; if (a < 0 || b < 0 || a >= w || b >= h || mask[b * w + a] < 0.85) return false; } return true; };
  let best = null, d = Infinity;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = (x - wx) ** 2 + (y - wy) ** 2; if (q < d && ok(x, y)) { d = q; best = [x, y]; } }
  return best;
}
