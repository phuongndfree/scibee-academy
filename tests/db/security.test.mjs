// Vá quyền của 001/002, không làm hỏng web đang chạy, và các quy tắc giống Supabase Security Advisor.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { ADMIN, AN, BINH, BRIDGE, createDb, denied, id, ok, TEACHER } from './harness.mjs';

const db = createDb('security', 54381);
const role = (u) => db.sql(`select role from profiles where id='${u}'`);
const attempt = { exam_mode: 'quick10', scoring_mode: 'iksc', answers_json: { q1: 'A' }, score: 3, max_score: 30, duration_sec: 60 };
const bug = { question_id: 'q1', category: 'typo', note: 'sai chính tả', stars_awarded: 0 };
const order = (code, over) => ({ order_code: code, parent_name: 'An', zalo_phone: '0900000001', child_grade: 'Lớp 4', amount: 249000, ref_code: null, status: 'pending_transfer', ...over });
const KID_AN = id(11), KID_BINH = id(12);

before(async () => {
  db.start();
  await db.startApi();
});
after(() => db.stop());

test('trước 003: tài khoản thường tự lên admin được (để chắc test bắt được lỗi)', async () => {
  ok(await db.call('an', 'PATCH', `profiles?id=eq.${AN}`, { role: 'admin' }));
  assert.equal(role(AN), 'admin');
  db.sql(`update profiles set role='household' where id='${AN}'`);
  db.migrate(BRIDGE, BRIDGE); // chạy lại không lỗi
  for (let i = 0; i < 40 && (await db.call('anon', 'GET', 'packages?select=code')).status !== 200; i++) await new Promise((r) => setTimeout(r, 100));
});

test('sau 003: không tự đổi hay tự khai role; admin, máy chủ và bootstrap vẫn đổi được', async () => {
  denied(await db.call('an', 'PATCH', `profiles?id=eq.${AN}`, { role: 'admin' }));
  denied(await db.call('teacher', 'PATCH', `profiles?id=eq.${TEACHER}`, { role: 'admin' }));
  assert.equal(role(AN), 'household');
  ok(await db.call('an', 'PATCH', `profiles?id=eq.${AN}`, { full_name: 'An 2' }));
  db.sql(`delete from profiles where id='${BINH}'`);
  ok(await db.call('binh', 'POST', 'profiles', { id: BINH, full_name: 'Bình', role: 'admin' }));
  assert.equal(role(BINH), 'household');
  ok(await db.call('admin', 'PATCH', `profiles?id=eq.${BINH}`, { role: 'teacher_qa' }));
  assert.equal(role(BINH), 'teacher_qa');
  ok(await db.call('service', 'PATCH', `profiles?id=eq.${BINH}`, { role: 'household' }));
  db.sql(`insert into private.staff_allowlist (email, role) values ('b@x.vn', 'teacher_qa')`);
  assert.equal((await db.rpc('binh', 'bootstrap_my_staff_profile')).body, 'teacher_qa');
  db.sql(`delete from private.staff_allowlist where email='b@x.vn'; update profiles set role='household' where id='${BINH}'`);
});

test('đúng những gì web đang gửi thì vẫn lưu được', async () => {
  for (const who of ['anon', 'an']) {
    ok(await db.call(who, 'POST', 'orders', order(`SCIBEE 1111${who.length}`)));
    ok(await db.call(who, 'POST', 'exam_attempts', attempt));
    ok(await db.call(who, 'POST', 'bug_reports', bug));
    ok(await db.call(who, 'POST', 'leads', { parent_name: 'An', zalo_phone: '0900000001', child_grade: 'Lớp 4', source: 'web_home', ref_code: null }));
    assert.equal((await db.call(who, 'GET', 'questions?select=*&qa_status=eq.approved')).body.length, 4);
  }
});

test('khách không tự tạo được đơn đã kích hoạt hay gắn sẵn tài khoản', async () => {
  for (const over of [{ status: 'activated' }, { status: 'paid' }, { household_id: AN }, { webhook_tx_id: 'x' }, { expires_at: '2099-01-01' }]) {
    for (const who of ['anon', 'an']) denied(await db.call(who, 'POST', 'orders', order('SCIBEE 2222', over)), JSON.stringify(over));
  }
  await db.call('an', 'PATCH', 'orders?order_code=eq.SCIBEE 11112', { status: 'activated' });
  assert.equal(db.sql("select count(*) from orders where status <> 'pending_transfer'"), '0');
});

