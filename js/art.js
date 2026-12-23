// 插圖、尋寶地圖、寶箱動畫。
// 背景用向量圖（SVG）畫，物件用 Microsoft Fluent Emoji 3D 圖示（MIT 授權，放在 img/）。
// 插圖刻意不畫出線索或答案（例如第一關不畫書，第七關不畫貓和雨）。

let seq = 0;
const nk = () => 'a' + (seq++).toString(36);

// 一張 320×180 的插圖。body(k) 用 k 當作這張圖裡漸層、濾鏡的名字開頭，避免撞名。
function scene(label, body) {
  const k = nk();
  return `<svg class="scene" viewBox="0 0 320 180" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <filter id="${k}ds" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="2.6" flood-color="#1a1206" flood-opacity=".32"/></filter>
      <filter id="${k}glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter>
      <radialGradient id="${k}vig" cx="50%" cy="45%" r="75%"><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient>
      <radialGradient id="${k}shadow"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    </defs>
    ${body(k)}
    <rect width="320" height="180" fill="url(#${k}vig)" pointer-events="none"/>
  </svg>`;
}

// 3D 圖示：s 是大小，ground = true 時下面加一個柔和的影子
function ic(k, name, x, y, s, { ground = true, rot = 0, shadow = true, opacity = 1 } = {}) {
  const sh = ground ? `<ellipse cx="${x + s / 2}" cy="${y + s * 0.94}" rx="${s * 0.42}" ry="${s * 0.09}" fill="url(#${k}shadow)"/>` : '';
  const tr = rot ? ` transform="rotate(${rot} ${x + s / 2} ${y + s / 2})"` : '';
  return `${sh}<image href="img/${name}.webp" x="${x}" y="${y}" width="${s}" height="${s}"${shadow ? ` filter="url(#${k}ds)"` : ''}${tr}${opacity < 1 ? ` opacity="${opacity}"` : ''}/>`;
}

const lin = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
const rad = (id, stops, cx = '50%', cy = '50%', r = '50%') => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;

function tree(k, x, y, s = 1, c1 = '#7cc46a', c2 = '#3f8f4a') {
  return `<defs>${rad(`${k}t${x}`, [[0, c1], [1, c2]], '35%', '30%', '75%')}</defs>
    <ellipse cx="${x}" cy="${y + 24 * s}" rx="${13 * s}" ry="${3 * s}" fill="url(#${k}shadow)"/>
    <rect x="${x - 2.5 * s}" y="${y + 6 * s}" width="${5 * s}" height="${18 * s}" rx="${2 * s}" fill="#7a4f24"/>
    <circle cx="${x}" cy="${y - 2 * s}" r="${13 * s}" fill="url(#${k}t${x})"/><circle cx="${x - 8 * s}" cy="${y + 5 * s}" r="${8 * s}" fill="url(#${k}t${x})"/><circle cx="${x + 8 * s}" cy="${y + 5 * s}" r="${8 * s}" fill="url(#${k}t${x})"/>`;
}

function floatQ(k, x, y, s = 30) {
  return `<circle cx="${x + s / 2}" cy="${y + s / 2}" r="${s * 0.55}" fill="#fff4c2" opacity=".55" filter="url(#${k}glow)"/>${ic(k, 'red-question-mark', x, y, s, { ground: false })}`;
}

