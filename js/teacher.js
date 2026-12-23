import { initStore } from './store.js';
import { setVariant, VARIANTS } from './content.js';
import { GAME, TEAMS, FINAL, lkey, $, esc, param, patch, fmtTime, remaining, members, teamCount, derive, ranking, studentUrl, qrSvg, teamOf, modeBanner } from './common.js';

const app = $('#app');
let store, code, room = null, unwatch = null;

const LAST = 'lq-teacher-room';

init();

async function init() {
  app.innerHTML = '<div class="loading">連線中……</div>';
  try { store = await initStore('teacher'); } catch (e) { app.innerHTML = `<div class="card error">無法連線：${esc(e.message)}<br>請檢查 js/config.js 的 Firebase 設定。</div>`; return; }
  code = param('room') || localStorage.getItem(LAST);
  if (code) open(code); else home();
  setInterval(tick, 400);
}

function home(msg = '') {
  if (unwatch) { unwatch(); unwatch = null; }
  room = null; code = null;
  const last = localStorage.getItem(LAST);
  app.innerHTML = `${modeBanner(store)}
  <div class="home card">
    <h1>${esc(GAME.title)}</h1>
    <p class="muted">${esc(GAME.titleEn)} · ${esc(GAME.level)}</p>
    ${msg ? `<p class="error">${esc(msg)}</p>` : ''}
    <label>題目版本
      <select id="variant">${Object.entries(VARIANTS).map(([k, v]) => `<option value="${k}">${esc(v.label)}</option>`).join('')}</select>
    </label>
    <label>隊伍數量
      <select id="teamCount">${[2, 3, 4, 5, 6].map((n) => `<option ${n === 3 ? 'selected' : ''}>${n}</option>`).join('')}</select>
    </label>
    <button class="btn primary big" data-act="create">建立新房間</button>
    ${last ? `<button class="btn" data-act="resume" data-code="${esc(last)}">繼續上次的房間（${esc(last)}）</button>` : ''}
  </div>`;
}

async function create() {
  const n = Number($('#teamCount').value) || 3;
  let c;
  for (let i = 0; i < 20; i++) { c = String(Math.floor(10000 + Math.random() * 90000)); if (!(await store.exists(c))) break; }
  await store.set(c, { owner: store.uid, created: store.TS, game: { phase: 'lobby', level: -1, levelKey: '', status: 'idle', teamCount: n, variant: $('#variant').value } });
  localStorage.setItem(LAST, c);
  history.replaceState(null, '', '?room=' + c);
  open(c);
}

function open(c) {
  code = c;
  if (unwatch) unwatch();
  app.innerHTML = '<div class="loading">讀取房間……</div>';
  unwatch = store.watch(c, (r) => {
    if (!r) { localStorage.removeItem(LAST); history.replaceState(null, '', location.pathname); home('找不到房間 ' + c + '，請建立新房間。'); return; }
    if (r.owner !== store.uid) { home('這個房間不是用這台電腦建立的，不能控制。'); return; }
    room = r;
    setVariant(r.game?.variant);
    localStorage.setItem(LAST, c);
    render();
  });
}

// ---------- 動作 ----------
const g = () => room.game || {};
const up = (obj) => store.update(code, obj);

function assignFor(l, onlyTeam = null) {
  const lv = l === FINAL ? null : GAME.levels[l];
  const out = {};
  for (let t = 0; t < teamCount(room); t++) {
    if (onlyTeam != null && t !== onlyTeam) continue;
    const all = members(room, t);
    const on = all.filter((m) => m.online !== false);
    const list = on.length ? on : all;
    if (!list.length) continue;
    const m = list.length;
    const cards = {};
    list.forEach((p) => { cards[p.uid] = []; });
    if (lv) {
      const n = lv.cards.length;
      for (let i = 0; i < Math.max(n, m); i++) {
        const who = list[(i + l) % m].uid;
        const c = i % n;
        if (!cards[who].includes(c)) cards[who].push(c);
      }
    }
    out[t] = { answerer: list[l % m].uid, cards };
  }
  return out;
}

async function enterLevel(l) {
  const isFinal = l === FINAL;
  const updates = {
    'game/phase': isFinal ? 'final' : 'level',
    'game/level': l,
    'game/levelKey': lkey(l),
    'game/status': 'ready',
    'game/endsAt': null,
    'game/paused': null
  };
  const a = assignFor(l);
  for (const [t, v] of Object.entries(a)) updates[`assign/${lkey(l)}/${t}`] = v;
  await up(updates);
}

