// Sáu tab phân tích. Mỗi lần dữ liệu đổi thì vẽ lại tab đang mở và trả con trỏ về đúng nút vừa bấm.
import { SEASONS, TESTS, GOALS, TRAITS, colorsOf, messageColor, lookFor } from './seasons.js';
import { el, duo, WEB } from './dom.js';
import { nearStyle } from './palettes.js';
import { adviceOf } from './analysis.js';
import { fabricBlock } from './fabric.js';
import { AXES } from './drape.js';
import { EVIDENCE } from './evidence.js';
import { LEVEL_NAMES, CASE_NAMES } from './check.js';
import { hueOf, itaOf, itaGroup, hexOfLab, labOfHex, ranking, sensitivity, vn } from './indices.js';
import { contrastOf, hairLab, guideFor, combosFor, headline, summary } from './guide.js';
import { faceColors, traitsOf, labWords, outfitsFor, makeupFor } from './look.js';
import { seasonWheel, huePlane, lightnessLadder, axes, rankBars, paletteMap, askFor } from './charts.js';

export { el };
const p = (textContent, className = 'quiet') => el('p', { className, textContent }), h2 = (text) => duo('h2', text), h3 = (textContent) => el('h3', { textContent });
const small = () => { const w = document.getElementById('tab-body')?.clientWidth; return w ? w < 620 : innerWidth < 600; };
// Chọn số cột cho hẹp, vừa, rộng sao cho hàng cuối trống ít ô nhất
export const columns = (n) => [[4, 3], [6, 5, 7], [9, 8, 10, 7]].map((list) => list.map((c) => [c, (c - n % c) % c]).sort((a, b) => a[1] - b[1])[0][0]);
const fit = (n) => columns(n).map((c, i) => `--c${i}:${c}`).join(';');
const chart = (innerHTML) => el('div', { className: 'chart', innerHTML });
const btn = (key, props, ...kids) => { const b = el('button', { type: 'button', ...props }, ...kids); b.dataset.k = key; return b; };
const press = (b, on) => { b.setAttribute('aria-pressed', !!on); return b; };
const ink = (hex) => (labOfHex(hex)[0] < 58 ? '#fff' : '#1c1c1c');
const cells = (tag, list) => el('tr', {}, ...list.map((x) => el(tag, {}, x)));
const table = (head, rows) => el('div', { className: 'tw' }, el('table', {}, el('thead', {}, cells('th', head)), el('tbody', {}, ...rows.map((r) => cells('td', r)))));
const chips = (name, options, value, pick) => el('div', { className: 'chips' }, ...Object.entries(options).map(([v, t]) => press(btn(`${name}:${v}`, { textContent: t, onclick: () => pick(v) }), v === value)));
const asks = (defs, values, pick) => el('div', { className: 'asks' }, ...Object.entries(defs).map(([k, d]) => el('fieldset', {}, el('legend', { textContent: d.q }), chips(k, d.o, values[k], (v) => pick(k, v)))));
const words = (list) => el('dl', { className: 'verdict' }, ...list.map(([k, v]) => el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: v }))));
const tiles = (list, big) => el('div', { className: big ? 'tiles measured' : 'tiles' }, ...list.map((x) => el('div', {}, tint(x.hex), el('b', { textContent: x.name }), el('small', { textContent: x.hex }))));
const tint = (hex) => el('i', { style: `background:${hex}` });

// Khối đọc thêm khi hai nhánh gần nhau: bắt đầu từ đâu, màu nào hợp cả hai, dấu hiệu nào nghiêng về bên nào
function near(c, checked, act) {
  const r = ranking(c.m, c.tests), n = nearStyle(checked.primary, checked.secondary, r[1].d - r[0].d), A = SEASONS[checked.primary].name, B = SEASONS[checked.secondary].name, more = (t, page) => el('button', { type: 'button', className: 'link', textContent: t, onclick: () => act.palette(page) });
  return [el('div', { className: 'near' }, h3('Closest style direction'), p(n.text), el('div', { className: 'halves' }, el('div', {}, h3('Colours that suit both sub-seasons'), tiles(n.shared)), el('div', {}, h3('Signs that help you decide'), ...n.signs.map((x) => el('div', { className: 'sign' }, tint(x.hex), p(x.text))))), p(n.how),
    el('div', { className: 'btns' }, more(`Read about ${A}`, checked.primary), more(`Read about ${B}`, checked.secondary), more('Compare the two sub-seasons', `${checked.primary}~${checked.secondary}`)))];
}

