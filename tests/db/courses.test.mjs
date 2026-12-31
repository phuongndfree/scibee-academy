// Soạn, phát hành, học khóa học; kết quả của từng con.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AN, BINH, createDb, denied, fails, id, ok } from './harness.mjs';

const db = createDb('courses', 54382);
const ID = 'electric-circuits';
const raw = JSON.parse(readFileSync(new URL('../../src/data/course_circuit_sample.json', import.meta.url), 'utf8'));
const { id: _id, ...content } = raw;
const sample = { access: 'free', lab: 'circuit', position: 1, ...content };
const save = (who, cid, draft, revision) => db.rpc(who, 'save_course', { p_id: cid, p_draft: draft, p_revision: revision });
const publish = (who, cid, revision) => db.rpc(who, 'publish_course', { p_id: cid, p_revision: revision });

before(() => {
  db.startAll();
  // Chạy migration 005 hai lần để chứng minh idempotent và zero-DROP.
  db.migrate('005_course_labs_and_polish.sql', '005_course_labs_and_polish.sql');
});
after(() => db.stop());

test('chỉ admin soạn, phát hành, gỡ và đọc bản nháp', async () => {
  assert.equal((await save('admin', ID, sample, null)).body, 1);
  for (const who of ['anon', 'an', 'teacher']) {
    denied(await save(who, 'moi-tao', sample, null));
    denied(await publish(who, ID, 1));
    denied(await db.rpc(who, 'unpublish_course', { p_id: ID }));
    if (who === 'anon') continue;
    assert.deepEqual((await db.call(who, 'GET', 'courses?select=draft')).body, []);
    denied(await db.call(who, 'POST', 'courses', { id: 'lau-lam', draft: sample }));
    await db.call(who, 'PATCH', `courses?id=eq.${ID}`, { published: sample });
  }
  assert.deepEqual((await db.rpc('anon', 'list_courses')).body, []);
  fails(await db.rpc('anon', 'get_course', { p_id: ID }), 'course_not_found');
});

test('khóa Quang hợp của main lưu và phát hành được', async () => {
  const cid = 'quang-hop-thoat-hoi-nuoc';
  const content = JSON.parse(readFileSync(new URL('../../src/data/courses/bio_photosynthesis_g45.json', import.meta.url), 'utf8'));
  const draft = { access: 'free', position: 2, ...content, lab: 'photosynthesis' };
  const rev = (await save('admin', cid, draft, 1)).body;
  assert.equal(rev, 2);
  ok(await publish('admin', cid, rev));
  assert.deepEqual((await db.rpc('anon', 'get_course', { p_id: cid })).body, draft);
  ok(await db.rpc('admin', 'unpublish_course', { p_id: cid }));
});

test('phát hành ghi người duyệt; sửa nháp không đổi bản đang mở; bản cũ không ghi đè', async () => {
  fails(await publish('admin', ID, 9), 'stale_revision');
  ok(await publish('admin', ID, 1));
  const [card] = (await db.rpc('anon', 'list_courses')).body;
  assert.deepEqual([card.id, card.info.title_vi, card.info.term_count, card.info.questions], [ID, sample.title_vi, sample.terms.length, undefined]);
  assert.deepEqual((await db.rpc('anon', 'get_course', { p_id: ID })).body, sample);
  assert.equal((await save('admin', ID, { ...sample, title_vi: 'Tên mới' }, 1)).body, 2);
  fails(await save('admin', ID, sample, 1), 'stale_revision');
  fails(await publish('admin', ID, 1), 'stale_revision');
  assert.equal((await db.rpc('an', 'get_course', { p_id: ID })).body.title_vi, sample.title_vi);
  assert.equal(db.sql(`select p.full_name from courses c join profiles p on p.id = c.published_by`), 'Chủ');
});

test('migration 005: cho phép lever, eclipse, separation, water_cycle; vẫn chặn lab lạ', async () => {
  const leverId = 'luc-don-bay-archimedes';
  const leverRaw = JSON.parse(readFileSync(new URL('../../src/data/courses/phy_lever_g45.json', import.meta.url), 'utf8'));
  const leverRev = (await save('admin', leverId, leverRaw, 1)).body;
  assert.equal(leverRev, 2);
  ok(await publish('admin', leverId, leverRev));
  assert.equal((await db.rpc('anon', 'get_course', { p_id: leverId })).body.lab, 'lever');
  ok(await db.rpc('admin', 'unpublish_course', { p_id: leverId }));

  for (const [cid, lab, pos] of [
    ['he-mat-troi-nhat-thuc', 'eclipse', 4],
    ['hon-hop-tach-chat', 'separation', 5],
    ['vong-tuan-hoan-nuoc', 'water_cycle', 6],
  ]) {
    ok(await save('admin', cid, { ...sample, lab, position: pos }, null));
    ok(await publish('admin', cid, 1));
    assert.equal((await db.rpc('anon', 'get_course', { p_id: cid })).body.lab, lab);
    ok(await db.rpc('admin', 'unpublish_course', { p_id: cid }));
  }

  const badId = 'lab-khong-hop-le';
  ok(await save('admin', badId, { ...sample, lab: 'unknown', position: 7 }, null));
  fails(await publish('admin', badId, 1), 'invalid_lab');
});