// 寶箱（漸層木頭＋金屬）。cls 讓動畫版可以分開控制蓋子、鎖
function chestParts(k) {
  const defs = lin(`${k}wb`, [[0, '#c98446'], [0.55, '#9a5424'], [1, '#6e3713']]) +
    lin(`${k}wl`, [[0, '#dc9a58'], [1, '#a35e2a']]) +
    lin(`${k}au`, [[0, '#fff0a8'], [0.45, '#f2c14e'], [1, '#b87f17']], 1, 0) +
    lin(`${k}aul`, [[0, '#fff0a8'], [0.5, '#f2c14e'], [1, '#c48a1c']]);
  const rivets = (xs, ys) => xs.flatMap((x) => ys.map((y) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#8a5a10"/>`)).join('');
  const base = `<rect x="30" y="82" width="140" height="72" rx="9" fill="url(#${k}wb)" stroke="#4a2810" stroke-width="3"/>
    <path d="M34 106 H166 M34 130 H166" stroke="#5a2d0e" stroke-opacity=".45" stroke-width="2"/>
    <rect x="46" y="82" width="13" height="72" fill="url(#${k}au)" stroke="#8a5a10" stroke-width="1"/><rect x="141" y="82" width="13" height="72" fill="url(#${k}au)" stroke="#8a5a10" stroke-width="1"/>
    ${rivets([52.5, 147.5], [90, 118, 146])}
    <rect x="30" y="148" width="140" height="6" rx="3" fill="#000" opacity=".18"/>`;
  const lid = `<path d="M30 84 V60 Q30 28 100 28 Q170 28 170 60 V84 Z" fill="url(#${k}wl)" stroke="#4a2810" stroke-width="3"/>
    <path d="M40 58 Q44 38 100 36 Q156 38 160 58" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="5" stroke-linecap="round"/>
    <path d="M46 84 V44 Q48 34 59 32 V84 Z" fill="url(#${k}au)" stroke="#8a5a10" stroke-width="1"/><path d="M141 32 Q152 34 154 44 V84 H141 Z" fill="url(#${k}au)" stroke="#8a5a10" stroke-width="1"/>
    <rect x="30" y="78" width="140" height="7" fill="url(#${k}au)" stroke="#8a5a10" stroke-width="1"/>`;
  const lock = `<rect x="85" y="68" width="30" height="32" rx="6" fill="url(#${k}aul)" stroke="#7a4a0a" stroke-width="2.5"/>
    <circle cx="100" cy="81" r="4.6" fill="#4a2810"/><path d="M98 83 L96.5 92 H103.5 L102 83 Z" fill="#4a2810"/>`;
  return { defs, base, lid, lock };
}

function staticChest(k, tx, ty, s) {
  const c = chestParts(k);
  return `<defs>${c.defs}</defs><g transform="translate(${tx} ${ty}) scale(${s})"><ellipse cx="100" cy="156" rx="78" ry="8" fill="url(#${k}shadow)"/>${c.base}${c.lid}${c.lock}</g>`;
}

// ---------- 開場與十關插圖 ----------
export const INTRO_SCENE = scene('寶箱、信和鑰匙', (k) => `
  <defs>${lin(`${k}sky`, [[0, '#3b3b78'], [0.55, '#c86b7c'], [1, '#f6b26b']])}${rad(`${k}sun`, [[0, '#fff3c4'], [1, '#ffcf7a', 0]])}${lin(`${k}hill`, [[0, '#4d7c58'], [1, '#2d5238']])}</defs>
  <rect width="320" height="180" fill="url(#${k}sky)"/><circle cx="240" cy="118" r="70" fill="url(#${k}sun)"/>
  ${[[30, 20], [80, 34], [140, 14], [200, 28], [290, 18]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#fff" opacity=".8"/>`).join('')}
  <path d="M0 128 Q70 100 150 122 T320 114 V180 H0 Z" fill="url(#${k}hill)"/><path d="M0 150 Q90 132 180 148 T320 142 V180 H0 Z" fill="#24432e"/>
  ${tree(k, 34, 120, 1.1, '#5f9e62', '#2f5f3a')}${tree(k, 290, 124, 0.9, '#5f9e62', '#2f5f3a')}
  ${staticChest(k, 88, 54, 0.62)}
  ${ic(k, 'envelope', 176, 70, 54, { rot: -10 })}${ic(k, 'old-key', 46, 96, 40, { rot: 20 })}
  ${ic(k, 'coin', 104, 140, 22)}${ic(k, 'coin', 124, 146, 18)}${ic(k, 'sparkles', 150, 28, 30, { ground: false })}`);

const SCENES = [
  // 1 辦公室（不畫書）
  scene('Ellies老師的辦公室', (k) => `
    <defs>${lin(`${k}wall`, [[0, '#fbf1dc'], [1, '#efd9b0']])}${lin(`${k}floor`, [[0, '#c48d55'], [1, '#93602f']])}${lin(`${k}desk`, [[0, '#b07a45'], [1, '#7a4f24']])}${lin(`${k}beam`, [[0, '#fff8d8', 0.55], [1, '#fff8d8', 0]], 1, 1)}</defs>
    <rect width="320" height="180" fill="url(#${k}wall)"/><rect y="112" width="320" height="18" fill="#e5c999"/><rect y="110" width="320" height="3" fill="#c9a46a"/>
    <rect y="130" width="320" height="50" fill="url(#${k}floor)"/>${[140, 152, 166].map((y) => `<line x1="0" y1="${y}" x2="320" y2="${y}" stroke="#6e4520" stroke-opacity=".35"/>`).join('')}
    ${ic(k, 'window', 14, 18, 68, { ground: false })}<polygon points="30,74 72,74 150,170 70,170" fill="url(#${k}beam)"/>
    ${ic(k, 'framed-picture', 104, 26, 38, { ground: false })}
    ${ic(k, 'door', 236, 30, 104, { ground: false })}
    <rect x="116" y="100" width="112" height="9" rx="3" fill="url(#${k}desk)"/><rect x="124" y="109" width="8" height="34" rx="2" fill="#6e4520"/><rect x="212" y="109" width="8" height="34" rx="2" fill="#6e4520"/>
    <ellipse cx="172" cy="146" rx="64" ry="5" fill="url(#${k}shadow)"/>
    ${ic(k, 'desktop-computer', 160, 58, 48, { ground: false })}${ic(k, 'potted-plant', 124, 72, 32, { ground: false })}
    ${ic(k, 'chair', 70, 92, 58)}
    ${floatQ(k, 184, 16, 30)}`),

  // 2 圖書館
  scene('圖書館、時鐘和月曆', (k) => `
    <defs>${lin(`${k}sky`, [[0, '#7cc6f2'], [1, '#e6f6ff']])}${lin(`${k}grass`, [[0, '#9ad27f'], [1, '#5fa451']])}${rad(`${k}clk`, [[0, '#ffffff'], [1, '#e9e2d0']], '40%', '35%')}${lin(`${k}rim`, [[0, '#fff0a8'], [1, '#b87f17']])}</defs>
    <rect width="320" height="180" fill="url(#${k}sky)"/>${ic(k, 'cloud', 20, 10, 44, { ground: false, shadow: false, opacity: 0.9 })}${ic(k, 'cloud', 150, 4, 34, { ground: false, shadow: false, opacity: 0.8 })}
    <rect y="132" width="320" height="48" fill="url(#${k}grass)"/><path d="M104 180 L128 132 H156 L190 180 Z" fill="#e8d6ae"/>
    ${tree(k, 26, 118, 1.2)}${ic(k, 'classical-building', 58, 30, 118)}
    ${ic(k, 'books', 156, 120, 40)}
    <g filter="url(#${k}ds)"><circle cx="258" cy="56" r="34" fill="url(#${k}rim)"/><circle cx="258" cy="56" r="28" fill="url(#${k}clk)"/>
      ${Array.from({ length: 12 }, (_, i) => `<rect x="257" y="31" width="2" height="${i % 3 ? 4 : 7}" fill="#3a2a10" transform="rotate(${i * 30} 258 56)"/>`).join('')}
      <line x1="258" y1="56" x2="245" y2="49" stroke="#2a2722" stroke-width="3.5" stroke-linecap="round"/><line x1="258" y1="56" x2="277" y2="45" stroke="#2a2722" stroke-width="2.5" stroke-linecap="round"/><circle cx="258" cy="56" r="3" fill="#e0524a"/></g>
    ${ic(k, 'tear-off-calendar', 230, 104, 56)}`),

  // 3 去臺南
  scene('高鐵、火車、公車和臺南的路牌', (k) => `
    <defs>${lin(`${k}sky`, [[0, '#6cc0f0'], [1, '#fdf2d8']])}${rad(`${k}sun`, [[0, '#fffbe6'], [1, '#ffe08a', 0]])}${lin(`${k}m1`, [[0, '#9fb8c9'], [1, '#c7d8e2']])}${lin(`${k}hill`, [[0, '#8fd17a'], [1, '#56a14c']])}${lin(`${k}road`, [[0, '#6f7378'], [1, '#4c5054']])}${lin(`${k}sign`, [[0, '#3fbf7f'], [1, '#1f8a55']])}</defs>
    <rect width="320" height="180" fill="url(#${k}sky)"/><circle cx="270" cy="30" r="40" fill="url(#${k}sun)"/>
    <path d="M0 96 L40 62 L78 90 L120 52 L170 92 L220 66 L270 94 L320 70 V120 H0 Z" fill="url(#${k}m1)"/>
    <path d="M0 112 Q60 92 130 106 T320 100 V180 H0 Z" fill="url(#${k}hill)"/>
    <rect y="124" width="320" height="6" fill="#8a7a66"/><g stroke="#6e4f2e" stroke-width="3">${Array.from({ length: 17 }, (_, i) => `<line x1="${i * 20 + 2}" y1="122" x2="${i * 20 + 2}" y2="132"/>`).join('')}</g><line x1="0" y1="123" x2="320" y2="123" stroke="#cfd3d6" stroke-width="2"/><line x1="0" y1="130" x2="320" y2="130" stroke="#cfd3d6" stroke-width="2"/>
    <rect y="146" width="320" height="34" fill="url(#${k}road)"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${i * 42 + 6}" y="161" width="22" height="3" rx="1.5" fill="#fff" opacity=".85"/>`).join('')}
    ${ic(k, 'station', 6, 64, 62)}${ic(k, 'high-speed-train', 70, 80, 58, { ground: false })}${ic(k, 'locomotive', 140, 88, 46, { ground: false })}
    ${ic(k, 'bus', 110, 128, 50, { ground: false })}
    <rect x="262" y="70" width="6" height="66" rx="2" fill="#5b5f63"/><g filter="url(#${k}ds)"><path d="M226 50 H296 L310 66 L296 82 H226 Q220 82 220 76 V56 Q220 50 226 50 Z" fill="url(#${k}sign)" stroke="#fff" stroke-width="2"/>
    <text x="262" y="72" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" font-family="'PingFang TC','Noto Sans TC',sans-serif">臺南</text></g>`),

  // 4 四個地方（不畫天氣）
  scene('博物館、海邊、山上和夜市', (k) => `
    <defs>${lin(`${k}bg`, [[0, '#f6ead2'], [1, '#e7d3ad']])}${lin(`${k}p1`, [[0, '#bfe4ff'], [1, '#eaf6ff']])}${lin(`${k}p2`, [[0, '#7fd0f5'], [0.6, '#3aa0d8'], [1, '#f2dc9c']])}${lin(`${k}p3`, [[0, '#cfe9ff'], [1, '#a8d98f']])}${lin(`${k}p4`, [[0, '#1d1f4a'], [1, '#4a2e5e']])}</defs>
    <rect width="320" height="180" fill="url(#${k}bg)"/>
    ${[[8, 8, 'p1', 'classical-building'], [164, 8, 'p2', 'beach-with-umbrella'], [8, 94, 'p3', 'snow-capped-mountain'], [164, 94, 'p4', 'night-with-stars']].map(([x, y, g, icon]) => `
      <g filter="url(#${k}ds)"><rect x="${x}" y="${y}" width="148" height="78" rx="12" fill="url(#${k}${g})" stroke="#fff" stroke-width="3"/></g>
      ${ic(k, icon, x + 44, y + 6, 66, { ground: false })}`).join('')}
    ${ic(k, 'red-paper-lantern', 172, 100, 26, { ground: false })}${ic(k, 'red-paper-lantern', 280, 100, 26, { ground: false })}`),

  // 5 夜市（海龜湯，不畫出他在做什麼）
  scene('晚上的夜市', (k) => `
    <defs>${lin(`${k}sky`, [[0, '#0f1238'], [1, '#3a2858']])}${lin(`${k}aw1`, [[0, '#ff6b5e'], [1, '#c8352c']])}${lin(`${k}aw2`, [[0, '#ffd166'], [1, '#e2a91b']])}${lin(`${k}aw3`, [[0, '#5ad29a'], [1, '#22955c']])}${lin(`${k}stall`, [[0, '#3c2f55'], [1, '#2a2140']])}${rad(`${k}warm`, [[0, '#ffcf7a', 0.55], [1, '#ffcf7a', 0]])}</defs>
    <rect width="320" height="180" fill="url(#${k}sky)"/>${[[24, 16], [70, 34], [118, 12], [200, 26], [236, 10], [300, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="#fff" opacity=".85"/>`).join('')}
    ${ic(k, 'full-moon', 262, 4, 40, { ground: false, shadow: false })}
    <path d="M0 52 Q80 66 160 54 T320 56" fill="none" stroke="#1a1430" stroke-width="1.5"/>
    ${[14, 48, 82, 116, 150, 184, 218, 252, 286].map((x, i) => `<circle cx="${x + 8}" cy="${57 + Math.sin(i) * 3}" r="3" fill="#ffe8a3" filter="url(#${k}glow)"/><circle cx="${x + 8}" cy="${57 + Math.sin(i) * 3}" r="1.8" fill="#fff6d6"/>`).join('')}
    ${ic(k, 'red-paper-lantern', 28, 58, 30, { ground: false })}${ic(k, 'red-paper-lantern', 136, 60, 30, { ground: false })}${ic(k, 'red-paper-lantern', 244, 58, 30, { ground: false })}
    ${[[6, 'aw1', 'oden'], [112, 'aw2', 'dango'], [218, 'aw3', 'bubble-tea']].map(([x, g, food]) => `
      <ellipse cx="${x + 48}" cy="${132}" rx="60" ry="26" fill="url(#${k}warm)"/>
      <rect x="${x}" y="104" width="96" height="48" fill="url(#${k}stall)"/>
      <path d="M${x - 4} 104 H${x + 100} L${x + 94} 90 H${x + 2} Z" fill="url(#${k}${g})"/>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${x - 4 + i * 17.3} 104 q8.6 9 17.3 0" fill="url(#${k}${g})"/>`).join('')}
      <rect x="${x}" y="128" width="96" height="7" fill="#8a5a2b"/>${ic(k, food, x + 34, 100, 30, { ground: false })}`).join('')}
    <rect y="152" width="320" height="28" fill="#1f1a2e"/>
    ${ic(k, 'busts-in-silhouette', 54, 124, 48, { ground: false })}${ic(k, 'busts-in-silhouette', 214, 126, 44, { ground: false, opacity: 0.85 })}
    ${floatQ(k, 146, 120, 32)}`),

  // 6 四個按鈕的門
  scene('有四個按鈕的門', (k) => `
    <defs>${lin(`${k}stone`, [[0, '#7c6a5a'], [1, '#54463a']])}${lin(`${k}panel`, [[0, '#5a6068'], [1, '#2f3338']])}${rad(`${k}lamp`, [[0, '#ffd88a', 0.6], [1, '#ffd88a', 0]])}</defs>
    <rect width="320" height="180" fill="url(#${k}stone)"/>
    ${Array.from({ length: 7 }, (_, r) => Array.from({ length: 10 }, (_, c) => `<rect x="${c * 36 - (r % 2) * 18 + 1}" y="${r * 27 + 1}" width="34" height="25" rx="3" fill="#000" opacity="${0.06 + ((r * 7 + c * 3) % 5) * 0.02}"/>`).join('')).join('')}
    <circle cx="44" cy="58" r="44" fill="url(#${k}lamp)"/><circle cx="276" cy="58" r="44" fill="url(#${k}lamp)"/>
    <rect x="40" y="48" width="8" height="18" rx="2" fill="#2a2218"/><circle cx="44" cy="46" r="6" fill="#ffd88a"/><rect x="272" y="48" width="8" height="18" rx="2" fill="#2a2218"/><circle cx="276" cy="46" r="6" fill="#ffd88a"/>
    ${ic(k, 'door', 74, 14, 172, { ground: false })}
    <g filter="url(#${k}ds)"><rect x="196" y="84" width="76" height="76" rx="12" fill="url(#${k}panel)" stroke="#9aa3ad" stroke-width="2"/></g>
    ${ic(k, 'red-circle', 204, 92, 30, { ground: false })}${ic(k, 'green-circle', 238, 92, 30, { ground: false })}${ic(k, 'blue-circle', 204, 126, 30, { ground: false })}${ic(k, 'white-circle', 238, 126, 30, { ground: false })}
    ${ic(k, 'locked', 210, 40, 40, { ground: false })}`),

  // 7 咖啡店（不畫貓、不畫雨）
  scene('咖啡店', (k) => `
    <defs>${lin(`${k}sky`, [[0, '#ffe2b8'], [1, '#fff6e6']])}${lin(`${k}wall`, [[0, '#fff8ec'], [1, '#f1e1c6']])}${lin(`${k}win`, [[0, '#ffe6a8'], [1, '#f3b866']])}${lin(`${k}walk`, [[0, '#d8c3a0'], [1, '#b89c74']])}</defs>
    <rect width="320" height="180" fill="url(#${k}sky)"/><rect y="150" width="320" height="30" fill="url(#${k}walk)"/>
    <g filter="url(#${k}ds)"><rect x="34" y="40" width="252" height="112" fill="url(#${k}wall)" stroke="#8a5a2b" stroke-width="2"/></g>
    <path d="M26 40 H294 L284 16 H36 Z" fill="#2fa66b"/>${Array.from({ length: 12 }, (_, i) => `<path d="M${26 + i * 22.3} 40 h11.2 l-0.8 -24 h-10 z" fill="#fff" opacity=".9"/>`).join('')}
    ${Array.from({ length: 12 }, (_, i) => `<path d="M${26 + i * 22.3} 40 q11.15 10 22.3 0" fill="${i % 2 ? '#fff' : '#2fa66b'}"/>`).join('')}
    <rect x="50" y="62" width="130" height="74" rx="4" fill="url(#${k}win)" stroke="#8a5a2b" stroke-width="4"/><line x1="115" y1="62" x2="115" y2="136" stroke="#8a5a2b" stroke-width="3"/>
    ${ic(k, 'hot-beverage', 62, 92, 40, { ground: false })}${ic(k, 'croissant', 124, 98, 36, { ground: false })}${ic(k, 'teacup-without-handle', 88, 100, 26, { ground: false })}
    <rect x="200" y="64" width="62" height="88" rx="3" fill="#9a5f2e" stroke="#6e4520" stroke-width="3"/><rect x="208" y="72" width="46" height="34" rx="2" fill="#f3b866" opacity=".8"/><circle cx="252" cy="116" r="3" fill="#f2c14e"/>
    ${ic(k, 'potted-plant', 270, 122, 34)}${ic(k, 'potted-plant', 4, 122, 34)}
    ${floatQ(k, 272, 46, 30)}`),

  // 8 商店
  scene('商店的架子和禮物', (k) => `
    <defs>${lin(`${k}wall`, [[0, '#fdf3e1'], [1, '#f0dcb6']])}${lin(`${k}wood`, [[0, '#c48d55'], [1, '#8a5a2b']])}${lin(`${k}floor`, [[0, '#e3c99d'], [1, '#c8a672']])}${lin(`${k}counter`, [[0, '#f7f0e2'], [1, '#d9cbb1']])}</defs>
    <rect width="320" height="180" fill="url(#${k}wall)"/><rect y="150" width="320" height="30" fill="url(#${k}floor)"/>
    <g filter="url(#${k}ds)"><rect x="14" y="14" width="196" height="138" rx="6" fill="url(#${k}wood)"/></g><rect x="20" y="20" width="184" height="126" rx="3" fill="#f8efdc"/>
    <rect x="20" y="78" width="184" height="7" fill="url(#${k}wood)"/><rect x="20" y="139" width="184" height="7" fill="url(#${k}wood)"/>
    ${ic(k, 'hot-beverage', 30, 34, 46, { ground: false })}${ic(k, 'teacup-without-handle', 88, 40, 40, { ground: false })}${ic(k, 'mobile-phone', 146, 30, 50, { ground: false })}
    ${ic(k, 'shortcake', 36, 94, 48, { ground: false })}${ic(k, 'red-apple', 110, 98, 40, { ground: false })}${ic(k, 'tangerine', 146, 104, 34, { ground: false })}
    <g filter="url(#${k}ds)"><rect x="222" y="112" width="92" height="40" rx="5" fill="url(#${k}counter)"/></g>
    ${ic(k, 'wrapped-gift', 228, 52, 66, { ground: false })}${ic(k, 'shopping-bags', 270, 70, 46, { ground: false })}`),

  // 9 四點五十分和四個地方
  scene('四點五十分和街上的四個地方', (k) => `
    <defs>${lin(`${k}sky`, [[0, '#ffb877'], [0.7, '#ffe3b5'], [1, '#fff3dc']])}${lin(`${k}st`, [[0, '#a9a39a'], [1, '#8a847b']])}${rad(`${k}clk`, [[0, '#ffffff'], [1, '#ece4d2']], '40%', '35%')}${lin(`${k}rim`, [[0, '#4d5560'], [1, '#22272e']])}</defs>
    <rect width="320" height="180" fill="url(#${k}sky)"/><rect y="150" width="320" height="30" fill="url(#${k}st)"/><rect y="148" width="320" height="4" fill="#d6d0c6"/>
    ${[[0, '#5b8fd6', 'books'], [80, '#c9b48a', 'classical-building'], [160, '#3fae74', 'department-store'], [240, '#e0524a', 'red-paper-lantern']].map(([x, c, icon]) => `
      <g filter="url(#${k}ds)"><rect x="${x + 6}" y="92" width="68" height="58" fill="#fff8ec"/></g>
      <path d="M${x + 2} 92 H${x + 78} L${x + 72} 80 H${x + 8} Z" fill="${c}"/>${[0, 1, 2, 3].map((i) => `<path d="M${x + 2 + i * 19} 92 q9.5 8 19 0" fill="${c}"/>`).join('')}
      <rect x="${x + 14}" y="104" width="30" height="26" rx="2" fill="#ffe9b8" stroke="#8a5a2b" stroke-width="2"/><rect x="${x + 50}" y="112" width="18" height="38" fill="#9a5f2e"/>
      ${ic(k, icon, x + 16, 104, 26, { ground: false })}`).join('')}
    <rect x="157" y="40" width="6" height="40" fill="#2f343b"/>
    <g filter="url(#${k}ds)"><circle cx="160" cy="36" r="30" fill="url(#${k}rim)"/><circle cx="160" cy="36" r="25" fill="url(#${k}clk)"/>
      ${Array.from({ length: 12 }, (_, i) => `<rect x="159" y="13" width="2" height="${i % 3 ? 3.5 : 6}" fill="#2a2722" transform="rotate(${i * 30} 160 36)"/>`).join('')}
      <line x1="160" y1="36" x2="${(160 + 13 * Math.sin((4 + 50 / 60) * Math.PI / 6)).toFixed(1)}" y2="${(36 - 13 * Math.cos((4 + 50 / 60) * Math.PI / 6)).toFixed(1)}" stroke="#2a2722" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="160" y1="36" x2="${(160 + 20 * Math.sin(50 / 60 * 2 * Math.PI)).toFixed(1)}" y2="${(36 - 20 * Math.cos(50 / 60 * 2 * Math.PI)).toFixed(1)}" stroke="#e0524a" stroke-width="2.5" stroke-linecap="round"/><circle cx="160" cy="36" r="2.5" fill="#2a2722"/></g>`),

  // 10 寶箱和紙條
  scene('寶箱上面有一張紙條', (k) => `
    <defs>${rad(`${k}room`, [[0, '#6a4a7a'], [1, '#1c1428']], '50%', '60%', '75%')}${lin(`${k}ray`, [[0, '#fff3c4', 0.5], [1, '#fff3c4', 0]])}</defs>
    <rect width="320" height="180" fill="url(#${k}room)"/>
    <polygon points="130,0 190,0 230,170 90,170" fill="url(#${k}ray)"/>
    <ellipse cx="160" cy="160" rx="120" ry="16" fill="#120c1a" opacity=".6"/>
    ${staticChest(k, 92, 50, 0.68)}
    ${ic(k, 'memo', 140, 36, 42, { ground: false, rot: -8 })}
    ${ic(k, 'coin', 64, 140, 22)}${ic(k, 'coin', 230, 142, 20)}${ic(k, 'gem-stone', 248, 128, 26)}${ic(k, 'sparkles', 210, 36, 28, { ground: false })}${ic(k, 'sparkles', 70, 56, 22, { ground: false })}`)
];

