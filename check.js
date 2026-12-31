// Tự tìm lỗi logic trong kết quả. Mỗi phép kiểm tra trả về một phát hiện và việc cần làm tiếp.
import { TUNING, classify } from './color.js';
import { SEASONS } from './seasons.js';
import { sensitivity, hueOf, compareShots, vn } from './indices.js';

export const LEVELS = ['high', 'medium', 'low', 'open', 'retake'];
export const LEVEL_NAMES = { high: 'Khá chắc', medium: 'Tương đối', low: 'Cần thử thêm', open: 'Giao thoa', retake: 'Cần chụp lại' };
export const LIMITS = { margin: 0.12, cheekHue: 5, foreheadL: 8, side: 0.3, neckHue: 8, dark: 30, bright: 88 };
export const FINDING_IDS = ['margin', 'cheeks', 'forehead', 'side', 'contrast', 'tests', 'stability', 'white', 'neck', 'shots', 'drapes'];
export const CASE_NAMES = { base: 'Gộp các vùng da', noForehead: 'Bỏ trán, lấy trung bình hai má', left: 'Chỉ má trái', right: 'Chỉ má phải', darker: 'Ảnh tối đi 5 bậc L*', lighter: 'Ảnh sáng thêm 5 bậc L*', hair: 'Đổi độ sáng tóc' };
const AXIS_NAMES = { warmth: 'ấm lạnh', light: 'sáng sâu', clarity: 'trong dịu' };
const name = (id) => SEASONS[id].name;

