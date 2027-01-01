// A computer that does not exist: its desktop, windows, files and talks. The video and the demo in the browser show it.
// lang: ru or en; now: seconds; clock: the time on the taskbar
export const W = 1920, H = 1080;
export default function world(lang, now, clock = '23:47') {
const L = (ru, en) => lang == 'ru' ? ru : en;

/* ---------- a desktop that does not exist ---------- */
const bar = (w, c, o = 1) => `<i style="display:inline-block;height:9px;border-radius:5px;margin:0 9px 0 0;width:${w}px;background:${c};opacity:${o}"></i>`;
let seed = 11; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const code = Array.from({ length: 25 }, (_, i) => `<div style="height:23px;padding-left:${[0, 28, 56, 56, 28][i % 5]}px">${Array.from({ length: 2 + R() * 4 | 0 }, () => bar(30 + R() * 110, ['#6fd3ff', '#c5a5ff', '#ffd28a', '#8fe3b0', '#c8d0e0'][R() * 5 | 0])).join('')}</div>`).join('');
const WINS = [
  { t: 'water.glsl', dark: 1, x: 96, y: 92, w: 960, h: 650, b: `<div style="display:flex;height:100%"><div style="width:190px;background:#15181f;padding:22px 18px">${Array.from({ length: 13 }, (_, i) => `<div style="height:31px;padding-left:${i % 4 ? 16 : 0}px">${bar(66 + R() * 64, i == 5 ? '#6fd3ff' : '#4c556a')}</div>`).join('')}</div><div style="padding:24px 28px">${code}</div></div>` },
  { t: L('Как светится вода', 'How water glows'), x: 830, y: 200, w: 900, h: 700, b: `<div style="padding:44px 70px;background:#fff;height:100%"><h1 style="font-size:44px;margin:0 0 20px;color:#14203a">${L('Как светится вода', 'How water glows')}</h1>${[640, 700, 610, 690, 420].map(w => `<div style="height:24px">${bar(w, '#c3cad8')}</div>`).join('')}<div style="height:230px;margin:22px 0;border-radius:10px;background:radial-gradient(circle at 70% 25%,#fff 0 6%,#8fe6ff 8%,transparent 40%),linear-gradient(#1fb6ff,#0a2f9c)"></div>${[660, 590, 700].map(w => `<div style="height:24px">${bar(w, '#c3cad8')}</div>`).join('')}</div>` },
  { t: L('Плеер', 'Player'), dark: 1, x: 1270, y: 690, w: 560, h: 220, b: `<div style="display:flex;gap:26px;padding:26px"><div style="width:122px;height:122px;border-radius:10px;background:linear-gradient(135deg,#ff8a5c,#7a3cff)"></div><div><div style="font-size:28px;color:#fff;margin:6px 0 10px">${L('Полночь под водой', 'Midnight underwater')}</div>${bar(150, '#7d879c')}<div style="margin-top:36px;width:330px;height:6px;border-radius:3px;background:linear-gradient(90deg,#6fd3ff 42%,#3b4252 42%)"></div></div></div>` },
];
const winHTML = (w, i, at) => `<div id="w${i}" style="position:absolute;left:${at ? w.x : 0}px;top:${at ? w.y : 0}px;width:${w.w}px;height:${w.h}px;overflow:hidden;background:${w.dark ? '#1c1f27' : '#fbfbfc'};${at ? 'border-radius:10px;box-shadow:0 24px 70px #0007' : ''}"><div style="height:42px;line-height:42px;padding:0 18px;font-size:17px;background:${w.dark ? '#272b35' : '#e9edf3'};color:${w.dark ? '#cfd5e2' : '#333a48'}">${w.t}<span style="float:right;letter-spacing:22px;margin-right:-14px">–□✕</span></div><div style="height:${w.h - 42}px">${w.b}</div></div>`;
const deskHTML = (list, wall) => `<body style="margin:0;width:${W}px;height:${H}px;overflow:hidden;font-family:'Segoe UI',sans-serif;background:${wall}"><svg style="position:absolute;inset:0" viewBox="0 0 1920 1080"><path d="M0 760Q400 560 820 720T1920 600V1080H0z" fill="#7d4f86" opacity=".55"/><path d="M0 880Q520 700 1000 860T1920 760V1080H0z" fill="#3c2f63" opacity=".8"/></svg>${list.map(i => winHTML(WINS[i], i, 1)).join('')}<div style="position:absolute;left:0;right:0;bottom:0;height:56px;background:#e8eef7ee;text-align:center;padding-top:11px;box-sizing:border-box">${['#1f6bff', '#ffcf5c', '#1c1f27', '#28b487', '#ff6b4a', '#7a3cff', '#12a5c4'].map(c => `<i style="display:inline-block;width:34px;height:34px;border-radius:8px;margin:0 9px;background:${c}"></i>`).join('')}<b style="position:absolute;right:26px;top:16px;font-weight:400;font-size:18px;color:#1b2333">${clock}</b></div></body>`;
const WALL = 'linear-gradient(#5b7fc4,#e8a07c 70%)';

/* ---------- what the sections show ---------- */
const hour = f => Array.from({ length: 180 }, (_, i) => Math.round(Math.max(0, Math.min(100, f(i))))), bump = (i, at, w) => Math.exp(-(((i - at) / w) ** 2));
const dayAt = (n, t) => { const x = new Date(now * 1e3); return Math.round(new Date(x.getFullYear(), x.getMonth(), x.getDate() + n, t ? t[0] : 0, t ? t[1] : 0) / 1e3) };
const act = (...l) => l.map(label => ({ label, kind: label == L('Закрыть', 'Close') ? 'close' : 'open' }));
const D = {
  lang: L('ru', 'en'), host: 'NIGHT-PC', load: { cpu: 23, cpuTop: 'Blender', cpuTopV: 14, gpu: 41, mem: 9.4, memAll: 16, memTop: 'Firefox', memTopV: 2.1, free: 212, disk: 512, ac: false, bat: 64, left: 9300, up: 190000, threads: 16, ready: true },
  sound: { ok: true, vol: 40, mute: false, name: L('Наушники (Studio)', 'Headphones (Studio)') }, mic: { ok: true, vol: 90, mute: false, name: L('Микрофон', 'Microphone') }, bright: 70, net: 'Home',
  files: [[L('Билеты на концерт', 'Concert tickets'), 'pdf', 'doc', 4.2e5], [L('Луна над морем', 'Moon over the sea'), 'jpg', 'pic', 6.1e6], [L('Шрифты', 'Fonts'), 'zip', 'zip', 2.4e7], [L('План поездки', 'Trip plan'), 'docx', 'doc', 8.8e4], [L('Обложка альбома', 'Album cover'), 'png', 'pic', 3.3e6], [L('Бюджет', 'Budget'), 'xlsx', 'doc', 5.1e4], [L('Волны', 'Waves'), 'mp4', '', 4.8e8]].map(([name, ext, kind, size], i) => ({ name, ext, kind, size, time: now - 900 - i * 21000 })),
  devs: [{ kind: 'sound', name: L('Наушники (Studio)', 'Headphones (Studio)'), bus: 'bt', bat: 72 }, { kind: 'mouse', name: 'MX Master', bus: 'bt', bat: 18 }, { kind: 'keyboard', name: '', bus: 'in', bat: -1 }, { kind: 'screen', name: '', bus: 'in', bat: -1, size: '2560×1440', hz: 144, count: 1 }, { kind: 'pad', name: L('Геймпад', 'Gamepad'), bus: 'usb', bat: -1 }],
  apps: [['Firefox', 1.9, 1], [L('Код', 'Code'), .8, 2], [L('Плеер', 'Player'), .21, 1], ['Blender', 3.4, 1], [L('Заметки', 'Notes'), 0, 0], ['Steam', 0, 0], [L('Терминал', 'Terminal'), 0, 0]].map(([name, mem, wins]) => ({ name, mem, run: !!wins, wins, acts: wins ? act(L('Перейти к окну', 'Switch to window'), L('Новое окно', 'New window'), L('Закрыть', 'Close')) : act(L('Запустить', 'Start')) })),
  agents: [{ name: 'Claude', time: now - 20, text: L('Сделай, чтобы лунный свет дрожал на воде', 'Make the moonlight shimmer on the water'), dir: 'moonlight' }, { name: 'Codex', time: now - 5400, text: L('Напиши тесты для сохранения окон', 'Write tests for saving windows'), dir: 'desktop' }, { name: 'Gemini', time: now - 190000, text: L('Подбери маршрут на три дня у моря', 'Plan a three-day route by the sea'), dir: 'trip' }],
  wins: [[L('Код', 'Code'), 'water.glsl', 0], ['Firefox', L('Как светится вода', 'How water glows'), 1], [L('Плеер', 'Player'), L('Полночь под водой', 'Midnight underwater'), 2]].map(([app, title, pic]) => ({ app, title, pic, min: false })),
  desks: [{ name: L('Код, Firefox, Плеер', 'Code, Firefox, Player'), time: now - 7300, count: 3 }, { name: L('Blender, Заметки', 'Blender, Notes'), time: now - 180000, count: 2 }, null], back: 'water.glsl', backApp: L('Код', 'Code'), took: [],
  mix: [[L('Плеер', 'Player'), 55, true], ['Firefox', 30, true], ['Blender', 100, false]].map(([name, vol, live]) => ({ name, vol, live })),
  media: [{ app: L('Плеер', 'Player'), title: L('Полночь под водой', 'Midnight underwater'), artist: L('Тихий отлив', 'Low Tide'), album: L('Лунный свет', 'Moonlight'), play: true, cur: true, pos: 92, dur: 219, cover: 'demo', prev: true, next: true, toggle: true }],
  clips: [['text', L('Вода должна светиться там, где на неё падает луна', 'The water should glow where the moon falls on it'), '', 49, L('Заметки', 'Notes')], ['pic', '', '', 0, 'Blender', 960, 650], ['link', 'https://example.com/how-water-glows', '', 35, 'Firefox'], ['files', L('Луна над морем', 'Moon over the sea'), 'jpg', 1, ''], ['secret', '', '', 0, 'Firefox']].map(([kind, text, ext, len, from, w = 0, h = 0], i) => ({ id: 9 - i, kind, text, ext, len, from, w, h, time: now - 200 - i * 1700 })),
  shelf: [[L('План поездки', 'Trip plan'), 'docx', 'doc', 8.8e4], [L('Вода', 'Water'), 'blend', '', 3.1e7], [L('Проект', 'Project'), '', 'dir', 0]].map(([name, ext, kind, size], i) => ({ name, ext, kind, size, gone: false, time: now - 4000 - i * 30000 })),
  hist: { cpu: hour(i => 18 + 9 * Math.sin(i / 11) + 6 * Math.sin(i / 2.3) + 46 * bump(i, 96, 13)), mem: hour(i => 44 + i / 12 + 3 * Math.sin(i / 17)), gpu: hour(i => 12 + 5 * Math.sin(i / 6) + 62 * bump(i, 100, 16) + 20 * bump(i, 165, 9)), disk: hour(i => 4 + 3 * Math.sin(i / 3) + 50 * bump(i, 40, 4) + 34 * bump(i, 118, 6)), bat: hour(i => 91 - i * .15) },
  events: [[0, [20, 20], 10, L('Созвон с командой', 'Call with the team')], [0, null, 0, L('Оплатить хостинг', 'Pay for hosting')], [1, [11, 30], 30, L('Показать меню друзьям', 'Show the menu to friends')], [3, [19, 0], 60, L('Концерт у моря', 'Concert by the sea')], [6, null, 0, L('День рождения Ани', "Anna's birthday")], [9, [9, 15], 60, L('Поезд', 'Train')], [-4, [18, 0], 10, L('Кино', 'Cinema')]].map(([d, t, warn, title], i) => ({ id: 900 + i, title, time: dayAt(d, t), all: !t, warn })).sort((a, b) => a.time - b.time),
  notes: [[L('Купить в дорогу\nвода\nнаушники\nзарядка\nплёнка для камеры', 'For the trip\nwater\nheadphones\ncharger\nfilm for the camera'), true], [L('Идея для ролика\nОстановить рабочий стол и утопить окна в море', 'An idea for a clip\nFreeze the desktop and sink the windows into the sea'), false], [L('Посмотреть\nфильм про глубину', 'To watch\nthe film about the deep'), false]].map(([text, pin], i) => ({ id: 700 + i, text, pin, time: now - 1200 - i * 52000 })),
  view: { theme: 0, accent: 0, tilt: 50, clock: 0 },
  key: L('Alt + Ё', 'Alt + `'), upd: { now: '1.1.0', new: '', auto: true },
};
const COVER = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ff8a5c"/><stop offset="1" stop-color="#7a3cff"/></linearGradient></defs><rect width="100" height="100" fill="url(#g)"/><circle cx="66" cy="34" r="17" fill="#fff3df"/><path d="M0 64q25-9 50 0t50 0v36H0z" fill="#2b1a66" opacity=".7"/><path d="M0 78q25-9 50 0t50 0v22H0z" fill="#150b3d"/></svg>';

/* ---------- what the program would answer ---------- */
const sorted = () => D.notes.sort((a, b) => b.pin - a.pin || b.time - a.time), later = L('В программе это ', 'In the program this ');
// returns the answer of the program; say is what a person is told on the desktop when the menu has closed
const doIt = (what, i, a) => {
  const ok = note => ({ note: note || '', ok: true }), shut = say => ({ close: true, say });
  if (what == 'volume') return D.sound.vol = i, {};
  if (what == 'bright') return D.bright = i, {};
  if (what == 'mute') return D.sound.mute = !!i, {};
  if (what == 'mic') return D.mic.mute = !!i, {};
  if (what == 'appvol') return D.mix[i].vol = a, {};
  if (what == 'track') { const t = D.media[i]; if (!a) t.play = !t.play; else { const s = SONGS[song = (song + (a == 1 ? SONGS.length - 1 : 1)) % SONGS.length]; t.title = s[0]; t.artist = s[1]; t.dur = s[2]; t.pos = 0 } return ok() }
  if (what == 'view') return D.view[['theme', 'accent', 'tilt', 'clock'][i]] = a, ok();
  if (what == 'event') return D.events = D.events.filter(e => e.id != i), ok(L('Событие удалено', 'Event deleted'));
  if (what == 'note') {
    if (a == 1) return ok(L('Скопировано', 'Copied'));
    if (a == 2) D.notes = D.notes.filter(n => n.id != i); else { const n = D.notes.find(n => n.id == i); if (n) n.pin = !n.pin; sorted() }
    return ok(a == 2 ? L('Заметка удалена', 'Note deleted') : '') }
  if (what == 'save') return D.desks[i] = { name: L('Код, Firefox, Плеер', 'Code, Firefox, Player'), time: Math.round(Date.now() / 1e3), count: 3 }, ok(L('Сохранено', 'Saved'));
  if (what == 'file' && a == 2) return ok(L('В корзине', 'In the bin'));
  if (what == 'file' && a == 3) return D.shelf = [{ ...D.files[i], gone: false }, ...D.shelf], ok(L('На полке', 'On the shelf'));
  if (what == 'shelf' && a == 4) return D.shelf.splice(i, 1), ok(L('Убрано с полки', 'Off the shelf'));
  if (what == 'clip' && (a == 2 || a == 4)) return D.clips = a == 4 ? [] : D.clips.filter(c => c.id != i), ok(L('Стёрто', 'Erased'));
  if (what == 'clip' && a == 3 || (what == 'clip' || what == 'shelf') && (a == 1 || a == 2)) return ok(L('Скопировано', 'Copied'));
  if (what == 'hotkey') return { note: L('Клавиша меняется только в программе', 'The key can be changed only in the program') };
  if (what == 'updates') return D.upd.auto = !!i, ok();
  if (what == 'update') return { note: L('Обновляется только программа', 'Only the program updates itself') };
  if (what == 'window' && a) return { note: later + (a == 1 ? L('свернёт окно', 'minimizes the window') : L('закроет окно', 'closes the window')) };
  if (what == 'sleep') return shut(later + L('усыпит компьютер', 'puts the computer to sleep'));
  if (what == 'lock') return shut(later + L('заблокирует компьютер', 'locks the computer'));
  if (what == 'agent') return shut(later + (a ? L('начнёт новый разговор или откроет папку', 'starts a new talk or opens the folder') : L('продолжит разговор с помощником', 'continues the talk with the assistant')));
  if (what == 'restore') return shut(later + L('вернёт окна на свои места', 'puts the windows back in their places'));
  if (what == 'window') return shut(later + L('переключит на выбранное окно', 'switches to the chosen window'));
  if (what == 'app') return shut(later + L('запустит программу или покажет её окно', 'starts the program or shows its window'));
  return shut(later + L('откроет файл, программу или настройки Windows', 'opens a file, a program or the settings of Windows'));
};
// a note or an event written by the person
const putIt = (what, x) => { const l = what == 'event' ? D.events : D.notes; if (!x.id) l.push(x = { ...x, id: Date.now() }); const o = l.find(o => o.id == x.id); if (!o) return { note: '' }; Object.assign(o, x);
  if (what == 'note') { o.time = Date.now() / 1e3; o.pin = !!o.pin; sorted() } else l.sort((a, b) => a.time - b.time); return { note: '', ok: true, id: o.id } };
let song = 0; const SONGS = [[L('Полночь под водой', 'Midnight underwater'), L('Тихий отлив', 'Low Tide'), 219], [L('Фонари на пирсе', 'Lights on the pier'), L('Тихий отлив', 'Low Tide'), 187], [L('Последняя электричка', 'The last train'), L('Станция Юг', 'South Station'), 241]];
const load = () => ({ load: D.load, sound: D.sound, mic: D.mic, bright: D.bright, mix: D.mix, media: D.media });
return { D, WINS, winHTML, desk: n => n ? deskHTML([0], 'linear-gradient(#26345e,#7b5a9c 70%)') : deskHTML([1, 2, 0], WALL), COVER, doIt, putIt, load };
}
