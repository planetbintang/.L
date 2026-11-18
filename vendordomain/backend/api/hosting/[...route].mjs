import crypto from 'node:crypto';
import { promisify } from 'node:util';
import { Pool } from 'pg';
import { handleBillingRoute } from '../../billing-routes.mjs';

const scryptAsync = promisify(crypto.scrypt);
const MAX_BODY = 1024 * 1024;
const SERVICE_TYPES = new Set(['website','domain','dns','ssl','database','email','storage','application','hosting','backup']);
const SERVICE_STATES = new Set(['planned','provisioning','active','suspended','failed','deleted']);
let pool;

function database() {
  if (!process.env.DATABASE_URL) throw Object.assign(new Error('DATABASE_URL belum dikonfigurasi.'), { status: 503 });
  if (!pool) pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5, idleTimeoutMillis: 10000, connectionTimeoutMillis: 5000 });
  return pool;
}
const sha256 = (value) => crypto.createHash('sha256').update(String(value)).digest('hex');
const now = () => new Date().toISOString();
const safeUser = (u) => ({ id: u.id, email: u.email, displayName: u.display_name, status: u.status, profile: u.profile || {}, createdAt: u.created_at });
function json(res, status, data) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store, max-age=0');
  res.setHeader('x-content-type-options', 'nosniff');
  res.setHeader('x-frame-options', 'DENY');
  res.setHeader('referrer-policy', 'no-referrer');
  res.setHeader('content-security-policy', "default-src 'none'; frame-ancestors 'none'");
  res.end(JSON.stringify(data));
}
function cors(req, res) {
  const origin = req.headers.origin;
  const allowed = (process.env.HOSTING_ALLOWED_ORIGINS || 'https://planetbintang.github.io').split(',').map(x => x.trim()).filter(Boolean);
  if (origin && !allowed.includes(origin)) return false;
  if (origin) res.setHeader('access-control-allow-origin', origin);
  res.setHeader('vary', 'Origin');
  res.setHeader('access-control-allow-methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('access-control-allow-headers', 'Authorization,Content-Type,X-Request-ID');
  res.setHeader('access-control-max-age', '600');
  return true;
}
async function readBody(req) {
  const chunks = []; let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) throw Object.assign(new Error('Ukuran permintaan melebihi 1 MB.'), { status: 413 });
    chunks.push(chunk);
  }
  try { return size ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}; }
  catch { throw Object.assign(new Error('JSON permintaan tidak valid.'), { status: 400 }); }
}
async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = await scryptAsync(password, salt, 64);
  return 'scrypt$' + salt + '$' + Buffer.from(hash).toString('hex');
}
async function verifyPassword(password, encoded) {
  try {
    const [scheme, salt, hex] = String(encoded || '').split('$');
    if (scheme !== 'scrypt' || !salt || !hex) return false;
    const expected = Buffer.from(hex, 'hex');
    const actual = Buffer.from(await scryptAsync(password, salt, expected.length));
    return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
  } catch { return false; }
}
function slugify(value) {
  return String(value || 'workspace').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'workspace';
}
function safePath(value) {
  const p = String(value || '').split(String.fromCharCode(92)).join('/').replace(/^\/+/, '');
  if (!p || p.length > 500 || p.split('/').some(part => !part || part === '.' || part === '..') || /[\u0000-\u001f]/.test(p)) {
    throw Object.assign(new Error('Path File Manager tidak valid.'), { status: 400 });
  }
  return p;
}
async function audit(client, auth, action, resourceType, resourceId, metadata = {}) {
  await client.query('INSERT INTO hosting_audit_events (tenant_id,actor_id,action,resource_type,resource_id,metadata) VALUES ($1,$2,$3,$4,$5,$6::jsonb)', [auth.tenant_id, auth.user_id, action, resourceType, resourceId || null, JSON.stringify(metadata)]);
}
async function writeFileRecord(client, auth, filePath, name, content, contentType = 'application/reic+json') {
  const size = Buffer.byteLength(content, 'utf8');
  await client.query(
    'INSERT INTO file_manager_entries (tenant_id,created_by,path,name,entry_kind,content_type,content,byte_size,updated_at) VALUES ($1,$2,$3,$4,\'file\',$5,$6,$7,now()) ON CONFLICT (tenant_id,path) DO UPDATE SET name=EXCLUDED.name,content_type=EXCLUDED.content_type,content=EXCLUDED.content,byte_size=EXCLUDED.byte_size,updated_at=now()',
    [auth.tenant_id, auth.user_id, filePath, name, contentType, content, size]
  );
}
async function authenticate(req, client) {
  const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
  if (token.length < 40) return null;
  const result = await client.query(
    'SELECT s.id AS session_id,s.expires_at,u.id AS user_id,u.email,u.display_name,u.status,u.profile,u.created_at,t.id AS tenant_id,t.name AS tenant_name,t.slug,m.role FROM auth_sessions s JOIN users u ON u.id=s.user_id JOIN tenant_memberships m ON m.user_id=u.id JOIN tenants t ON t.id=m.tenant_id WHERE s.token_hash=$1 AND s.revoked_at IS NULL AND s.expires_at>now() AND u.status=\'active\' ORDER BY m.created_at ASC LIMIT 1',
    [sha256(token)]
  );
  return result.rows[0] || null;
}
function requireRole(auth, roles = ['owner','admin','operator']) {
  if (!roles.includes(auth.role)) throw Object.assign(new Error('Akses ditolak untuk peran workspace ini.'), { status: 403 });
}
async function requirePermission(client, auth, permission) {
  if (auth.role === 'owner') return;
  const defaults = {
    admin: { users_read: true, users_write: true, roles_write: false, billing_read: true, systems_write: true },
    operator: { users_read: true, users_write: false, roles_write: false, billing_read: false, systems_write: true },
    viewer: { users_read: true, users_write: false, roles_write: false, billing_read: false, systems_write: false }
  };
  const row = await client.query('SELECT permissions FROM tenant_role_permissions WHERE tenant_id=$1 AND role=$2', [auth.tenant_id, auth.role]);
  const policy = row.rows[0]?.permissions || defaults[auth.role] || {};
  if (policy[permission] !== true) throw Object.assign(new Error('Izin '+permission+' tidak diberikan kepada role '+auth.role+'.'), { status: 403 });
}
async function createSession(client, userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 30 * 86400000);
  await client.query('INSERT INTO auth_sessions (user_id,token_hash,expires_at) VALUES ($1,$2,$3)', [userId, sha256(token), expiresAt]);
  return { token, expiresAt: expiresAt.toISOString() };
}
async function transaction(db, callback) {
  const client = await db.connect();
  try { await client.query('BEGIN'); const result = await callback(client); await client.query('COMMIT'); return result; }
  catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}

