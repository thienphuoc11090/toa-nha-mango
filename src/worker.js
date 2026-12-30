/* Trang tĩnh nằm trong public/. File này chỉ lo phần "Việc thật": kiểm tra mã vào rồi mới lấy số.
   Ba giá trị bí mật đặt trong Cloudflare, không bao giờ để trong kho này:
   MA_VAO (ít nhất 12 ký tự), DIA_CHI_SHEET, KHOA_SHEET. */
const DAYS = 7, enc = new TextEncoder();
const json = (o, status = 200, h = {}) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...h } });
const ready = e => (e.MA_VAO || '').length >= 12 && (e.KHOA_SHEET || '').length >= 20 && /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(e.DIA_CHI_SHEET || '');
async function sign(e, text) {
  const k = await crypto.subtle.importKey('raw', enc.encode(e.MA_VAO + '\n' + e.KHOA_SHEET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(text)))].map(b => b.toString(16).padStart(2, '0')).join('');
}
const same = (a, b) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i % (b.length || 1)); return d === 0; };
async function signedIn(req, e) {
  const m = /(?:^|;\s*)mg=(\d+)\.([0-9a-f]{64})/.exec(req.headers.get('cookie') || '');
  return !!m && +m[1] > Date.now() && same(await sign(e, 'vao:' + m[1]), m[2]);
}
let cache = null;
async function jobs(e) {
  if (cache && Date.now() - cache.t < 60000) return cache.v;
  const r = await fetch(e.DIA_CHI_SHEET, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ khoa: e.KHOA_SHEET }) });
  const v = r.ok ? await r.json().catch(() => null) : null;
  if (!v || !Array.isArray(v.d)) throw new Error('nguon');
  cache = { t: Date.now(), v: { d: v.d, m: v.m || [], k: v.k || [], phong: v.phong || {} } };
  return cache.v;
}
export default {
  async fetch(req, e) {
    const u = new URL(req.url);
    if (!u.pathname.startsWith('/api/')) return e.ASSETS.fetch(req);
    const at = req.method + ' ' + u.pathname;
    if (at === 'GET /api/san-sang') return json({ on: ready(e) });
    if (!ready(e)) return json({ loi: 'chua-bat' }, 503);
    if (at === 'POST /api/vao') {
      if (req.headers.get('origin') !== u.origin) return json({}, 403);
      if (!e.VAO) return json({}, 503);
      const { success } = await e.VAO.limit({ key: req.headers.get('cf-connecting-ip') || '?' });
      if (!success) return json({}, 429);
      const b = await req.json().catch(() => null), ma = b && typeof b.ma === 'string' ? b.ma.slice(0, 200) : '';
      if (!same(await sign(e, 'ma:' + ma), await sign(e, 'ma:' + e.MA_VAO))) return json({}, 401);
      const exp = Date.now() + DAYS * 864e5;
      return json({ ok: true }, 200, { 'set-cookie': `mg=${exp}.${await sign(e, 'vao:' + exp)}; Path=/api; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Strict` });
    }
    if (at === 'GET /api/viec') {
      if (!await signedIn(req, e)) return json({}, 401);
      try { return json(await jobs(e)); } catch { return json({ loi: 'nguon' }, 502); }
    }
    return json({}, 404);
  }
};
