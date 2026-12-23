import { initStore } from './store.js';
import { setVariant } from './content.js';
import { sceneFor, INTRO_SCENE, fillArt } from './art.js';
import { GAME, FINAL, $, esc, param, patch, patchKeep, fmtTime, remaining, derive, ranking, studentUrl, qrSvg, glossHtml, teamOf, modeBanner } from './common.js';

const app = $('#app');
let store, code, room = null;

init();

async function init() {
  app.innerHTML = '<div class="loading"><div class="logo">🗝️</div>連線中……</div>';
  try { store = await initStore('display'); } catch (e) { app.innerHTML = `<div class="card error">無法連線：${esc(e.message)}</div>`; return; }
  code = param('room');
  if (!code) { app.innerHTML = '<div class="card">請從教師控制台按「開啟投影端」。</div>'; return; }
  app.innerHTML = `${modeBanner(store)}<div id="d-main"></div>`;
  store.watch(code, (r) => { room = r; setVariant(r?.game?.variant); render(); });
  setInterval(() => {
    const el = $('#timer');
    if (!el || !room) return;
    const g = room.game || {};
    const ms = remaining(g, store.now());
    el.textContent = g.status === 'open' ? fmtTime(ms) : '';
    el.classList.toggle('low', g.status === 'open' && ms < 30000);
  }, 300);
  document.addEventListener('dblclick', () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(); });
}

function render() {
  const main = $('#d-main');
  if (!room) { patch(main, '<div class="card">找不到房間。</div>'); return; }
  const g = room.game || {};
  const teams = derive(room);
  patchKeep(main, `<div class="d ${esc(g.phase)}">${body(g, teams)}</div>`);
  fillArt(main, teams, g, GAME.levels);
}

const MAP = '<div id="map" class="map-wrap" data-keep="map"></div>';
const chest = (open) => `<div id="chest" class="chest-wrap" data-keep="${open ? 'chest-open' : 'chest-closed'}"></div>`;

function joinBox() {
  return `<div class="join-box"><div class="qr">${qrSvg(studentUrl(code), 8)}</div>
    <div><p>手機掃描加入<br>Scan to join</p><p class="big-code">${esc(code)}</p></div></div>`;
}

function teamStrip(teams, l) {
  return `<div class="strip">${teams.map((tm) => {
    const r = l != null ? tm.levels[l] : null;
    return `<div class="chip" style="--c:${tm.color}"><b>${tm.name}</b><span class="score">${tm.score}</span>
      ${r ? (r.solved ? `<span class="ok">✓ 第${r.rank}名</span>` : r.wrong ? `<span class="muted">錯 ${r.wrong}</span>` : '<span class="muted">解題中…</span>') : ''}
      <div class="chars">${tm.chars.map((c) => `<span>${esc(c)}</span>`).join('')}</div></div>`;
  }).join('')}</div>`;
}

function body(g, teams) {
  if (g.phase === 'lobby') {
    return `<h1 class="title">🗝️ ${esc(GAME.title)}</h1><p class="sub">${esc(GAME.titleEn)}</p>
      ${joinBox()}
      <div class="lobby-teams">${teams.map((tm) => `<div class="team-col" style="--c:${tm.color}"><h3>${tm.name}</h3>${tm.members.map((m) => `<div class="pl">${esc(m.avatar)} ${esc(m.name)}</div>`).join('') || '<div class="muted">…</div>'}</div>`).join('')}</div>`;
  }
  if (g.phase === 'intro') {
    return `<h1 class="title">🗝️ ${esc(GAME.title)}</h1>
      <div class="two"><div><div class="letter">✉️ ${esc(GAME.intro)}</div>${glossHtml(GAME.introGloss)}</div><div class="art">${INTRO_SCENE}</div></div>
      ${MAP}
      <div class="rules"><div>🔎 每個人的線索都不一樣 — 用中文說給隊友聽！</div><div>✍️ 作答者每關輪流，要用語法寫一個句子。</div><div>🔑 解開一關，得到一個字。十個字是寶箱的密碼！</div></div>`;
  }
  if (g.phase === 'end') {
    const rk = ranking(teams);
    return `<div class="confetti">${Array.from({ length: 40 }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-delay:${((i * 0.27) % 4).toFixed(2)}s"></i>`).join('')}</div><h1 class="title">🏆 頒獎</h1>
      <div class="podium">${rk.map((tm, i) => `<div class="pod p${i + 1}" style="--c:${tm.color}"><div class="medal">${['🥇', '🥈', '🥉'][i] || '🎖️'}</div><b>${tm.name}</b><div class="score">${tm.score} 分</div><div class="mates">${tm.members.map((m) => esc(m.avatar)).join('')}</div></div>`).join('')}</div>
      <div class="two end-two">${chest(true)}<div class="letter">📦 ${esc(GAME.ending)}</div></div>`;
  }
  if (g.phase === 'final') {
    let html = `<div class="lv-head"><span class="tag">🔐 最後的密碼</span><span id="timer" class="timer"></span></div>
      <h1>${esc(GAME.finalTask)}</h1>`;
    if (g.status === 'reveal') html += `<div class="two final-two">${chest(true)}<div class="answer-big">${esc(GAME.finalAnswer)}</div></div>${MAP}`;
    else html += `<div class="two final-two">${chest(false)}<div class="answer-big blank">${'□'.repeat(10)}</div></div>`;
    return html + teamStrip(teams, FINAL);
  }
  const l = g.level;
  const lv = GAME.levels[l];
  if (!lv) return '';
  let html = `<div class="lv-head"><span class="tag">第 ${l + 1} 關 · ${esc(lv.lesson)} ${esc(lv.grammar)}</span><span id="timer" class="timer"></span></div>
    <h1>${esc(lv.title)}</h1>`;
  if (g.status !== 'reveal') {
    html += `<div class="two"><div><div class="letter">${esc(lv.story)}</div>
      <p class="task">任務：${esc(lv.task)}</p>
      <div class="pattern">${esc(lv.pattern)}<span class="muted">　例：${esc(lv.example)}</span></div>${glossHtml(lv.gloss)}</div>
      <div class="art">${sceneFor(l)}</div></div>`;
  }
  if (g.status === 'ready') html += '<p class="wait">等一下，老師要開始了……</p>';
  if (lv.type === 'soup') {
    const qs = Object.entries(room.soupQ || {}).filter(([id]) => room.soupA?.[id]).sort((a, b) => a[0] < b[0] ? 1 : -1).slice(0, 8);
    const label = { yes: '是', no: '不是', na: '沒關係' };
    if (qs.length) html += `<div class="soup-list">${qs.map(([id, q]) => `<div class="soup-q" style="--c:${teamOf(q.team).color}"><span class="dot"></span><span class="q">${esc(q.text)}</span><b class="a ${room.soupA[id]}">${label[room.soupA[id]]}</b></div>`).join('')}</div>`;
  }
  if (g.status === 'closed') html += '<p class="wait">⏰ 時間到！</p>';
  if (g.status === 'reveal') {
    html += `<div class="reveal"><div>答案：<b>${esc(lv.options[lv.answer])}</b>　得到的字：<b class="char">${esc(lv.char)}</b></div>
      ${MAP}<div class="sentences">${teams.map((tm) => { const r = tm.levels[l]; return `<div class="sent-card" style="--c:${tm.color}"><b>${tm.name}</b> ${r.solved ? '✓' : '✗'}<p>${r.sentence ? esc(r.sentence) : '<span class="muted">（沒有句子）</span>'}</p></div>`; }).join('')}</div></div>`;
  }
  return html + teamStrip(teams, l);
}
