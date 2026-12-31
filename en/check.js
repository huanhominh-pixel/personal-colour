// Tự tìm lỗi logic trong kết quả. Mỗi phép kiểm tra trả về một phát hiện và việc cần làm tiếp.
import { TUNING, classify } from './color.js';
import { SEASONS } from './seasons.js';
import { sensitivity, hueOf, compareShots, vn } from './indices.js';

export const LEVELS = ['high', 'medium', 'low', 'open', 'retake'];
export const LEVEL_NAMES = { high: 'Fairly certain', medium: 'Moderate', low: 'Needs more testing', open: 'Borderline', retake: 'Retake needed' };
export const LIMITS = { margin: 0.12, cheekHue: 5, foreheadL: 8, side: 0.3, neckHue: 8, dark: 30, bright: 88 };
export const FINDING_IDS = ['margin', 'cheeks', 'forehead', 'side', 'contrast', 'tests', 'stability', 'white', 'neck', 'shots', 'drapes'];
export const CASE_NAMES = { base: 'All skin areas combined', noForehead: 'Without the forehead, mean of both cheeks', left: 'Left cheek only', right: 'Right cheek only', darker: 'Photo 5 L* points darker', lighter: 'Photo 5 L* points lighter', hair: 'Different hair lightness' };
const AXIS_NAMES = { warmth: 'warm–cool', light: 'light–deep', clarity: 'clear–soft' };
const name = (id) => SEASONS[id].name;