export default async function handler(req, res) {
  const requestId = String(req.headers['x-request-id'] || crypto.randomUUID()).slice(0, 100);
  res.setHeader('x-request-id', requestId);
  if (!cors(req, res)) return json(res, 403, { error: 'Origin tidak diizinkan.', requestId });
  if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }

  let client;
  try {
    const url = new URL(req.url, 'https://hosting-api.invalid');
    let route = url.pathname.replace('/api/hosting/', '').replace(/\/+$/, '');
    if (route.startsWith('api/billing/')) route = route.slice(4);
    if (route === 'health' && req.method === 'GET') {
      if (!process.env.DATABASE_URL) return json(res, 503, { ok: false, service: 'PlanetBintang Hosting API', database: 'not_configured' });
      await database().query('SELECT 1');
      return json(res, 200, { ok: true, service: 'PlanetBintang Hosting API', database: 'connected', time: now() });
    }
    const db = database();
    client = await db.connect();

    if (route === 'auth/register' && req.method === 'POST') {
      const body = await readBody(req);
      const email = String(body.email || '').trim().toLowerCase();
      const displayName = String(body.displayName || body.name || '').trim();
      const password = String(body.password || '');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return json(res, 400, { error: 'Alamat email tidak valid.' });
      if (displayName.length < 2 || displayName.length > 100) return json(res, 400, { error: 'Nama harus berisi 2–100 karakter.' });
      if (password.length < 12 || password.length > 128) return json(res, 400, { error: 'Kata sandi harus berisi 12–128 karakter.' });
      if ((await client.query('SELECT id FROM users WHERE email=$1', [email])).rowCount) return json(res, 409, { error: 'Email sudah terdaftar. Silakan login.' });
      const result = await transaction(db, async (tx) => {
        const workspaceName = String(body.workspaceName || (displayName + ' Workspace')).trim().slice(0, 160);
        const user = (await tx.query('INSERT INTO users (email,display_name,status,password_hash,profile) VALUES ($1,$2,\'active\',$3,$4::jsonb) RETURNING *', [email, displayName, await hashPassword(password), JSON.stringify({ company: '', phone: '', timezone: 'Asia/Jakarta' })])).rows[0];
        let slug = slugify(workspaceName);
        if ((await tx.query('SELECT 1 FROM tenants WHERE slug=$1', [slug])).rowCount) slug += '-' + crypto.randomBytes(3).toString('hex');
        const tenant = (await tx.query('INSERT INTO tenants (name,slug) VALUES ($1,$2) RETURNING *', [workspaceName, slug])).rows[0];
        await tx.query('INSERT INTO tenant_memberships (tenant_id,user_id,role) VALUES ($1,$2,\'owner\')', [tenant.id, user.id]);
        const session = await createSession(tx, user.id);
        const auth = { tenant_id: tenant.id, user_id: user.id };
        await writeFileRecord(tx, auth, 'hosting/accounts/profiles/' + user.id + '.reic', user.id + '.reic', JSON.stringify({ schema: 'PB.HOSTING.PROFILE/2', userId: user.id, displayName, company: '', phone: '', timezone: 'Asia/Jakarta', updatedAt: now() }, null, 2));
        await audit(tx, auth, 'account.register', 'tenant', tenant.id, { email });
        return { user, tenant, session };
      });
      return json(res, 201, { token: result.session.token, expiresAt: result.session.expiresAt, user: safeUser(result.user), tenant: result.tenant, role: 'owner' });
    }

    if (route === 'auth/login' && req.method === 'POST') {
      const body = await readBody(req), email = String(body.email || '').trim().toLowerCase(), password = String(body.password || '');
      const found = await client.query('SELECT * FROM users WHERE email=$1 AND status=$2 LIMIT 1', [email, 'active']);
      const user = found.rows[0];
      const validPassword = Boolean(user && await verifyPassword(password, user.password_hash));
      const memberships = validPassword ? await client.query('SELECT t.*,m.role FROM tenant_memberships m JOIN tenants t ON t.id=m.tenant_id WHERE m.user_id=$1 ORDER BY m.created_at ASC LIMIT 1', [user.id]) : { rows: [], rowCount: 0 };
      const tenantId = memberships.rows[0]?.id || null;
      await client.query('INSERT INTO auth_login_events (tenant_id,user_id,email,success,failure_reason,ip_address,user_agent) VALUES ($1,$2,$3,$4,$5,$6,$7)', [
        tenantId, user?.id || null, email, Boolean(validPassword && memberships.rowCount),
        !user ? 'invalid_credentials' : !validPassword ? 'invalid_credentials' : !memberships.rowCount ? 'workspace_missing' : '',
        String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').slice(0,200),
        String(req.headers['user-agent'] || '').slice(0,500)
      ]);
      if (!validPassword) return json(res, 401, { error: 'Email atau kata sandi tidak sesuai.' });
      if (!memberships.rowCount) return json(res, 403, { error: 'Workspace akun tidak tersedia.' });
      const session = await createSession(client, user.id);
      await audit(client, { tenant_id: tenantId, user_id: user.id }, 'auth.login', 'session', null, { sessionExpiresAt: session.expiresAt });
      return json(res, 200, { token: session.token, expiresAt: session.expiresAt, user: safeUser(user), tenant: memberships.rows[0], role: memberships.rows[0].role });
    }

    const billingWebhookHandled = await handleBillingRoute({ route, req, res, client, db, auth: null, readBody, json });
    if (billingWebhookHandled) return;
    const auth = await authenticate(req, client);
    if (!auth) return json(res, 401, { error: 'Sesi tidak aktif. Silakan login kembali.', requestId });
    const billingRouteHandled = await handleBillingRoute({ route, req, res, client, db, auth, readBody, json, writeFileRecord, audit });
    if (billingRouteHandled) return;
    if (route === 'auth/me' && req.method === 'GET') return json(res, 200, { user: safeUser(auth), tenant: { id: auth.tenant_id, name: auth.tenant_name, slug: auth.slug }, role: auth.role, expiresAt: auth.expires_at });
    if (route === 'auth/logout' && req.method === 'POST') {
      await client.query('UPDATE auth_sessions SET revoked_at=now() WHERE id=$1', [auth.session_id]);
      await audit(client, auth, 'account.logout', 'session', auth.session_id);
      return json(res, 200, { loggedOut: true });
    }
    if (route === 'account/overview' && req.method === 'GET') {
      const [services, files, activity, domains, memberships] = await Promise.all([
        client.query("SELECT count(*)::int AS total,count(*) FILTER (WHERE status='active')::int AS active FROM hosting_services WHERE tenant_id=$1 AND status<>'deleted'", [auth.tenant_id]),
        client.query('SELECT count(*)::int AS total,coalesce(sum(byte_size),0)::bigint AS bytes FROM file_manager_entries WHERE tenant_id=$1', [auth.tenant_id]),
        client.query('SELECT action,resource_type,resource_id,metadata,created_at FROM hosting_audit_events WHERE tenant_id=$1 ORDER BY created_at DESC LIMIT 8', [auth.tenant_id]),
        client.query("SELECT count(*)::int AS total,count(*) FILTER (WHERE status='active')::int AS active FROM hosting_services WHERE tenant_id=$1 AND service_type='domain' AND status<>'deleted'", [auth.tenant_id]),
        client.query('SELECT count(*)::int AS total FROM tenant_memberships WHERE tenant_id=$1', [auth.tenant_id])
      ]);
      return json(res, 200, { tenant: { id: auth.tenant_id, name: auth.tenant_name, slug: auth.slug }, role: auth.role, counts: { services: services.rows[0].total, activeServices: services.rows[0].active, domains: domains.rows[0].total, activeDomains: domains.rows[0].active, members: memberships.rows[0].total, files: files.rows[0].total, bytes: Number(files.rows[0].bytes) }, recentActivity: activity.rows });
    }
    if (route === 'account/members' && req.method === 'GET') {
      await requirePermission(client, auth, 'users_read');
      const result = await client.query('SELECT u.id,u.email,u.display_name,u.status,u.email_verified_at,m.role,m.created_at AS joined_at FROM tenant_memberships m JOIN users u ON u.id=m.user_id WHERE m.tenant_id=$1 ORDER BY m.created_at ASC', [auth.tenant_id]);
      const members = result.rows.map(row => ({ id: row.id, email: row.email, displayName: row.display_name, status: row.status, emailVerified: Boolean(row.email_verified_at), role: row.role, joinedAt: row.joined_at }));
      return json(res, 200, { members, canManage: ['owner','admin'].includes(auth.role) });
    }
    const roleMatch = /^account\/members\/([0-9a-f-]{36})\/role$/i.exec(route);
    if (roleMatch && req.method === 'PUT') {
      await requirePermission(client, auth, 'users_write');
      const body = await readBody(req), nextRole = String(body.role || '');
      if (!['admin','operator','viewer'].includes(nextRole)) return json(res, 400, { error: 'Role tidak valid.' });
      const target = (await client.query('SELECT role FROM tenant_memberships WHERE tenant_id=$1 AND user_id=$2 FOR UPDATE', [auth.tenant_id, roleMatch[1]])).rows[0];
      if (!target) return json(res, 404, { error: 'Anggota tidak ditemukan pada tenant ini.' });
      if (target.role === 'owner' || (auth.role === 'admin' && nextRole === 'admin')) return json(res, 403, { error: 'Role owner tidak dapat diubah; admin tidak dapat memberikan role admin.' });
      await client.query('UPDATE tenant_memberships SET role=$1 WHERE tenant_id=$2 AND user_id=$3', [nextRole, auth.tenant_id, roleMatch[1]]);
      await audit(client, auth, 'member.role.update', 'membership', roleMatch[1], { previousRole: target.role, role: nextRole });
      return json(res, 200, { updated: true, role: nextRole });
    }
    if (route === 'account/groups' && req.method === 'GET') {
      await requirePermission(client, auth, 'users_read');
      const result = await client.query('SELECT g.id,g.name,g.description,g.created_at AS "createdAt",count(gm.user_id)::int AS "memberCount" FROM tenant_user_groups g LEFT JOIN tenant_user_group_members gm ON gm.group_id=g.id AND gm.tenant_id=g.tenant_id WHERE g.tenant_id=$1 GROUP BY g.id ORDER BY g.name', [auth.tenant_id]);
      return json(res, 200, { groups: result.rows, canManage: ['owner','admin'].includes(auth.role) });
    }
    if (route === 'account/groups' && req.method === 'POST') {
      await requirePermission(client, auth, 'users_write');
      const body = await readBody(req), name = String(body.name || '').trim(), description = String(body.description || '').trim();
      if (name.length < 1 || name.length > 100 || description.length > 500) return json(res, 400, { error: 'Nama grup wajib 1–100 karakter dan deskripsi maksimal 500 karakter.' });
      const row = (await client.query('INSERT INTO tenant_user_groups (tenant_id,name,description,created_by) VALUES ($1,$2,$3,$4) ON CONFLICT (tenant_id,name) DO NOTHING RETURNING id,name,description,created_at AS "createdAt"', [auth.tenant_id,name,description,auth.user_id])).rows[0];
      if (!row) return json(res, 409, { error: 'Nama grup sudah digunakan pada tenant ini.' });
      await audit(client, auth, 'user.group.create', 'user_group', row.id, { name });
      return json(res, 201, { group: { ...row, memberCount: 0 } });
    }
    const groupMembersMatch = /^account\/groups\/([0-9a-f-]{36})\/members$/i.exec(route);
    if (groupMembersMatch && req.method === 'POST') {
      await requirePermission(client, auth, 'users_write');
      const body = await readBody(req), userId = String(body.userId || '');
      const group = await client.query('SELECT id FROM tenant_user_groups WHERE id=$1 AND tenant_id=$2', [groupMembersMatch[1],auth.tenant_id]);
      if (!group.rowCount) return json(res, 404, { error: 'Grup tidak ditemukan.' });
      const member = await client.query('SELECT user_id FROM tenant_memberships WHERE tenant_id=$1 AND user_id=$2', [auth.tenant_id,userId]);
      if (!member.rowCount) return json(res, 404, { error: 'Anggota tidak ditemukan pada tenant ini.' });
      await client.query('INSERT INTO tenant_user_group_members (tenant_id,group_id,user_id,added_by) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING', [auth.tenant_id,groupMembersMatch[1],userId,auth.user_id]);
      await audit(client, auth, 'user.group.member.add', 'user_group', groupMembersMatch[1], { userId });
      return json(res, 200, { added: true });
    }
    const groupMatch = /^account\/groups\/([0-9a-f-]{36})$/i.exec(route);
    if (groupMatch && req.method === 'DELETE') {
      await requirePermission(client, auth, 'users_write');
      const result = await client.query('DELETE FROM tenant_user_groups WHERE id=$1 AND tenant_id=$2 RETURNING id', [groupMatch[1],auth.tenant_id]);
      if (!result.rowCount) return json(res, 404, { error: 'Grup tidak ditemukan.' });
      await audit(client, auth, 'user.group.delete', 'user_group', groupMatch[1]);
      return json(res, 200, { deleted: true });
    }
    if (route === 'account/roles' && req.method === 'GET') {
      await requirePermission(client, auth, 'users_read');
      const defaults = { admin: { users_read:true, users_write:true, roles_write:false, billing_read:true, systems_write:true }, operator: { users_read:true, users_write:false, roles_write:false, billing_read:false, systems_write:true }, viewer: { users_read:true, users_write:false, roles_write:false, billing_read:false, systems_write:false } };
      for (const role of Object.keys(defaults)) await client.query('INSERT INTO tenant_role_permissions (tenant_id,role,permissions) VALUES ($1,$2,$3::jsonb) ON CONFLICT (tenant_id,role) DO NOTHING', [auth.tenant_id,role,JSON.stringify(defaults[role])]);
      const rows = await client.query('SELECT role,permissions,updated_at AS "updatedAt" FROM tenant_role_permissions WHERE tenant_id=$1 ORDER BY role', [auth.tenant_id]);
      return json(res, 200, { roles: rows.rows, defaults, canManage: auth.role === 'owner' });
    }
    if (route === 'account/roles' && req.method === 'PUT') {
      requireRole(auth, ['owner']);
      const body = await readBody(req), role = String(body.role || ''), permissions = body.permissions;
      if (!['admin','operator','viewer'].includes(role) || !permissions || typeof permissions !== 'object' || Array.isArray(permissions) || Object.keys(permissions).length > 40 || Object.values(permissions).some(v => typeof v !== 'boolean')) return json(res, 400, { error: 'Role atau matriks izin tidak valid.' });
      const row = (await client.query('INSERT INTO tenant_role_permissions (tenant_id,role,permissions,updated_by) VALUES ($1,$2,$3::jsonb,$4) ON CONFLICT (tenant_id,role) DO UPDATE SET permissions=EXCLUDED.permissions,updated_by=EXCLUDED.updated_by,updated_at=now() RETURNING role,permissions,updated_at AS "updatedAt"', [auth.tenant_id,role,JSON.stringify(permissions),auth.user_id])).rows[0];
      await audit(client, auth, 'role.permissions.update', 'role', role, { permissions });
      return json(res, 200, { role: row });
    }
    if (route === 'account/sessions' && req.method === 'GET') {
      await requirePermission(client, auth, 'users_read');
      const rows = await client.query('SELECT s.id,s.created_at AS "createdAt",s.expires_at AS "expiresAt",s.revoked_at AS "revokedAt",(s.id=$2) AS current,u.email,u.display_name AS "displayName" FROM auth_sessions s JOIN tenant_memberships m ON m.user_id=s.user_id AND m.tenant_id=$1 JOIN users u ON u.id=s.user_id WHERE s.expires_at>now() ORDER BY s.created_at DESC LIMIT 100', [auth.tenant_id,auth.session_id]);
      return json(res, 200, { sessions: rows.rows });
    }
    const sessionMatch = /^account\/sessions\/([0-9a-f-]{36})$/i.exec(route);
    if (sessionMatch && req.method === 'DELETE') {
      const target = await client.query('SELECT s.id,s.user_id FROM auth_sessions s JOIN tenant_memberships m ON m.user_id=s.user_id AND m.tenant_id=$1 WHERE s.id=$2', [auth.tenant_id,sessionMatch[1]]);
      if (!target.rowCount) return json(res, 404, { error: 'Sesi tidak ditemukan pada tenant ini.' });
      if (target.rows[0].user_id !== auth.user_id) await requirePermission(client, auth, 'users_write');
      if (target.rows[0].id === auth.session_id) return json(res, 409, { error: 'Sesi yang sedang digunakan tidak dapat dicabut dari halaman ini.' });
      await client.query('UPDATE auth_sessions SET revoked_at=now() WHERE id=$1 AND revoked_at IS NULL', [sessionMatch[1]]);
      await audit(client, auth, 'session.revoke', 'session', sessionMatch[1], { targetUserId: target.rows[0].user_id });
      return json(res, 200, { revoked: true });
    }
    if (route === 'account/login-history' && req.method === 'GET') {
      await requirePermission(client, auth, 'users_read');
      const rows = await client.query('SELECT id,email,success,failure_reason AS "failureReason",ip_address AS "ipAddress",user_agent AS "userAgent",created_at AS "createdAt" FROM auth_login_events WHERE tenant_id=$1 ORDER BY created_at DESC LIMIT 200', [auth.tenant_id]);
      return json(res, 200, { events: rows.rows });
    }
    if (route === 'account/access-logs' && req.method === 'GET') {
      await requirePermission(client, auth, 'users_read');
      const rows = await client.query('SELECT id,actor_id AS "actorId",action,resource_type AS "resourceType",resource_id AS "resourceId",metadata,created_at AS "createdAt" FROM hosting_audit_events WHERE tenant_id=$1 ORDER BY created_at DESC LIMIT 200', [auth.tenant_id]);
      return json(res, 200, { events: rows.rows });
    }
    if (route === 'account/verification' && req.method === 'GET') {
      const row = await client.query('SELECT email,email_verified_at FROM users WHERE id=$1', [auth.user_id]);
      return json(res, 200, { email: row.rows[0]?.email, verified: Boolean(row.rows[0]?.email_verified_at), verifiedAt: row.rows[0]?.email_verified_at || null, delivery: 'NOT_CONFIGURED' });
    }
    if (route === 'account/verification' && req.method === 'POST') return json(res, 503, { error: 'Pengiriman verifikasi email belum aktif. Konfigurasikan provider email transaksional dan template verifikasi terlebih dahulu.' });
    if (route === 'account/preferences' && req.method === 'GET') {
      const row = await client.query('SELECT profile FROM users WHERE id=$1', [auth.user_id]);
      return json(res, 200, { preferences: row.rows[0]?.profile?.preferences || { timezone: 'Asia/Jakarta', language: 'id', notifications: true } });
    }
    if (route === 'account/preferences' && req.method === 'PUT') {
      const body = await readBody(req), current = await client.query('SELECT profile FROM users WHERE id=$1', [auth.user_id]), profile = current.rows[0]?.profile || {};
      const preferences = { ...(profile.preferences || {}) };
      if (body.timezone !== undefined) preferences.timezone = String(body.timezone).slice(0,80);
      if (body.language !== undefined && ['id','en'].includes(body.language)) preferences.language = body.language;
      if (body.notifications !== undefined) preferences.notifications = Boolean(body.notifications);
      await client.query('UPDATE users SET profile=$1::jsonb,updated_at=now() WHERE id=$2', [JSON.stringify({ ...profile, preferences }),auth.user_id]);
      await audit(client, auth, 'user.preferences.update', 'user', auth.user_id, { preferences });
      return json(res, 200, { preferences });
    }
    if (route === 'account/authentication' && req.method === 'GET') {
      const row = await client.query('SELECT email_verified_at FROM users WHERE id=$1', [auth.user_id]);
      const mfa = await client.query('SELECT status,method,enabled_at AS "enabledAt" FROM user_mfa_settings WHERE user_id=$1', [auth.user_id]);
      return json(res, 200, { password: 'enabled', emailVerified: Boolean(row.rows[0]?.email_verified_at), mfa: mfa.rows[0] || { status: 'disabled', method: 'totp', enabledAt: null }, methods: ['password'], notices: ['MFA enrollment requires the encrypted TOTP secret adapter and recovery-code delivery.'] });
    }
    if (route === 'account/mfa' && req.method === 'GET') {
      const row = await client.query('SELECT status,method,enabled_at AS "enabledAt" FROM user_mfa_settings WHERE user_id=$1', [auth.user_id]);
      return json(res, 200, { mfa: row.rows[0] || { status: 'disabled', method: 'totp', enabledAt: null }, canEnroll: false, reason: 'Encrypted TOTP secret storage and recovery-code delivery are not configured.' });
    }
    if (route === 'account/mfa' && req.method === 'POST') return json(res, 503, { error: 'MFA belum dapat diaktifkan: konfigurasi secret encryption, TOTP verification, dan recovery-code delivery diperlukan.' });
    if (route === 'account/recovery' && req.method === 'POST') return json(res, 503, { error: 'Account recovery belum aktif. Konfigurasikan email transaksional dan alur token sekali pakai sebelum membuka pemulihan akun.' });
    if (route === 'account/password-policy' && req.method === 'GET') return json(res, 200, { minLength: 12, maxLength: 128, requireCurrentPassword: true, sessionRevocation: 'other-sessions', algorithm: 'scrypt', notices: ['Password disimpan sebagai hash scrypt; tidak pernah disimpan pada frontend.'] });
    if (route === 'account/directory' && req.method === 'GET') {
      await requirePermission(client, auth, 'users_read');
      const category = String(new URL(req.url, 'https://hosting-api.invalid').searchParams.get('type') || '').toLowerCase();
      const allowed = ['administrator','staff','customer','reseller','partner','enterprise'];
      if (category && !allowed.includes(category)) return json(res, 400, { error: 'Kategori akun tidak valid.' });
      const result = await client.query('SELECT u.id,u.email,u.display_name,u.status,u.profile,m.role,m.created_at AS "joinedAt" FROM tenant_memberships m JOIN users u ON u.id=m.user_id WHERE m.tenant_id=$1 ORDER BY u.display_name', [auth.tenant_id]);
      const items = result.rows.filter(row => !category || String(row.profile?.accountType || (['owner','admin'].includes(row.role)?'administrator':'customer')).toLowerCase() === category).map(row => ({ id: row.id, email: row.email, displayName: row.display_name, status: row.status, role: row.role, profile: row.profile, joinedAt: row.joinedAt }));
      return json(res, 200, { items, category: category || 'all', note: 'Kategori non-default diatur melalui profile.accountType oleh proses administrasi tenant.' });
    }

    if (route === 'account/profile' && req.method === 'GET') return json(res, 200, { user: safeUser(auth), tenant: { id: auth.tenant_id, name: auth.tenant_name, slug: auth.slug }, role: auth.role });
    if (route === 'account/profile' && req.method === 'PUT') {
      requireRole(auth);
      const body = await readBody(req), displayName = body.displayName === undefined ? auth.display_name : String(body.displayName).trim();
      if (displayName.length < 2 || displayName.length > 100) return json(res, 400, { error: 'Nama profil harus berisi 2–100 karakter.' });
      const profile = { ...(auth.profile || {}) };
      for (const key of ['company','phone','timezone']) if (body[key] !== undefined) profile[key] = String(body[key]).trim().slice(0, 160);
      const updated = (await client.query('UPDATE users SET display_name=$1,profile=$2::jsonb,updated_at=now() WHERE id=$3 RETURNING *', [displayName, JSON.stringify(profile), auth.user_id])).rows[0];
      await writeFileRecord(client, auth, 'hosting/accounts/profiles/' + auth.user_id + '.reic', auth.user_id + '.reic', JSON.stringify({ schema: 'PB.HOSTING.PROFILE/2', userId: auth.user_id, displayName, ...profile, updatedAt: now() }, null, 2));
      await audit(client, auth, 'profile.update', 'user', auth.user_id, { fields: Object.keys(body) });
      return json(res, 200, { user: safeUser(updated) });
    }
    if (route === 'account/password' && req.method === 'POST') {
      const body = await readBody(req), found = await client.query('SELECT password_hash FROM users WHERE id=$1', [auth.user_id]);
      if (!found.rows[0] || !(await verifyPassword(String(body.currentPassword || ''), found.rows[0].password_hash))) return json(res, 401, { error: 'Kata sandi saat ini tidak sesuai.' });
      const next = String(body.newPassword || '');
      if (next.length < 12 || next.length > 128) return json(res, 400, { error: 'Kata sandi baru harus berisi 12–128 karakter.' });
      await client.query('UPDATE users SET password_hash=$1,updated_at=now() WHERE id=$2', [await hashPassword(next), auth.user_id]);
      await client.query('UPDATE auth_sessions SET revoked_at=now() WHERE user_id=$1 AND id<>$2 AND revoked_at IS NULL', [auth.user_id, auth.session_id]);
      await audit(client, auth, 'password.change', 'user', auth.user_id);
      return json(res, 200, { updated: true });
    }
    if (route === 'services' && req.method === 'GET') {
      const rows = await client.query('SELECT id,service_type AS type,name,status,notes,configuration,created_at,updated_at FROM hosting_services WHERE tenant_id=$1 AND status<>\'deleted\' ORDER BY created_at DESC', [auth.tenant_id]);
      return json(res, 200, { services: rows.rows });
    }
    if (route === 'services' && req.method === 'POST') {
      requireRole(auth);
      const body = await readBody(req), type = String(body.type || '').toLowerCase(), name = String(body.name || '').trim();
      if (!SERVICE_TYPES.has(type)) return json(res, 400, { error: 'Jenis resource hosting tidak dikenal.' });
      if (name.length < 1 || name.length > 180) return json(res, 400, { error: 'Nama layanan harus berisi 1–180 karakter.' });
      const notes = String(body.notes || '').slice(0, 2000), configuration = body.configuration && typeof body.configuration === 'object' ? body.configuration : {};
      const row = (await client.query('INSERT INTO hosting_services (tenant_id,created_by,service_type,name,status,notes,configuration) VALUES ($1,$2,$3,$4,\'planned\',$5,$6::jsonb) RETURNING id,service_type AS type,name,status,notes,configuration,created_at,updated_at', [auth.tenant_id, auth.user_id, type, name, notes, JSON.stringify(configuration)])).rows[0];
      const filePath = 'hosting/accounts/services/' + auth.tenant_id + '/' + row.id + '.reic';
      await writeFileRecord(client, auth, filePath, row.id + '.reic', JSON.stringify({ schema: 'PB.HOSTING.SERVICE/2', ...row, tenantId: auth.tenant_id }, null, 2));
      await audit(client, auth, 'service.create', 'hosting_service', row.id, { type, name });
      return json(res, 201, { service: row });
    }
    const serviceMatch = route.startsWith('services/') && /^[0-9a-f-]{36}$/i.test(route.slice(9)) ? [route, route.slice(9)] : null;
    if (serviceMatch && req.method === 'PUT') {
      requireRole(auth);
      const body = await readBody(req), existing = await client.query('SELECT id,service_type AS type,name,status,notes,configuration,created_at,updated_at FROM hosting_services WHERE id=$1 AND tenant_id=$2 AND status<>\'deleted\'', [serviceMatch[1], auth.tenant_id]);
      if (!existing.rowCount) return json(res, 404, { error: 'Resource hosting tidak ditemukan.' });
      const old = existing.rows[0], name = body.name === undefined ? old.name : String(body.name).trim(), status = body.status === undefined ? old.status : String(body.status);
      if (name.length < 1 || name.length > 180 || !SERVICE_STATES.has(status)) return json(res, 400, { error: 'Nama atau status resource tidak valid.' });
      const notes = body.notes === undefined ? old.notes : String(body.notes).slice(0, 2000);
      const config = body.configuration === undefined ? old.configuration : body.configuration;
      const row = (await client.query('UPDATE hosting_services SET name=$1,status=$2,notes=$3,configuration=$4::jsonb,updated_at=now() WHERE id=$5 AND tenant_id=$6 RETURNING id,service_type AS type,name,status,notes,configuration,created_at,updated_at', [name,status,notes,JSON.stringify(config),old.id,auth.tenant_id])).rows[0];
      const filePath = 'hosting/accounts/services/' + auth.tenant_id + '/' + row.id + '.reic';
      await writeFileRecord(client, auth, filePath, row.id + '.reic', JSON.stringify({ schema: 'PB.HOSTING.SERVICE/2', ...row, tenantId: auth.tenant_id }, null, 2));
      await audit(client, auth, 'service.update', 'hosting_service', row.id, { status });
      return json(res, 200, { service: row });
    }
    if (serviceMatch && req.method === 'DELETE') {
      requireRole(auth);
      const found = await client.query('UPDATE hosting_services SET status=\'deleted\',updated_at=now() WHERE id=$1 AND tenant_id=$2 AND status<>\'deleted\' RETURNING id,service_type AS type,name,status,notes,configuration,created_at,updated_at', [serviceMatch[1], auth.tenant_id]);
      if (!found.rowCount) return json(res, 404, { error: 'Resource hosting tidak ditemukan.' });
      const row = found.rows[0], filePath = 'hosting/accounts/services/' + auth.tenant_id + '/' + row.id + '.reic';
      await writeFileRecord(client, auth, filePath, row.id + '.reic', JSON.stringify({ schema: 'PB.HOSTING.SERVICE/2', ...row, tenantId: auth.tenant_id }, null, 2));
      await audit(client, auth, 'service.delete', 'hosting_service', row.id);
      return json(res, 200, { deleted: true });
    }
    if (route === 'files' && req.method === 'GET') {
      const prefix = url.searchParams.get('prefix') || 'hosting/accounts/';
      if (!prefix.startsWith('hosting/accounts/')) return json(res, 400, { error: 'Prefix File Manager harus berada di hosting/accounts/.' });
      const rows = await client.query('SELECT id,path,name,entry_kind AS type,content_type,byte_size AS size,updated_at FROM file_manager_entries WHERE tenant_id=$1 AND left(path,length($2))=$2 ORDER BY path LIMIT 500', [auth.tenant_id, prefix]);
      return json(res, 200, { files: rows.rows });
    }
    const fileMatch = route.startsWith('files/') && /^[0-9a-f-]{36}$/i.test(route.slice(6)) ? [route, route.slice(6)] : null;
    if (fileMatch && req.method === 'GET') {
      const found = await client.query('SELECT id,path,name,entry_kind AS type,content_type,content,byte_size AS size,metadata,updated_at FROM file_manager_entries WHERE id=$1 AND tenant_id=$2', [fileMatch[1], auth.tenant_id]);
      if (!found.rowCount) return json(res, 404, { error: 'File tidak ditemukan.' });
      return json(res, 200, { file: found.rows[0] });
    }
    if (route === 'files' && req.method === 'POST') {
      requireRole(auth);
      const body = await readBody(req), name = String(body.name || '').trim(), content = String(body.content || '');
      const filePath = safePath(body.path);
      if (!filePath.startsWith('hosting/accounts/')) return json(res, 400, { error: 'File hanya boleh dibuat di ruang akun hosting.' });
      if (!name || name.length > 180 || Buffer.byteLength(content,'utf8') > 512 * 1024) return json(res, 400, { error: 'Nama file atau ukuran konten tidak valid (maksimum 512 KB).' });
      const row = (await client.query('INSERT INTO file_manager_entries (tenant_id,created_by,path,name,entry_kind,content_type,content,byte_size,metadata) VALUES ($1,$2,$3,$4,\'file\',$5,$6,$7,$8::jsonb) RETURNING id,path,name,entry_kind AS type,content_type,byte_size AS size,updated_at', [auth.tenant_id,auth.user_id,filePath,name,String(body.contentType||'application/reic+json'),content,Buffer.byteLength(content,'utf8'),JSON.stringify(body.metadata||{})])).rows[0];
      await audit(client,auth,'file.create','file_manager_entry',row.id,{path:filePath});
      return json(res,201,{file:row});
    }
    if (fileMatch && req.method === 'PUT') {
      requireRole(auth);
      const body = await readBody(req), content = String(body.content || '');
      if (Buffer.byteLength(content,'utf8') > 512*1024) return json(res,413,{error:'Konten file melebihi 512 KB.'});
      const row = (await client.query('UPDATE file_manager_entries SET content=$1,byte_size=$2,updated_at=now() WHERE id=$3 AND tenant_id=$4 RETURNING id,path,name,entry_kind AS type,content_type,byte_size AS size,updated_at',[content,Buffer.byteLength(content,'utf8'),fileMatch[1],auth.tenant_id])).rows[0];
      if (!row) return json(res,404,{error:'File tidak ditemukan.'});
      await audit(client,auth,'file.update','file_manager_entry',row.id,{path:row.path});
      return json(res,200,{file:row});
    }
    if (fileMatch && req.method === 'DELETE') {
      requireRole(auth);
      const row = (await client.query('DELETE FROM file_manager_entries WHERE id=$1 AND tenant_id=$2 RETURNING id,path',[fileMatch[1],auth.tenant_id])).rows[0];
      if (!row) return json(res,404,{error:'File tidak ditemukan.'});
      await audit(client,auth,'file.delete','file_manager_entry',row.id,{path:row.path});
      return json(res,200,{deleted:true});
    }
    // DNS Management: tenant-scoped persistent zone and record drafts.
    if (route === 'dns/zones' && req.method === 'GET') {
      const rows = await client.query('SELECT id,name,primary_ns AS "primaryNs",secondary_ns AS "secondaryNs",status,created_at AS "createdAt",updated_at AS "updatedAt" FROM dns_zones WHERE tenant_id=$1 ORDER BY name ASC', [auth.tenant_id]);
      return json(res, 200, { zones: rows.rows, source: 'tenant_database', providerMode: 'draft' });
    }
    if (route === 'dns/zones' && req.method === 'POST') {
      requireRole(auth);
      const body = await readBody(req), name = String(body.name || '').trim().toLowerCase().replace(/\\.$/, '');
      const primaryNs = String(body.primaryNs || '').trim().toLowerCase();
      const secondaryNs = String(body.secondaryNs || '').trim().toLowerCase();
      const validName = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)*[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
      const validHost = value => !value || /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}\.?$/.test(value);
      if (!validName.test(name) || !validHost(primaryNs) || !validHost(secondaryNs)) return json(res, 400, { error: 'Nama zona atau nameserver tidak valid.' });
      const row = (await client.query('INSERT INTO dns_zones (tenant_id,created_by,name,primary_ns,secondary_ns) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (tenant_id,name) DO UPDATE SET primary_ns=EXCLUDED.primary_ns,secondary_ns=EXCLUDED.secondary_ns,updated_at=now() RETURNING id,name,primary_ns AS "primaryNs",secondary_ns AS "secondaryNs",status,created_at AS "createdAt",updated_at AS "updatedAt"', [auth.tenant_id, auth.user_id, name, primaryNs || null, secondaryNs || null])).rows[0];
      await audit(client, auth, 'dns.zone.save_draft', 'dns_zone', row.id, { name });
      return json(res, 201, { zone: row, providerMode: 'draft' });
    }
    const dnsZoneMatch = route.match(/^dns\/zones\/([0-9a-f-]{36})$/i);
    if (dnsZoneMatch && req.method === 'DELETE') {
      requireRole(auth);
      const row = (await client.query('DELETE FROM dns_zones WHERE id=$1 AND tenant_id=$2 RETURNING id,name', [dnsZoneMatch[1], auth.tenant_id])).rows[0];
      if (!row) return json(res, 404, { error: 'Zona DNS tidak ditemukan.' });
      await audit(client, auth, 'dns.zone.delete_draft', 'dns_zone', row.id, { name: row.name });
      return json(res, 200, { deleted: true, providerMode: 'draft' });
    }
    if (route === 'dns/records' && req.method === 'GET') {
      const rows = await client.query('SELECT r.id,r.zone_id AS "zoneId",z.name AS "zoneName",r.host,r.record_type AS type,r.value,r.ttl,r.priority,r.status,r.created_at AS "createdAt",r.updated_at AS "updatedAt" FROM dns_records r LEFT JOIN dns_zones z ON z.id=r.zone_id AND z.tenant_id=r.tenant_id WHERE r.tenant_id=$1 ORDER BY r.created_at DESC LIMIT 1000', [auth.tenant_id]);
      return json(res, 200, { records: rows.rows, source: 'tenant_database', providerMode: 'draft' });
    }
    if (route === 'dns/records' && req.method === 'POST') {
      requireRole(auth);
      const body = await readBody(req), host = String(body.host || '').trim().toLowerCase(), type = String(body.type || '').toUpperCase(), value = String(body.value || '').trim(), ttl = Number(body.ttl || 3600);
      const allowedTypes = new Set(['A','AAAA','CNAME','MX','TXT','NS','SRV','CAA','PTR','SOA']);
      if (!host || host.length > 253 || !allowedTypes.has(type) || !value || value.length > 4096 || !Number.isInteger(ttl) || ttl < 60 || ttl > 86400) return json(res, 400, { error: 'Host, tipe, nilai, atau TTL record tidak valid.' });
      const zoneId = body.zoneId || null;
      if (zoneId && !(await client.query('SELECT id FROM dns_zones WHERE id=$1 AND tenant_id=$2', [zoneId, auth.tenant_id])).rowCount) return json(res, 404, { error: 'Zona tidak ditemukan pada workspace ini.' });
      const priority = body.priority === '' || body.priority === undefined || body.priority === null ? null : Number(body.priority);
      if (priority !== null && (!Number.isInteger(priority) || priority < 0 || priority > 65535)) return json(res, 400, { error: 'Prioritas harus berupa bilangan 0–65535.' });
      const row = (await client.query('INSERT INTO dns_records (tenant_id,zone_id,created_by,host,record_type,value,ttl,priority,status) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id,zone_id AS "zoneId",host,record_type AS type,value,ttl,priority,status,created_at AS "createdAt"', [auth.tenant_id, zoneId, auth.user_id, host, type, value, ttl, priority, String(body.status || 'Draft').slice(0,40)])).rows[0];
      await audit(client, auth, 'dns.record.save_draft', 'dns_record', row.id, { host, type });
      return json(res, 201, { record: row, providerMode: 'draft' });
    }
    const dnsRecordMatch = route.match(/^dns\/records\/([0-9a-f-]{36})$/i);
    if (dnsRecordMatch && req.method === 'DELETE') {
      requireRole(auth);
      const row = (await client.query('DELETE FROM dns_records WHERE id=$1 AND tenant_id=$2 RETURNING id,host,record_type', [dnsRecordMatch[1], auth.tenant_id])).rows[0];
      if (!row) return json(res, 404, { error: 'Record DNS tidak ditemukan.' });
      await audit(client, auth, 'dns.record.delete_draft', 'dns_record', row.id, { host: row.host, type: row.record_type });
      return json(res, 200, { deleted: true, providerMode: 'draft' });
    }


    // SSL & Security: tenant-scoped metadata drafts. No CA or server mutation is performed here.
    const sslParts = route.match(/^ssl\/([a-z0-9-]+)(?:\/([0-9a-f-]{36}))?$/i);
    if (sslParts && Object.hasOwn({"ssl-center":101,"ssl-dashboard":102,"ssl-certificate":103,"ssl-generator":104,"ssl-installation":105,"ssl-renewal":106,"ssl-validation":107,"ssl-verification":108,"ssl-monitoring":109,"ssl-expiration":110,"wildcard-ssl":111,"multi-domain-ssl":112,"organization-ssl":113,"domain-validation":114,"extended-validation":115,"https-redirect":116,"tls-configuration":117,"security-headers":118,"certificate-authority":119,"certificate-chain":120,"private-key":121,"public-key":122,"encryption-center":123,"security-audit":124,"security-logs":125}, sslParts[1])) {
      const featureCode = {"ssl-center":101,"ssl-dashboard":102,"ssl-certificate":103,"ssl-generator":104,"ssl-installation":105,"ssl-renewal":106,"ssl-validation":107,"ssl-verification":108,"ssl-monitoring":109,"ssl-expiration":110,"wildcard-ssl":111,"multi-domain-ssl":112,"organization-ssl":113,"domain-validation":114,"extended-validation":115,"https-redirect":116,"tls-configuration":117,"security-headers":118,"certificate-authority":119,"certificate-chain":120,"private-key":121,"public-key":122,"encryption-center":123,"security-audit":124,"security-logs":125}[sslParts[1]];
      const secretKey = /private.?key|secret|token|password|credential|passphrase|pem|pfx/i;
      const hasSecret = (value, depth=0) => {
        if (depth > 8) return true;
        if (typeof value === 'string') return /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|-----BEGIN CERTIFICATE-----/.test(value);
        if (Array.isArray(value)) return value.some(v => hasSecret(v, depth+1));
        if (value && typeof value === 'object') return Object.entries(value).some(([k,v]) => secretKey.test(k) || hasSecret(v, depth+1));
        return false;
      };
      if (req.method === 'GET' && !sslParts[2]) {
        const rows = await client.query('SELECT id,feature_code AS "featureCode",resource_name AS "resourceName",status,metadata,created_at AS "createdAt",updated_at AS "updatedAt" FROM ssl_security_resources WHERE tenant_id=$1 AND feature_code=$2 ORDER BY updated_at DESC LIMIT 500', [auth.tenant_id, featureCode]);
        return json(res, 200, { resources: rows.rows, source: 'tenant_database', providerMode: 'draft', liveOperations: false });
      }
      if (req.method === 'POST' && !sslParts[2]) {
        requireRole(auth);
        const body = await readBody(req), resourceName = String(body.resourceName || '').trim();
        const metadata = body.metadata && typeof body.metadata === 'object' && !Array.isArray(body.metadata) ? body.metadata : {};
        const status = String(body.status || 'draft');
        if (!resourceName || resourceName.length > 253) return json(res, 400, { error: 'Nama resource harus berisi 1–253 karakter.' });
        if (!['draft','pending','review','archived'].includes(status)) return json(res, 400, { error: 'Status draft tidak valid.' });
        if (hasSecret(metadata) || hasSecret(body.notes || '') || hasSecret(body.detail || '')) return json(res, 400, { error: 'Data rahasia terdeteksi. Private key, token, password, passphrase, dan material PEM tidak boleh dikirim ke API metadata.' });
        const row = (await client.query('INSERT INTO ssl_security_resources (tenant_id,created_by,feature_code,resource_name,status,metadata) VALUES ($1,$2,$3,$4,$5,$6::jsonb) RETURNING id,feature_code AS "featureCode",resource_name AS "resourceName",status,metadata,created_at AS "createdAt",updated_at AS "updatedAt"', [auth.tenant_id, auth.user_id, featureCode, resourceName, status, JSON.stringify({...metadata, ...(body.detail ? {detail:String(body.detail).slice(0,1000)} : {}), ...(body.notes ? {notes:String(body.notes).slice(0,3000)} : {})})])).rows[0];
        await writeFileRecord(client, auth, 'hosting/security/ssl/' + auth.tenant_id + '/' + sslParts[1] + '/' + row.id + '.reic', row.id + '.reic', JSON.stringify({schema:'PB.VENDORDOMAIN.SSL/1',...row,tenantId:auth.tenant_id}, null, 2));
        await audit(client, auth, 'ssl.resource.create', 'ssl_security_resource', row.id, {featureCode,resourceName});
        return json(res, 201, {resource:row,providerMode:'draft',liveOperations:false});
      }
      if (sslParts[2] && req.method === 'PUT') {
        requireRole(auth);
        const body = await readBody(req), metadata = body.metadata && typeof body.metadata === 'object' && !Array.isArray(body.metadata) ? body.metadata : {};
        if (hasSecret(metadata) || hasSecret(body.notes || '')) return json(res, 400, {error:'Data rahasia tidak boleh dikirim ke API metadata.'});
        const old = (await client.query('SELECT id,resource_name,status,metadata FROM ssl_security_resources WHERE id=$1 AND tenant_id=$2 AND feature_code=$3', [sslParts[2],auth.tenant_id,featureCode])).rows[0];
        if (!old) return json(res,404,{error:'Resource SSL tidak ditemukan pada workspace ini.'});
        const name = body.resourceName === undefined ? old.resource_name : String(body.resourceName).trim();
        const status = body.status === undefined ? old.status : String(body.status);
        if (!name || name.length > 253 || !['draft','pending','review','archived'].includes(status)) return json(res,400,{error:'Nama atau status resource tidak valid.'});
        const merged = body.metadata === undefined ? old.metadata : metadata;
        const row = (await client.query('UPDATE ssl_security_resources SET resource_name=$1,status=$2,metadata=$3::jsonb,updated_at=now() WHERE id=$4 AND tenant_id=$5 RETURNING id,feature_code AS "featureCode",resource_name AS "resourceName",status,metadata,created_at AS "createdAt",updated_at AS "updatedAt"', [name,status,JSON.stringify(merged),sslParts[2],auth.tenant_id])).rows[0];
        await audit(client,auth,'ssl.resource.update','ssl_security_resource',row.id,{featureCode,status});
        return json(res,200,{resource:row,providerMode:'draft',liveOperations:false});
      }
      if (sslParts[2] && req.method === 'DELETE') {
        requireRole(auth);
        const row = (await client.query('DELETE FROM ssl_security_resources WHERE id=$1 AND tenant_id=$2 AND feature_code=$3 RETURNING id,resource_name', [sslParts[2],auth.tenant_id,featureCode])).rows[0];
        if (!row) return json(res,404,{error:'Resource SSL tidak ditemukan pada workspace ini.'});
        await audit(client,auth,'ssl.resource.delete','ssl_security_resource',row.id,{featureCode});
        return json(res,200,{deleted:true,providerMode:'draft',liveOperations:false});
      }
    }



    const emailMatch=route.match(/^email[/](17[6-9]|18[0-9]|19[0-9]|200)(?:[/]([0-9a-f-]{36}))?$/i);
    if(emailMatch){const featureCode=Number(emailMatch[1]),recordId=emailMatch[2],blocked=/password|secret|token|credential|private.?key|passphrase|pem|pfx|smtp.?auth/i;const sensitive=(v,d=0)=>{if(d>8)return true;if(typeof v==='string')return /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/.test(v);if(Array.isArray(v))return v.some(x=>sensitive(x,d+1));if(v&&typeof v==='object')return Object.entries(v).some(([k,x])=>blocked.test(k)||sensitive(x,d+1));return false;};
      if(req.method==='GET'&&!recordId){const rows=await client.query('SELECT id,feature_code AS "featureCode",resource_name AS "resourceName",detail,status,metadata,created_at AS "createdAt",updated_at AS "updatedAt" FROM email_communication_records WHERE tenant_id=$1 AND feature_code=$2 ORDER BY updated_at DESC LIMIT 500',[auth.tenant_id,featureCode]);return json(res,200,{resources:rows.rows,featureCode,source:'tenant_database',providerMode:'metadata_only',liveMailOperations:false});}
      if(req.method==='POST'&&!recordId){requireRole(auth);const b=await readBody(req),name=String(b.resourceName||'').trim(),detail=String(b.detail||'').trim(),status=String(b.status||'draft'),metadata=b.metadata&&typeof b.metadata==='object'&&!Array.isArray(b.metadata)?b.metadata:{};if(!name||name.length>253||detail.length>1000||!['draft','pending','review','archived'].includes(status))return json(res,400,{error:'Nama, detail, atau status record tidak valid.'});if(sensitive(b))return json(res,400,{error:'Rahasia email tidak boleh disimpan sebagai metadata. Gunakan secret manager server-side.'});const row=(await client.query('INSERT INTO email_communication_records(tenant_id,created_by,feature_code,resource_name,detail,status,metadata) VALUES($1,$2,$3,$4,$5,$6,$7::jsonb) RETURNING id,feature_code AS "featureCode",resource_name AS "resourceName",detail,status,metadata,created_at AS "createdAt",updated_at AS "updatedAt"',[auth.tenant_id,auth.user_id,featureCode,name,detail,status,JSON.stringify(metadata)])).rows[0];await writeFileRecord(client,auth,'hosting/email/'+auth.tenant_id+'/'+String(featureCode).padStart(3,'0')+'/'+row.id+'.reic',row.id+'.reic',JSON.stringify({schema:'PB.VENDORDOMAIN.EMAIL/1',...row,tenantId:auth.tenant_id},null,2));await audit(client,auth,'email.record.create','email_communication_record',row.id,{featureCode,resourceName:name});return json(res,201,{resource:row,providerMode:'metadata_only',liveMailOperations:false});}
      if(recordId&&req.method==='PUT'){requireRole(auth);const b=await readBody(req);if(sensitive(b))return json(res,400,{error:'Rahasia email tidak boleh disimpan sebagai metadata.'});const old=(await client.query('SELECT id,resource_name,detail,status,metadata FROM email_communication_records WHERE id=$1 AND tenant_id=$2 AND feature_code=$3',[recordId,auth.tenant_id,featureCode])).rows[0];if(!old)return json(res,404,{error:'Record email tidak ditemukan pada tenant ini.'});const name=b.resourceName===undefined?old.resource_name:String(b.resourceName).trim(),detail=b.detail===undefined?old.detail:String(b.detail).trim(),status=b.status===undefined?old.status:String(b.status),metadata=b.metadata===undefined?old.metadata:(b.metadata&&typeof b.metadata==='object'&&!Array.isArray(b.metadata)?b.metadata:{});if(!name||name.length>253||detail.length>1000||!['draft','pending','review','archived'].includes(status))return json(res,400,{error:'Nama, detail, atau status tidak valid.'});const row=(await client.query('UPDATE email_communication_records SET resource_name=$1,detail=$2,status=$3,metadata=$4::jsonb,updated_at=now() WHERE id=$5 AND tenant_id=$6 AND feature_code=$7 RETURNING id,feature_code AS "featureCode",resource_name AS "resourceName",detail,status,metadata,created_at AS "createdAt",updated_at AS "updatedAt"',[name,detail,status,JSON.stringify(metadata),recordId,auth.tenant_id,featureCode])).rows[0];await writeFileRecord(client,auth,'hosting/email/'+auth.tenant_id+'/'+String(featureCode).padStart(3,'0')+'/'+row.id+'.reic',row.id+'.reic',JSON.stringify({schema:'PB.VENDORDOMAIN.EMAIL/1',...row,tenantId:auth.tenant_id},null,2));await audit(client,auth,'email.record.update','email_communication_record',row.id,{featureCode,status});return json(res,200,{resource:row,providerMode:'metadata_only',liveMailOperations:false});}
      if(recordId&&req.method==='DELETE'){requireRole(auth);const row=(await client.query('DELETE FROM email_communication_records WHERE id=$1 AND tenant_id=$2 AND feature_code=$3 RETURNING id',[recordId,auth.tenant_id,featureCode])).rows[0];if(!row)return json(res,404,{error:'Record email tidak ditemukan pada tenant ini.'});await audit(client,auth,'email.record.delete','email_communication_record',row.id,{featureCode});return json(res,200,{deleted:true,providerMode:'metadata_only'});}
    }

    const systemMatch = route.match(/^systems\/([1-9][0-9]{0,2})(?:\/([0-9a-f-]{36}))?$/i);
    if (systemMatch && Number(systemMatch[1]) >= 1 && Number(systemMatch[1]) <= 500) {
      const featureCode=Number(systemMatch[1]),recordId=systemMatch[2],blockedKey=/private.?key|secret|token|password|credential|passphrase|pem|pfx/i;
      const containsSecret=(value,depth=0)=>{if(depth>8)return true;if(typeof value==='string')return /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|-----BEGIN CERTIFICATE-----/.test(value);if(Array.isArray(value))return value.some(v=>containsSecret(v,depth+1));if(value&&typeof value==='object')return Object.entries(value).some(([k,v])=>blockedKey.test(k)||containsSecret(v,depth+1));return false};
      if(req.method==='GET'&&!recordId){const rows=await client.query('SELECT id,feature_code AS "featureCode",resource_name AS "resourceName",detail,status,metadata,created_at AS "createdAt",updated_at AS "updatedAt" FROM vendordomain_system_records WHERE tenant_id=$1 AND feature_code=$2 ORDER BY updated_at DESC LIMIT 500',[auth.tenant_id,featureCode]);return json(res,200,{resources:rows.rows,featureCode,source:'tenant_database',providerMode:'draft'});}
      if(req.method==='POST'&&!recordId){requireRole(auth);const body=await readBody(req),resourceName=String(body.resourceName||'').trim(),detail=String(body.detail||'').trim(),notes=String(body.notes||'').trim(),status=String(body.status||'draft'),metadata=body.metadata&&typeof body.metadata==='object'&&!Array.isArray(body.metadata)?body.metadata:{};if(!resourceName||resourceName.length>253||detail.length>1000||notes.length>3000)return json(res,400,{error:'Nama resource atau detail tidak valid.'});if(!['draft','pending','review','archived'].includes(status))return json(res,400,{error:'Status workflow tidak valid.'});if(containsSecret(body))return json(res,400,{error:'Rahasia terdeteksi. Private key, token, password, PEM, PFX, dan kredensial tidak boleh dikirim.'});const row=(await client.query('INSERT INTO vendordomain_system_records (tenant_id,created_by,feature_code,resource_name,detail,status,metadata) VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb) RETURNING id,feature_code AS "featureCode",resource_name AS "resourceName",detail,status,metadata,created_at AS "createdAt",updated_at AS "updatedAt"',[auth.tenant_id,auth.user_id,featureCode,resourceName,detail,status,JSON.stringify({...metadata,...(notes?{notes}:{})})])).rows[0];await writeFileRecord(client,auth,'systems/'+auth.tenant_id+'/'+String(featureCode).padStart(3,'0')+'/'+row.id+'.reic',row.id+'.reic',JSON.stringify({schema:'PB.VENDORDOMAIN.SYSTEM/1',...row,tenantId:auth.tenant_id},null,2));await audit(client,auth,'system.record.create','vendordomain_system_record',row.id,{featureCode,resourceName});return json(res,201,{resource:row,providerMode:'draft'});}
      if(recordId&&req.method==='PUT'){requireRole(auth);const body=await readBody(req);if(containsSecret(body))return json(res,400,{error:'Rahasia tidak boleh dikirim ke API metadata.'});const old=(await client.query('SELECT id,resource_name,detail,status,metadata FROM vendordomain_system_records WHERE id=$1 AND tenant_id=$2 AND feature_code=$3',[recordId,auth.tenant_id,featureCode])).rows[0];if(!old)return json(res,404,{error:'Data sistem tidak ditemukan pada tenant ini.'});const name=body.resourceName===undefined?old.resource_name:String(body.resourceName).trim(),detail=body.detail===undefined?old.detail:String(body.detail).trim(),status=body.status===undefined?old.status:String(body.status),metadata=body.metadata===undefined?old.metadata:(body.metadata&&typeof body.metadata==='object'&&!Array.isArray(body.metadata)?body.metadata:{});if(!name||name.length>253||detail.length>1000||!['draft','pending','review','archived'].includes(status))return json(res,400,{error:'Nama, detail, atau status tidak valid.'});const row=(await client.query('UPDATE vendordomain_system_records SET resource_name=$1,detail=$2,status=$3,metadata=$4::jsonb,updated_at=now() WHERE id=$5 AND tenant_id=$6 AND feature_code=$7 RETURNING id,feature_code AS "featureCode",resource_name AS "resourceName",detail,status,metadata,created_at AS "createdAt",updated_at AS "updatedAt"',[name,detail,status,JSON.stringify(metadata),recordId,auth.tenant_id,featureCode])).rows[0];await audit(client,auth,'system.record.update','vendordomain_system_record',row.id,{featureCode,status});return json(res,200,{resource:row,providerMode:'draft'});}
      if(recordId&&req.method==='DELETE'){requireRole(auth);const row=(await client.query('DELETE FROM vendordomain_system_records WHERE id=$1 AND tenant_id=$2 AND feature_code=$3 RETURNING id',[recordId,auth.tenant_id,featureCode])).rows[0];if(!row)return json(res,404,{error:'Data sistem tidak ditemukan pada tenant ini.'});await audit(client,auth,'system.record.delete','vendordomain_system_record',row.id,{featureCode});return json(res,200,{deleted:true});}
    }

    // Billing & Payment 351-375: authenticated, tenant-scoped financial workspace.
    const billingMatch = route.match(/^billing\/([0-9]{3})(?:\/([0-9a-f-]{36}))?$/i);
    if (route === 'billing/summary' && req.method === 'GET') {
      const [invoices,payments,refunds,prices] = await Promise.all([
        client.query(`SELECT count(*)::int AS total,count(*) FILTER (WHERE status='issued')::int AS issued,count(*) FILTER (WHERE status='paid')::int AS paid,coalesce(sum(total_minor) FILTER (WHERE status IN ('issued','overdue')),0)::text AS outstanding_minor FROM billing_invoices WHERE tenant_id=$1`,[auth.tenant_id]),
        client.query(`SELECT count(*)::int AS total,count(*) FILTER (WHERE status='pending')::int AS pending,count(*) FILTER (WHERE status='settled')::int AS settled FROM billing_payment_attempts WHERE tenant_id=$1`,[auth.tenant_id]),
        client.query(`SELECT count(*)::int AS pending FROM billing_refund_requests WHERE tenant_id=$1 AND status='requested'`,[auth.tenant_id]),
        client.query(`SELECT count(*)::int AS total FROM billing_price_catalog WHERE tenant_id=$1 AND status='active'`,[auth.tenant_id])
      ]);
      return json(res,200,{tenantId:auth.tenant_id,invoices:invoices.rows[0],payments:payments.rows[0],refunds:refunds.rows[0],activePriceItems:prices.rows[0].total,currency:'IDR',source:'tenant_database'});
    }
    if (route === 'billing/invoices' && req.method === 'GET') {
      const rows=await client.query(`SELECT id,invoice_number AS "invoiceNumber",status,currency,subtotal_minor AS "subtotalMinor",tax_minor AS "taxMinor",total_minor AS "totalMinor",due_at AS "dueAt",issued_at AS "issuedAt",created_at AS "createdAt" FROM billing_invoices WHERE tenant_id=$1 ORDER BY created_at DESC LIMIT 500`,[auth.tenant_id]);
      return json(res,200,{invoices:rows.rows,source:'tenant_database'});
    }
    if (route === 'billing/invoices' && req.method === 'POST') {
      requireRole(auth);
      const body=await readBody(req),items=Array.isArray(body.items)?body.items:[];
      const currency=String(body.currency||'IDR').toUpperCase(),dueAt=body.dueAt?new Date(body.dueAt):null;
      if(!/^[A-Z]{3}$/.test(currency)||items.length<1||items.length>50||dueAt&&Number.isNaN(dueAt.getTime()))return json(res,400,{error:'Mata uang, tanggal jatuh tempo, atau daftar item invoice tidak valid.'});
      let subtotal=0;const lines=[];
      for(const item of items){const description=String(item.description||'').trim(),quantity=Number(item.quantity),unit=Number(item.unitAmountMinor);if(!description||description.length>240||!Number.isSafeInteger(quantity)||quantity<1||quantity>10000||!Number.isSafeInteger(unit)||unit<0||unit>9000000000000)return json(res,400,{error:'Item invoice memiliki deskripsi, jumlah, atau harga yang tidak valid.'});const lineTotal=quantity*unit;if(!Number.isSafeInteger(lineTotal)||!Number.isSafeInteger(subtotal+lineTotal))return json(res,400,{error:'Nilai invoice melebihi batas aman.'});subtotal+=lineTotal;lines.push({description,quantity,unitAmountMinor:unit,lineTotalMinor:lineTotal});}
      const taxMinor=0,total=subtotal+taxMinor,invoiceNumber='PB-INV-'+new Date().toISOString().slice(0,10).replace(/-/g,'')+'-'+crypto.randomBytes(3).toString('hex').toUpperCase();
      await client.query('BEGIN');
      try{
        const invoice=(await client.query(`INSERT INTO billing_invoices (tenant_id,created_by,invoice_number,status,currency,subtotal_minor,tax_minor,total_minor,due_at,metadata) VALUES ($1,$2,$3,'draft',$4,$5,$6,$7,$8,$9::jsonb) RETURNING id,invoice_number AS "invoiceNumber",status,currency,subtotal_minor AS "subtotalMinor",tax_minor AS "taxMinor",total_minor AS "totalMinor",due_at AS "dueAt",created_at AS "createdAt"`,[auth.tenant_id,auth.user_id,invoiceNumber,currency,subtotal,taxMinor,total,dueAt,JSON.stringify({customerReference:String(body.customerReference||'').slice(0,160),notes:String(body.notes||'').slice(0,1000)})])).rows[0];
        for(const line of lines)await client.query(`INSERT INTO billing_invoice_lines (tenant_id,invoice_id,description,quantity,unit_amount_minor,line_total_minor) VALUES ($1,$2,$3,$4,$5,$6)`,[auth.tenant_id,invoice.id,line.description,line.quantity,line.unitAmountMinor,line.lineTotalMinor]);
        await audit(client,auth,'billing.invoice.create','billing_invoice',invoice.id,{invoiceNumber,totalMinor:total,currency});
        await client.query('COMMIT');return json(res,201,{invoice,items:lines,providerMode:'invoice_draft'});
      }catch(error){await client.query('ROLLBACK');throw error;}
    }
    if (route === 'billing/payments' && req.method === 'GET') {
      const rows=await client.query(`SELECT id,invoice_id AS "invoiceId",provider,status,amount_minor AS "amountMinor",currency,idempotency_key AS "idempotencyKey",created_at AS "createdAt",updated_at AS "updatedAt" FROM billing_payment_attempts WHERE tenant_id=$1 ORDER BY created_at DESC LIMIT 500`,[auth.tenant_id]);
      return json(res,200,{payments:rows.rows,providerMode:'not_configured'});
    }
    if (route === 'billing/payments' && req.method === 'POST') {
      requireRole(auth);
      const body=await readBody(req),invoiceId=String(body.invoiceId||''),key=String(body.idempotencyKey||'');
      if(!/^[0-9a-f-]{36}$/i.test(invoiceId)||key.length<16||key.length>120)return json(res,400,{error:'Invoice ID atau idempotency key tidak valid.'});
      const existing=await client.query(`SELECT id,invoice_id AS "invoiceId",provider,status,amount_minor AS "amountMinor",currency,created_at AS "createdAt" FROM billing_payment_attempts WHERE tenant_id=$1 AND idempotency_key=$2`,[auth.tenant_id,key]);
      if(existing.rowCount)return json(res,200,{payment:existing.rows[0],idempotentReplay:true,providerMode:'not_configured',notice:'Tidak ada tagihan yang diproses oleh payment provider.'});
      const invoice=(await client.query(`SELECT id,status,currency,total_minor FROM billing_invoices WHERE id=$1 AND tenant_id=$2`,[invoiceId,auth.tenant_id])).rows[0];
      if(!invoice)return json(res,404,{error:'Invoice tidak ditemukan pada tenant ini.'});
      if(!['draft','issued','overdue'].includes(invoice.status)||Number(invoice.total_minor)<1)return json(res,409,{error:'Invoice tidak dapat menerima percobaan pembayaran pada status ini atau nominalnya nol.'});
      const payment=(await client.query(`INSERT INTO billing_payment_attempts (tenant_id,invoice_id,created_by,provider,status,amount_minor,currency,idempotency_key,provider_metadata) VALUES ($1,$2,$3,'unconfigured','pending',$4,$5,$6,'{}'::jsonb) RETURNING id,invoice_id AS "invoiceId",provider,status,amount_minor AS "amountMinor",currency,created_at AS "createdAt"`,[auth.tenant_id,invoiceId,auth.user_id,invoice.total_minor,invoice.currency,key])).rows[0];
      await audit(client,auth,'billing.payment.pending','billing_payment_attempt',payment.id,{invoiceId,amountMinor:payment.amountMinor});
      return json(res,202,{payment,providerMode:'not_configured',notice:'Percobaan tercatat sebagai pending. Tidak ada charge atau konfirmasi pembayaran; aktifkan adapter dan webhook provider terlebih dahulu.'});
    }
    if (route === 'billing/refunds' && req.method === 'GET') {
      const rows=await client.query(`SELECT id,payment_attempt_id AS "paymentAttemptId",amount_minor AS "amountMinor",currency,reason,status,created_at AS "createdAt" FROM billing_refund_requests WHERE tenant_id=$1 ORDER BY created_at DESC LIMIT 500`,[auth.tenant_id]);
      return json(res,200,{refunds:rows.rows,providerMode:'not_configured'});
    }
    if (route === 'billing/refunds' && req.method === 'POST') {
      requireRole(auth,['owner','admin']);
      const body=await readBody(req),paymentId=String(body.paymentId||''),amount=Number(body.amountMinor),reason=String(body.reason||'').trim();
      if(!/^[0-9a-f-]{36}$/i.test(paymentId)||!Number.isSafeInteger(amount)||amount<1||reason.length<5||reason.length>500)return json(res,400,{error:'Permintaan refund tidak valid.'});
      const payment=(await client.query(`SELECT id,amount_minor,currency,status FROM billing_payment_attempts WHERE id=$1 AND tenant_id=$2`,[paymentId,auth.tenant_id])).rows[0];
      if(!payment)return json(res,404,{error:'Pembayaran tidak ditemukan pada tenant ini.'});
      const refunded=(await client.query(`SELECT coalesce(sum(amount_minor),0)::text AS total FROM billing_refund_requests WHERE tenant_id=$1 AND payment_attempt_id=$2 AND status IN ('requested','approved','processing','refunded')`,[auth.tenant_id,paymentId])).rows[0].total;
      if(payment.status!=='settled'||amount+Number(refunded)>Number(payment.amount_minor))return json(res,409,{error:'Refund hanya dapat diminta untuk pembayaran terverifikasi dan total refund tidak boleh melebihi pembayaran.'});
      const refund=(await client.query(`INSERT INTO billing_refund_requests (tenant_id,payment_attempt_id,created_by,amount_minor,currency,reason,status) VALUES ($1,$2,$3,$4,$5,$6,'requested') RETURNING id,payment_attempt_id AS "paymentAttemptId",amount_minor AS "amountMinor",currency,reason,status,created_at AS "createdAt"`,[auth.tenant_id,paymentId,auth.user_id,amount,payment.currency,reason])).rows[0];
      await audit(client,auth,'billing.refund.request','billing_refund_request',refund.id,{paymentId,amountMinor:amount});
      return json(res,201,{refund,providerMode:'not_configured',notice:'Permintaan tercatat; pengiriman dana kembali belum diaktifkan.'});
    }
    if (route === 'billing/prices' && req.method === 'GET') {
      const rows=await client.query(`SELECT id,item_code AS "itemCode",name,category,currency,amount_minor AS "amountMinor",billing_period AS "billingPeriod",status,created_at AS "createdAt" FROM billing_price_catalog WHERE tenant_id=$1 ORDER BY category,name LIMIT 500`,[auth.tenant_id]);
      return json(res,200,{prices:rows.rows});
    }
    if (route === 'billing/prices' && req.method === 'POST') {
      requireRole(auth);
      const body=await readBody(req),itemCode=String(body.itemCode||'').trim().toLowerCase(),name=String(body.name||'').trim(),category=String(body.category||'domain').trim(),currency=String(body.currency||'IDR').toUpperCase(),amount=Number(body.amountMinor),period=String(body.billingPeriod||'yearly');
      if(!/^[a-z0-9][a-z0-9._-]{1,79}$/.test(itemCode)||!name||name.length>180||!['domain','hosting','ssl','api','infrastructure','premium'].includes(category)||!/^[A-Z]{3}$/.test(currency)||!Number.isSafeInteger(amount)||amount<0||!['once','monthly','yearly','usage'].includes(period))return json(res,400,{error:'Data katalog harga tidak valid.'});
      const row=(await client.query(`INSERT INTO billing_price_catalog (tenant_id,created_by,item_code,name,category,currency,amount_minor,billing_period,status) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'active') ON CONFLICT (tenant_id,item_code) DO UPDATE SET name=EXCLUDED.name,category=EXCLUDED.category,currency=EXCLUDED.currency,amount_minor=EXCLUDED.amount_minor,billing_period=EXCLUDED.billing_period,updated_at=now() RETURNING id,item_code AS "itemCode",name,category,currency,amount_minor AS "amountMinor",billing_period AS "billingPeriod",status,created_at AS "createdAt"`,[auth.tenant_id,auth.user_id,itemCode,name,category,currency,amount,period])).rows[0];
      await audit(client,auth,'billing.price.upsert','billing_price_catalog',row.id,{itemCode,amountMinor:amount,currency});
      return json(res,200,{price:row});
    }
    if (route === 'billing/tax' && req.method === 'GET') {
      const rows=await client.query(`SELECT id,name,country_code AS "countryCode",tax_rate_bps AS "taxRateBps",is_default AS "isDefault",status,created_at AS "createdAt" FROM billing_tax_profiles WHERE tenant_id=$1 ORDER BY is_default DESC,name`,[auth.tenant_id]);
      return json(res,200,{taxProfiles:rows.rows});
    }
    if (route === 'billing/tax' && req.method === 'POST') {
      requireRole(auth);
      const body=await readBody(req),name=String(body.name||'').trim(),country=String(body.countryCode||'ID').toUpperCase(),rate=Number(body.taxRateBps),isDefault=body.isDefault===true;
      if(!name||name.length>120||!/^[A-Z]{2}$/.test(country)||!Number.isInteger(rate)||rate<0||rate>10000)return json(res,400,{error:'Konfigurasi pajak tidak valid; gunakan basis poin 0–10000.'});
      await client.query('BEGIN');
      try{if(isDefault)await client.query(`UPDATE billing_tax_profiles SET is_default=false WHERE tenant_id=$1`,[auth.tenant_id]);const row=(await client.query(`INSERT INTO billing_tax_profiles (tenant_id,created_by,name,country_code,tax_rate_bps,is_default,status) VALUES ($1,$2,$3,$4,$5,$6,'active') RETURNING id,name,country_code AS "countryCode",tax_rate_bps AS "taxRateBps",is_default AS "isDefault",status,created_at AS "createdAt"`,[auth.tenant_id,auth.user_id,name,country,rate,isDefault])).rows[0];await audit(client,auth,'billing.tax.create','billing_tax_profile',row.id,{country,rate});await client.query('COMMIT');return json(res,201,{taxProfile:row});}catch(error){await client.query('ROLLBACK');throw error;}
    }
    if (route === 'billing/coupons' && req.method === 'GET') {
      const rows=await client.query(`SELECT id,code,discount_type AS "discountType",discount_value AS "discountValue",currency,starts_at AS "startsAt",ends_at AS "endsAt",max_redemptions AS "maxRedemptions",status,created_at AS "createdAt" FROM billing_coupons WHERE tenant_id=$1 ORDER BY created_at DESC LIMIT 500`,[auth.tenant_id]);
      return json(res,200,{coupons:rows.rows});
    }
    if (route === 'billing/coupons' && req.method === 'POST') {
      requireRole(auth);
      const body=await readBody(req),code=String(body.code||'').trim().toUpperCase(),type=String(body.discountType||'percent'),value=Number(body.discountValue),currency=String(body.currency||'IDR').toUpperCase(),max=body.maxRedemptions===undefined?null:Number(body.maxRedemptions),start=body.startsAt?new Date(body.startsAt):null,end=body.endsAt?new Date(body.endsAt):null;
      if(!/^[A-Z0-9_-]{3,40}$/.test(code)||!['percent','fixed'].includes(type)||!Number.isSafeInteger(value)||value<1||type==='percent'&&value>10000||type==='fixed'&&value>9000000000000||!/^[A-Z]{3}$/.test(currency)||max!==null&&(!Number.isInteger(max)||max<1)||start&&Number.isNaN(start.getTime())||end&&Number.isNaN(end.getTime())||start&&end&&start>=end)return json(res,400,{error:'Konfigurasi kupon tidak valid.'});
      const row=(await client.query(`INSERT INTO billing_coupons (tenant_id,created_by,code,discount_type,discount_value,currency,starts_at,ends_at,max_redemptions,status) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'active') RETURNING id,code,discount_type AS "discountType",discount_value AS "discountValue",currency,starts_at AS "startsAt",ends_at AS "endsAt",max_redemptions AS "maxRedemptions",status,created_at AS "createdAt"`,[auth.tenant_id,auth.user_id,code,type,value,currency,start,end,max])).rows[0];
      await audit(client,auth,'billing.coupon.create','billing_coupon',row.id,{code});
      return json(res,201,{coupon:row});
    }
    if (billingMatch) {
      const featureCode=Number(billingMatch[1]),recordId=billingMatch[2];
      if(featureCode<351||featureCode>375)return json(res,404,{error:'Modul Billing & Payment tidak ditemukan.'});
      if(req.method==='GET'&&!recordId){const rows=await client.query(`SELECT id,feature_code AS "featureCode",title,detail,status,currency,amount_minor AS "amountMinor",metadata,created_at AS "createdAt",updated_at AS "updatedAt" FROM billing_module_records WHERE tenant_id=$1 AND feature_code=$2 ORDER BY updated_at DESC LIMIT 500`,[auth.tenant_id,featureCode]);return json(res,200,{records:rows.rows,featureCode,source:'tenant_database',providerMode:'metadata'});}
      if(req.method==='POST'&&!recordId){
        requireRole(auth);const body=await readBody(req),title=String(body.title||'').trim(),detail=String(body.detail||'').trim(),status=String(body.status||'draft'),currency=String(body.currency||'IDR').toUpperCase(),amount=body.amountMinor===undefined?null:Number(body.amountMinor),metadata=body.metadata&&typeof body.metadata==='object'&&!Array.isArray(body.metadata)?body.metadata:{};
        const blocked=(value,depth=0)=>{if(depth>8)return true;if(Array.isArray(value))return value.some(x=>blocked(x,depth+1));if(value&&typeof value==='object')return Object.entries(value).some(([k,v])=>/(secret|token|password|credential|private.?key|api.?key|pem|pfx)/i.test(k)||blocked(v,depth+1));return typeof value==='string'&&/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/.test(value);};
        if(!title||title.length>180||detail.length>3000||!['draft','pending','review','archived'].includes(status)||!/^[A-Z]{3}$/.test(currency)||amount!==null&&(!Number.isSafeInteger(amount)||amount<0||amount>9000000000000)||blocked(metadata))return json(res,400,{error:'Data billing tidak valid atau memuat kredensial terlarang.'});
        const row=(await client.query(`INSERT INTO billing_module_records (tenant_id,created_by,feature_code,title,detail,status,currency,amount_minor,metadata) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb) RETURNING id,feature_code AS "featureCode",title,detail,status,currency,amount_minor AS "amountMinor",metadata,created_at AS "createdAt",updated_at AS "updatedAt"`,[auth.tenant_id,auth.user_id,featureCode,title,detail,status,currency,amount,JSON.stringify(metadata)])).rows[0];
        await writeFileRecord(client,auth,'billing/'+auth.tenant_id+'/'+String(featureCode)+'/'+row.id+'.reic',row.id+'.reic',JSON.stringify({schema:'PB.VENDORDOMAIN.BILLING/1',...row,tenantId:auth.tenant_id},null,2));
        await audit(client,auth,'billing.module_record.create','billing_module_record',row.id,{featureCode,status});
        return json(res,201,{record:row,providerMode:'metadata'});
      }
      if(recordId&&req.method==='DELETE'){requireRole(auth);const row=(await client.query(`DELETE FROM billing_module_records WHERE id=$1 AND tenant_id=$2 AND feature_code=$3 RETURNING id`,[recordId,auth.tenant_id,featureCode])).rows[0];if(!row)return json(res,404,{error:'Catatan billing tidak ditemukan.'});await audit(client,auth,'billing.module_record.delete','billing_module_record',row.id,{featureCode});return json(res,200,{deleted:true});}
    }
    if (route === 'activity' && req.method === 'GET') {
      const rows = await client.query('SELECT id,action,resource_type,resource_id,metadata,created_at FROM hosting_audit_events WHERE tenant_id=$1 ORDER BY created_at DESC LIMIT 100',[auth.tenant_id]);
      return json(res,200,{activity:rows.rows});
    }

    // CIP Admin: authenticated, tenant-scoped read endpoints. Infrastructure mutations
    // remain disabled until a real provider adapter and approval policy are configured.
    if (route.startsWith('admin/cip/')) {
      requireRole(auth, ['owner','admin']);
      const section = route.slice('admin/cip/'.length) || 'overview';
      const serviceTypes = {
        accounts: ['hosting'], packages: ['hosting'], domains: ['domain'],
        dns: ['dns'], email: ['email'], files: ['storage'], databases: ['database'],
        security: ['ssl'], backups: ['backup'], webserver: ['website','application'],
        services: ['hosting','website','domain','dns','ssl','database','email','storage','application','backup'],
        integrations: [], applications: ['application'], settings: [], logs: []
      };
      if (req.method !== 'GET') return json(res, 405, { error: 'Operasi perubahan CIP belum diaktifkan; provider adapter dan kebijakan approval wajib dikonfigurasi.' });
      if (section === 'overview') {
        const [counts, services, activity, files, byType] = await Promise.all([
          client.query("SELECT count(*)::int AS resources,count(*) FILTER (WHERE status='active')::int AS active FROM hosting_services WHERE tenant_id=$1 AND status<>'deleted'", [auth.tenant_id]),
          client.query(`SELECT id,service_type AS type,name,status,updated_at AS "updatedAt" FROM hosting_services WHERE tenant_id=$1 AND status<>'deleted' ORDER BY updated_at DESC LIMIT 12`, [auth.tenant_id]),
          client.query('SELECT action,resource_type AS "resourceType",resource_id AS "resourceId",created_at AS "createdAt" FROM hosting_audit_events WHERE tenant_id=$1 ORDER BY created_at DESC LIMIT 12', [auth.tenant_id]),
          client.query('SELECT count(*)::int AS total FROM file_manager_entries WHERE tenant_id=$1', [auth.tenant_id]),
          client.query("SELECT service_type AS type,count(*)::int AS total,count(*) FILTER (WHERE status='active')::int AS active FROM hosting_services WHERE tenant_id=$1 AND status<>'deleted' GROUP BY service_type", [auth.tenant_id])
        ]);
        const mem = process.memoryUsage();
        return json(res, 200, {
          apiStatus: 'CONNECTED',
          server: { status: 'API_PROCESS_RUNNING', hostname: process.env.HOSTNAME || null, uptimeSeconds: Math.floor(process.uptime()), memoryRssBytes: mem.rss, cpuLoad: null, memoryUsedPercent: null, diskUsedPercent: null },
          counts: { resources: counts.rows[0].resources, activeResources: counts.rows[0].active, files: files.rows[0].total, domains: Number(byType.rows.find(x=>x.type==='domain')?.total||0), accounts: Number(byType.rows.find(x=>x.type==='hosting')?.total||0), databases: Number(byType.rows.find(x=>x.type==='database')?.total||0) },
          services: services.rows, recentActivity: activity.rows, updatedAt: now(),
          limitations: ['Host CPU, disk, DNS propagation, mail queue, and provider service health require a configured infrastructure adapter.']
        });
      }
      if (!Object.hasOwn(serviceTypes, section)) return json(res, 404, { error: 'Modul CIP tidak dikenal.' });
      if (section === 'logs') {
        const rows = await client.query('SELECT action,resource_type AS "resourceType",resource_id AS "resourceId",metadata,created_at AS "createdAt" FROM hosting_audit_events WHERE tenant_id=$1 ORDER BY created_at DESC LIMIT 100', [auth.tenant_id]);
        return json(res, 200, { status: 'DATABASE_AUDIT_LOG', items: rows.rows });
      }
      if (section === 'files') {
        const rows = await client.query('SELECT id,path,name,entry_kind AS type,content_type AS "contentType",byte_size AS size,updated_at AS "updatedAt" FROM file_manager_entries WHERE tenant_id=$1 ORDER BY updated_at DESC LIMIT 200', [auth.tenant_id]);
        return json(res, 200, { status: 'FILE_MANAGER_DATABASE', items: rows.rows });
      }
      if (section === 'integrations' || section === 'settings') {
        return json(res, 200, { status: 'NOT_CONFIGURED', items: [], notice: 'Belum ada adapter provider atau konfigurasi CIP yang tersimpan.' });
      }
      const types = serviceTypes[section];
      const rows = types.length
        ? await client.query("SELECT id,service_type AS type,name,status,notes,configuration,created_at AS \"createdAt\",updated_at AS \"updatedAt\" FROM hosting_services WHERE tenant_id=$1 AND service_type=ANY($2::text[]) AND status<>'deleted' ORDER BY updated_at DESC LIMIT 200", [auth.tenant_id, types])
        : { rows: [] };
      return json(res, 200, { status: 'HOSTING_SERVICE_REGISTRY', items: rows.rows });
    }

    return json(res,404,{error:'Endpoint Hosting API tidak ditemukan.',requestId});
  } catch (error) {
    const status = error.status || (error.code === '42P01' ? 503 : 500);
    if (status >= 500) console.error('Hosting API request failed', requestId, error.message);
    return json(res,status,{error:status===503?'Database belum siap atau migrasi REIC belum diterapkan.':status>=500?'Kesalahan internal server.':error.message,requestId});
  } finally {
    if (client) client.release();
  }
}