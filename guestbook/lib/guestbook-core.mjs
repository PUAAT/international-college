// 訪客留名核心：Netlify 與 Cloudflare 共用。只處理規則，資料存放由各平台的 store 負責。
// 下面三個設定由造島工坊產生，島主要改也改這裡。
export const REVIEW = true;      // true＝島主確認後才公開
export const ASK_MESSAGE = true; // true＝訪客可以留一句話
export const BLOCKED = ['幹你娘', '操你媽', '去死', '白癡', '智障', 'fuck', 'shit']; // 島主可以自己加

export const LIMITS = { name: 16, message: 60, island: 30, perIp: 3, windowMs: 10 * 60e3, maxEntries: 500, pageSize: 60, bodyBytes: 2048 };
const INVISIBLE = /[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁠-⁩﻿]/g;
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
const fail = (status, code, message) => json({ ok: false, code, message }, status);
const len = s => [...s].length;

export function clean(value) {
  return String(value ?? '').normalize('NFC').replace(INVISIBLE, ' ').replace(/\s+/g, ' ').trim();
}
// 回傳錯誤訊息；沒問題回傳空字串
export function reject(text, label) {
  const low = text.toLowerCase();
  if (/https?:|www\.|\b[a-z0-9-]+\.(com|net|org|tw|io|app|dev|cc|me)\b/i.test(text)) return `${label}不能放網址`;
  if (/[\w.+-]+@[\w-]+\.\w+/.test(text)) return `${label}不能放電子郵件`;
  if (/\d[\d\s-]{7,}\d/.test(text)) return `${label}不能放電話或長串數字`;
  if (BLOCKED.some(w => low.includes(w))) return `${label}有不適合公開的文字`;
  return '';
}
export function validate(input) {
  const name = clean(input.name), message = ASK_MESSAGE ? clean(input.message) : '', island = clean(input.island);
  if (!name) return { error: '請寫下暱稱' };
  if (len(name) > LIMITS.name) return { error: `暱稱最多 ${LIMITS.name} 個字` };
  if (len(message) > LIMITS.message) return { error: `留言最多 ${LIMITS.message} 個字` };
  if (len(island) > LIMITS.island) return { error: '島名太長' };
  const bad = reject(name, '暱稱') || reject(message, '留言');
  return bad ? { error: bad } : { name, message, island };
}
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
export const sha256 = async text => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
const pub = e => ({ id: e.id, name: e.name, message: e.message, island: e.island, at: e.at });
const clientIp = req => req.headers.get('x-nf-client-connection-ip') || req.headers.get('cf-connecting-ip') || 'local';

async function isAdmin(req, env) {
  if (!env.GUESTBOOK_ADMIN_KEY) return false;
  const [a, b] = await Promise.all([sha256(req.headers.get('x-admin-key') || ''), sha256(env.GUESTBOOK_ADMIN_KEY)]);
  return a === b;
}
export async function handle(req, store, env = {}) {
  const url = new URL(req.url);
  try {
    if (req.method === 'GET' && url.searchParams.get('view') !== 'admin') {
      const { entries, total } = await store.listPublic(LIMITS.pageSize);
      return json({ ok: true, total, review: REVIEW, askMessage: ASK_MESSAGE, entries: entries.map(pub) });
    }
    if (req.method === 'POST') return await create(req, url, store, env);
    if (!env.GUESTBOOK_ADMIN_KEY) return fail(503, 'admin_off', '還沒設定島主管理密碼 GUESTBOOK_ADMIN_KEY');
    if (!(await isAdmin(req, env))) return fail(401, 'admin_key', '島主管理密碼不對');
    if (req.method === 'GET') {
      const { pending, published } = await store.listAdmin(LIMITS.maxEntries);
      return json({ ok: true, pending: pending.map(pub), published: published.map(pub) });
    }
    if (req.method === 'PATCH') {
      const { id, action } = await req.json();
      if (!(await store.setStatus(String(id), action === 'approve' ? 'public' : 'pending'))) return fail(404, 'missing', '找不到這筆留名');
      return json({ ok: true });
    }
    if (req.method === 'DELETE') {
      if (!(await store.remove(String(url.searchParams.get('id'))))) return fail(404, 'missing', '找不到這筆留名');
      return json({ ok: true });
    }
    return fail(405, 'method', '不支援這個動作');
  } catch (err) {
    console.error('guestbook', err);
    return fail(500, 'server', '留名服務暫時連不上，請稍後再試');
  }
}
async function create(req, url, store, env) {
  const origin = req.headers.get('origin');
  if (origin && new URL(origin).host !== url.host) return fail(403, 'origin', '只能從這座島留名');
  const raw = await req.text();
  if (new TextEncoder().encode(raw).length > LIMITS.bodyBytes) return fail(413, 'too_big', '內容太長');
  let input;
  try { input = JSON.parse(raw); } catch { return fail(400, 'bad_json', '資料格式不對'); }
  if (clean(input.website)) return json({ ok: true, status: 'pending' }, 201); // 防機器人的隱藏欄位，假裝成功
  const requestId = clean(input.requestId).slice(0, 64);
  if (!requestId) return fail(400, 'request_id', '缺少請求代碼');
  const done = await store.findByRequest(requestId);
  if (done) return json({ ok: true, status: done.status, entry: done.status === 'public' ? pub(done) : undefined, repeated: true });
  const v = validate(input);
  if (v.error) return fail(422, 'invalid', v.error);
  const now = Date.now();
  const ipHash = await sha256(`${env.GUESTBOOK_SALT || env.GUESTBOOK_ADMIN_KEY || 'island'}|${clientIp(req)}|${new Date(now).toISOString().slice(0, 10)}`);
  if ((await store.countRecent(ipHash, now - LIMITS.windowMs)) >= LIMITS.perIp) return fail(429, 'rate', '留得太快了，過幾分鐘再試');
  if ((await store.countAll()) >= LIMITS.maxEntries) return fail(507, 'full', '留名牆滿了，請島主整理後再試');
  const entry = { id: `${String(now).padStart(13, '0')}-${crypto.randomUUID().slice(0, 8)}`, requestId, ...v, status: REVIEW ? 'pending' : 'public', at: new Date(now).toISOString(), ipHash };
  await store.add(entry);
  return json({ ok: true, status: entry.status, entry: entry.status === 'public' ? pub(entry) : undefined }, 201);
}
