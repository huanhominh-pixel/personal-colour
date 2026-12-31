// Tách tóc, da và áo ngay trên máy, rồi đổi màu áo thật thành màu khăn thử.
import { buildLayer, paint, pickHair } from './cloth.js';

let model;
export function loadSegmenter() {
  model ??= (async () => {
    const { ImageSegmenter, FilesetResolver } = await import('../vendor/vision_bundle.mjs');
    return ImageSegmenter.createFromOptions(await FilesetResolver.forVisionTasks(new URL('../vendor/wasm', import.meta.url).href), {
      baseOptions: { modelAssetPath: 'vendor/selfie_multiclass_256x256.tflite', delegate: 'CPU' }, runningMode: 'IMAGE', outputCategoryMask: false, outputConfidenceMasks: true });
  })().catch((e) => { model = undefined; throw e; });
  return model;
}
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

// source: ảnh đã xoay đúng chiều. p: mốc khuôn mặt theo điểm ảnh của source.
export async function prepareDrape(source, p, maxWidth = 900) {
  const W = source.width, H = source.height, fw = Math.hypot(p[454][0] - p[234][0], p[454][1] - p[234][1]), chin = p[152], mid = (p[234][0] + p[454][0]) / 2;
  const cw = Math.min(W, 2.5 * fw), x0 = Math.max(0, Math.min(W - cw, mid - cw / 2)), y1 = Math.min(H, chin[1] + 1.25 * fw), y0 = Math.max(0, p[10][1] - 0.7 * fw), ch = y1 - y0;
  const k = Math.min(1, maxWidth / cw), w = Math.round(cw * k), h = Math.round(ch * k), c = canvas(w, h), ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(source, x0, y0, cw, ch, 0, 0, w, h);
  const res = (await loadSegmenter()).segment(c), m = res.confidenceMasks, get = (i) => {
    const mw = m[i].width, mh = m[i].height, a = m[i].getAsFloat32Array(), out = new Float32Array(w * h);
    if (mw === w && mh === h) return Float32Array.from(a);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { // nội suy hai chiều
      const fx = Math.max(0, Math.min(mw - 1, (x + 0.5) * mw / w - 0.5)), fy = Math.max(0, Math.min(mh - 1, (y + 0.5) * mh / h - 0.5)), ix = Math.floor(fx), iy = Math.floor(fy), jx = Math.min(mw - 1, ix + 1), jy = Math.min(mh - 1, iy + 1), tx = fx - ix, ty = fy - iy;
      out[y * w + x] = (a[iy * mw + ix] * (1 - tx) + a[iy * mw + jx] * tx) * (1 - ty) + (a[jy * mw + ix] * (1 - tx) + a[jy * mw + jx] * tx) * ty;
    }
    return out;
  };
  const masks = { hair: get(1), body: get(2), face: get(3), clothes: get(4) };
  m.forEach((x) => x.close()); res.close?.();
  const geo = { fw: fw * k, chin: (chin[1] - y0) * k };
  return { ...buildLayer(ctx.getImageData(0, 0, w, h).data, w, h, masks, geo), ...geo, cx: (mid - x0) * k };
}

// Đặt điểm đo tóc lên vùng tóc thật. Khách nghiêng đầu hay tóc cột thì điểm suy từ trục mặt có thể rơi ra nền.
export async function hairSpot(source, p, want, r) {
  const fw = Math.hypot(p[454][0] - p[234][0], p[454][1] - p[234][1]), s = 2.4 * fw, x0 = p[10][0] - s / 2, y0 = p[10][1] - 0.45 * s, n = 256, k = n / s, c = canvas(n, n);
  c.getContext('2d').drawImage(source, x0, y0, s, s, 0, 0, n, n);
  const res = (await loadSegmenter()).segment(c), m = res.confidenceMasks, w = m[1].width, h = m[1].height, mask = Float32Array.from(m[1].getAsFloat32Array()); m.forEach((x) => x.close()); res.close?.();
  const at = pickHair(mask, w, h, [(want[0] - x0) * k * w / n, (want[1] - y0) * k * h / n], r * k * w / n);
  return at && [at[0] * n / w / k + x0, at[1] * n / h / k + y0];
}

// hex là null thì hiện ảnh gốc. Áo dùng được thì đổi màu áo. Nếu không, ảnh gốc giữ nguyên trong khung và màu là một tấm phẳng ngay dưới cổ.
export function drawDrape(target, layer, hex) {
  const { w, h, fw, chin } = layer, full = canvas(w, h), x = target.getContext('2d'); let bottom = h;
  full.getContext('2d').putImageData(new ImageData(hex && layer.usable ? paint(layer, hex) : new Uint8ClampedArray(layer.img), w, h), 0, 0);
  target.height = Math.round(target.width * 1.2); x.imageSmoothingQuality = 'high';
  // Khung 5:6 quanh gương mặt
  const card = layer.usable || !hex ? 0 : 0.3; if (card) bottom = Math.min(h, chin + 0.2 * fw);
  const top = Math.max(0, chin - 1.75 * fw), ratio = target.width / (target.height * (1 - card)), ih = Math.min(bottom - top, w / ratio), iw = ih * ratio, sx = Math.max(0, Math.min(w - iw, layer.cx - iw / 2));
  x.drawImage(full, sx, card ? bottom - ih : Math.min(top, bottom - ih), iw, ih, 0, 0, target.width, target.height * (1 - card));
  if (card) { x.fillStyle = hex; x.fillRect(0, Math.floor(target.height * (1 - card)), target.width, target.height); }
  return target;
}
