// Trang giới thiệu. Chỉ nói những gì ứng dụng thật sự làm được.
import { card } from './palettes.js';
import { el, duo, WEB } from './dom.js';

const p = (textContent, className = '') => el('p', { textContent, className }), tag = (t) => p(t, 'tag');
const STEPS = [
  ['Đo', 'Chọn một ảnh chụp dưới ánh sáng ban ngày. Ứng dụng lấy màu ở má, trán, cổ, môi, tóc và mắt. Bạn kéo từng điểm đo cho đúng chỗ.'],
  ['Phân tích', `Số đo được so với mười hai nhánh trên ba trục: ấm lạnh, sáng sâu, trong dịu. ${WEB ? 'Lập luận được tự kiểm tra ngay trên máy.' : 'Lập luận được tự kiểm tra và AI Personal Colour rà soát trên số đo, không nhận ảnh.'}`],
  ['Nhận báo cáo', 'Bảng màu có mã, bốn bộ phối trên chính ảnh của khách, gợi ý trang điểm, màu nên để xa mặt và chỗ để chuyên gia ký.'],
];
const PAGES = [
  ['Kết luận', 'Tên nhánh, độ chắc và màu đo được.', ['Nhánh gần nhất và nhánh gần thứ hai', 'Sáu màu đo trên gương mặt, có mã', 'Mười hai màu nên dùng và màu để xa mặt']],
  ['Căn cứ', 'Vì sao ra kết luận đó.', ['Chỉ số L*, a*, b*, góc sắc và ITA°', 'Vị trí trên vòng mười hai nhánh', 'Điều gì sẽ làm kết luận thay đổi']],
  ['Phối đồ', 'Màu đi vào tủ đồ hằng ngày.', ['Bốn bộ phối theo dịp, trên chính ảnh của khách', 'Dải nền, gần mặt và điểm nhấn', 'Cặp phối theo độ tương phản của gương mặt']],
  ['Trang điểm', 'Bản đồ màu để đối chiếu tại quầy.', ['Kem nền, má, mắt, kẻ mắt, son và móng', 'Tóc, trang sức, kính', 'Nên chọn và nên tránh trong từng nhóm']],
];
const FAQ = [
  ['Ứng dụng phân tích màu thế nào?', 'Ứng dụng tìm khuôn mặt, đo màu ở sáu vùng rồi đổi sang hệ CIELAB, hệ màu dựng theo cách mắt người cảm nhận. Số đo được so với vị trí quy ước của mười hai nhánh.'],
  ['Mười hai nhánh là gì?', 'Bốn mùa Xuân, Hạ, Thu, Đông, mỗi mùa chia ba nhánh theo đặc điểm nổi nhất: ấm hay lạnh, sáng hay sâu, trong hay dịu. Đây là quy ước của nghề, chưa phải phân loại đã được khoa học xác nhận.'],
  ['Kết quả chính xác đến đâu?', 'Chưa có con số chính xác được kiểm chứng, nên ứng dụng không công bố tỷ lệ. Mỗi kết quả ghi rõ độ chắc, và khăn thử của chuyên gia là bước chốt.'],
  ['Nên chụp ảnh thế nào?', 'Mặt mộc, nhìn thẳng, cạnh cửa sổ ban ngày, tắt bộ lọc làm đẹp. Đặt một tờ giấy trắng cạnh mặt để ứng dụng cân lại màu.'],
  ['Ảnh của tôi đi đâu?', WEB ? 'Ảnh ở lại trên máy này. Bản dùng thử không gửi ảnh, số đo hay tên đi đâu.' : 'Ảnh ở lại trên máy này. AI Personal Colour chỉ nhận số đo và câu trả lời, không nhận ảnh hay tên.'],
  ['Có mất phí không?', 'Không. Ứng dụng dùng để nghiên cứu và giúp phụ nữ tìm màu tôn nét đẹp của mình.'],
];