function startTimer() {
  const lv = g().phase === 'final' ? { time: GAME.finalTime } : GAME.levels[g().level];
  up({ 'game/status': 'open', 'game/endsAt': store.now() + lv.time * 1000, 'game/paused': null });
}

const act = {
  create,
  resume: (el) => open(el.dataset.code),
  leave: () => { if (confirm('離開這個房間？（房間不會被刪除，之後可以繼續）')) { localStorage.removeItem(LAST); history.replaceState(null, '', location.pathname); home(); } },
  display: () => window.open('display.html?room=' + code, 'lq-display'),
  copyLink: async () => { try { await navigator.clipboard.writeText(studentUrl(code)); alert('已複製學生連結'); } catch { prompt('學生連結：', studentUrl(code)); } },
  intro: () => up({ 'game/phase': 'intro', 'game/status': 'idle' }),
  enter: (el) => enterLevel(Number(el.dataset.l)),
  start: startTimer,
  pause: () => up({ 'game/paused': remaining(g(), store.now()), 'game/endsAt': null }),
  resumeTimer: () => up({ 'game/endsAt': store.now() + (g().paused || 0), 'game/paused': null }),
  addTime: () => {
    if (g().paused != null) up({ 'game/paused': g().paused + 30000 });
    else if (g().status === 'open') up({ 'game/endsAt': Math.max(g().endsAt || 0, store.now()) + 30000 });
    else up({ 'game/status': 'open', 'game/endsAt': store.now() + 30000, 'game/paused': null });
  },
  close: () => up({ 'game/status': 'closed', 'game/paused': null }),
  reveal: () => up({ 'game/status': 'reveal', 'game/paused': null }),
  end: () => { if (confirm('結束遊戲，進入頒獎？')) up({ 'game/phase': 'end', 'game/status': 'idle' }); },
  backToLevel: () => up({ 'game/phase': g().level === FINAL ? 'final' : 'level' }),
  sent: (el) => {
    const t = el.dataset.t, s = Number(el.dataset.s), fix = el.dataset.fix === '1';
    store.set(`${code}/sent/${g().levelKey}/${t}`, { score: fix ? 0 : s, fix });
  },
  adj: (el) => {
    const t = el.dataset.t; const d = Number(el.dataset.d);
    store.set(`${code}/adj/${t}`, (room.adj?.[t] || 0) + d);
  },
  answerer: (el) => store.set(`${code}/assign/${g().levelKey}/${el.dataset.t}/answerer`, el.value),
  redeal: (el) => {
    const t = Number(el.dataset.t);
    const a = assignFor(g().level, t);
    if (a[t]) store.set(`${code}/assign/${g().levelKey}/${t}`, a[t]);
  },
  move: (el) => store.set(`${code}/players/${el.dataset.uid}/team`, Number(el.value)),
  kick: (el) => { if (confirm('把這位學生移出房間？')) store.remove(`${code}/players/${el.dataset.uid}`); },
  shuffle: () => {
    if (!confirm('把所有學生隨機平均分組？')) return;
    const uids = Object.keys(room.players || {});
    for (let i = uids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [uids[i], uids[j]] = [uids[j], uids[i]]; }
    const u = {};
    uids.forEach((id, i) => { u[`players/${id}/team`] = i % teamCount(room); });
    up(u);
  },
  variant: (el) => up({ 'game/variant': el.value }),
  lockTeams: () => up({ 'game/teamsLocked': !g().teamsLocked }),
  soup: (el) => store.set(`${code}/soupA/${el.dataset.id}`, el.dataset.a),
  csv: exportCsv
};

app.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.tagName === 'SELECT') return;
  const f = act[el.dataset.act];
  if (f) f(el);
});
app.addEventListener('change', (e) => {
  const el = e.target.closest('select[data-act]');
  if (el && act[el.dataset.act]) act[el.dataset.act](el);
});

function tick() {
  if (!room) return;
  const game = g();
  const el = $('#timer');
  if (el) el.textContent = timerText(game);
  if (game.status === 'open' && game.paused == null && game.endsAt && store.now() >= game.endsAt) {
    up({ 'game/status': 'closed' });
  }
}

function timerText(game) {
  if (game.status === 'open') return (game.paused != null ? '⏸ ' : '⏱ ') + fmtTime(remaining(game, store.now()));
  return { ready: '尚未開始', closed: '作答結束', reveal: '已公布' }[game.status] || '';
}

