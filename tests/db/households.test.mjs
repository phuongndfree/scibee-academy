// 004: tài khoản gia đình, đơn gắn tài khoản, bài làm theo con, admin tìm gia đình.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { ADMIN, AN, BINH, createDb, denied, id, ok } from './harness.mjs';

const db = createDb('households', 54385);
const KID = id(11), KID_BINH = id(12);
const G45 = 'G45_VANDA_IKSC_EARLYBIRD';
const order = (who, code, over = {}) =>
  db.call(who, 'POST', 'orders', { order_code: code, parent_name: 'A', zalo_phone: '0900000001', child_grade: '4', amount: 249000, status: 'pending_transfer', ...over });

before(async () => {
  db.start();
  db.migrate('003_learning_and_entitlements.sql', '004_household_accounts.sql', '004_household_accounts.sql');
  await db.startApi();
  db.sql(`insert into students (id, household_id, display_name, grade) values ('${KID}','${AN}','Na',4),('${KID_BINH}','${BINH}','Bi',4)`);
});
after(() => db.stop());

test('đơn chỉ gắn được vào chính tài khoản đang đăng nhập; vẫn không tự kích hoạt được', async () => {
  ok(await order('anon', 'SCIBEE 1001'));
  ok(await order('an', 'SCIBEE 1002', { household_id: AN }));
  denied(await order('an', 'SCIBEE 1003', { household_id: BINH }));
  denied(await order('anon', 'SCIBEE 1004', { household_id: AN }));
  denied(await order('an', 'SCIBEE 1005', { household_id: AN, status: 'activated' }));
  assert.deepEqual((await db.call('an', 'GET', 'orders?select=order_code')).body, [{ order_code: 'SCIBEE 1002' }]);
  assert.deepEqual((await db.call('binh', 'GET', 'orders?select=order_code')).body, []);
  await db.call('an', 'PATCH', 'orders?order_code=eq.SCIBEE 1002', { status: 'activated' });
  assert.equal(db.sql("select count(*) from orders where status <> 'pending_transfer'"), '0');
});

test('đặt khi đã đăng nhập, webhook báo đủ tiền: gói tự mở cho đúng nhà', async () => {
  const paid = (code, amount) =>
    db.call('service', 'PATCH', `orders?order_code=eq.${encodeURIComponent(code)}&amount=lte.${amount}&status=neq.activated&webhook_tx_id=is.null`, { status: 'activated', webhook_tx_id: `t-${code}` });
  ok(await order('an', 'SCIBEE 1006', { household_id: AN, amount: 1000 })); // tự khai rẻ
  ok(await paid('SCIBEE 1006', 1000));
  assert.equal(db.sql('select count(*) from entitlements'), '0');
  ok(await paid('SCIBEE 1002', 249000));
  assert.deepEqual((await db.call('an', 'GET', 'entitlements?select=package_code')).body, [{ package_code: G45 }]);
  assert.deepEqual((await db.call('binh', 'GET', 'entitlements?select=package_code')).body, []);
});

test('bài làm: mỗi nhà chỉ đọc bài của mình; xóa con thì bài không còn gắn với con', async () => {
  const attempt = { exam_mode: 'quick10', scoring_mode: 'iksc', answers_json: {}, score: 3, max_score: 30, duration_sec: 60 };
  ok(await db.call('an', 'POST', 'exam_attempts', { ...attempt, household_id: AN, student_id: KID }));
  ok(await db.call('anon', 'POST', 'exam_attempts', attempt));
  assert.deepEqual((await db.call('an', 'GET', 'exam_attempts?select=student_id')).body, [{ student_id: KID }]);
  assert.deepEqual((await db.call('binh', 'GET', 'exam_attempts?select=student_id')).body, []);
  await db.call('an', 'DELETE', `students?id=eq.${KID_BINH}`);
  ok(await db.call('an', 'DELETE', `students?id=eq.${KID}`));
  assert.equal(db.sql('select display_name from students'), 'Bi');
  assert.deepEqual((await db.call('an', 'GET', 'exam_attempts?select=student_id')).body, [{ student_id: null }]);
  assert.equal((await db.call('an', 'POST', 'students', { household_id: AN, display_name: ' ', grade: 4 })).status, 400);
});

test('chỉ admin tìm được gia đình theo email, tên, SĐT', async () => {
  db.sql(`update profiles set zalo_phone = '0912345678' where id = '${BINH}'`);
  const find = async (q) => (await db.rpc('admin', 'list_households', { p_search: q })).body.map((h) => h.id);
  assert.deepEqual([await find('AN@x'), await find('Bình'), await find('0912345')], [[AN], [BINH], [BINH]]);
  assert.ok((await find('')).includes(ADMIN));
  for (const who of ['anon', 'an', 'teacher']) denied(await db.rpc(who, 'list_households'));
});