test('sao, streak chỉ máy chủ ghi; bài thi và báo lỗi chỉ gắn vào con mình', async () => {
  denied(await db.call('an', 'POST', 'students', { household_id: AN, display_name: 'x', grade: 4, total_stars: 99 }));
  denied(await db.call('an', 'POST', 'students', { household_id: BINH, display_name: 'x', grade: 4 }));
  ok(await db.call('an', 'POST', 'students', { household_id: AN, display_name: 'Bống', grade: 4 }));
  db.sql(`insert into students (id, household_id, display_name, grade) values ('${KID_AN}', '${AN}', 'Na', 4), ('${KID_BINH}', '${BINH}', 'Bi', 4)`);
  denied(await db.call('an', 'PATCH', `students?id=eq.${KID_AN}`, { total_stars: 9 }));
  ok(await db.call('an', 'PATCH', `students?id=eq.${KID_AN}`, { grade: 5 }));
  for (const [path, row] of [['exam_attempts', attempt], ['bug_reports', bug]]) {
    ok(await db.call('an', 'POST', path, { ...row, student_id: KID_AN }));
    denied(await db.call('an', 'POST', path, { ...row, student_id: KID_BINH }), path);
    denied(await db.call('anon', 'POST', path, { ...row, student_id: KID_AN }), path);
  }
  denied(await db.call('an', 'POST', 'exam_attempts', { ...attempt, household_id: BINH }));
  denied(await db.call('an', 'POST', 'bug_reports', { ...bug, stars_awarded: 30 }));
  denied(await db.call('anon', 'POST', 'bug_reports', { ...bug, status: 'verified' }));
});

test('quy tắc của Security Advisor: RLS, policy, hàm definer, search_path, quyền mặc định', () => {
  const none = (q) => assert.equal(db.sql(q), '');
  none("select relname from pg_class where relnamespace = 'public'::regnamespace and relkind in ('r','p') and not relrowsecurity");
  none(`select c.relname from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind = 'r'
    and not exists (select 1 from pg_policy p where p.polrelid = c.oid)`);
  none("select proname from pg_proc where pronamespace = 'public'::regnamespace and prosecdef");
  none(`select proname from pg_proc where pronamespace in ('public'::regnamespace, 'private'::regnamespace)
    and not coalesce(proconfig::text like '%search_path=%', false)`);
  none(`select policyname from pg_policies where schemaname = 'public' and concat(qual, with_check) ~ 'user_metadata|auth\\.role'`);
  // Khách chỉ chạy được đúng bốn hàm đọc
  assert.equal(db.sql(`select string_agg(distinct proname, ',' order by proname) from pg_proc
    where pronamespace in ('public'::regnamespace, 'private'::regnamespace) and has_function_privilege('anon', oid, 'execute')`),
  'get_course,get_exam_set,list_courses,list_exam_sets');
  none(`select conrelid::regclass || '.' || conname from pg_constraint c where contype = 'f'
    and conrelid::regclass::text in ('courses','course_results','exam_levels','exam_sets','question_reviews','package_levels','entitlements')
    and not exists (select 1 from pg_index i where i.indrelid = c.conrelid and i.indkey[0] = c.conkey[1])`);
});

test('khách không đọc được dữ liệu riêng', async () => {
  for (const t of ['courses', 'course_results', 'exam_sets', 'question_reviews', 'entitlements']) denied(await db.call('anon', 'GET', `${t}?select=*`), t);
  // Bảng của 001: khách có quyền mặc định của Supabase nhưng RLS không trả dòng nào, dù bảng đang có dữ liệu
  for (const t of ['profiles', 'students', 'orders', 'leads', 'exam_attempts', 'bug_reports']) {
    assert.notEqual(db.sql(`select count(*) from ${t}`), '0', t);
    assert.deepEqual((await db.call('anon', 'GET', `${t}?select=*`)).body, [], t);
  }
  for (const t of ['orders', 'leads', 'exam_attempts', 'bug_reports', 'courses', 'exam_sets', 'question_reviews', 'entitlements']) {
    assert.deepEqual((await db.call('an', 'GET', `${t}?select=*`)).body, [], t);
  }
  assert.deepEqual((await db.call('an', 'GET', 'profiles?select=id')).body, [{ id: AN }]);
  assert.equal((await db.call('admin', 'GET', `profiles?select=id&id=eq.${ADMIN}`)).body.length, 1);
});
