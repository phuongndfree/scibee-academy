// Quản lý database local: node supabase/local/db.mjs setup | stop | reset | admin <email>
import { execFileSync } from 'node:child_process';
import { createHmac } from 'node:crypto';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('.', import.meta.url));
const compose = (args, quiet) =>
  execFileSync('docker', ['compose', '-f', 'compose.yaml', ...args], { cwd: dir, encoding: 'utf8', stdio: ['ignore', quiet ? 'pipe' : 'inherit', quiet ? 'pipe' : 'inherit'] });
const psql = (...args) => compose(['exec', '-T', 'db', 'psql', '-U', 'postgres', '-qAt', '-v', 'ON_ERROR_STOP=1', ...args], true).trim();

/** Khóa anon của máy local, ký bằng khóa công khai trong compose.yaml. */
function anonKey() {
  const b64 = (v) => Buffer.from(JSON.stringify(v)).toString('base64url');
  const body = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ role: 'anon' })}`;
  return `${body}.${createHmac('sha256', 'scibee-local-secret-khong-dung-cho-ban-that').update(body).digest('base64url')}`;
}

function setup() {
  compose(['up', '-d', '--wait', 'db']);
  psql('-c', 'create schema if not exists local_dev; create table if not exists local_dev.applied (name text primary key, at timestamptz default now())');
  const applied = new Set(psql('-c', 'select name from local_dev.applied').split(/\r?\n/));
  const apply = (name) => {
    if (applied.has(name)) return;
    // Một giao dịch cho mỗi file: lỗi giữa chừng thì không để lại phần dở dang
    psql('-1', '-f', `/supabase/${name}`, '-c', `insert into local_dev.applied (name) values ('${name}')`);
    console.log(`  đã chạy ${name}`);
  };
  apply('local/roles.sql');
  compose(['up', '-d', '--wait', 'auth']); // tự tạo bảng auth.users, phải có trước 001
  for (const file of readdirSync(new URL('../migrations/', import.meta.url)).filter((f) => /^\d{3}_.*\.sql$/.test(f)).sort()) apply(`migrations/${file}`);
  compose(['up', '-d', 'rest', 'gateway']);
  console.log(`\nDatabase local đã sẵn sàng. Nội dung .env.development.local:
VITE_SUPABASE_URL=http://127.0.0.1:${process.env.LOCAL_API_PORT || 54321}
VITE_SUPABASE_PUBLISHABLE_KEY=${anonKey()}`);
}

function makeAdmin(email) {
  if (!/^[a-zA-Z0-9._+-]+@[a-zA-Z0-9.-]+$/.test(email ?? '')) throw new Error('Dùng: node supabase/local/db.mjs admin email@cua-ban');
  const ok = psql('-c', `insert into public.profiles (id, role) select id, 'admin' from auth.users where email = lower('${email}')
    on conflict (id) do update set role = 'admin' returning 1`);
  if (!ok) throw new Error(`Chưa có tài khoản ${email}. Đăng ký ở http://localhost:5173/#admin trước.`);
  console.log(`${email} đã là admin.`);
}

const [command, arg] = process.argv.slice(2);
try {
  if (command === 'setup') setup();
  else if (command === 'stop') compose(['stop']);
  else if (command === 'reset') {
    compose(['down', '-v']);
    setup();
  } else if (command === 'admin') makeAdmin(arg);
  else throw new Error('Lệnh: setup | stop | reset (xóa hết dữ liệu local) | admin <email>');
} catch (err) {
  console.error(`\n${err.stderr || err.message}`);
  process.exit(1);
}