export function check({ m, tests, result, shots, drapes }) {
  const findings = [], N = TUNING.hueNeutral, r = m.regions || {};
  const add = (id, evidence, bad, title, action) => findings.push({ id, status: bad === 'retake' ? 'retake' : bad ? 'warn' : 'ok', title, action, evidence });
  const cases = sensitivity(m, tests), { margin } = cases[0], at = SEASONS[result.primary].at;

  const close = margin < LIMITS.margin;
  add('margin', 'margin_012', close, close ? `Hai nhánh đầu chỉ cách nhau ${vn(margin, 3)}` : `Hai nhánh đầu tách nhau rõ, cách ${vn(margin, 2)}`,
    close ? `Dưới mốc 0,12. So khăn của ${name(result.primary)} với ${name(result.secondary)} trước khi kết luận.` : 'Vẫn xác nhận bằng khăn thử.');

  if (r.left && r.right) {
    const [a, b] = [hueOf(r.left), hueOf(r.right)], gap = Math.abs(a - b), split = (a - N) * (b - N) < 0, bad = gap > LIMITS.cheekHue || split;
    add('cheeks', 'neutral_58', bad, bad ? `Hai má cho hai sắc khác nhau, ${vn(a)}° và ${vn(b)}°` : `Hai má cùng sắc, lệch ${vn(gap)}°`,
      bad ? 'Hỏi khách có đánh phấn má không, rồi đo lại trên mặt mộc với ánh sáng đều hai bên.' : 'Không cần xử lý.');
  }
  if (r.forehead && (r.left || r.right)) {
    const d = [r.left, r.right].filter(Boolean).map((c) => r.forehead[0] - c[0]).sort((x, y) => Math.abs(x) - Math.abs(y))[0], bad = Math.abs(d) > LIMITS.foreheadL;
    const no = cases.find((c) => c.id === 'noForehead'), kept = no?.primary === cases[0].primary;
    add('forehead', 'phone_colour', bad, bad ? `Trán ${d > 0 ? 'sáng' : 'tối'} hơn má ${vn(Math.abs(d))} bậc` : 'Trán khớp với má',
      bad ? `Có thể do ${d > 0 ? 'vệt sáng' : 'bóng tóc'}.${no ? ` Tính lại không dùng trán, nhánh đầu ${kept ? 'không đổi' : `thành ${name(no.primary)}`}.` : ''}` : 'Không cần xử lý.');
  }
  const wrong = Math.abs(result.warmth) > LIMITS.side && Math.sign(at[0]) !== Math.sign(result.warmth);
  add('side', 'twelve_types', wrong, wrong ? 'Bảng màu nằm trái phía với trục ấm lạnh' : 'Bảng màu không trái phía với trục ấm lạnh',
    wrong ? 'Thử lại vàng và bạc, sau đó thử cặp khăn đỏ cam và đỏ anh đào.' : 'Không cần xử lý.');
  const clear = result.primary.endsWith('_trong'), soft = result.primary.endsWith('_diu'), odd = (clear && result.clarity < 0) || (soft && result.clarity > 0);
  add('contrast', 'contrast', odd, odd ? `Độ tương phản trái với nhánh ${name(result.primary)}` : 'Độ tương phản không trái với nhánh',
    odd ? 'Đo lại độ sáng tóc và mắt, rồi thử cặp khăn đỏ tươi và đỏ khói.' : 'Không cần xử lý.');
  add('tests', 'phone_colour', result.conflict, result.conflict ? 'Phép thử trên da trái chiều với số đo ảnh' : 'Phép thử trên da không trái với số đo ảnh',
    result.conflict ? 'Ưu tiên khăn thật. Thử lại dưới ánh sáng ban ngày trên mặt mộc.' : 'Không cần xử lý.');
  const moved = cases.filter((c) => !['base', 'hair'].includes(c.id) && c.primary !== cases[0].primary);
  add('stability', 'phone_colour', moved.length > 0, moved.length ? `Nhánh đầu đổi ở ${moved.length} giả định` : 'Nhánh đầu đứng vững khi đổi giả định',
    moved.length ? `Dùng khăn thử để chốt. Nhánh đầu đổi khi: ${moved.map((c) => `${CASE_NAMES[c.id].toLowerCase().replace('l*', 'L*')} (${name(c.primary)})`).join(', ')}.` : 'Đổi vùng da và đổi độ sáng 5 bậc đều cho cùng một nhánh.');
  const dark = m.L < LIMITS.dark, bright = m.L > LIMITS.bright;
  add('white', 'phone_colour', dark || bright ? 'retake' : !m.wb, dark ? 'Ảnh quá tối để đo' : bright ? 'Ảnh cháy sáng, không đo được sắc da' : m.wb ? 'Ảnh đã cân bằng giấy trắng' : 'Ảnh chưa cân bằng giấy trắng',
    dark || bright ? 'Chụp lại cạnh cửa sổ, chạm vào gương mặt để máy chỉnh sáng.' : m.wb ? 'Không cần xử lý.' : 'Chụp lại có giấy trắng mờ cạnh mặt. Màu đèn có thể làm lệch trục ấm lạnh.');
  if (r.neck && (r.left || r.right)) {
    const cheeks = [r.left, r.right].filter(Boolean), mean = [0, 1, 2].map((k) => cheeks.reduce((s, c) => s + c[k], 0) / cheeks.length), d = Math.abs(hueOf(r.neck) - hueOf(mean)), bad = d > LIMITS.neckHue;
    add('neck', 'phone_colour', bad, bad ? `Cổ và má lệch sắc ${vn(d)}°` : `Cổ và má cùng sắc, lệch ${vn(d)}°`, bad ? 'Mặt có thể đang trang điểm, hoặc cổ nằm trong bóng cằm. Đo lại trên mặt mộc.' : 'Không cần xử lý.');
  }
  if (shots?.length > 1) {
    const c = compareShots(shots, tests), names = [...new Set(c.primaries)].map(name);
    add('shots', 'phone_colour', !c.agree, c.agree ? `${shots.length} ảnh cho cùng một nhánh` : `${shots.length} ảnh cho ${names.length} nhánh khác nhau`,
      c.agree ? `Góc sắc dao động ${vn(c.hueSpread)}°.` : `${names.join(', ')}. Góc sắc dao động ${vn(c.hueSpread)}°. Chụp lại với cùng vị trí và ánh sáng.`);
  }
  if (drapes?.score) {
    const photo = classify(m, { metal: 'unsure', white: 'unsure', drape: 'unsure', hair: tests.hair });
    const off = Object.keys(AXIS_NAMES).filter((k) => Math.abs(drapes.score[k]) > 0.3 && Math.abs(photo[k]) > 0.2 && Math.sign(drapes.score[k]) !== Math.sign(photo[k]));
    add('drapes', 'context', off.length > 0, off.length ? `Phiếu khăn trái với số đo ở trục ${off.map((k) => AXIS_NAMES[k]).join(', ')}` : 'Phiếu khăn không trái với số đo',
      off.length ? 'Ưu tiên khăn thật. Màu trên màn hình không thay được vải.' : 'Không cần xử lý.');
  }

  // Độ chắc: ảnh hỏng thì chụp lại, hai nhánh hòa thì "Giao thoa", các nghi vấn khác hạ bậc nhưng không xuống dưới "Cần thử thêm".
  const warn = (id) => findings.some((f) => f.id === id && f.status === 'warn');
  let level = LEVELS.indexOf(result.confidence);
  if (['cheeks', 'forehead', 'side', 'contrast', 'neck', 'drapes'].some(warn)) level++;
  if (['stability', 'shots'].some(warn)) level = 2;
  const confidence = findings.some((f) => f.status === 'retake') ? 'retake' : close ? 'open' : LEVELS[Math.min(2, level)];
  return { primary: result.primary, secondary: result.secondary, findings, confidence };
}

// Ghép nghi vấn của Claude. Claude không đổi được nhánh và không nâng được độ chắc.
export function applyReview(checked, issues) {
  return { ...checked, issues, confidence: issues.some((i) => i.severity === 'lower') ? { high: 'medium', medium: 'low' }[checked.confidence] || checked.confidence : checked.confidence };
}
