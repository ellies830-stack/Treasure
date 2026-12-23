import { GAME } from './content.js';
export { GAME };

export const TEAMS = [
  { name: '紅隊', en: 'Red', color: '#e0524a' },
  { name: '藍隊', en: 'Blue', color: '#3d7fd9' },
  { name: '綠隊', en: 'Green', color: '#2fa66b' },
  { name: '黃隊', en: 'Yellow', color: '#e2a91b' },
  { name: '紫隊', en: 'Purple', color: '#8c5bd6' },
  { name: '橘隊', en: 'Orange', color: '#ee7d2f' }
];
export const AVATARS = ['🦊', '🐼', '🐯', '🐸', '🐧', '🦁', '🐨', '🐰', '🐙', '🦉', '🐳', '🐢', '🦄', '🐝', '🐱', '🐶'];
export const FINAL = GAME.levels.length; // 最後一關（排句子）的編號
export const lkey = (i) => 'L' + i;

export const $ = (s, r = document) => r.querySelector(s);
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const param = (k) => new URLSearchParams(location.search).get(k);
export const teamOf = (t) => TEAMS[t] || TEAMS[0];

// 只在內容改變時才換掉 DOM，才不會打斷學生的中文輸入法。
export function patch(el, html) {
  if (!el) return;
  if (el._html !== html) { el._html = html; el.innerHTML = html; }
}

// 和 patch 一樣，但保留有 data-keep 的元素（地圖、寶箱），讓動畫不會每次更新就重播。
export function patchKeep(el, html) {
  if (!el || el._html === html) return false;
  const keep = {};
  el.querySelectorAll('[data-keep]').forEach((n) => { keep[n.id + '|' + n.dataset.keep] = n; });
  el._html = html;
  el.innerHTML = html;
  el.querySelectorAll('[data-keep]').forEach((ph) => { const old = keep[ph.id + '|' + ph.dataset.keep]; if (old) ph.replaceWith(old); });
  return true;
}

export function fmtTime(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

export function remaining(game, now) {
  if (!game) return 0;
  if (game.paused != null) return game.paused;
  if (!game.endsAt) return 0;
  return Math.max(0, game.endsAt - now);
}

export const normalize = (s) => String(s || '').replace(/台/g, '臺').replace(/[\s，。！？、,.!?「」"'：:；;]/g, '');

export function shuffleSeeded(arr, seed) {
  const a = arr.map((v, i) => [v, i]);
  let h = 0;
  for (const c of String(seed)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  for (let i = a.length - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export function speak(text) {
  try {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-TW';
    u.rate = 0.85;
    const v = speechSynthesis.getVoices().find((x) => /zh[-_]TW/i.test(x.lang)) || speechSynthesis.getVoices().find((x) => /^zh/i.test(x.lang));
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  } catch { /* 沒有語音就算了 */ }
}

export function members(room, t) {
  const ps = room?.players || {};
  return Object.entries(ps).filter(([, p]) => p && p.name && p.team === t).sort((a, b) => (a[1].joined || 0) - (b[1].joined || 0)).map(([uid, p]) => ({ uid, ...p }));
}

export function teamCount(room) { return room?.game?.teamCount || 3; }

// 從作答紀錄算出每隊每關的結果。不存結果，每次都重算，所以重複整理頁面也不會加錯分。
export function derive(room) {
  const n = teamCount(room);
  const players = room?.players || {};
  const teams = [];
  for (let t = 0; t < n; t++) teams.push({ t, ...teamOf(t), members: members(room, t), levels: {}, score: 0, chars: [] });
  for (let l = 0; l <= FINAL; l++) {
    const key = lkey(l);
    const subs = room?.subs?.[key] || {};
    const ordered = Object.keys(subs).sort().map((k) => subs[k]);
    const isFinal = l === FINAL;
    const ans = isFinal ? null : GAME.levels[l].answer;
    const per = teams.map(() => ({ solved: false, wrong: 0, at: null, sentence: '', tries: [], hint: false }));
    for (const s of ordered) {
      const t = s.team;
      if (!per[t] || players[s.uid]?.team !== t && players[s.uid]) continue;
      const r = per[t];
      if (s.sentence) r.sentence = s.sentence;
      if (r.solved) continue;
      if (isFinal) {
        if (s.text == null) continue;
        r.tries.push(s.text);
        if (normalize(s.text) === normalize(GAME.finalAnswer)) { r.solved = true; r.at = s.at; } else r.wrong++;
      } else {
        if (s.choice == null) continue;
        r.tries.push(s.choice);
        if (s.choice === ans) { r.solved = true; r.at = s.at; } else r.wrong++;
      }
    }
    const hintReq = room?.hintReq?.[key] || {};
    for (const uid of Object.keys(hintReq)) { const t = players[uid]?.team; if (per[t]) per[t].hint = true; }
    const solvedOrder = per.map((r, t) => [r, t]).filter(([r]) => r.solved).sort((a, b) => (a[0].at || 0) - (b[0].at || 0));
    solvedOrder.forEach(([r], i) => { r.rank = i + 1; });
    per.forEach((r, t) => {
      const base = isFinal ? 20 : 10;
      const bonus = isFinal ? [10, 5][r.rank - 1] || 0 : [5, 3][r.rank - 1] || 0;
      r.points = r.solved ? Math.max(2, base + bonus - 2 * r.wrong) : 0;
      if (r.hint) r.points -= 3;
      const sent = room?.sent?.[key]?.[t];
      r.sentScore = sent?.score || 0;
      r.fix = !!sent?.fix;
      r.points += r.sentScore;
      teams[t].levels[l] = r;
      teams[t].score += r.points;
      if (r.solved && !isFinal) teams[t].chars.push(GAME.levels[l].char);
    });
  }
  teams.forEach((tm) => { tm.score += room?.adj?.[tm.t] || 0; });
  return teams;
}

export function ranking(teams) {
  return [...teams].sort((a, b) => b.score - a.score);
}

export function levelInfo(room) {
  const g = room?.game || {};
  if (g.phase === 'final') return { final: true, title: '最後的密碼', grammar: '', time: GAME.finalTime };
  return GAME.levels[g.level] || null;
}

export function studentUrl(code) {
  return new URL('play.html?room=' + code, location.href).href;
}

export function qrSvg(text, cell = 6) {
  try {
    if (!window.qrcode) return '';
    const q = window.qrcode(0, 'M');
    q.addData(text);
    q.make();
    return q.createSvgTag({ cellSize: cell, margin: 2, scalable: true });
  } catch { return ''; }
}

export function glossHtml(list) {
  if (!list || !list.length) return '';
  return '<div class="gloss">' + list.map(([w, p, e]) => `<span><b>${esc(w)}</b> ${esc(p)} · ${esc(e)}</span>`).join('') + '</div>';
}

export function modeBanner(store) {
  if (store.mode !== 'demo') return '';
  return '<div class="demo-banner">示範模式：資料只存在這台電腦的瀏覽器。正式上課前請設定 Firebase（見 README）。</div>';
}
