// Bộ đề, gói học và quyền học: nội dung trả phí chỉ tới người có quyền.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AN, BINH, createDb, denied, fails, id, ok } from './harness.mjs';

const db = createDb('packages', 54383);
const G45 = 'G45_VANDA_IKSC_EARLYBIRD';
const V45 = id(21), I34 = id(22), PAID = id(31), FREE = id(32);
const unlocked = async (who) => Object.fromEntries((await db.rpc(who, 'list_exam_sets')).body.map((s) => [s.name, s.unlocked]));
const patch = (who, path, row) => db.call(who, 'PATCH', path, row);
const tier = (q) => db.sql(`select coalesce(exam_set_id::text, '-') || ' ' || access_tier from questions where id='${q}'`);
const order = (code, amount = 249000) => db.call('anon', 'POST', 'orders', { order_code: code, parent_name: 'A', zalo_phone: '0900000001', child_grade: '4', amount });
/** Giống hệt yêu cầu của Edge Function vietqr-webhook. */
const webhook = (code, tx, amount = 249000) =>
  db.call('service', 'PATCH', `orders?order_code=eq.${encodeURIComponent(code)}&amount=lte.${amount}&status=neq.activated&webhook_tx_id=is.null`,
    { status: 'activated', webhook_tx_id: tx, activated_at: new Date().toISOString() }, 'return=representation');
const link = (code, household) => patch('admin', `orders?order_code=eq.${encodeURIComponent(code)}`, { household_id: household });
const reset = () => db.sql('delete from entitlements');

before(() => db.startAll());
after(() => db.stop());

test('kỳ thi trong database trùng với trang Exam Hubs', async () => {
  const catalog = readFileSync(new URL('../../src/domain/exams/catalog.ts', import.meta.url), 'utf8');
  const slugs = catalog.match(/EXAM_SLUGS[^=]*= \[([^\]]+)\]/)[1].match(/[a-z-]+/g).sort();
  const certs = (await db.call('anon', 'GET', 'certifications?select=id')).body.map((c) => c.id).sort();
  assert.deepEqual(certs, slugs);
});

test('chỉ admin tạo khối thi, bộ đề, gói; khối chồng lớp bị từ chối', async () => {
  for (const who of ['anon', 'an', 'teacher']) {
    denied(await db.call(who, 'POST', 'exam_levels', { id: V45, certification_id: 'vanda', grade_from: 4, grade_to: 5 }));
    denied(await db.rpc(who, 'save_package', { p_package: { code: 'LAU' }, p_level_ids: [], p_is_new: true }));
  }
  ok(await db.call('admin', 'POST', 'exam_levels', { id: V45, certification_id: 'vanda', grade_from: 4, grade_to: 5 }));
  ok(await db.call('admin', 'POST', 'exam_levels', { id: I34, certification_id: 'iksc', grade_from: 3, grade_to: 4 }));
  fails(await db.call('admin', 'POST', 'exam_levels', { certification_id: 'vanda', grade_from: 5, grade_to: 6 }), 'level_overlap');
  ok(await db.call('admin', 'POST', 'exam_sets', { id: PAID, level_id: V45, name: 'PAID' }));
  ok(await db.call('admin', 'POST', 'exam_sets', { id: FREE, level_id: I34, name: 'FREE', access_tier: 'free' }));
  denied(await db.call('teacher', 'POST', 'exam_sets', { level_id: V45, name: 'x' }));
});