export function check({ m, tests, result, shots, drapes }) {
  const findings = [], N = TUNING.hueNeutral, r = m.regions || {};
  const add = (id, evidence, bad, title, action) => findings.push({ id, status: bad === 'retake' ? 'retake' : bad ? 'warn' : 'ok', title, action, evidence });
  const cases = sensitivity(m, tests), { margin } = cases[0], at = SEASONS[result.primary].at;

  const close = margin < LIMITS.margin;
  add('margin', 'margin_012', close, close ? `The top two sub-seasons are only ${vn(margin, 3)} apart` : `The top two sub-seasons are clearly separate, ${vn(margin, 2)} apart`,
    close ? `Below the 0.12 threshold. Compare ${name(result.primary)} and ${name(result.secondary)} drapes before concluding.` : 'Still confirm with drapes.');

  if (r.left && r.right) {
    const [a, b] = [hueOf(r.left), hueOf(r.right)], gap = Math.abs(a - b), split = (a - N) * (b - N) < 0, bad = gap > LIMITS.cheekHue || split;
    add('cheeks', 'neutral_58', bad, bad ? `The cheeks show two different undertones, ${vn(a)}° and ${vn(b)}°` : `Both cheeks share the same undertone, ${vn(gap)}° apart`,
      bad ? 'Ask whether the client is wearing blush, then measure again on bare skin with even light on both sides.' : 'No action needed.');
  }
  if (r.forehead && (r.left || r.right)) {
    const d = [r.left, r.right].filter(Boolean).map((c) => r.forehead[0] - c[0]).sort((x, y) => Math.abs(x) - Math.abs(y))[0], bad = Math.abs(d) > LIMITS.foreheadL;
    const no = cases.find((c) => c.id === 'noForehead'), kept = no?.primary === cases[0].primary;
    add('forehead', 'phone_colour', bad, bad ? `The forehead is ${vn(Math.abs(d))} points ${d > 0 ? 'lighter' : 'darker'} than the cheeks` : 'The forehead matches the cheeks',
      bad ? `Possibly caused by ${d > 0 ? 'a highlight' : 'a hair shadow'}.${no ? ` Recalculated without the forehead, the leading sub-season ${kept ? 'does not change' : `becomes ${name(no.primary)}`}.` : ''}` : 'No action needed.');
  }
  const wrong = Math.abs(result.warmth) > LIMITS.side && Math.sign(at[0]) !== Math.sign(result.warmth);
  add('side', 'twelve_types', wrong, wrong ? 'The palette falls on the opposite side of the warm–cool axis' : 'The palette does not conflict with the warm–cool axis',
    wrong ? 'Test gold and silver again, then try the orange-red and cherry red drapes.' : 'No action needed.');
  const clear = result.primary.endsWith('_trong'), soft = result.primary.endsWith('_diu'), odd = (clear && result.clarity < 0) || (soft && result.clarity > 0);
  add('contrast', 'contrast', odd, odd ? `The contrast level conflicts with ${name(result.primary)}` : 'The contrast level does not conflict with the sub-season',
    odd ? 'Measure hair and eye lightness again, then try the bright red and dusty red drapes.' : 'No action needed.');
  add('tests', 'phone_colour', result.conflict, result.conflict ? 'The skin tests conflict with the photo measurements' : 'The skin tests do not conflict with the photo measurements',
    result.conflict ? 'Give priority to real drapes. Test again in daylight on bare skin.' : 'No action needed.');
  const moved = cases.filter((c) => !['base', 'hair'].includes(c.id) && c.primary !== cases[0].primary);
  add('stability', 'phone_colour', moved.length > 0, moved.length ? `The leading sub-season changes in ${moved.length} of the tested cases` : 'The leading sub-season holds under every assumption',
    moved.length ? `Use drapes to decide. The leading sub-season changes with: ${moved.map((c) => `${CASE_NAMES[c.id].toLowerCase().replace('l*', 'L*')} (${name(c.primary)})`).join(', ')}.` : 'Changing the skin area or shifting lightness by 5 points gives the same sub-season.');
  const dark = m.L < LIMITS.dark, bright = m.L > LIMITS.bright;
  add('white', 'phone_colour', dark || bright ? 'retake' : !m.wb, dark ? 'The photo is too dark to measure' : bright ? 'The photo is overexposed, so the undertone cannot be measured' : m.wb ? 'The photo is white-balanced against white paper' : 'The photo is not white-balanced against white paper',
    dark || bright ? 'Retake the photo beside a window and tap the face so the camera adjusts the exposure.' : m.wb ? 'No action needed.' : 'Retake the photo with matte white paper beside the face. Coloured light can shift the warm–cool axis.');
  if (r.neck && (r.left || r.right)) {
    const cheeks = [r.left, r.right].filter(Boolean), mean = [0, 1, 2].map((k) => cheeks.reduce((s, c) => s + c[k], 0) / cheeks.length), d = Math.abs(hueOf(r.neck) - hueOf(mean)), bad = d > LIMITS.neckHue;
    add('neck', 'phone_colour', bad, bad ? `Neck and cheeks differ in hue by ${vn(d)}°` : `Neck and cheeks share the same undertone, ${vn(d)}° apart`, bad ? 'The face may be wearing makeup, or the neck may be in the shadow of the chin. Measure again on bare skin.' : 'No action needed.');
  }
  if (shots?.length > 1) {
    const c = compareShots(shots, tests), names = [...new Set(c.primaries)].map(name);
    add('shots', 'phone_colour', !c.agree, c.agree ? `${shots.length} photos give the same sub-season` : `${shots.length} photos give ${names.length} different sub-seasons`,
      c.agree ? `The hue angle varies by ${vn(c.hueSpread)}°.` : `${names.join(', ')}. The hue angle varies by ${vn(c.hueSpread)}°. Retake with the same position and light.`);
  }
  if (drapes?.score) {
    const photo = classify(m, { metal: 'unsure', white: 'unsure', drape: 'unsure', hair: tests.hair });
    const off = Object.keys(AXIS_NAMES).filter((k) => Math.abs(drapes.score[k]) > 0.3 && Math.abs(photo[k]) > 0.2 && Math.sign(drapes.score[k]) !== Math.sign(photo[k]));
    add('drapes', 'context', off.length > 0, off.length ? `The drape record conflicts with the measurements on this axis: ${off.map((k) => AXIS_NAMES[k]).join(', ')}` : 'The drape record does not conflict with the measurements',
      off.length ? 'Give priority to real drapes. Colours on a screen cannot replace fabric.' : 'No action needed.');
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
