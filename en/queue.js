// Danh sách ảnh chờ: ảnh trong thư mục khach-hang và ảnh vừa kéo thả. Ảnh lỗi chỉ báo ở dòng của nó.
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

import { personOf } from './person.js';

export function setupQueue(root, { local, open, auto }) {
  let dropped = [], folder = [], busy = false; const notes = new Map(), bad = new Map(); // tệp không dùng được: true là lý do đã hiện ở khung ảnh
  const load = async (it) => { if (it.file) return it.file; const res = await fetch(`/api/inbox/photo?name=${encodeURIComponent(it.name)}`); if (!res.ok) throw new Error('This photo could not be read.'); return res.blob(); };
  const key = (it) => (it.file ? 'f:' : 'd:') + it.name + it.time;
  const say = (it, text) => { notes.set(key(it), text); draw(); };

  async function one(it, job) {
    try { const text = await job(await load(it), it); if (text) say(it, text); it.ok = true; return true; } catch (e) { bad.set(key(it), job === open); draw(); return false; } // lý do hiện ở khung ảnh, tệp không nằm lại trong danh sách
  }
  async function guarded(fn) { if (busy) return; busy = true; draw(); try { await fn(); } finally { busy = false; draw(); } }
  async function refresh() {
    if (local) try { folder = (await (await fetch('/api/inbox')).json()).items; } catch { folder = []; }
    draw();
  }
  // Ảnh thu nhỏ giúp nhận ra khách. Tệp hỏng thì ghi rõ ở dòng của nó.
  const thumb = (it) => { if (it.status === 'unsupported') return el('i', { className: 'pic' }); const img = el('img', { className: 'pic', alt: '', loading: 'lazy', src: it.file ? (it.url ??= URL.createObjectURL(it.file)) : `/api/inbox/photo?name=${encodeURIComponent(it.name)}&t=${it.time}` }); img.onerror = () => { if (!bad.has(key(it))) bad.set(key(it), false); draw(); }; return img; };
  const about = (it) => { const size = it.file ? it.file.size : it.size; return `${(it.name.split('.').pop() || '').toUpperCase()}${size ? `, ${(size / 1e6).toFixed(1)} MB` : ''}`; };
  function draw() {
    const failed = (x) => bad.has(key(x)) || x.status === 'unsupported', every = [...dropped, ...folder], items = every.filter((x) => !failed(x)), skipped = every.filter((x) => failed(x) && !bad.get(key(x))), fresh = folder.filter((x) => x.status === 'new' && !failed(x) && personOf(x.name));
    const row = (it) => el('li', {}, thumb(it), el('div', {}, el('b', { textContent: it.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ') }), el('small', { textContent: about(it) }), el('small', { className: 'state', textContent: notes.get(key(it)) || it.hint || (it.status === 'done' ? 'Report available' : it.ok ? 'Opened' : it.file || personOf(it.name) ? 'Ready to analyse' : 'Choose Analyse to enter the name and age') })),
      it.status === 'unsupported' ? '' : el('button', { className: 'btn small line', textContent: 'Analyse', disabled: busy, onclick: () => guarded(() => one(it, open)) }));
    root.replaceChildren(...(items.length ? [el('h3', { textContent: `Portraits received: ${items.length}` })] : []),
      ...(local && !items.length ? [el('p', { className: 'quiet', textContent: 'Place photos in the khach-hang/anh-vao folder and choose Reload folder, or drag photos into the panel beside this text.' })] : []),
      ...(items.length ? [el('ul', { className: 'items' }, ...items.map(row))] : []),
      ...(skipped.length ? [el('p', { className: 'quiet', textContent: `Files skipped: ${skipped.length} (${skipped.map((x) => x.name).join(', ')}). Only JPG or PNG portraits can be used.` })] : []),
      ...(local ? [el('div', { className: 'btns' }, ...(fresh.length ? [el('button', { className: 'btn small', disabled: busy, textContent: `Analyse and save reports, new photos: ${fresh.length}`, onclick: () => guarded(async () => { for (const it of fresh) { say(it, 'Analysing'); await one(it, auto); } const keep = new Map(notes); await refresh(); for (const [k, v] of keep) notes.set(k, v); }) })] : []),
        el('button', { className: 'btn small line', disabled: busy, textContent: 'Reload folder', onclick: refresh }))] : []));
  }
  // Mở ảnh dùng được đầu tiên. Ảnh hỏng ở giữa danh sách thì bỏ qua và ghi ở cuối danh sách.
  const openFirst = (list) => guarded(async () => { const miss = []; for (const it of list) { if (await one(it, open)) { for (const x of miss) bad.set(key(x), false); break; } miss.push(it); } });
  refresh();
  return {
    refresh,
    add(files) {
      const list = [...files].map((file) => ({ file, name: file.name, time: file.lastModified, status: 'new' })); const same = (x) => `${x.name}|${x.file.size}`, fresh = new Set(list.map(same)); dropped = [...list.filter((x, i) => list.findIndex((y) => same(y) === same(x)) === i), ...dropped.filter((x) => !fresh.has(same(x)))]; draw();
      openFirst(list);
    },
    // Nút Bắt đầu phân tích: trả về false khi chưa có ảnh nào để mở
    start() {
      const ready = [...dropped, ...folder].filter((x) => !bad.has(key(x)) && x.status !== 'unsupported'), wait = ready.filter((x) => !x.ok && x.status !== 'done');
      if (!ready.length) return false;
      openFirst(wait.length ? wait : ready); return true;
    },
  };
}
