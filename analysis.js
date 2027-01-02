// Từ số đo và câu trả lời ra kết quả đã kiểm tra. Dùng chung cho bảy tab, hàng chờ và báo cáo.
import { classify } from './color.js';
import { suggest } from './drape.js';
import { check, applyReview } from './check.js';
import { sensitivity } from './indices.js';
import { hairGroup, contrastOf } from './guide.js';

export const newTests = (m) => ({ metal: 'unsure', white: 'unsure', drape: 'unsure', hair: hairGroup(m) });

export function reviewPayload(m, result, checked) {
  const cases = sensitivity(m, result.tests);
  return { skin: { L: m.L, a: m.a, b: m.b }, contrast: contrastOf(m, result.tests).gap, axes: { warmth: result.warmth, light: result.light, clarity: result.clarity },
    primary: result.primary, secondary: result.secondary, margin: cases[0].margin, confidence: checked.confidence, tests: result.tests,
    findings: checked.findings.map(({ id, status }) => ({ id, status })), cases: cases.map(({ id, primary }) => ({ id, primary })) };
}

// c: { m, tests, drapes, shots, review: { key, issues } }
export function analyse(c) {
  const result = { ...classify(c.m, c.tests), tests: c.tests }, sheet = suggest(c.drapes || {});
  const auto = check({ m: c.m, tests: c.tests, result, shots: [c.m, ...(c.shots || [])], drapes: sheet });
  const payload = reviewPayload(c.m, result, auto), key = JSON.stringify(payload), reviewed = c.review?.key === key;
  return { result, sheet, payload, key, reviewed, checked: reviewed ? applyReview(auto, c.review.issues) : auto };
}

// Lời tư vấn chỉ còn đúng khi nhánh, câu trả lời và mong muốn của khách chưa đổi
export function advicePayload(c, a) {
  const { warmth, light, clarity, primary, secondary, conflict, tests } = a.result;
  return { warmth, light, clarity, primary, secondary, conflict, confidence: a.checked.confidence, tests, goals: c.goals };
}
export const adviceOf = (c, a) => (c.advice?.key === adviceOf.key(advicePayload(c, a)) ? c.advice.data : null);
adviceOf.key = ({ primary, secondary, tests, goals }) => JSON.stringify([primary, secondary, tests, goals]);