test('câu theo mức phí của bộ đề; sai lớp thì không vào được; câu trả phí biến khỏi API công khai', async () => {
  ok(await patch('admin', 'questions?id=in.(q1,q2)', { exam_set_id: PAID }));
  ok(await patch('admin', 'questions?id=eq.q3', { exam_set_id: FREE }));
  assert.deepEqual([tier('q1'), tier('q3'), tier('q4')], [`${PAID} paid`, `${FREE} free`, '- free']);
  await patch('admin', 'questions?id=eq.q1', { access_tier: 'free' }); // không khai khác bộ đề được
  assert.equal(tier('q1'), `${PAID} paid`);
  for (const who of ['anon', 'an']) assert.deepEqual((await db.call(who, 'GET', 'questions?select=id&order=id')).body.map((q) => q.id), ['q3', 'q4']);
  assert.equal((await db.call('teacher', 'GET', 'questions?select=id')).body.length, 4);
  fails(await patch('admin', 'questions?id=eq.q3', { grade: 5 }), 'grade_out_of_range');
  fails(await patch('admin', `exam_levels?id=eq.${I34}`, { grade_from: 1, grade_to: 3 }), 'grade_out_of_range');
  ok(await patch('admin', `exam_sets?id=eq.${FREE}`, { access_tier: 'paid' }));
  assert.equal(tier('q3'), `${FREE} paid`);
  ok(await patch('admin', `exam_sets?id=eq.${FREE}`, { access_tier: 'free' }));
  assert.equal((await db.call('admin', 'DELETE', `exam_sets?id=eq.${PAID}`)).status, 409);
});

test('bộ đề chỉ mở khi mọi câu đã duyệt, chỉ admin mở', async () => {
  ok(await patch('admin', 'questions?id=eq.q2', { qa_status: 'draft' }));
  fails(await patch('admin', `exam_sets?id=eq.${PAID}`, { is_open: true }), 'set_not_ready');
  ok(await patch('admin', 'questions?id=eq.q2', { qa_status: 'approved' }));
  await patch('teacher', `exam_sets?id=eq.${PAID}`, { is_open: true });
  assert.equal(db.sql('select count(*) from exam_sets where is_open'), '0');
  for (const s of [PAID, FREE]) ok(await patch('admin', `exam_sets?id=eq.${s}`, { is_open: true }));
});

test('chưa mua: làm được bộ miễn phí, bộ trả phí chỉ thấy tên', async () => {
  for (const who of ['anon', 'an', 'teacher']) {
    assert.deepEqual(await unlocked(who), { PAID: false, FREE: true });
    fails(await db.rpc(who, 'get_exam_set', { p_set_id: PAID }), 'not_entitled');
  }
  const { questions, glossary } = (await db.rpc('anon', 'get_exam_set', { p_set_id: FREE })).body;
  assert.deepEqual([questions.map((q) => q.id), questions[0].approved_by, glossary.map((g) => g.term)], [['q3'], undefined, ['circuit']]);
  fails(await db.rpc('anon', 'get_exam_set', { p_set_id: id(99) }), 'exam_set_not_found');
});

test('gói 249K chưa khai khối thì chưa mở gì; khai sau vẫn có hiệu lực cho người đã mua', async () => {
  ok(await order('SCIBEE 100001'));
  assert.equal((await webhook('SCIBEE 100001', 't1')).body.length, 1);
  assert.equal(db.sql('select count(*) from entitlements'), '0'); // đơn chưa gắn tài khoản
  ok(await link('SCIBEE 100001', AN));
  assert.equal(db.sql('select count(*) from entitlements'), '1');
  assert.equal((await unlocked('an')).PAID, false);
  const pack = { code: G45, name: 'Gói', price: 249000, list_price: 399000, days: 365, is_active: true };
  fails(await db.rpc('admin', 'save_package', { p_package: pack, p_level_ids: [], p_is_new: false }), 'package_without_levels');
  assert.equal((await db.rpc('admin', 'save_package', { p_package: { ...pack, list_price: 1 }, p_level_ids: [V45], p_is_new: false })).status, 400);
  ok(await db.rpc('admin', 'save_package', { p_package: pack, p_level_ids: [V45, V45], p_is_new: false }));
  assert.deepEqual(await unlocked('an'), { PAID: true, FREE: true });
  assert.deepEqual((await db.rpc('an', 'get_exam_set', { p_set_id: PAID })).body.questions.map((q) => q.id), ['q1', 'q2']);
  assert.equal((await unlocked('binh')).PAID, false);
});

