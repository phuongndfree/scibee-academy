// Kỹ năng tiên quyết, lịch ôn FSRS, nhật ký duyệt câu hỏi.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { ADMIN, AN, BINH, createDb, denied, fails, id, ok, TEACHER } from './harness.mjs';

const db = createDb('learning', 54384);
const need = (who, node, ids) => db.call(who, 'PATCH', `skill_nodes?id=eq.${node}`, { prerequisite_ids: ids });

before(() => db.startAll());
after(() => db.stop());

test('kỹ năng tiên quyết: phải có thật, không tạo vòng; khách đọc được, không sửa được', async () => {
  ok(await need('teacher', 'N2', ['N1']));
  ok(await need('teacher', 'N3', ['N2']));
  fails(await need('teacher', 'N1', ['N3']), 'prerequisite_cycle');
  fails(await need('teacher', 'N1', ['N1']), 'prerequisite_cycle');
  fails(await need('teacher', 'N1', ['KHONG-CO']), 'unknown_prerequisite');
  for (const who of ['an', 'anon']) await need(who, 'N3', []); // RLS không cho đổi dòng nào, kiểm tra bên dưới
  assert.deepEqual((await db.call('anon', 'GET', 'skill_nodes?select=id,prerequisite_ids&order=id')).body.map((n) => n.prerequisite_ids), [[], ['N1'], ['N2']]);
});

test('lịch ôn FSRS: lưu theo con của mình, giá trị vô lý bị từ chối, dòng kiểu cũ vẫn ghi được', async () => {
  db.sql(`insert into students (id, household_id, display_name, grade) values ('${id(11)}','${AN}','Na',4),('${id(12)}','${BINH}','Bi',4)`);
  ok(await db.call('an', 'POST', 'wrong_items', { student_id: id(11), question_id: 'q1' }));
  ok(await db.call('an', 'PATCH', 'wrong_items?question_id=eq.q1', { fsrs_state: 2, stability: 3.17, difficulty: 5.3, scheduled_days: 3, reps: 1, last_review_at: '2026-12-30T00:00:00Z' }));
  assert.equal(db.sql('select fsrs_state, stability, reps from wrong_items'), '2|3.17|1');
  assert.equal((await db.call('an', 'PATCH', 'wrong_items?question_id=eq.q1', { fsrs_state: 9 })).status, 400);
  assert.equal((await db.call('an', 'PATCH', 'wrong_items?question_id=eq.q1', { difficulty: 11 })).status, 400);
  denied(await db.call('an', 'POST', 'wrong_items', { student_id: id(12), question_id: 'q1' }));
  assert.deepEqual((await db.call('binh', 'GET', 'wrong_items?select=id')).body, []);
});

test('duyệt hai cấp như #admin đang làm, nhật ký tự ghi ai đổi gì', async () => {
  db.sql("update questions set qa_status = 'draft' where id = 'q2'; delete from question_reviews");
  const status = (who, qa_status) => db.call(who, 'PATCH', 'questions?id=eq.q2', { qa_status });
  ok(await status('teacher', 'teacher_reviewed'));
  denied(await status('teacher', 'approved'));
  ok(await status('admin', 'approved'));
  ok(await db.call('admin', 'PATCH', 'questions?id=eq.q2', { stem_vi: 'sửa chữ' })); // không đổi trạng thái thì không ghi
  assert.deepEqual((await db.call('teacher', 'GET', 'question_reviews?select=actor_id,from_value,to_value&order=id')).body, [
    { actor_id: TEACHER, from_value: 'draft', to_value: 'teacher_reviewed' },
    { actor_id: ADMIN, from_value: 'teacher_reviewed', to_value: 'approved' },
  ]);
});

test('góp ý: nhân sự ghi bằng tên mình; không giả nhật ký, không sửa, không xóa', async () => {
  const note = (who, over) => db.call(who, 'POST', 'question_reviews', { question_id: 'q2', actor_id: TEACHER, action: 'comment', note: 'Hình mờ', ...over });
  ok(await note('teacher'));
  denied(await note('teacher', { actor_id: ADMIN }));
  denied(await note('teacher', { action: 'status' }));
  denied(await note('an', { actor_id: AN }));
  assert.equal((await note('teacher', { note: ' ' })).status, 400);
  denied(await db.call('admin', 'PATCH', 'question_reviews?question_id=eq.q2', { note: 'x' }));
  denied(await db.call('admin', 'DELETE', 'question_reviews?question_id=eq.q2'));
});

test('admin vẫn thêm và xóa câu hỏi như trước', async () => {
  const q = JSON.parse(db.sql("select to_jsonb(q) - 'exam_set_id' - 'access_tier' from questions q where id = 'q2'"));
  ok(await db.call('admin', 'POST', 'questions?on_conflict=id', { ...q, id: 'q9' }, 'resolution=merge-duplicates'));
  ok(await db.call('admin', 'DELETE', 'questions?id=eq.q2'));
  assert.equal(db.sql("select count(*) from question_reviews where question_id = 'q2'"), '0');
});
