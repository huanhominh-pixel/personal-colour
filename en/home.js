// Trang giới thiệu. Chỉ nói những gì ứng dụng thật sự làm được.
import { card } from './palettes.js';
import { el, duo, WEB } from './dom.js';

const p = (textContent, className = '') => el('p', { textContent, className }), tag = (t) => p(t, 'tag');
const STEPS = [
  ['Measure', 'Choose a photo taken in daylight. The app samples the cheeks, forehead, neck, lips, hair and eyes. You can drag each measuring point into place.'],
  ['Analyse', `The measurements are compared with twelve sub-seasons on three axes: warm–cool, light–deep and clear–soft. ${WEB ? 'The reasoning is checked automatically on your device.' : 'The reasoning is checked automatically, then reviewed by AI Personal Colour from measurements only, never the photo.'}`],
  ['Get the report', 'A palette with colour codes, four outfits on the client’s own photo, makeup guidance, colours to keep away from the face, and space for the expert to sign.'],
];
const PAGES = [
  ['Conclusion', 'The sub-season, its certainty and the measured colours.', ['The closest and second-closest sub-seasons', 'Six colours measured on the face, with codes', 'Twelve colours to wear and colours to keep away from the face']],
  ['Evidence', 'Why the app reached this conclusion.', ['L*, a*, b*, hue angle and ITA° values', 'Position on the twelve sub-season wheel', 'What would change the conclusion']],
  ['Outfits', 'Colours for the everyday wardrobe.', ['Four outfits by occasion, on the client’s own photo', 'Neutral, near-face and accent proportions', 'Pairings matched to facial contrast']],
  ['Makeup', 'A colour map to compare at the beauty counter.', ['Foundation, cheeks, eyes, eyeliner, lips and nails', 'Hair, jewellery, glasses', 'What to choose and avoid in each group']],
];
const FAQ = [
  ['How does the app analyse colour?', 'The app finds the face, measures six areas and converts them to CIELAB, a colour space modelled on human vision. The measurements are then compared with the conventional positions of the twelve sub-seasons.'],
  ['What are the twelve sub-seasons?', 'Spring, Summer, Autumn and Winter are each divided into three sub-seasons by their dominant trait: warm or cool, light or deep, clear or soft. This is a professional convention, not a scientifically validated classification.'],
  ['How accurate is the result?', 'No accuracy figure has been validated yet, so the app does not publish one. Every result states its level of certainty, and an expert draping session is the deciding step.'],
  ['How should I take the photo?', 'Bare face, looking straight ahead, beside a window in daylight, with beauty filters off. Hold a sheet of white paper beside your face so the app can correct the colour.'],
  ['Where does my photo go?', WEB ? 'The photo stays on this device. The trial version does not send photos, measurements or names anywhere.' : 'The photo stays on this device. AI Personal Colour receives only measurements and answers, never the photo or name.'],
  ['Is there a fee?', 'No. The app is for research and helps women find the colours that enhance their natural beauty.'],
];

export function renderHome(root, open, start) {
  const go = (text) => el('button', { type: 'button', className: 'btn', textContent: text, onclick: start });
  const steps = STEPS.map(([name, text], i) => el('li', {}, el('span', { className: 'num', textContent: i + 1 }), el('div', {}, el('h3', { textContent: name }), p(text))));
  const DOTS = [['Hair', 60, 24], ['Forehead', 42, 42], ['Eyes', 59, 50.5], ['Cheeks', 38, 58], ['Lips', 54, 65], ['Neck', 44, 77]];
  const pane = el('div', { className: 'pane' }), img = el('img', { alt: '', loading: 'lazy' }), bar = el('div', { className: 'pills' });
  const pick = (i) => {
    const [name, line, items] = PAGES[i]; img.src = `anh/en-trang-${i + 1}.jpg`; img.alt = `${name} page from the sample report`;
    bar.replaceChildren(...PAGES.map(([n], k) => { const b = el('button', { type: 'button', textContent: `${k + 1}. ${n}`, onclick: () => { pick(k); bar.children[k].focus(); } }); b.setAttribute('aria-pressed', k === i); return b; }));
    pane.replaceChildren(duo('h3', name), p(line), el('ol', {}, ...items.map((x) => el('li', { textContent: x }))));
  };
  pick(0);
  root.replaceChildren(
    el('div', { className: 'hero' }, el('div', {}, el('h1', { tabIndex: -1 }, el('strong', { textContent: 'Your colours' }), el('span', { textContent: 'from a single photo.' })),
      p('Twelve colours to wear, lipstick and blush shades that suit your skin, four outfits on your own photo, and the colours to keep away from your face.', 'lead'), el('div', { className: 'btns' }, go('Start analysis'), el('button', { type: 'button', id: 'install-home', className: 'btn line', hidden: true, textContent: 'Install' })), p('Free, for research use.', 'small')), el('img', { src: 'anh/mo-dau.jpg', alt: 'Woman in a cream blazer with a red flower' })),
    el('section', { id: 'cach-hoat-dong', className: 'mid-head' }, tag('From photo to palette'), duo('h2', 'How |it works.'), el('div', { className: 'how' }, el('div', { className: 'scan' }, el('img', { src: 'anh/do-mau.jpg', alt: 'Portrait with six colour measuring points', loading: 'lazy' }), ...DOTS.map(([n, x, y]) => { // Chấm nhỏ trên mặt, đường dẫn mảnh, nhãn nằm ngoài lề để không che gương mặt
      const left = x < 50, line = el('span', { className: left ? 'lead-l' : 'lead-r', textContent: n }); line.style.top = y + '%'; line.style.setProperty('--x', (left ? x : 100 - x) + '%'); return line; })), el('ol', { className: 'steps' }, ...steps))),
    el('section', { className: 'mid-head' }, tag('What you receive'), duo('h2', 'Inside |the report.'), p('Choose a section to see what the report contains.', 'lead'), el('div', { className: 'inside' }, el('div', { className: 'sheet' }, img), el('div', {}, bar, pane))),
    el('section', { className: 'mid-head' }, tag('Colour library'), duo('h2', 'Palettes |by season.'), el('div', { className: 'cards' }, ...['ha_diu', 'thu_diu', 'xuan_sang', 'dong_sau', 'xuan_am', 'dong_trong'].map((id) => card(id, open))), el('div', { className: 'btns' }, el('button', { type: 'button', className: 'btn line', textContent: 'View all twelve sub-seasons', onclick: () => open('bang') }))),
    el('section', { id: 'hoi-dap', className: 'mid-head' }, tag('Questions and answers'), duo('h2', 'Frequently |asked questions.'), el('div', { className: 'faq' }, ...FAQ.map(([q, a]) => el('details', {}, el('summary', { textContent: q }), p(a))))),
    el('section', {}, el('div', { className: 'act' }, el('div', {}, duo('h2', 'Start with |a single photo.'), p('Your photo stays on your device.')), go('Start analysis'))),
    el('footer', {}, el('b', { textContent: 'Personal Colour' })),
  );
}
