import { initStore } from './store.js';
import { setVariant } from './content.js';
import { sceneFor, INTRO_SCENE, fillArt } from './art.js';
import { GAME, TEAMS, AVATARS, FINAL, lkey, $, esc, param, patch, patchKeep, fmtTime, remaining, members, teamCount, derive, shuffleSeeded, speak, glossHtml, teamOf, modeBanner, ranking } from './common.js';

const app = $('#app');
let store, code, room = null, me = null;
const drafts = {};
let pickedAvatar = AVATARS[Math.floor(Math.random() * AVATARS.length)];
let pickedTeam = null;

init();

async function init() {
  app.innerHTML = '<div class="loading"><div class="logo">🗝️</div>連線中……</div>';
  try { store = await initStore('student'); } catch (e) { app.innerHTML = `<div class="card error">無法連線 Cannot connect：${esc(e.message)}</div>`; return; }
  code = param('room');
  if (!code) return askCode();
  watchRoom();
}

function askCode(msg = '') {
  app.innerHTML = `${modeBanner(store)}<div class="card join"><div class="logo">🗝️</div><h1>${esc(GAME.title)}</h1>
    ${msg ? `<p class="error">${esc(msg)}</p>` : ''}
    <label>房間代碼 Room code<input id="code" inputmode="numeric" maxlength="5" placeholder="12345"></label>
    <button class="btn primary big" data-act="go">進入 Enter</button></div>`;
}

function watchRoom() {
  let present = false;
  store.watch(code, (r) => {
    if (!r) { room = null; askCode('找不到這個房間。Room not found.'); return; }
    room = r;
    setVariant(r.game?.variant);
    const p = r.players?.[store.uid];
    me = p && p.name ? p : null;
    if (me && !present) { present = true; store.presence(code); }
    render();
  });
  setInterval(() => { const el = $('#timer'); if (el && room) el.textContent = timerText(); }, 400);
}

function timerText() {
  const game = room.game || {};
  if (game.status === 'open') return (game.paused != null ? '⏸ ' : '⏱ ') + fmtTime(remaining(game, store.now()));
  return '';
}

// ---------- 動作 ----------
const act = {
  go: () => { const c = $('#code').value.trim(); if (!/^\d{5}$/.test(c)) return; code = c; history.replaceState(null, '', '?room=' + c); watchRoom(); },
  avatar: (el) => { pickedAvatar = el.dataset.v; document.querySelectorAll('.av').forEach((b) => b.classList.toggle('sel', b.dataset.v === pickedAvatar)); },
  pickTeam: (el) => { pickedTeam = Number(el.dataset.t); document.querySelectorAll('.team-pick').forEach((b) => b.classList.toggle('sel', b.dataset.t === el.dataset.t)); },
  join: () => {
    const name = $('#name').value.trim().slice(0, 12);
    if (!name) { $('#name').focus(); return; }
    let team = pickedTeam;
    if (team == null || room.game?.teamsLocked) {
      const sizes = TEAMS.slice(0, teamCount(room)).map((_, t) => members(room, t).length);
      team = sizes.indexOf(Math.min(...sizes));
    }
    store.set(`${code}/players/${store.uid}`, { name, avatar: pickedAvatar, team, joined: store.TS, online: true });
  },
  changeTeam: (el) => store.set(`${code}/players/${store.uid}/team`, Number(el.dataset.t)),
  speak: (el) => speak(el.dataset.text),
  submit: () => {
    const game = room.game;
    const chosen = document.querySelector('input[name=opt]:checked');
    const sentence = ($('#sentence')?.value || '').trim();
    if (!chosen) { flash('請選一個答案 Choose an answer'); return; }
    if (!sentence) { flash('請用本關語法寫一個句子 Write a sentence'); $('#sentence')?.focus(); return; }
    store.push(`${code}/subs/${game.levelKey}`, { uid: store.uid, team: me.team, choice: Number(chosen.value), sentence: sentence.slice(0, 200), at: store.TS });
    document.querySelectorAll('input[name=opt]').forEach((x) => { x.checked = false; });
  },
  resend: () => {
    const sentence = ($('#sentence')?.value || '').trim();
    if (!sentence) { $('#sentence')?.focus(); return; }
    store.push(`${code}/subs/${room.game.levelKey}`, { uid: store.uid, team: me.team, sentence: sentence.slice(0, 200), at: store.TS });
    flash('句子送出了 Sent ✓');
  },
  final: () => {
    const text = ($('#finalText')?.value || '').trim();
    if (!text) return;
    store.push(`${code}/subs/${room.game.levelKey}`, { uid: store.uid, team: me.team, text: text.slice(0, 40), at: store.TS });
  },
  tile: (el) => { const i = $('#finalText'); if (i) { i.value += el.dataset.c; drafts.finalText = i.value; } },
  clearTiles: () => { const i = $('#finalText'); if (i) { i.value = ''; drafts.finalText = ''; } },
  hint: () => { if (confirm('看提示會扣 3 分。Using a hint costs 3 points. OK?')) store.set(`${code}/hintReq/${room.game.levelKey}/${store.uid}`, store.TS); },
  ask: () => {
    const i = $('#soupText');
    const text = (i?.value || '').trim();
    if (!text) return;
    store.push(`${code}/soupQ`, { uid: store.uid, team: me.team, text: text.slice(0, 100), at: store.TS });
    i.value = ''; drafts.soupText = '';
  }
};

