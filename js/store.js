// 資料層：Firebase Realtime Database，或沒有設定時的示範模式。
// 所有路徑都從 rooms/ 底下開始，例如 `${code}/players/${uid}`。
import { firebaseConfig } from './config.js';

const FB = 'https://www.gstatic.com/firebasejs/10.12.2/';

export async function initStore(role) {
  if (firebaseConfig && firebaseConfig.apiKey && firebaseConfig.databaseURL) return firebaseStore();
  return demoStore(role);
}

async function firebaseStore() {
  const appM = await import(FB + 'firebase-app.js');
  const authM = await import(FB + 'firebase-auth.js');
  const dbM = await import(FB + 'firebase-database.js');
  const app = appM.initializeApp(firebaseConfig);
  const auth = authM.getAuth(app);
  let user = await new Promise((res) => { const un = authM.onAuthStateChanged(auth, (u) => { un(); res(u); }); });
  if (!user) user = (await authM.signInAnonymously(auth)).user;
  const db = dbM.getDatabase(app);
  let offset = 0;
  dbM.onValue(dbM.ref(db, '.info/serverTimeOffset'), (s) => { offset = s.val() || 0; });
  const r = (p) => dbM.ref(db, 'rooms/' + p);
  return {
    mode: 'firebase',
    uid: user.uid,
    TS: dbM.serverTimestamp(),
    now: () => Date.now() + offset,
    watch(code, cb) { return dbM.onValue(r(code), (s) => cb(s.val())); },
    set: (p, v) => dbM.set(r(p), v),
    update: (p, v) => dbM.update(r(p), v),
    remove: (p) => dbM.remove(r(p)),
    push(p, v) { const ref = dbM.push(r(p)); dbM.set(ref, v); return ref.key; },
    async exists(code) { return (await dbM.get(r(code + '/owner'))).exists(); },
    presence(code) {
      const me = r(`${code}/players/${user.uid}/online`);
      dbM.onValue(dbM.ref(db, '.info/connected'), (s) => {
        if (s.val() === true) { dbM.onDisconnect(me).set(false); dbM.set(me, true); }
      });
    }
  };
}

function demoStore(role) {
  const KEY = 'lq-demo-db';
  // 學生每個分頁是不同的人；老師在同一個瀏覽器裡固定是同一個人。
  const idKey = 'lq-demo-uid';
  const holder = role === 'teacher' ? localStorage : sessionStorage;
  let uid = holder.getItem(idKey + (role === 'teacher' ? '-t' : ''));
  if (!uid) { uid = 'u' + Math.random().toString(36).slice(2, 10); holder.setItem(idKey + (role === 'teacher' ? '-t' : ''), uid); }
  const bc = 'BroadcastChannel' in window ? new BroadcastChannel('lq-demo') : null;
  const watchers = new Map();
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
  const notify = () => { const all = read(); for (const [cb, code] of watchers) cb(all[code] ?? null); };
  if (bc) bc.onmessage = notify;
  window.addEventListener('storage', (e) => { if (e.key === KEY) notify(); });
  const TS = { '.sv': 'timestamp' };
  const resolve = (v) => {
    if (v && typeof v === 'object') {
      if (v['.sv'] === 'timestamp') return Date.now();
      const o = Array.isArray(v) ? [] : {};
      for (const k of Object.keys(v)) o[k] = resolve(v[k]);
      return o;
    }
    return v;
  };
  const prune = (o) => {
    if (!o || typeof o !== 'object') return o;
    for (const k of Object.keys(o)) { o[k] = prune(o[k]); if (o[k] === null || o[k] === undefined || (typeof o[k] === 'object' && !Object.keys(o[k]).length)) delete o[k]; }
    return o;
  };
  const write = (path, val, merge) => {
    const all = read();
    const parts = path.split('/').filter(Boolean);
    let node = all;
    for (let i = 0; i < parts.length - 1; i++) { if (typeof node[parts[i]] !== 'object' || node[parts[i]] === null) node[parts[i]] = {}; node = node[parts[i]]; }
    const last = parts[parts.length - 1];
    if (merge) {
      if (typeof node[last] !== 'object' || node[last] === null) node[last] = {};
      for (const [k, v] of Object.entries(val)) {
        const sub = k.split('/');
        let n = node[last];
        for (let i = 0; i < sub.length - 1; i++) { if (typeof n[sub[i]] !== 'object' || n[sub[i]] === null) n[sub[i]] = {}; n = n[sub[i]]; }
        n[sub[sub.length - 1]] = resolve(v);
      }
    } else node[last] = resolve(val);
    localStorage.setItem(KEY, JSON.stringify(prune(all)));
    bc && bc.postMessage(1);
    setTimeout(notify, 0);
    return Promise.resolve();
  };
  let counter = 0;
  return {
    mode: 'demo',
    uid,
    TS,
    now: () => Date.now(),
    watch(code, cb) { watchers.set(cb, code); setTimeout(() => cb(read()[code] ?? null), 0); return () => watchers.delete(cb); },
    set: (p, v) => write(p, v, false),
    update: (p, v) => write(p, v, true),
    remove: (p) => write(p, null, false),
    push(p, v) {
      const key = Date.now().toString(36).padStart(9, '0') + (counter++).toString(36).padStart(3, '0') + Math.random().toString(36).slice(2, 6);
      write(p + '/' + key, v, false);
      return key;
    },
    async exists(code) { return !!read()[code]; },
    presence() {}
  };
}
