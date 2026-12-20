// Cloudflare Pages 版：資料存在 D1，綁定名稱 GUESTBOOK_DB。
import { handle } from '../../lib/guestbook-core.mjs';

const row = r => r && ({ id: r.id, requestId: r.request_id, name: r.name, message: r.message, island: r.island, status: r.status, at: r.at, ipHash: r.ip_hash });
function d1Store(db) {
  const all = async (sql, ...a) => (await db.prepare(sql).bind(...a).all()).results.map(row);
  const count = async (sql, ...a) => (await db.prepare(sql).bind(...a).first()).n;
  return {
    async listPublic(limit) { return { entries: await all("SELECT * FROM guestbook_entries WHERE status='public' ORDER BY id DESC LIMIT ?", limit), total: await count("SELECT COUNT(*) n FROM guestbook_entries WHERE status='public'") }; },
    async listAdmin(limit) { return { pending: await all("SELECT * FROM guestbook_entries WHERE status='pending' ORDER BY id DESC LIMIT ?", limit), published: await all("SELECT * FROM guestbook_entries WHERE status='public' ORDER BY id DESC LIMIT ?", limit) }; },
    async findByRequest(id) { return row(await db.prepare('SELECT * FROM guestbook_entries WHERE request_id=?').bind(id).first()); },
    countRecent(ipHash, since) { return count('SELECT COUNT(*) n FROM guestbook_entries WHERE ip_hash=? AND at>=?', ipHash, new Date(since).toISOString()); },
    countAll() { return count('SELECT COUNT(*) n FROM guestbook_entries'); },
    async add(e) { await db.prepare('INSERT INTO guestbook_entries (id,request_id,name,message,island,status,at,ip_hash) VALUES (?,?,?,?,?,?,?,?)').bind(e.id, e.requestId, e.name, e.message, e.island, e.status, e.at, e.ipHash).run(); },
    async setStatus(id, status) { return (await db.prepare('UPDATE guestbook_entries SET status=? WHERE id=?').bind(status, id).run()).meta.changes > 0; },
    async remove(id) { return (await db.prepare('DELETE FROM guestbook_entries WHERE id=?').bind(id).run()).meta.changes > 0; }
  };
}
export const onRequest = ({ request, env }) => handle(request, d1Store(env.GUESTBOOK_DB), env);