app.addEventListener('click', (e) => { const el = e.target.closest('[data-act]'); if (el && act[el.dataset.act]) { e.preventDefault(); act[el.dataset.act](el); } });
app.addEventListener('input', (e) => { if (e.target.id) drafts[e.target.id] = e.target.value; });

function flash(msg) {
  const el = $('#flash');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(flash.t);
  flash.t = setTimeout(() => el.classList.remove('show'), 2500);
}

// ---------- 畫面 ----------
function render() {
  if (!me) return joinView();
  if (!$('#p-main')) app.innerHTML = `${modeBanner(store)}<div id="p-head"></div><div id="p-main"></div><div id="p-status"></div><div id="flash" class="flash"></div>`;
  const teams = derive(room);
  const tm = teams[me.team] || teams[0];
  patch($('#p-head'), `<header class="p-head" style="--c:${tm.color}"><span>${esc(me.avatar)} ${esc(me.name)}</span>
    <span class="badge">${tm.name} · ${tm.score} 分</span></header>`);
  const main = $('#p-main');
  if (patchKeep(main, mainHtml(teams, tm))) {
    for (const [id, v] of Object.entries(drafts)) { const el = document.getElementById(id); if (el && !el.value) el.value = v; }
  }
  patchKeep($('#p-status'), statusHtml(teams, tm));
  fillArt(app, teams, room.game || {}, GAME.levels);
  const el = $('#timer');
  if (el) el.textContent = timerText();
}

function joinView() {
  if ($('#join')) { patch($('#teamPicks'), teamPicks()); return; }
  app.innerHTML = `${modeBanner(store)}<div class="card join" id="join"><div class="logo">🗝️</div><h1>${esc(GAME.title)}</h1>
    <p class="muted">房間 Room ${esc(code)}</p>
    <label>你的中文名字 Your Chinese name<input id="name" maxlength="12" autocomplete="off"></label>
    <p class="lbl">選一個頭像 Pick an avatar</p>
    <div class="avatars">${AVATARS.map((a) => `<button class="av ${a === pickedAvatar ? 'sel' : ''}" data-act="avatar" data-v="${a}">${a}</button>`).join('')}</div>
    <div id="teamPicks"></div>
    <button class="btn primary big" data-act="join">加入 Join</button></div>`;
  patch($('#teamPicks'), teamPicks());
}

function teamPicks() {
  if (room.game?.teamsLocked) return '<p class="muted">老師會幫你分組。The teacher will assign your team.</p>';
  const n = teamCount(room);
  return `<p class="lbl">選隊伍 Pick a team</p><div class="team-picks">${TEAMS.slice(0, n).map((t, i) => `<button class="team-pick ${pickedTeam === i ? 'sel' : ''}" style="--c:${t.color}" data-act="pickTeam" data-t="${i}">${t.name}<small>${members(room, i).length} 人</small></button>`).join('')}</div>`;
}