// ---------- 畫面 ----------
function render() {
  if (!app.querySelector('#t-head')) {
    app.innerHTML = `${modeBanner(store)}<div id="t-head"></div><div class="t-grid"><div id="t-main"></div><div id="t-side"></div></div>`;
  }
  const game = g();
  const teams = derive(room);
  patch($('#t-head'), `<header class="t-head">
    <div><span class="brand">🗝️ ${esc(GAME.title)}</span><span class="code">房間 ${esc(code)}</span> <span class="tag">${(game.variant || 'named') === 'generic' ? '通用版' : '當代一班級版'}</span></div>
    <div class="row">
      <button class="btn" data-act="display">🖥️ 開啟投影端</button>
      <button class="btn" data-act="copyLink">🔗 複製學生連結</button>
      <button class="btn" data-act="csv">⬇️ 匯出成績</button>
      <button class="btn ghost" data-act="leave">離開</button>
    </div></header>`);
  patch($('#t-main'), mainHtml(game, teams));
  patch($('#t-side'), sideHtml(game, teams));
  const el = $('#timer');
  if (el) el.textContent = timerText(game);
}

function progressHtml(game) {
  const cur = game.phase === 'final' ? FINAL : game.level;
  const steps = GAME.levels.map((lv, i) => `<button class="step ${i === cur ? 'on' : ''} ${i < cur ? 'done' : ''}" data-act="enter" data-l="${i}" title="${esc(lv.title)}">${i + 1}<small>${esc(lv.grammar)}</small></button>`);
  steps.push(`<button class="step ${cur === FINAL ? 'on' : ''}" data-act="enter" data-l="${FINAL}">🔐<small>密碼</small></button>`);
  return `<div class="steps">${steps.join('')}</div>`;
}

function mainHtml(game, teams) {
  if (game.phase === 'lobby') {
    return `<section class="card">
      <h2>等待學生加入</h2>
      <p>學生掃投影端的 QR Code，或輸入房間代碼 <b>${esc(code)}</b>。學生加入時自己選隊伍。</p>
      <label>題目版本 <select data-act="variant">${Object.entries(VARIANTS).map(([k, v]) => `<option value="${k}" ${(game.variant || 'named') === k ? 'selected' : ''}>${esc(v.label)}</option>`).join('')}</select></label>
      <div class="row"><button class="btn" data-act="shuffle">🔀 隨機平均分組</button>
      <button class="btn" data-act="lockTeams">${game.teamsLocked ? '🔓 開放學生換隊' : '🔒 鎖定隊伍'}</button></div>
      ${lobbyTeams(teams)}
      <button class="btn primary big" data-act="intro">開始冒險 ▶（播放故事開場）</button>
    </section>`;
  }
  if (game.phase === 'intro') {
    return `<section class="card"><h2>故事開場</h2><p class="story">${esc(GAME.intro)}</p>
      <p class="muted">請帶學生讀投影上的故事，說明規則：每個人手機上的線索都不一樣，要用中文說給隊友聽；作答者每關輪流。</p>
      <button class="btn primary big" data-act="enter" data-l="0">進入第 1 關 ▶</button>
      ${lobbyTeams(teams)}</section>`;
  }
  if (game.phase === 'end') {
    return `<section class="card"><h2>🏆 頒獎</h2>${rankTable(teams)}
      <p class="story">${esc(GAME.ending)}</p>
      <button class="btn" data-act="backToLevel">↩ 回到上一關</button></section>`;
  }
  const isFinal = game.phase === 'final';
  const l = isFinal ? FINAL : game.level;
  const lv = isFinal ? null : GAME.levels[l];
  const next = l < FINAL ? `<button class="btn primary" data-act="enter" data-l="${l + 1}">下一關 ▶</button>` : `<button class="btn primary" data-act="end">結束遊戲，頒獎 🏆</button>`;
  const ctrl = {
    ready: `<button class="btn primary big" data-act="start">▶ 開始作答（發線索、開始倒數）</button>`,
    open: `${game.paused != null ? '<button class="btn" data-act="resumeTimer">▶ 繼續</button>' : '<button class="btn" data-act="pause">⏸ 暫停</button>'}
      <button class="btn" data-act="addTime">+30 秒</button><button class="btn warn" data-act="close">⏹ 結束作答</button>`,
    closed: `<button class="btn" data-act="addTime">+30 秒再開放</button><button class="btn primary" data-act="reveal">📢 公布答案</button>`,
    reveal: next
  }[game.status] || '';
  const head = isFinal
    ? `<h2>🔐 最後的密碼</h2><p class="story">${esc(GAME.finalTask)}</p><p>正確答案：<b class="ans-key">${esc(GAME.finalAnswer)}</b></p>`
    : `<h2>第 ${l + 1} 關　${esc(lv.title)}　<span class="tag">${esc(lv.lesson)} ${esc(lv.grammar)}</span></h2>
      <p class="story">${esc(lv.story)}</p><p><b>任務：</b>${esc(lv.task)}</p>
      <p>正確答案：<b class="ans-key">${esc(lv.options[lv.answer])}</b>　得到的字：<b class="ans-key">${esc(lv.char)}</b></p>
      <details><summary>教師備註：參考句、常見偏誤、線索卡</summary>
        <h4>參考句</h4><pre>${esc(lv.notes.reference)}</pre>
        <h4>常見偏誤</h4><pre>${esc(lv.notes.errors)}</pre>
        <h4>線索卡</h4><ol>${lv.cards.map((c) => `<li>${esc(c)}</li>`).join('')}</ol>
        <h4>提示（學生按💡才看得到，扣 3 分）</h4><p>${esc(lv.hint)}</p>
      </details>`;
  return `${progressHtml(game)}
    <section class="card">${head}
      <div class="ctrl"><span id="timer" class="timer"></span>${ctrl}</div>
      ${!isFinal && lv.type === 'soup' ? soupPanel() : ''}
    </section>
    <section class="card"><h3>各隊狀況</h3>${teamTable(game, teams, l)}</section>`;
}