export function sceneFor(index) {
  return SCENES[index] || '';
}

// ---------- 寶箱動畫：open = true 時播放打開的動畫 ----------
export function chestSvg(open) {
  const k = nk();
  const c = chestParts(k);
  const rays = Array.from({ length: 12 }, (_, i) => `<polygon points="100,88 ${(100 + 105 * Math.cos((i * 30 - 4) * Math.PI / 180)).toFixed(1)},${(88 + 105 * Math.sin((i * 30 - 4) * Math.PI / 180)).toFixed(1)} ${(100 + 105 * Math.cos((i * 30 + 4) * Math.PI / 180)).toFixed(1)},${(88 + 105 * Math.sin((i * 30 + 4) * Math.PI / 180)).toFixed(1)}"/>`).join('');
  const coins = [[54, 70, 24], [74, 62, 26], [100, 64, 26], [124, 60, 26], [144, 70, 22]].map(([x, y, s]) => `<image href="img/coin.webp" x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}"/>`).join('');
  const sparks = [[40, 30], [160, 22], [176, 78], [24, 92], [100, 2]].map(([x, y], i) => `<path class="spark s${i}" d="M${x} ${y - 9} L${x + 2.5} ${y - 2.5} L${x + 9} ${y} L${x + 2.5} ${y + 2.5} L${x} ${y + 9} L${x - 2.5} ${y + 2.5} L${x - 9} ${y} L${x - 2.5} ${y - 2.5} Z" fill="#fff4c2"/>`).join('');
  return `<svg class="chest ${open ? 'open' : 'closed'}" viewBox="0 -36 200 206" role="img" aria-label="${open ? '打開的寶箱' : '鎖著的寶箱'}" xmlns="http://www.w3.org/2000/svg">
    <defs>${c.defs}<radialGradient id="${k}g"><stop offset="0" stop-color="#fff4c2"/><stop offset="1" stop-color="#f2c14e" stop-opacity="0"/></radialGradient><radialGradient id="${k}sh"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>
    <g class="glow"><circle cx="100" cy="88" r="100" fill="url(#${k}g)"/><g fill="#f2c14e" fill-opacity=".45">${rays}</g></g>
    <ellipse cx="100" cy="158" rx="84" ry="9" fill="url(#${k}sh)"/>
    <g class="treasure">${coins}<image href="img/gem-stone.webp" x="86" y="44" width="28" height="28"/></g>
    ${c.base}
    <g class="lid">${c.lid}</g>
    <g class="lock">${c.lock}</g>
    <g class="sparks">${sparks}</g>
  </svg>`;
}