function mainHtml(teams, tm) {
  const game = room.game || {};
  if (game.phase === 'lobby') {
    const n = teamCount(room);
    return `<section class="card"><h2>等老師開始 Waiting…</h2>
      <p>你在 You are in <b style="color:${tm.color}">${tm.name}</b></p>
      ${game.teamsLocked ? '' : `<p class="lbl">想換隊？Change team:</p><div class="team-picks">${TEAMS.slice(0, n).map((t, i) => `<button class="team-pick ${me.team === i ? 'sel' : ''}" style="--c:${t.color}" data-act="changeTeam" data-t="${i}">${t.name}</button>`).join('')}</div>`}
    </section>`;
  }
  if (game.phase === 'intro') {
    return `<section class="card"><h2>${esc(GAME.title)}</h2><div class="art">${INTRO_SCENE}</div>${cardText(GAME.intro, 'story')}${glossHtml(GAME.introGloss)}</section>`;
  }
  if (game.phase === 'end') return '';
  const isFinal = game.phase === 'final';
  const l = isFinal ? FINAL : game.level;
  const r = tm.levels[l];
  const a = room.assign?.[game.levelKey]?.[me.team];
  const iAnswer = a && a.answerer === store.uid;
  const ansName = a ? (room.players?.[a.answerer]?.name || '?') : '';
  if (isFinal) {
    const head = `<section class="card"><h2>🔐 最後的密碼 Final password</h2><div id="chest" class="chest-wrap" data-keep="${r.solved ? 'chest-open' : 'chest-closed'}"></div><p class="story">${esc(GAME.finalTask)}</p>`;
    if (game.status === 'ready') return head + '<p class="wait">等老師開始 Waiting for the teacher…</p></section>';
    const tiles = shuffleSeeded(tm.chars, 'final' + me.team).map(([c]) => c);
    const missing = 10 - tiles.length;
    const tilesHtml = `<div class="tiles">${tiles.map((c) => `<button class="tile" data-act="tile" data-c="${esc(c)}">${esc(c)}</button>`).join('')}${'<span class="tile empty">？</span>'.repeat(Math.max(0, missing))}</div>
      ${missing ? `<p class="muted">你們少了 ${missing} 個字，要自己猜！You are missing ${missing} characters — guess them!</p>` : ''}`;
    if (r.solved) return head + tilesHtml + `<p class="ok big">✓ 寶箱打開了！</p></section>`;
    if (game.status !== 'open') return head + tilesHtml + '</section>';
    return head + tilesHtml + (iAnswer
      ? `<p class="lbl">你是作答者 You are the answerer</p><input id="finalText" maxlength="20" autocomplete="off" placeholder="點上面的字或自己打字">
        <div class="row"><button class="btn" data-act="clearTiles">清除 Clear</button><button class="btn primary" data-act="final">打開寶箱 Open</button></div>`
      : `<p class="wait">作答者是 <b>${esc(ansName)}</b>。跟隊友一起排句子！</p>`) + '</section>';
  }
  const lv = GAME.levels[l];
  let html = `<section class="card level"><div class="lv-top"><span class="tag">第 ${l + 1} 關 · ${esc(lv.grammar)}</span><span id="timer" class="timer"></span></div>
    <h2>${esc(lv.title)}</h2><div class="art">${sceneFor(l)}</div>${cardText(lv.story, 'story')}<p class="task"><b>任務 Task：</b>${esc(lv.task)}</p>
    <div class="pattern"><div>句型 Pattern：<b>${esc(lv.pattern)}</b></div><div class="muted">例句：${esc(lv.example)}</div></div>
    ${glossHtml(lv.gloss)}</section>`;
  if (game.status === 'ready') return html + '<p class="wait card">等老師開始 Waiting for the teacher…</p>';
  const mine = a?.cards?.[store.uid];
  html += `<section class="card"><h3>🔎 你的線索 Your clues</h3>${mine && mine.length
    ? `<p class="muted small">不要給別人看，用中文說給隊友聽！Don't show your phone — tell your team in Chinese.</p>${mine.map((i) => cardText(lv.cards[i], 'clue')).join('')}`
    : '<p class="muted">你這一關沒有線索，請老師「重新分配線索」。</p>'}</section>`;
  if (lv.type === 'soup' && game.status === 'open') {
    html += `<section class="card"><h3>🐢 問老師 Ask the teacher</h3>
      <div class="row"><input id="soupText" maxlength="100" autocomplete="off" placeholder="他是不是……？"><button class="btn primary" data-act="ask">問 Ask</button></div></section>`;
  }
  if (game.status === 'open') {
    if (!r.solved) {
      if (iAnswer) {
        const opts = shuffleSeeded(lv.options, lkey(l) + me.team);
        html += `<section class="card answer"><h3>✍️ 你是作答者 You are the answerer</h3>
          <div class="opts">${opts.map(([o, i]) => `<label class="opt"><input type="radio" name="opt" value="${i}"><span>${esc(o)}</span></label>`).join('')}</div>
          <label class="lbl">用「${esc(lv.grammar)}」寫一個句子，說明為什麼 Explain with the pattern
          <textarea id="sentence" rows="2" maxlength="200" placeholder="${esc(lv.pattern)}"></textarea></label>
          <button class="btn primary big" data-act="submit">送出 Submit</button></section>`;
      } else {
        html += `<p class="wait card">作答者是 <b>${esc(ansName)}</b>。把你的線索說給大家聽！<br><span class="small">Tell your clues to the team.</span></p>`;
      }
    } else if (iAnswer && r.fix) {
      html += fixBox(lv);
    }
  } else if (game.status === 'reveal' && iAnswer && r.fix) {
    html += fixBox(lv);
  }
  return html;
}

function fixBox(lv) {
  return `<section class="card answer"><h3>✏️ 老師請你們訂正句子 Please correct your sentence</h3>
    <textarea id="sentence" rows="2" maxlength="200" placeholder="${esc(lv.pattern)}"></textarea>
    <button class="btn primary" data-act="resend">再送出 Resend</button></section>`;
}

function cardText(text, cls) {
  return `<div class="${cls}"><span>${esc(text)}</span><button class="say" data-act="speak" data-text="${esc(text)}" aria-label="朗讀">🔊</button></div>`;
}

function statusHtml(teams, tm) {
  const game = room.game || {};
  if (game.phase === 'lobby' || game.phase === 'intro') {
    return `<section class="card"><h3>${tm.name}</h3><div class="mates">${tm.members.map((m) => `<span>${esc(m.avatar)} ${esc(m.name)}</span>`).join('')}</div></section>`;
  }
  if (game.phase === 'end') {
    const rk = ranking(teams);
    const place = rk.findIndex((x) => x.t === tm.t) + 1;
    return `<section class="card end"><div class="logo">${place === 1 ? '🏆' : '🎉'}</div><h2>${tm.name} 第 ${place} 名！</h2><p>${tm.score} 分</p>
      ${cardText(GAME.ending, 'story')}
      <table class="rank">${rk.map((x, i) => `<tr style="--c:${x.color}"><td>${i + 1}</td><td><b>${x.name}</b></td><td>${x.score}</td></tr>`).join('')}</table></section>`;
  }
  const isFinal = game.phase === 'final';
  const l = isFinal ? FINAL : game.level;
  const r = tm.levels[l];
  const lv = isFinal ? null : GAME.levels[l];
  let html = '';
  if (r.solved) html += `<section class="card solved">✓ 解開了！Solved! ${!isFinal ? `你們得到一個字：<span class="char">${esc(lv.char)}</span>` : ''}</section>`;
  else if (r.wrong) html += `<section class="card wrong">✗ 答錯 ${r.wrong} 次，再想一想！（每次 −2 分）</section>`;
  if (r.sentence && !isFinal) html += `<section class="card"><h3>你們的句子</h3><p class="sentence">${esc(r.sentence)}</p>${r.fix ? '<p class="error">老師：請訂正</p>' : r.sentScore ? `<p class="ok">老師：+${r.sentScore}</p>` : ''}</section>`;
  if (!isFinal && game.status === 'open' && !r.solved) {
    html += r.hint ? `<section class="card hint">💡 提示 Hint：${esc(lv.hint)}</section>` : '<button class="btn ghost hint-btn" data-act="hint">💡 看提示（−3 分）</button>';
  }
  if (!isFinal && lv.type === 'soup') {
    const qs = Object.entries(room.soupQ || {}).sort((a, b) => a[0] < b[0] ? 1 : -1);
    const ans = room.soupA || {};
    const label = { yes: '是 ✓', no: '不是 ✗', na: '沒關係 ～' };
    html += `<section class="card"><h3>🐢 大家的問題</h3>${qs.length ? qs.map(([id, q]) => `<div class="soup-q" style="--c:${teamOf(q.team).color}"><span class="dot"></span><span class="q">${esc(q.text)}</span><b class="a">${ans[id] ? label[ans[id]] : '…'}</b></div>`).join('') : '<p class="muted">還沒有人問。</p>'}</section>`;
  }
  if (game.status === 'closed') html += '<section class="card wait">⏰ 時間到！Time is up!</section>';
  if (game.status === 'reveal') {
    html += isFinal
      ? `<section class="card reveal">答案 Answer：<b>${esc(GAME.finalAnswer)}</b></section>`
      : `<section class="card reveal">答案 Answer：<b>${esc(lv.options[lv.answer])}</b></section>`;
  }
  html += '<section class="card"><h3>🗺️ 尋寶地圖 Map</h3><div id="map" class="map-wrap" data-keep="map"></div></section>';
  if (!isFinal) html += `<section class="card"><h3>你們的字 Your characters</h3><div class="tiles small">${tm.chars.map((c) => `<span class="tile">${esc(c)}</span>`).join('') || '<span class="muted">還沒有</span>'}</div></section>`;
  return html;
}
