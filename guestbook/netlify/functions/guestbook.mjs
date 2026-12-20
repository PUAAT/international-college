// Netlify 版：資料存在 Netlify Blobs，不用另外開資料庫。
import { getStore } from '@netlify/blobs';
import { handle, sha256 } from '../../lib/guestbook-core.mjs';

function blobStore() {
  const s = getStore({ name: 'island-guestbook', consistency: 'strong' });
  const keys = async prefix => (await s.list({ prefix })).blobs.map(b => b.key).sort().reverse();
  const read = list => Promise.all(list.map(k => s.get(k, { type: 'json' })));
  const place = e => (e.status === 'public' ? 'e/' : 'p/') + e.id;
  const find = async id => { for (const p of ['e/', 'p/']) { const e = await s.get(p + id, { type: 'json' }); if (e) return { key: p + id, entry: e }; } return null; };
  return {
    async listPublic(limit) { const k = await keys('e/'); return { entries: (await read(k.slice(0, limit))).filter(Boolean), total: k.length }; },
    async listAdmin(limit) { const [p, e] = await Promise.all([keys('p/'), keys('e/')]); return { pending: (await read(p.slice(0, limit))).filter(Boolean), published: (await read(e.slice(0, limit))).filter(Boolean) }; },
    async findByRequest(id) { const ref = await s.get('r/' + await sha256(id), { type: 'json' }); return ref ? (await find(ref.id))?.entry || null : null; },
    async countRecent(ipHash, since) { return (await keys(`i/${ipHash}/`)).filter(k => Number(k.split('/').pop()) >= since).length; },
    async countAll() { const [p, e] = await Promise.all([keys('p/'), keys('e/')]); return p.length + e.length; },
    async add(e) {
      await s.setJSON(place(e), e);
      await s.setJSON('r/' + await sha256(e.requestId), { id: e.id });
      await s.set(`i/${e.ipHash}/${Date.parse(e.at)}`, '1');
    },
    async setStatus(id, status) {
      const f = await find(id); if (!f) return false;
      const next = { ...f.entry, status };
      await s.setJSON(place(next), next);
      if (f.key !== place(next)) await s.delete(f.key);
      return true;
    },
    async remove(id) { const f = await find(id); if (!f) return false; await s.delete(f.key); return true; }
  };
}
export default req => handle(req, blobStore(), { GUESTBOOK_ADMIN_KEY: Netlify.env.get('GUESTBOOK_ADMIN_KEY'), GUESTBOOK_SALT: Netlify.env.get('GUESTBOOK_SALT') });
export const config = { path: '/api/guestbook' };
