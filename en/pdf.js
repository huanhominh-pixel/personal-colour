// Đổi báo cáo HTML thành tệp PDF ngay trên máy người dùng, không gửi gì đi.
// Mỗi trang A4 là một ảnh nét cao, kèm lớp chữ trong suốt để tìm, bôi đen, chép và bấm liên kết như PDF thường.
const W = 595.28, H = 841.89; // A4, đơn vị điểm
const PX = 210 / 25.4 * 96, PY = 297 / 25.4 * 96, SHARP = 2.5; // 240 điểm ảnh mỗi inch
const num = (x) => String(Math.round(x * 100) / 100);
const hex4 = (s) => [...Array(s.length)].map((_, i) => s.charCodeAt(i).toString(16).padStart(4, '0')).join('').toUpperCase();
const utf16 = (s) => `<FEFF${hex4(s)}>`;
const clean = (s) => s.normalize('NFC').replace(/[\u2060\u200b\u00ad]/g, '');

// pages: [{ jpeg: Uint8Array, width, height, words: [{ text, x, y, w, h }], links: [{ url, x, y, w, h }] }], tọa độ theo tỉ lệ 0 đến 1 từ góc trên trái
export function buildPdf(pages, { title = '', lang = 'vi', date = new Date() } = {}) {
  const enc = new TextEncoder(), parts = [], at = []; let size = 0, last = 0;
  const put = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); size += b.length; };
  const id = () => ++last, obj = (n, body, data) => { at[n] = size; put(`${n} 0 obj\n`); if (data) { put(`<<${body}/Length ${data.length}>>\nstream\n`); put(data); put('\nendstream'); } else put(body); put('\nendobj\n'); };
  put('%PDF-1.7\n'); put(new Uint8Array([37, 226, 227, 207, 211, 10]));
  const root = id(), tree = id(), info = id(), glyph = id();

  // Lớp chữ dùng phông không có nét, mỗi phông tối đa 255 ký tự. Chữ thấp hơn dòng thật để hai dòng sát nhau không đan vào nhau khi chép.
  const chars = [...new Set(pages.flatMap((p) => p.words.flatMap((w) => [...clean(w.text)])).concat(' '))], place = new Map(chars.map((c, i) => [c, [Math.floor(i / 255), i % 255 + 1]])), fonts = [];
  obj(glyph, '', enc.encode('1 0 d0'));
  for (let f = 0; f * 255 < chars.length; f++) {
    const set = chars.slice(f * 255, f * 255 + 255), n = id(), map = id(), code = (i) => (i + 1).toString(16).padStart(2, '0'), rows = [];
    for (let i = 0; i < set.length; i += 100) { const some = set.slice(i, i + 100); rows.push(`${some.length} beginbfchar\n${some.map((c, j) => `<${code(i + j)}> <${hex4(c)}>`).join('\n')}\nendbfchar`); }
    obj(map, '', enc.encode(`/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CMapName /PC${f} def\n/CMapType 2 def\n1 begincodespacerange\n<00> <FF>\nendcodespacerange\n${rows.join('\n')}\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend`));
    obj(n, `<</Type/Font/Subtype/Type3/FontBBox[0 0 1 1]/FontMatrix[1 0 0 1 0 0]/CharProcs<</g ${glyph} 0 R>>/Encoding<</Type/Encoding/Differences[1${'/g'.repeat(set.length)}]>>/FirstChar 1/LastChar ${set.length}/Widths[${set.map(() => 1).join(' ')}]/Resources<<>>/ToUnicode ${map} 0 R>>`);
    fonts.push(n);
  }
  const kids = pages.map((p) => {
    const n = id(), img = id(), body = id(), notes = p.links.map((l) => { const a = id(); obj(a, `<</Type/Annot/Subtype/Link/Border[0 0 0]/Rect[${[l.x * W, H - (l.y + l.h) * H, (l.x + l.w) * W, H - l.y * H].map(num).join(' ')}]/A<</S/URI/URI(${encodeURI(decodeURI(l.url)).replace(/[()\\]/g, '\\$&')})>>>>`); return a; });
    let now = -1; const text = p.words.map((w) => {
      const s = [...clean(w.text)]; if (!s.length) return '';
      let out = `${(w.w * W / s.length).toFixed(4)} 0 0 ${num(w.h * H * 0.6)} ${num(w.x * W)} ${num(H - (w.y + w.h * 0.8) * H)} Tm`, run = '';
      const flush = () => { if (run) out += `<${run}>Tj`; run = ''; };
      for (const c of [...s, ' ']) { const [f, k] = place.get(c); if (f !== now) { flush(); out += `/F${f} 1 Tf `; now = f; } run += k.toString(16).padStart(2, '0'); }
      flush(); return out;
    }).join('\n');
    obj(img, `/Type/XObject/Subtype/Image/Width ${p.width}/Height ${p.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode`, p.jpeg);
    obj(body, '', enc.encode(`q ${W} 0 0 ${H} 0 0 cm /I Do Q\nBT\n${text}\nET`));
    obj(n, `<</Type/Page/Parent ${tree} 0 R/MediaBox[0 0 ${W} ${H}]/Contents ${body} 0 R/Resources<</XObject<</I ${img} 0 R>>/Font<<${fonts.map((f, i) => `/F${i} ${f} 0 R`).join('')}>>>>${notes.length ? `/Annots[${notes.map((a) => `${a} 0 R`).join(' ')}]` : ''}>>`);
    return n;
  });
  obj(tree, `<</Type/Pages/Count ${kids.length}/Kids[${kids.map((k) => `${k} 0 R`).join(' ')}]>>`);
  obj(root, `<</Type/Catalog/Pages ${tree} 0 R/Lang(${lang})/ViewerPreferences<</DisplayDocTitle true>>>>`);
  obj(info, `<</Title${utf16(title)}/Creator(Personal Colour)/CreationDate(D:${date.toISOString().replace(/\D/g, '').slice(0, 14)}Z)>>`);
  const start = size; put(`xref\n0 ${last + 1}\n0000000000 65535 f \n${Array.from({ length: last }, (_, i) => `${String(at[i + 1]).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<</Size ${last + 1}/Root ${root} 0 R/Info ${info} 0 R>>\nstartxref\n${start}\n%%EOF\n`);
  const all = new Uint8Array(size); let i = 0; for (const b of parts) { all.set(b, i); i += b.length; } return all;
}

const pause = (ms = 0) => new Promise((r) => setTimeout(r, ms));
// Safari vẽ lượt đầu có thể thiếu phông hoặc ảnh, nên vẽ lại vài lượt
const again = () => (/AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium/.test(navigator.userAgent) ? 3 : 1);

export async function toPdf(html) {
  const frame = Object.assign(document.createElement('iframe'), { tabIndex: -1, ariaHidden: 'true' }); frame.style.cssText = 'position:fixed;left:-9999px;top:0;width:900px;height:1200px;border:0;pointer-events:none'; document.body.append(frame);
  try {
    const doc = frame.contentDocument; doc.open(); doc.write(html); doc.close();
    // Bỏ kiểu dành cho màn hình hẹp và cho máy in, chỉ giữ khổ A4
    const css = [...doc.styleSheets[0].cssRules].filter((r) => !r.media && !r.cssText.startsWith('@page')).map((r) => r.cssText).join('\n') + '\nbody{background:#fff}.page{margin:0;height:297mm;min-height:0;overflow:hidden}';
    doc.querySelector('style').textContent = css;
    await Promise.all([...doc.images].map((x) => x.decode().catch(() => {}))); doc.body.getBoundingClientRect(); await Promise.all([...doc.fonts].map((f) => f.load().catch(() => {}))); await doc.fonts.ready;
    const canvas = document.createElement('canvas'), g = canvas.getContext('2d'); canvas.width = Math.round(PX * SHARP); canvas.height = Math.round(PY * SHARP);
    const pages = [], xml = new XMLSerializer();
    for (const page of doc.querySelectorAll('.page')) {
      const o = page.getBoundingClientRect(), spot = (r) => ({ x: (r.left - o.left) / PX, y: (r.top - o.top) / PY, w: r.width / PX, h: r.height / PY }), words = [], walk = doc.createTreeWalker(page, 4), range = doc.createRange();
      for (let t; (t = walk.nextNode());) for (const m of t.data.matchAll(/[^\s\u00a0]+/g)) { range.setStart(t, m.index); range.setEnd(t, m.index + m[0].length); const r = range.getClientRects()[0]; if (r?.width && r.height) words.push({ text: m[0], ...spot(r) }); }
      const links = [...page.querySelectorAll('a[href]')].flatMap((a) => [...a.getClientRects()].map((r) => ({ url: a.href, ...spot(r) })));
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${canvas.width}" height="${canvas.height}" viewBox="0 0 ${PX} ${PY}"><foreignObject width="${PX}" height="${PY}"><html xmlns="http://www.w3.org/1999/xhtml"><head><style>${css.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</style></head>${`<body>${xml.serializeToString(page)}</body>`}</html></foreignObject></svg>`;
      const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await img.decode();
      for (let i = again(); i > 0; i--) { g.fillStyle = '#fff'; g.fillRect(0, 0, canvas.width, canvas.height); g.drawImage(img, 0, 0, canvas.width, canvas.height); if (i > 1) await pause(150); }
      const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.92)); if (!blob) throw new Error('canvas');
      pages.push({ jpeg: new Uint8Array(await blob.arrayBuffer()), width: canvas.width, height: canvas.height, words, links }); await pause();
    }
    return new Blob([buildPdf(pages, { title: doc.title, lang: doc.documentElement.lang })], { type: 'application/pdf' });
  } finally { frame.remove(); }
}