export function renderTabs(root, act) {
  let now = 0;
  const bar = el('div', { className: 'tabs' }), body = el('section'); bar.setAttribute('role', 'tablist'); bar.setAttribute('aria-label', 'Analysis sections'); body.id = 'tab-body'; body.setAttribute('role', 'tabpanel');

  const TABS = [
    ['Conclusion', (c, a) => {
      const { checked } = a, todo = checked.findings.find((f) => f.status !== 'ok'), s = SEASONS[checked.primary], b = SEASONS[checked.secondary], [t1, t2, t3] = traitsOf(a.result);
      // Bấm một ô màu để mặc thử lên ảnh lớn
      const wear = (list, tag, key) => el('div', { className: 'tiles tap fit', style: fit(list.length) }, ...list.map((x) => press(btn(`${key}:${x.name}`, { disabled: !c.layer, onclick: () => act.stage({ ...x, side: tag }, c.stage.b) }, tint(x.hex), el('b', { textContent: x.name }), el('small', { textContent: x.hex })), c.stage?.a.hex === x.hex && c.stage.a.side === tag)));
      return [duo('h1', headline(checked, checked.confidence).replace(', ', ', |').replace(/^([^,|]+) ([^ ,|]+)$/, '$1 |$2')), p(summary(c.m, checked, c.tests), 'lead'),
        words([['Certainty', LEVEL_NAMES[checked.confidence]], ['Warm–cool', t1], ['Light–deep', t2], ['Clear–soft', t3]]),
        ...(['open', 'low'].includes(checked.confidence) ? near(c, checked, act) : []),
        h3('Colours on the client’s face'), tiles(faceColors(c.m, c.tests), true),
        h3(`Wear near the face, ${s.name} palette`), p('Select a colour to try it on the photo.'), wear([...s.face, ...s.accent, ...s.more], s.name, 'near'),
        el('div', { className: 'halves' }, el('div', {}, h3('Everyday neutrals'), wear(s.base, s.name, 'base')), el('div', {}, h3('Keep away from the face'), wear(s.avoid, 'Keep away from the face', 'far'))),
        h3(`Can be borrowed from ${b.name}`), p('The second-closest sub-season. Try these on skin before wearing them.'), wear(b.face, b.name, 'lend'),
        el('div', { className: 'btns' }, btn('pal', { className: 'btn small line', textContent: `Full ${s.name} palette`, onclick: () => act.palette(checked.primary) }), btn('duel', { className: 'btn small line', textContent: `Compare ${s.name} and ${b.name}`, onclick: () => act.palette(`${checked.primary}~${checked.secondary}`) })),
        el('div', { className: 'act' }, el('p', { textContent: todo ? todo.action : `Compare ${SEASONS[checked.primary].name} and ${SEASONS[checked.secondary].name} drapes in daylight to confirm.` }), btn('go3', { className: 'btn', textContent: 'Open the drapes', onclick: () => go(3, true) })),
        h3('Results of tests on real skin'), p('Real fabric tests carry more weight than the photo. Changing an answer recalculates the conclusion at once. The hair group is estimated from the photo, so correct it if needed.'), el('div', { style: 'margin-top:20px' }, asks(TESTS, c.tests, (k, v) => act.set({ tests: { ...c.tests, [k]: v } })))];
    }],
    ['Three axes', (c, { result, checked }) => {
      const s = [SEASONS[checked.primary], SEASONS[checked.secondary]], names = { left: 'Left cheek', right: 'Right cheek', forehead: 'Forehead', neck: 'Neck' }, list = Object.entries(names).filter(([k]) => c.m.regions[k]).map(([k, name]) => ({ name, lab: c.m.regions[k], hex: hexOfLab(c.m.regions[k]) }));
      const rank = ranking(c.m, c.tests), far = ['warm–cool', 'light–deep', 'clear–soft'].map((n, i) => [n, Math.abs(s[0].at[i] - s[1].at[i])]).sort((x, y) => y[1] - x[1])[0][0];
      return [h2(`The ${far} axis |separates ${s[0].name} and ${s[1].name}`), p('Three skin measurements determine most of the conclusion.'),
        el('div', { className: 'lab' }, ...labWords(c.m).map((x) => el('div', {}, el('span', { textContent: x.axis }), el('b', { textContent: x.word }), el('p', { textContent: x.text }), el('small', { textContent: `Measured: ${x.value}` })))),
        h3('Position on the twelve sub-season wheel'), p('The larger the dot, the closer the sub-season is to the measurements.'), el('div', { className: 'wheel chart', innerHTML: seasonWheel(rank, small()) }),
        h3('Position on the three axes'), p('The circle is the client. The vertical marks are the conventional positions of the two closest sub-seasons.'),
        chart(axes([result.warmth, result.light, result.clarity], s, hexOfLab([c.m.L, c.m.a, c.m.b]), small())),
        h3('Distance to the twelve sub-seasons'), p('The shorter the bar, the closer the sub-season is to the measurements.'), chart(rankBars(rank.map((x) => ({ name: SEASONS[x.id].name, d: x.d })), small())),
        h3('Undertone by area'), chart(huePlane(list, small())), h3('Raw measurements'),
        table(['Area', 'L*', 'a*', 'b*', 'Hue angle', 'ITA', 'ITA group'], list.map((x) => [el('span', {}, tint(x.hex), x.name), ...x.lab.map((v) => vn(v)), vn(hueOf(x.lab)) + '°', vn(itaOf(x.lab), 0) + '°', itaGroup(itaOf(x.lab))]))];
    }],
    ['Contrast', (c) => {
      const k = contrastOf(c.m, c.tests), f = c.m.features || {}, skin = [c.m.L, c.m.a, c.m.b], hair = hairLab(c.m, c.tests);
      const parts = [['Hair', hair], ['Eyes', f.eye || [c.m.eyeL, 0, 0]], ['Brows', f.brow], ['Lips', f.lip], ['Skin', skin]].filter(([, v]) => v).map(([name, v]) => ({ name, L: v[0], hex: hexOfLab(v) }));
      return [h2(`Skin and features ${vn(k.gap, 0)} L* points apart, |${k.name} contrast`), p('Each sample is placed at its true L* lightness. By professional convention, the wider the range, the more light–dark contrast the face can carry.'),
        chart(lightnessLadder(parts, 'Hair', 'Skin', small())), h3('How to use this in outfits'), p({ high: 'Keep the two main pieces more than 40 L* points apart. Choose statement jewellery.', medium: 'Keep the two main pieces about 25 to 40 L* points apart. Choose medium-sized jewellery.', low: 'Combine colours of similar lightness, less than 25 L* points apart. Choose fine, delicate jewellery.' }[k.level]), p('If the client changes to a lighter or darker hair colour, measure this section again.')];
    }],
    ['Drapes', (c, a) => {
      const out = [h2('Ten colour pairs, |on the same face'), p('Select a pair to place it on the large photo, then switch between the two colours. The face is unchanged, with white balance applied only when the photo includes white paper.'), p('On-screen colours differ from real fabric, so use this to choose drapes, then test them in daylight.')];
      if (!c.layer) return [...out, p(c.layerError || 'Separating the garment from the photo. The first time may take a few seconds.', 'msg')];
      for (const x of AXES) out.push(h3(`${x.a} or ${x.b.toLowerCase()}`), p(askFor(x.id)), el('div', { className: 'pairs' }, ...x.pairs.map((q) => {
        const on = c.stage?.a.hex === q.a.hex && c.stage?.b.hex === q.b.hex, rate = el('div', { className: 'rate' }); rate.setAttribute('role', 'group'); rate.setAttribute('aria-label', `Score the pair ${q.a.name} and ${q.b.name}`);
        for (const [v, t] of [['a', `${x.a.toLowerCase()} drape`], ['same', 'No difference'], ['b', `${x.b.toLowerCase()} drape`]]) rate.append(press(btn(`${q.id}:${v}`, { textContent: t, onclick: () => act.set({ drapes: { ...c.drapes, [q.id]: c.drapes[q.id] === v ? undefined : v } }) }), c.drapes[q.id] === v));
        return el('div', {}, press(btn(`pair:${q.id}`, { className: 'pair', onclick: () => act.stage({ ...q.a, side: x.a }, { ...q.b, side: x.b }) }, act.thumb(q.a.hex), act.thumb(q.b.hex), el('span', { textContent: `${q.a.name}, ${x.a.toLowerCase()}` }), el('span', { textContent: `${q.b.name}, ${x.b.toLowerCase()}` })), on), rate);
      })));
      out.push(h3('Drape record'), p(a.sheet ? `The drape record leans ${SEASONS[a.sheet.primary].name}, then ${SEASONS[a.sheet.secondary].name}. ${a.sheet.primary === a.checked.primary ? 'Matches the photo measurements.' : `The photo measurements give ${SEASONS[a.checked.primary].name}. When they differ, trust the real drapes.`}` : 'Score at least two pairs on each axis to see which sub-season the drapes favour.'), h3('Compare the two closest sub-seasons'));
      const [i, j] = [a.checked.primary, a.checked.secondary];
      const pal = (id, slot) => el('div', {}, el('h4', { textContent: SEASONS[id].name }), el('div', { className: 'sw' }, ...colorsOf(id).map((x) => press(btn(`${slot}:${x.name}`, { textContent: x.name, style: `background:${x.hex};color:${ink(x.hex)}`, onclick: () => { const v = { ...x, side: SEASONS[id].name }; act.stage(slot === 'a' ? v : c.stage.a, slot === 'b' ? v : c.stage.b, slot); } }), c.stage?.[slot].hex === x.hex && c.stage[slot].side === SEASONS[id].name))), p(`Keep away from the face: ${SEASONS[id].avoid.map((x) => x.name.toLowerCase()).join(', ')}.`, 'far'));
      return [...out, el('div', { className: 'pal' }, pal(i, 'a'), pal(j, 'b')), chart(paletteMap({ name: SEASONS[i].name, colors: colorsOf(i) }, { name: SEASONS[j].name, colors: colorsOf(j) }, c.m.L, small()))];
    }],
    ['Application', (c, a) => {
      const { checked } = a, said = adviceOf(c, a), id = checked.primary, k = contrastOf(c.m, c.tests), g = c.goals, mc = g.trait && messageColor(id, g.trait), full = Object.keys(GOALS).every((x) => g[x]), look = full && lookFor(id, g), all = colorsOf(id);
      return [h2('Four outfits |on the client’s own photo'), p('The garment shows the near-face colour. The strip below shows the neutral, near-face and accent colours.'),
        el('div', { className: 'outfits' }, ...outfitsFor(id).map((o) => btn('fit:' + o.name, { onclick: () => act.stage({ ...o.near, side: o.name }, act.client().stage.b) }, c.layer ? act.thumb(o.near.hex) : tint(o.near.hex), el('span', { className: 'strip' }, tint(o.main.hex), tint(o.near.hex), tint(o.accent.hex)), el('b', { textContent: o.name }), el('small', { textContent: `${o.near.name}, ${o.main.name.toLowerCase()} neutral, ${o.accent.name.toLowerCase()} accent` })))),
        h3(`Fabrics for ${SEASONS[id].name}`), p('Tap a colour to dye the four swatches. The top in the large photo changes to the same colour. Matching fabrics to sub-seasons is a professional convention.'), fabricBlock(id, { hex: c.stage?.a.hex, need: c.need }, (x) => act.stage({ ...x, side: SEASONS[id].name }, act.client().stage.b, 'a', false), (need) => act.set({ need })),
        h3('Makeup map'), p('Colour codes to compare at the beauty counter. This is professional convention, so test on skin before buying.'),
        el('div', { className: 'makeup' }, ...makeupFor(id, c.m).map((r) => el('div', {}, el('div', {}, el('b', { textContent: r.name }), el('p', { textContent: r.note })), tiles(r.shades)))),
        h3('Which trait should people notice first?'), p('The client chooses the trait. The app does not infer personality from the face or the sub-season. Colour associations are general tendencies and can vary from person to person.'),
        el('div', { style: 'margin-top:24px' }, asks(GOALS, g, (x, v) => { act.set({ goals: { ...g, [x]: v } }); if (x === 'trait') { const m = messageColor(id, v); act.stage({ ...m, side: SEASONS[id].name }, act.client().stage.b, 'a', false); } })),
        mc && el('div', { className: 'msgc' }, tint(mc.hex), el('div', {}, el('b', { textContent: mc.name }), p(`The colour in the ${SEASONS[id].name} palette for this trait: ${TRAITS[g.trait].toLowerCase()}. Wear it as a top, scarf or accessory near the face.`))),
        look && h3('Outfit for this occasion'), look && el('div', { className: 'look' }, ...[['60% neutral', look.main, 'occasion'], ['30% near the face', look.near, 'trait'], ['10% accent', look.accent, 'mood']].map(([t, x, q]) => el('div', {}, tint(x.hex), el('b', { textContent: t }), x.name, el('br'), GOALS[q].o[g[q]]))),
        full && !WEB && h3('Styling advice'), full && !WEB && (said ? advice(said, all) : el('div', {}, p('AI Personal Colour writes the advice from measurements and answers, without receiving the photo or the client’s name.'), act.codeField(), el('div', { className: 'btns' }, btn('advise', { className: 'btn', textContent: c.advising ? 'Writing' : 'Write the advice', disabled: c.advising, onclick: act.advise })), p(c.adviceMsg || '', 'msg'))),
        h3(`Nine categories for ${SEASONS[id].name}`), el('ul', { className: 'groups' }, ...guideFor(id, k.level).map(([t, v]) => el('li', {}, el('b', { textContent: t }), el('span', { textContent: v })))),
        h3('Three pairings'), el('div', { className: 'combos' }, ...combosFor(id, k.level).map((x) => el('div', {}, el('div', {}, el('span', { style: `background:${x.base.hex}` }), el('span', { style: `background:${x.top.hex}` })), `${x.top.name}, ${x.base.name.toLowerCase()}. ${vn(x.gap, 0)} L* points apart. ${x.advice}`))),
        h3('Portable colour card'), p('Tap a colour to fill the screen, then hold it beside an item in the shop.'), el('div', { className: 'sw wide fit', style: `margin-top:12px;${fit(all.length)}` }, ...all.map((x, n) => btn(`card:${n}`, { textContent: x.name, style: `background:${x.hex};color:${ink(x.hex)}`, onclick: () => act.full(all, n) })))];
    }],
    ['Checks', (c, a) => {
      const { checked } = a, bad = checked.findings.filter((f) => f.status !== 'ok'), list = [...bad, ...checked.findings.filter((f) => f.status === 'ok')], cases = sensitivity(c.m, c.tests);
      const line = (label, strong, text, warn) => el('li', { className: warn ? 'bad' : '' }, el('div', { className: 'st' }, el('span', { textContent: label })), el('p', {}, el('strong', { textContent: strong + (text ? '. ' : '') }), text));
      const field = (k, label, tag) => { const i = el(tag, { value: c.expert[k] || '', maxLength: k === 'name' ? 120 : 600, oninput: () => { c.expert[k] = i.value; act.edited(); } }); i.dataset.k = 'expert:' + k; return el('label', { className: 'field' }, el('span', { textContent: label }), i); };
      return [h2(bad.length ? `${checked.findings.length} checks, |${bad.length} flagged for expert review` : `All ${checked.findings.length} checks passed`),
        el('ul', { className: 'checks' }, ...list.map((f) => line({ ok: 'Pass', warn: 'Review', retake: 'Retake' }[f.status], f.title, f.status === 'ok' && f.action === 'No action needed.' ? '' : f.action, f.status !== 'ok'))),
        h3('AI Personal Colour review'), a.reviewed ? (checked.issues.length ? el('ul', { className: 'checks', style: 'margin-top:0' }, ...checked.issues.map((i) => line(i.severity === 'lower' ? 'Certainty lowered' : 'Note', i.problem, '', i.severity === 'lower'))) : p('AI Personal Colour has reviewed the measurements and reasoning and raised no further concerns.'))
          : WEB ? p('The checks above ran on this device. The step in which AI Personal Colour reviews the reasoning is only available in the version installed on the expert’s computer.') : el('div', {}, p(c.reviewing ? 'AI Personal Colour is reviewing the measurements and reasoning.' : c.reviewMsg || 'Not yet reviewed by AI Personal Colour.'), act.codeField(), el('div', { className: 'btns' }, btn('review', { className: 'btn small', textContent: 'Review with AI Personal Colour', disabled: c.reviewing, onclick: () => act.review() }))),
        h3('Does the conclusion hold when the assumptions change?'), table(['Assumption', 'Closest sub-season', 'Second sub-season', 'Difference'], cases.map((x) => [CASE_NAMES[x.id], SEASONS[x.primary].name, SEASONS[x.secondary].name, vn(x.margin, 3)])),
        h3('Compare several photos of the same client'), p(c.shots.length ? `Comparing photos: ${c.shots.length + 1}.` : 'Measure one or two more photos to see whether the result repeats.'), el('div', { className: 'btns' }, btn('shot', { className: 'btn small line', textContent: 'Measure another photo of this client', onclick: act.addShot })),
        h3('What each conclusion rests on'), table(['Conclusion', 'Level of evidence', 'Sources and limits'], Object.values(EVIDENCE).map((e) => [e.claim, el('span', { className: 'grade', textContent: e.grade }), el('span', {}, ...e.sources.flatMap((s) => [el('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer', textContent: s.cite }), ` (${s.sample}). `]), e.limit)])),
        h3('Client details on the report'), el('div', { className: 'person' }, ...[['label', 'Client name', 60], ['age', 'Age', 3]].map(([k, label, max]) => { const i = el('input', { value: c[k] ?? '', maxLength: max, inputMode: k === 'age' ? 'numeric' : 'text', autocomplete: 'off', oninput: () => { c[k] = i.value; act.edited(); } }); i.dataset.k = 'person:' + k; return el('label', { className: 'field' }, el('span', { textContent: label }), i); })),
        h3('Expert assessment'), p('This section is printed on the signature page of the report.'), field('note', 'Conclusion after draping', 'textarea'), field('name', 'Expert’s name', 'input')];
    }],
  ];

  function advice(d, all) {
    const by = Object.fromEntries(all.map((x) => [x.name, x]));
    return el('div', {}, p(d.tom_tat, ''), h3('Message'), p(d.thong_diep, ''), h3('Why this result'), el('ul', { className: 'plain' }, ...d.ly_do.map((t) => el('li', { textContent: t }))),
      ...d.bo_do.flatMap((o) => [h3(o.ten), p(o.mo_ta, ''), el('div', { className: 'look', style: 'margin-top:12px' }, ...[['Neutral', o.nen], ['Near the face', o.gan_mat], ['Accent', o.nhan]].map(([t, n]) => el('div', {}, tint(by[n].hex), el('b', { textContent: t }), n)))]),
      h3('Makeup'), p(d.trang_diem, ''), h3('Accessories'), p(d.phu_kien, ''), h3('Next steps'), p(d.buoc_tiep, ''), p('This section was written by AI Personal Colour.'));
  }

  const buttons = TABS.map(([name], i) => { const b = btn(`tab:${i}`, { textContent: name, onclick: () => go(i) }); b.id = `tab-${i}`; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'tab-body'); return b; });
  bar.append(...buttons); root.replaceChildren(bar, body);
  let narrow = small(); new ResizeObserver(() => { if (body.clientWidth && small() !== narrow && root.contains(body)) { narrow = !narrow; update(); } }).observe(body);
  bar.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); go((now + d + TABS.length) % TABS.length, true); } };

  function update() {
    const k = document.activeElement?.dataset?.k, inside = body.contains(document.activeElement);
    buttons.forEach((b, i) => { b.setAttribute('aria-selected', i === now); b.tabIndex = i === now ? 0 : -1; }); body.setAttribute('aria-labelledby', `tab-${now}`);
    body.replaceChildren(...TABS[now][1](act.client(), act.analysis()).filter(Boolean));
    if (inside && k) body.querySelector(`[data-k="${CSS.escape(k)}"]`)?.focus({ preventScroll: true });
  }
  function go(i, focus) {
    now = i; update(); const top = bar.parentElement.getBoundingClientRect().top + scrollY; if (scrollY > top) scrollTo(0, top);
    if (focus) buttons[i].focus({ preventScroll: true }); bar.scrollLeft = buttons[i].offsetLeft - 60;
  }
  return { update, go };
}