test('khóa thiếu nội dung lưu nháp được nhưng không phát hành được, kể cả ghi thẳng bảng', async () => {
  const cases = [
    [{ ...sample, summary: '' }, 'missing_summary'],
    [{ ...sample, access: 'x' }, 'invalid_access'],
    [{ ...sample, position: '1a' }, 'invalid_position'],
    [{ ...sample, terms: null }, 'missing_terms'],
    [{ ...sample, questions: sample.questions.filter((q) => q.stage === 'practice') }, 'missing_diagnostic'],
    [{ ...sample, questions: sample.questions.map((q) => ({ ...q, options: q.options.map((o) => ({ ...o, is_correct: false })) })) }, 'one_correct_answer'],
  ];
  let revision = (await save('admin', 'thu-nghiem', { title_vi: 'Thử' }, null)).body;
  for (const [draft, msg] of cases) {
    revision = (await save('admin', 'thu-nghiem', draft, revision)).body;
    fails(await publish('admin', 'thu-nghiem', revision), msg);
  }
  fails(await db.call('admin', 'PATCH', 'courses?id=eq.thu-nghiem', { published: {} }), 'missing_title_vi');
  fails(await save('admin', 'thu-nghiem', sample, null), 'course_exists');
  assert.equal((await save('admin', 'Mã Sai', sample, null)).status, 400);
});

test('khóa trả phí: thấy trong danh sách nhưng không lấy được nội dung', async () => {
  await save('admin', 'tra-phi', { ...sample, access: 'paid', position: 2 }, null);
  ok(await publish('admin', 'tra-phi', 1));
  assert.deepEqual((await db.rpc('anon', 'list_courses')).body.map((c) => c.id), [ID, 'tra-phi']);
  for (const who of ['anon', 'an']) fails(await db.rpc(who, 'get_course', { p_id: 'tra-phi' }), 'not_entitled');
});

test('kết quả khóa học: chỉ nhà mình đọc và ghi, ghi lại thì cập nhật; gỡ khóa vẫn giữ kết quả', async () => {
  db.sql(`insert into students (id, household_id, display_name, grade) values ('${id(11)}','${AN}','Na',4),('${id(12)}','${BINH}','Bi',4)`);
  const put = (who, student, answers) =>
    db.call(who, 'POST', 'course_results', { student_id: student, course_id: ID, seed: 's', answers }, 'resolution=merge-duplicates,return=minimal');
  ok(await put('an', id(11), { a: 'A' }));
  ok(await put('an', id(11), { a: 'B' }));
  denied(await put('an', id(12), {}));
  denied(await put('anon', id(11), {}));
  assert.deepEqual((await db.call('an', 'GET', 'course_results?select=answers')).body, [{ answers: { a: 'B' } }]);
  assert.deepEqual((await db.call('binh', 'GET', 'course_results?select=answers')).body, []);
  ok(await db.rpc('admin', 'unpublish_course', { p_id: ID }));
  fails(await db.rpc('anon', 'get_course', { p_id: ID }), 'course_not_found');
  assert.equal(db.sql('select count(*) from course_results'), '1');
});

test('migration 005: 6 khóa nháp khớp CoursesView, ghi được course_results mà không cần tự tạo khóa, chạy lại không lỗi', async () => {
  const viewSrc = readFileSync(new URL('../../src/features/courses/CoursesView.tsx', import.meta.url), 'utf8');
  const availableBlock = viewSrc.split('const AVAILABLE_COURSES')[1]?.split('const UPCOMING_COURSES')[0] ?? '';
  const uiIds = [...availableBlock.matchAll(/id:\s*'([^']+)'/g)].map((m) => m[1]).sort();
  assert.equal(uiIds.length, 6);

  const idListSql = uiIds.map((x) => `'${x}'`).join(',');
  const dbIds = db.sql(`select id from public.courses where id in (${idListSql}) order by id`).split('\n').filter(Boolean);
  assert.deepEqual(dbIds, uiIds);

  // Ghi trực tiếp course_results cho cả 6 khóa (không tự tạo course trong test)
  for (const cid of uiIds) {
    ok(await db.call('an', 'POST', 'course_results', { student_id: id(11), course_id: cid, seed: 's005', answers: { q1: 'A' } }, 'resolution=merge-duplicates,return=minimal'));
  }
  assert.equal(db.sql(`select count(*) from course_results where student_id = '${id(11)}' and course_id in (${idListSql})`), '6');

  // Chạy lại migration 005 lần nữa (idempotent) không lỗi và giữ nguyên kết quả đã lưu
  db.sql(readFileSync(new URL('../../supabase/migrations/005_course_labs_and_polish.sql', import.meta.url), 'utf8'));
  assert.equal(db.sql(`select count(*) from course_results where student_id = '${id(11)}' and course_id in (${idListSql})`), '6');
});