test('webhook gửi lại không cộng hạn; hoàn tiền thì khóa, kích hoạt lại thì mở; chuyển đơn thì chuyển quyền', async () => {
  const at = (s) => patch('admin', 'orders?order_code=eq.SCIBEE 100001', s);
  const expires = db.sql('select expires_at from entitlements');
  assert.equal((await webhook('SCIBEE 100001', 't2')).body.length, 0);
  ok(await at({ status: 'activated' }));
  ok(await at({ status: 'refunded' }));
  assert.equal((await unlocked('an')).PAID, false);
  ok(await at({ status: 'activated' }));
  assert.equal((await unlocked('an')).PAID, true);
  ok(await at({ household_id: BINH }));
  assert.deepEqual([(await unlocked('an')).PAID, (await unlocked('binh')).PAID], [false, true]);
  assert.equal(db.sql('select expires_at from entitlements'), expires);
});

test('đơn khai số tiền thấp hơn giá gói không tự mở', async () => {
  reset();
  ok(await order('SCIBEE 100002', 1000));
  ok(await link('SCIBEE 100002', AN));
  assert.equal((await webhook('SCIBEE 100002', 't3', 1000)).body.length, 1);
  assert.equal(db.sql('select count(*) from entitlements'), '0');
});

test('cấp tay: chỉ admin; cấp cùng lúc vẫn cộng nối tiếp; thu hồi và hết hạn thì khóa', async () => {
  reset();
  const grant = (who, code = G45) => db.rpc(who, 'grant_package', { p_household_id: AN, p_package_code: code, p_note: 'Zalo' });
  for (const who of ['anon', 'an', 'teacher']) denied(await grant(who));
  denied(await db.call('an', 'POST', 'entitlements', { household_id: AN, package_code: G45, package_name: 'x', expires_at: '2099-01-01' }));
  fails(await grant('admin', 'KHONG_CO'), 'invalid_package');
  (await Promise.all([grant('admin'), grant('admin'), grant('admin')])).forEach(ok);
  assert.equal(db.sql("select string_agg(round(extract(epoch from expires_at - now()) / 86400)::text, ',' order by expires_at) from entitlements"), '365,730,1095');
  assert.equal((await db.call('an', 'GET', 'entitlements?select=id')).body.length, 3);
  assert.deepEqual((await db.call('binh', 'GET', 'entitlements?select=id')).body, []);
  denied(await db.call('admin', 'PATCH', `entitlements?household_id=eq.${AN}`, { expires_at: '2099-01-01' }));
  await patch('an', `entitlements?household_id=eq.${AN}`, { note: 'x' });
  assert.equal(db.sql("select count(*) from entitlements where note = 'x'"), '0');
  ok(await patch('admin', `entitlements?household_id=eq.${AN}`, { revoked_at: new Date().toISOString() }));
  assert.equal((await unlocked('an')).PAID, false);
  db.sql("update entitlements set revoked_at = null, expires_at = now() - interval '1 minute'");
  assert.equal((await unlocked('an')).PAID, false);
});

test('gói ngừng bán: khách không thấy, người đã mua vẫn học; đóng bộ đề thì không lấy được câu', async () => {
  reset();
  ok(await db.rpc('admin', 'grant_package', { p_household_id: AN, p_package_code: G45 }));
  assert.equal((await db.call('anon', 'GET', 'packages?select=code,package_levels(exam_levels(certification_id,grade_from,grade_to))')).body[0].package_levels.length, 1);
  ok(await patch('admin', `packages?code=eq.${G45}`, { is_active: false }));
  for (const who of ['anon', 'an']) assert.deepEqual((await db.call(who, 'GET', 'packages?select=code')).body, []);
  assert.equal((await unlocked('an')).PAID, true);
  ok(await patch('admin', `exam_sets?id=eq.${PAID}`, { is_open: false }));
  fails(await db.rpc('an', 'get_exam_set', { p_set_id: PAID }), 'exam_set_not_found');
});