export function renderHome(root, open, start) {
  const go = (text) => el('button', { type: 'button', className: 'btn', textContent: text, onclick: start });
  const steps = STEPS.map(([name, text], i) => el('li', {}, el('span', { className: 'num', textContent: i + 1 }), el('div', {}, el('h3', { textContent: name }), p(text))));
  const DOTS = [['Tóc', 60, 24], ['Trán', 42, 42], ['Mắt', 59, 50.5], ['Má', 38, 58], ['Môi', 54, 65], ['Cổ', 44, 77]];
  const pane = el('div', { className: 'pane' }), img = el('img', { alt: '', loading: 'lazy' }), bar = el('div', { className: 'pills' });
  const pick = (i) => {
    const [name, line, items] = PAGES[i]; img.src = `anh/trang-${i + 1}.jpg`; img.alt = `Trang ${name} trong báo cáo mẫu`;
    bar.replaceChildren(...PAGES.map(([n], k) => { const b = el('button', { type: 'button', textContent: `${k + 1}. ${n}`, onclick: () => { pick(k); bar.children[k].focus(); } }); b.setAttribute('aria-pressed', k === i); return b; }));
    pane.replaceChildren(duo('h3', name), p(line), el('ol', {}, ...items.map((x) => el('li', { textContent: x }))));
  };
  pick(0);
  root.replaceChildren(
    el('div', { className: 'hero' }, el('div', {}, el('h1', { tabIndex: -1 }, el('strong', { textContent: 'Sắc màu của bạn' }), el('span', { textContent: 'từ một tấm ảnh.' })),
      p('Mười hai màu nên mặc, màu son và má hồng hợp da, bốn bộ phối trên chính ảnh của bạn và những màu nên để xa mặt.', 'lead'), el('div', { className: 'btns' }, go('Bắt đầu phân tích'), el('button', { type: 'button', id: 'install-home', className: 'btn line', hidden: true, textContent: 'Cài lên máy' })), p('Miễn phí, dùng cho nghiên cứu.', 'small')), el('img', { src: 'anh/mo-dau.jpg', alt: 'Người phụ nữ mặc vest màu kem, cài hoa đỏ' })),
    el('section', { id: 'cach-hoat-dong', className: 'mid-head' }, tag('Từ ảnh đến bảng màu'), duo('h2', 'Cách |hoạt động.'), el('div', { className: 'how' }, el('div', { className: 'scan' }, el('img', { src: 'anh/do-mau.jpg', alt: 'Ảnh chân dung với sáu điểm đo màu', loading: 'lazy' }), ...DOTS.map(([n, x, y]) => { // Chấm nhỏ trên mặt, đường dẫn mảnh, nhãn nằm ngoài lề để không che gương mặt
      const left = x < 50, line = el('span', { className: left ? 'lead-l' : 'lead-r', textContent: n }); line.style.top = y + '%'; line.style.setProperty('--x', (left ? x : 100 - x) + '%'); return line; })), el('ol', { className: 'steps' }, ...steps))),
    el('section', { className: 'mid-head' }, tag('Bạn nhận được gì'), duo('h2', 'Bên trong |báo cáo.'), p('Chọn từng phần để xem báo cáo có gì.', 'lead'), el('div', { className: 'inside' }, el('div', { className: 'sheet' }, img), el('div', {}, bar, pane))),
    el('section', { className: 'mid-head' }, tag('Thư viện màu'), duo('h2', 'Bảng màu |theo mùa.'), el('div', { className: 'cards' }, ...['ha_diu', 'thu_diu', 'xuan_sang', 'dong_sau', 'xuan_am', 'dong_trong'].map((id) => card(id, open))), el('div', { className: 'btns' }, el('button', { type: 'button', className: 'btn line', textContent: 'Xem đủ mười hai nhánh', onclick: () => open('bang') }))),
    el('section', { id: 'hoi-dap', className: 'mid-head' }, tag('Hỏi đáp'), duo('h2', 'Câu hỏi |thường gặp.'), el('div', { className: 'faq' }, ...FAQ.map(([q, a]) => el('details', {}, el('summary', { textContent: q }), p(a))))),
    el('section', {}, el('div', { className: 'act' }, el('div', {}, duo('h2', 'Bắt đầu với |một tấm ảnh.'), p('Ảnh ở lại trên máy của bạn.')), go('Bắt đầu phân tích'))),
    el('footer', {}, el('b', { textContent: 'Personal Colour' }), !WEB && el('p', {}, el('a', { href: 'chuyen-gia', textContent: 'Sổ hồ sơ khách hàng' })), p('Ảnh: Aiony Haust và Jake Nackos trên Unsplash. Báo cáo mẫu dùng ảnh của Jake Nackos.')),
  );
}