function lobbyTeams(teams) {
  const n = teamCount(room);
  const opts = (sel) => TEAMS.slice(0, n).map((t, i) => `<option value="${i}" ${i === sel ? 'selected' : ''}>${t.name}</option>`).join('');
  const all = Object.entries(room.players || {});
  const none = all.length ? '' : '<p class="muted">還沒有學生加入。</p>';
  return none + `<div class="lobby">${teams.map((tm) => `<div class="team-box" style="--c:${tm.color}">
    <h4>${tm.name}（${tm.members.length}）</h4>
    ${tm.members.map((m) => `<div class="pl ${m.online === false ? 'off' : ''}"><span>${esc(m.avatar)} ${esc(m.name)}</span>
      <select data-act="move" data-uid="${esc(m.uid)}">${opts(tm.t)}</select>
      <button class="x" data-act="kick" data-uid="${esc(m.uid)}" title="移出">✕</button></div>`).join('')}
  </div>`).join('')}</div>`;
}

function teamTable(game, teams, l) {
  const key = lkey(l);
  const assign = room.assign?.[key] || {};
  const isFinal = l === FINAL;
  return `<div class="tt">${teams.map((tm) => {
    const r = tm.levels[l];
    const a = assign[tm.t];
    const ans = a ? tm.members.find((m) => m.uid === a.answerer) : null;
    const opts = tm.members.map((m) => `<option value="${esc(m.uid)}" ${a && a.answerer === m.uid ? 'selected' : ''}>${esc(m.name)}${m.online === false ? '（離線）' : ''}</option>`).join('');
    const offline = a ? Object.keys(a.cards || {}).filter((uid) => room.players?.[uid]?.online === false || !room.players?.[uid]) : [];
    const missing = a ? tm.members.filter((m) => !(m.uid in (a.cards || {}))) : [];
    const triesText = r.tries.map((x) => isFinal ? x : GAME.levels[l].options[x]).map(esc).join(' → ');
    const sent = room.sent?.[key]?.[tm.t];
    const sBtn = (s, label) => `<button class="btn sm ${sent && !sent.fix && sent.score === s ? 'sel' : ''}" data-act="sent" data-t="${tm.t}" data-s="${s}">${label}</button>`;
    return `<div class="tt-row" style="--c:${tm.color}">
      <div class="tt-name"><b>${tm.name}</b> <span class="muted">${tm.score} 分</span>
        <div class="adj"><button class="btn sm" data-act="adj" data-t="${tm.t}" data-d="-5">−5</button><button class="btn sm" data-act="adj" data-t="${tm.t}" data-d="5">+5</button></div></div>
      <div>作答者：${tm.members.length ? `<select data-act="answerer" data-t="${tm.t}">${a ? '' : '<option>（未分配）</option>'}${opts}</select>` : '<span class="muted">沒有人</span>'}
        ${a ? `<button class="btn sm" data-act="redeal" data-t="${tm.t}">重新分配線索</button>` : ''}
        ${ans && ans.online === false ? '<div class="error">⚠ 作答者離線，請換人</div>' : ''}
        ${offline.length ? '<div class="error">⚠ 有線索在離線組員手上，請按「重新分配線索」</div>' : ''}
        ${missing.length && game.status !== 'ready' ? `<div class="muted">新加入、還沒拿到線索：${missing.map((m) => esc(m.name)).join('、')}</div>` : ''}
      </div>
      <div>${r.solved ? `<span class="ok">✓ 解開（第 ${r.rank} 名）</span>` : '<span class="muted">尚未解開</span>'}
        ${r.wrong ? `<span class="error">錯 ${r.wrong} 次</span>` : ''} ${r.hint ? '💡' : ''}
        ${triesText ? `<div class="muted small">作答：${triesText}</div>` : ''}</div>
      <div class="sent">${isFinal ? '' : `<div class="sentence">${r.sentence ? esc(r.sentence) : '<span class="muted">（還沒寫句子）</span>'}</div>
        <div class="row">${sBtn(0, '0')}${sBtn(5, '✓ +5')}${sBtn(10, '★ +10')}
        <button class="btn sm ${sent?.fix ? 'sel warn' : ''}" data-act="sent" data-t="${tm.t}" data-s="0" data-fix="1">請訂正</button></div>`}</div>
    </div>`;
  }).join('')}</div>`;
}