// ---------- 尋寶地圖 ----------
// 位置：0 = 出發點，1–10 = 解開幾關，11 = 打開寶箱
const STOPS = [[56, 222], [134, 162], [208, 222], [292, 160], [374, 222], [456, 156], [540, 220], [624, 150], [708, 216], [788, 146], [866, 212], [944, 124]];
const STOP_ICONS = ['desktop-computer', 'classical-building', 'high-speed-train', 'beach-with-umbrella', 'red-paper-lantern', 'locked', 'hot-beverage', 'wrapped-gift', 'department-store', 'memo'];

export function mapSvg(levels) {
  const k = nk();
  const path = 'M' + STOPS.map(([x, y]) => `${x} ${y}`).join(' L');
  const stops = STOPS.map(([x, y], i) => {
    if (i === 0) return `<g class="stop start" filter="url(#${k}ds)"><circle cx="${x}" cy="${y}" r="22" fill="url(#${k}grn)" stroke="#fff" stroke-width="3"/><text x="${x}" y="${y + 7}" text-anchor="middle" font-size="19" font-weight="800" fill="#fff" font-family="'PingFang TC','Noto Sans TC',sans-serif">起</text></g>`;
    if (i === STOPS.length - 1) return `<g class="stop end">${staticChestMap(k, x, y)}</g>`;
    const lv = levels[i - 1];
    return `<g class="stop" data-i="${i}">
      <g filter="url(#${k}ds)"><circle class="ring" cx="${x}" cy="${y}" r="27" fill="url(#${k}badge)" stroke="#8c5a2b" stroke-width="3"/></g>
      <image href="img/${STOP_ICONS[i - 1]}.webp" x="${x - 19}" y="${y - 20}" width="38" height="38"/>
      <circle cx="${x + 20}" cy="${y - 20}" r="11" fill="#8c5a2b" stroke="#fff" stroke-width="2"/><text x="${x + 20}" y="${y - 15.5}" text-anchor="middle" font-size="13" font-weight="800" fill="#fff" font-family="sans-serif">${i}</text>
      <text x="${x}" y="${y + 46}" text-anchor="middle" font-size="15" font-weight="700" fill="#6b4a22" font-family="'PingFang TC','Noto Sans TC',sans-serif">${lv ? lv.grammar : ''}</text></g>`;
  }).join('');
  return `<svg class="tmap" viewBox="0 0 1000 300" role="img" aria-label="尋寶地圖" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="${k}paper" cx="50%" cy="50%" r="70%"><stop offset=".55" stop-color="#f6e7c4"/><stop offset=".9" stop-color="#e4c88f"/><stop offset="1" stop-color="#c9a062"/></radialGradient>
      <radialGradient id="${k}badge" cx="40%" cy="35%"><stop offset="0" stop-color="#fffdf6"/><stop offset="1" stop-color="#f1e2bf"/></radialGradient>
      <linearGradient id="${k}grn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fcf8a"/><stop offset="1" stop-color="#1f8a55"/></linearGradient>
      <filter id="${k}ds" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#3a2408" flood-opacity=".35"/></filter>
      ${chestParts(k).defs}
    </defs>
    <path d="M14 22 Q120 6 260 20 T520 14 T780 22 T988 16 L992 150 Q984 230 990 286 Q760 298 520 284 T240 292 T10 284 Q18 160 14 22 Z" fill="url(#${k}paper)" stroke="#a87b3e" stroke-width="3"/>
    <path d="M40 62 Q70 42 100 62 T160 62 M58 78 Q80 66 102 78" fill="none" stroke="#7fb3d5" stroke-width="5" stroke-linecap="round" opacity=".8"/><path d="M820 272 Q850 252 880 272 T940 272" fill="none" stroke="#7fb3d5" stroke-width="5" stroke-linecap="round" opacity=".8"/>
    <image href="img/snow-capped-mountain.webp" x="690" y="26" width="84" height="84" opacity=".9"/><image href="img/snow-capped-mountain.webp" x="752" y="40" width="64" height="64" opacity=".75"/>
    <image href="img/compass.webp" x="40" y="96" width="64" height="64"/>
    ${[[250, 58], [276, 78], [410, 58], [592, 52], [616, 74], [520, 70]].map(([x, y]) => `<g transform="translate(${x} ${y})"><rect x="-3" y="2" width="6" height="12" rx="2" fill="#7a4f24"/><circle cx="0" cy="-4" r="13" fill="#7fae62"/><circle cx="-4" cy="-8" r="6" fill="#9bc97c"/></g>`).join('')}
    <path d="${path}" fill="none" stroke="#8c5a2b" stroke-width="5" stroke-dasharray="3 12" stroke-linecap="round"/>
    ${stops}
    <g class="tokens"></g>
  </svg>`;
}

