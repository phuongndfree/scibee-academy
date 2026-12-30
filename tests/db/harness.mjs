// Dựng database tạm cho từng file test và gọi API như trình duyệt. Cần Docker đang chạy.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHmac } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const JWT_SECRET = 'scibee-test-secret-at-least-32-characters';
const dir = fileURLToPath(new URL('.', import.meta.url));
const b64 = (v) => Buffer.from(JSON.stringify(v)).toString('base64url');

/** Token như Supabase Auth cấp cho người đã đăng nhập (sub = id tài khoản). */
export function token(role, sub) {
  const body = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ role, sub, exp: Math.floor(Date.now() / 1000) + 3600 })}`;
  return `${body}.${createHmac('sha256', JWT_SECRET).update(body).digest('base64url')}`;
}

export const id = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`;
export const ADMIN = id(1), TEACHER = id(2), AN = id(3), BINH = id(4);
export const jwt = {
  admin: token('authenticated', ADMIN),
  teacher: token('authenticated', TEACHER),
  an: token('authenticated', AN),
  binh: token('authenticated', BINH),
  service: token('service_role', id(0)),
  anon: undefined,
};

const show = (r) => `${r.status} ${JSON.stringify(r.body)}`;
export const ok = (r) => assert.ok(r.status < 300, show(r));
export const denied = (r, note = '') => assert.ok([401, 403].includes(r.status), `${note} ${show(r)}`);
export const fails = (r, message) => {
  assert.ok(r.status >= 400, show(r));
  assert.equal(r.body.message, message);
};

export function createDb(name, port) {
  const url = `http://127.0.0.1:${port}`;
  const compose = (...args) =>
    execFileSync('docker', ['compose', '-p', `scibee-test-${name}`, '-f', 'compose.yaml', ...args], {
      cwd: dir,
      encoding: 'utf8',
      env: { ...process.env, API_PORT: String(port), JWT_SECRET },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  const psql = (...args) => compose('exec', '-T', 'db', 'psql', '-U', 'postgres', '-v', 'ON_ERROR_STOP=1', '-qAt', ...args).trim();
  const db = {
    sql: (q) => psql('-c', q),
    migrate: (...files) => files.forEach((f) => psql('-1', '-f', `/supabase/migrations/${f}`)),
    /** Postgres + 001 + 002, bốn tài khoản và ít dữ liệu mẫu. Chưa chạy 003. */
    start() {
      compose('up', '-d', '--wait', 'db');
      psql('-f', '/supabase/local/roles.sql', '-f', '/auth-stub.sql');
      db.migrate('001_init_atomic_skill_graph.sql', '002_admin_and_settings.sql');
      db.sql(`insert into auth.users (id, email) values ('${ADMIN}', 'a@x.vn'), ('${TEACHER}', 't@x.vn'), ('${AN}', 'an@x.vn'), ('${BINH}', 'b@x.vn');
        insert into profiles (id, full_name, role) values ('${ADMIN}', 'Chủ', 'admin'), ('${TEACHER}', 'Cô', 'teacher_qa'), ('${AN}', 'An', 'household'), ('${BINH}', 'Bình', 'household');
        insert into skill_nodes (id, grade, strand, title_en, title_vi) values ('N1', 4, 'physics', 'n1', 'n1'), ('N2', 4, 'physics', 'n2', 'n2'), ('N3', 4, 'physics', 'n3', 'n3');
        insert into glossary_terms (term, vi, strand, explain_vi) values ('circuit', 'mạch điện', 'physics', 'x'), ('lever', 'đòn bẩy', 'physics', 'x');
        insert into questions (id, skill_node_id, grade, strand, level, stem_en, stem_vi, options_json, correct_key, distractors_json, vocab_keys, qa_status)
          select 'q' || i, 'N1', 4, 'physics', 'L1', 'A [[circuit]]', 'x', '[]', 'A', '{}', '{}', 'approved' from generate_series(1, 4) i;`);
    },
    async startApi() {
      compose('up', '-d', '--no-deps', 'api'); // không đụng tới db: dữ liệu nằm trong RAM, dựng lại là mất
      for (let i = 0; i < 40; i++) {
        try {
          if ((await fetch(`${url}/skill_nodes`)).ok) return;
        } catch {
          // chưa lên
        }
        if (i % 8 === 7 && !compose('ps', '-q', '--status', 'running', 'api').trim()) break; // đã thoát thì khỏi chờ
        await new Promise((r) => setTimeout(r, 250));
      }
      throw new Error(`API không lên: ${compose('logs', '--tail', '30', 'api', 'db')}`);
    },
    /** Đường thường dùng: chạy 003 hai lần (phải chạy lại được) rồi bật API. */
    async startAll() {
      db.start();
      db.migrate(BRIDGE, BRIDGE);
      await db.startApi();
    },
    stop: () => compose('down', '-v'),
    async call(who, method, path, body, prefer) {
      const r = await fetch(`${url}/${path}`, {
        method,
        headers: { 'Content-Type': 'application/json', ...(prefer && { Prefer: prefer }), ...(jwt[who] && { Authorization: `Bearer ${jwt[who]}` }) },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      const text = await r.text();
      return { status: r.status, body: text ? JSON.parse(text) : null };
    },
    rpc: (who, name, args = {}) => db.call(who, 'POST', `rpc/${name}`, args),
  };
  return db;
}
export const BRIDGE = '003_learning_and_entitlements.sql';