function soupPanel() {
  const qs = Object.entries(room.soupQ || {}).sort((a, b) => a[0] < b[0] ? -1 : 1);
  const ans = room.soupA || {};
  const label = { yes: '是', no: '不是', na: '沒關係' };
  return `<div class="soup"><h3>🐢 學生的問題</h3>${qs.length ? '' : '<p class="muted">還沒有問題。</p>'}
    ${qs.map(([id, q]) => `<div class="soup-q ${ans[id] ? 'done' : ''}" style="--c:${teamOf(q.team).color}">
      <span class="dot"></span><span class="q">${esc(q.text)}</span>
      ${['yes', 'no', 'na'].map((a) => `<button class="btn sm ${ans[id] === a ? 'sel' : ''}" data-act="soup" data-id="${esc(id)}" data-a="${a}">${label[a]}</button>`).join('')}
    </div>`).reverse().join('')}</div>`;
}

function rankTable(teams) {
  return `<table class="rank"><tr><th>名次</th><th>隊伍</th><th>分數</th><th>得到的字</th></tr>${ranking(teams).map((tm, i) => `<tr style="--c:${tm.color}"><td>${i + 1}</td><td><b>${tm.name}</b></td><td>${tm.score}</td><td>${tm.chars.map(esc).join(' ')}</td></tr>`).join('')}</table>`;
}

function sideHtml(game, teams) {
  return `<section class="card"><h3>分數</h3>${rankTable(teams)}</section>
    <section class="card qr-card"><h3>學生加入</h3><div class="qr">${qrSvg(studentUrl(code), 4)}</div>
      <p class="big-code">${esc(code)}</p><p class="small muted">${esc(studentUrl(code))}</p></section>`;
}

function exportCsv() {
  const teams = derive(room);
  const rows = [['隊伍', '關卡', '語法', '解開', '名次', '答錯次數', '用提示', '句子', '句子分數', '本關得分']];
  teams.forEach((tm) => {
    for (let l = 0; l <= FINAL; l++) {
      const r = tm.levels[l];
      const lv = GAME.levels[l];
      rows.push([tm.name, l === FINAL ? '密碼' : l + 1, lv ? lv.grammar : '', r.solved ? '是' : '否', r.rank || '', r.wrong, r.hint ? '是' : '', r.sentence, r.sentScore, r.points]);
    }
    rows.push([tm.name, '總分', '', '', '', '', '', tm.members.map((m) => m.name).join('、'), '', tm.score]);
  });
  const csv = '\ufeff' + rows.map((r) => r.map((v) => '"' + String(v ?? '').replace(/"/g, '""') + '"').join(',')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  a.download = `寶箱成績_${code}.csv`;
  a.click();
}