function staticChestMap(k, x, y) {
  const c = chestParts(k);
  return `<g transform="translate(${x - 46} ${y - 56}) scale(.46)" filter="url(#${k}ds)">${c.base}${c.lid}${c.lock}</g><image href="img/sparkles.webp" x="${x + 16}" y="${y - 70}" width="30" height="30"/>`;
}

// 把各隊的棋子移到現在的位置；cur 是現在這一關（地圖上的 1–10）
export function updateMap(host, teams, cur) {
  const svgEl = host.querySelector('svg.tmap');
  if (!svgEl) return;
  svgEl.querySelectorAll('.stop[data-i]').forEach((g) => g.classList.toggle('cur', Number(g.dataset.i) === cur));
  const layer = svgEl.querySelector('.tokens');
  const groups = {};
  teams.forEach((tm) => {
    const solvedPuzzles = Object.entries(tm.levels).filter(([l, r]) => Number(l) < STOPS.length - 2 && r.solved).length;
    const pos = tm.levels[STOPS.length - 2]?.solved ? STOPS.length - 1 : solvedPuzzles;
    (groups[pos] = groups[pos] || []).push(tm);
  });
  const seen = new Set();
  for (const [pos, list] of Object.entries(groups)) {
    const [x, y] = STOPS[pos];
    list.forEach((tm, i) => {
      const dx = (i - (list.length - 1) / 2) * 36;
      const dy = Number(pos) === STOPS.length - 1 ? -78 : -50;
      let tok = layer.querySelector(`.tok[data-t="${tm.t}"]`);
      if (!tok) {
        tok = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        tok.setAttribute('class', 'tok');
        tok.dataset.t = tm.t;
        tok.innerHTML = `<g class="tok-in"><ellipse cx="0" cy="24" rx="9" ry="3" fill="#000" opacity=".25"/><path d="M0 21 L-11 5 A16 16 0 1 1 11 5 Z" fill="${tm.color}" stroke="#fff" stroke-width="3"/><circle cx="-5" cy="-7" r="4" fill="#fff" opacity=".35"/><text y="1" text-anchor="middle" font-size="15" font-weight="800" fill="#fff" font-family="'PingFang TC','Noto Sans TC',sans-serif">${tm.name.slice(0, 1)}</text></g>`;
        tok.style.transform = `translate(${x + dx}px, ${y + dy}px)`;
        layer.appendChild(tok);
      }
      tok.style.transform = `translate(${x + dx}px, ${y + dy}px)`;
      seen.add(String(tm.t));
    });
  }
  layer.querySelectorAll('.tok').forEach((t) => { if (!seen.has(t.dataset.t)) t.remove(); });
}

// 把畫面裡空的地圖、寶箱位置畫出來，並更新棋子
export function fillArt(root, teams, g, levels, onlyTeam = null) {
  root.querySelectorAll('[data-keep]').forEach((n) => {
    const key = n.dataset.keep;
    if (!n.firstChild) n.innerHTML = key === 'map' ? mapSvg(levels) : chestSvg(key === 'chest-open');
    if (key === 'map') updateMap(n, onlyTeam == null ? teams : teams.filter((t) => t.t === onlyTeam), g.phase === 'level' ? g.level + 1 : -1);
  });
}
