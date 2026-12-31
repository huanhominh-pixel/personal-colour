// Họ tên và tuổi in trên báo cáo. Hai thông tin này chỉ nằm trên máy, không gửi cho AI.
export const MIN_AGE = 18;
export function checkPerson(name, age) {
  const n = String(name ?? '').replace(/\s+/g, ' ').trim(), a = /^\d{1,3}$/.test(String(age ?? '').trim()) ? Number(age) : NaN;
  if (!n) return { field: 'name', error: 'Please enter the client’s name so it can be printed on the report.' };
  if (!(a >= 1 && a <= 110)) return { field: 'age', error: 'Please enter the client’s age as a number.' };
  if (a < MIN_AGE) return { field: 'age', error: `The app is only for clients aged ${MIN_AGE} or over.` };
  return { name: n, age: a };
}
// "Nguyen Thu Lan, 32 tuoi 2.jpg" cho ra tên và tuổi, để phân tích cả thư mục mà không phải gõ lại
export function personOf(file) {
  const m = String(file ?? '').normalize('NFC').match(/^(.+?)[\s,_-]+(\d{2,3})[\s_-]*(?:tuổi|tuoi|years?|yo)(?![\p{L}])/iu); if (!m) return null;
  const p = checkPerson(m[1].replace(/[_-]+/g, ' ').replace(/[\s,]+$/, ''), m[2]); return p.error ? null : p;
}
