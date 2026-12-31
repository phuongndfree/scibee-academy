// Chạy với database local thật, bỏ qua trên CI. Cách chạy: xem supabase/local/README.md
import { execFileSync } from 'node:child_process';
import { expect, test, type Page } from '@playwright/test';

test.skip(!process.env.E2E_LOCAL, 'Cần database local (E2E_LOCAL=1)');
test.describe.configure({ mode: 'serial' });
test.use({ actionTimeout: 5000 });

const run = Date.now().toString().slice(-6);
const PARENT = `me-${run}@example.com`;
const ADMIN = `admin-${run}@example.com`;
const PASS = 'mat-khau-thu-1';
const SET = `Đề ${run}`;
const node = (...args: string[]) => execFileSync('node', ['supabase/local/db.mjs', ...args], { encoding: 'utf8' });
const sql = (q: string) =>
  execFileSync('docker', ['compose', '-f', 'supabase/local/compose.yaml', 'exec', '-T', 'db', 'psql', '-U', 'postgres', '-qAt', '-v', 'ON_ERROR_STOP=1', '-c', q], { encoding: 'utf8' }).trim();

async function openFamily(page: Page) {
  await page.getByRole('tab', { name: /Góc Ba Mẹ/i }).click();
  await page.getByRole('button', { name: /Mở nhanh bằng PIN/i }).click();
  await page.getByRole('button', { name: /Tài khoản & Con/i }).click();
}
async function login(page: Page) {
  await page.goto('/');
  await openFamily(page);
  await page.getByLabel('Email').fill(PARENT);
  await page.getByLabel('Mật khẩu').fill(PASS);
  await page.getByRole('button', { name: 'Vào tài khoản' }).click();
  await expect(page.getByRole('heading', { name: 'Hồ sơ con' })).toBeVisible();
}

test('phụ huynh: đăng ký, hai con, bài làm lưu đúng con, đơn mua tự mở gói', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await openFamily(page);
  await page.getByRole('button', { name: 'Tạo tài khoản', exact: true }).click();
  await page.getByLabel('Họ tên bố / mẹ').fill('Mẹ Thử');
  await page.getByLabel(/Số Zalo/).fill('0912 345 678');
  await page.getByLabel('Email').fill(PARENT);
  await page.getByLabel('Mật khẩu').fill(PASS);
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Tạo tài khoản gia đình' }).click();

  await page.getByLabel('Tên gọi của con').fill('Na');
  await page.getByRole('button', { name: 'Thêm con', exact: true }).click();
  await expect(page.getByText('Đang học')).toBeVisible();
  await page.getByRole('button', { name: '+ Thêm con' }).click();
  await page.getByLabel('Tên gọi của con').fill('Bi');
  await page.getByRole('button', { name: 'Thêm con', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Chọn Bi' })).toBeVisible();
  expect(sql(`select p.full_name, p.zalo_phone, p.role, p.consent_at is not null from profiles p join auth.users u on u.id = p.id where u.email = '${PARENT}'`)).toBe('Mẹ Thử|0912345678|household|t');

  await page.getByRole('tab', { name: /Thi thử & Luyện đề/i }).click();
  await page.getByRole('button', { name: /Bắt đầu làm bài ngay/i }).click();
  await page.getByRole('button', { name: /Vào làm luôn/i }).click();
  await page.getByRole('button', { name: /Nộp bài →/i }).click();
  await expect(page.getByRole('img', { name: /Biểu đồ Radar/i })).toBeVisible();
  await expect.poll(() => sql(`select s.display_name from exam_attempts a join students s on s.id = a.student_id join auth.users u on u.id = a.household_id where u.email = '${PARENT}'`)).toBe('Na');

  await page.getByRole('button', { name: /Giữ suất 249K/i }).click();
  const qrModal = page.locator('div.fixed.inset-0').last();
  await qrModal.getByPlaceholder('VD: Nguyễn Thị Hoa').fill('Mẹ Thử');
  await qrModal.getByPlaceholder('VD: 0912345678').fill(`0900${run}`);
  await qrModal.getByRole('checkbox', { name: /Tôi là bố\/mẹ/i }).check();
  await qrModal.locator('form button[type=submit]').click();
  let orderCode = '';
  await expect
    .poll(() => {
      orderCode = sql(
        `select o.order_code from orders o join auth.users u on u.id = o.household_id where u.email = '${PARENT}' and o.zalo_phone = '0900${run}' order by o.created_at desc limit 1`
      );
      return /^SCIBEE \d{8}$/.test(orderCode);
    })
    .toBe(true);
  sql(`update orders set status = 'activated' where order_code = '${orderCode}'`); // như webhook báo tiền về

  // Kiểm tra A1: trả lời 1 câu trong Khóa học ghi được 1 dòng vào course_results theo hồ sơ con Na
  await qrModal.getByRole('button', { name: /Đóng/i }).first().click().catch(() => page.keyboard.press('Escape'));
  await page.getByRole('tab', { name: /Khóa học/i }).click();
  await page.locator('[data-course-id="mach-dien-co-ban"]').getByRole('button', { name: /Vào học miễn phí/i }).click();
  await page.locator('article .grid button').first().click();
  await expect.poll(() => sql(`select count(*) from course_results cr join students s on s.id = cr.student_id join auth.users u on u.id = s.household_id where u.email = '${PARENT}'`)).toBe('1');
  await expect(page.getByText('Đã đồng bộ tiến độ theo hồ sơ con: Na')).toBeVisible();

  await page.goto('/');
  await openFamily(page);
  await expect(page.getByText(/Đang dùng · còn 365 ngày/)).toBeVisible();
  await expect(page.getByText(orderCode)).toBeVisible();
  await expect(page.getByText(/10 câu · IKSC/)).toBeVisible();
  await page.getByRole('button', { name: 'Chọn Bi' }).click();
  await expect(page.getByText('Chưa có bài nào của con đang chọn.')).toBeVisible();
  await expect(page.getByRole('button', { name: /Lịch sử & Báo lỗi \(0\)/ })).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
  await page.getByRole('button', { name: 'Đăng xuất' }).click();
  await expect(page.getByRole('heading', { name: 'Tài khoản gia đình' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('admin: khối thi, bộ đề, gói, thu hồi và cấp tay; phụ huynh thấy ngay', async ({ page }) => {
  sql(`insert into skill_nodes (id, grade, strand, title_en, title_vi) values ('E2E', 4, 'physics', 'x', 'x') on conflict do nothing;
    insert into questions (id, skill_node_id, grade, strand, level, stem_en, stem_vi, options_json, correct_key, distractors_json) values ('e2e-${run}', 'E2E', 4, 'physics', 'L1', 'x', 'x', '[]', 'A', '{}')`);
  await page.goto('/#admin');
  await page.getByRole('button', { name: 'Tạo MK lần đầu' }).click();
  await page.locator('input[type=email]').fill(ADMIN);
  await page.locator('input[type=password]').fill(PASS);
  await page.getByRole('button', { name: 'Tạo tài khoản Admin' }).click();
  await expect(page.getByText(/không nằm trong danh sách nhân sự/)).toBeVisible();
  node('admin', ADMIN);
  await page.reload();
  await page.getByRole('button', { name: /Gói học & Bộ đề/ }).click();

  await page.getByRole('button', { name: 'Khối thi & bộ đề' }).click();
  if (sql("select count(*) from exam_levels where certification_id = 'vanda'") === '0') {
    await page.getByLabel('Kỳ thi').selectOption('vanda');
    await page.getByRole('button', { name: 'Thêm khối thi' }).click();
  }
  await expect(page.getByText('VANDA lớp 4–5').first()).toBeVisible();
  await page.getByLabel('Khối thi của bộ đề').selectOption({ label: 'VANDA lớp 4–5' });
  await page.getByLabel('Tên bộ đề').fill(SET);
  await page.getByRole('button', { name: 'Thêm bộ đề' }).click();
  await expect(page.getByText(`${SET} · Trả phí · 0/0`)).toBeVisible();
  await page.getByLabel('Mã câu hỏi').fill(`e2e-${run}, khong-co`);
  await page.getByLabel('Xếp vào').selectOption({ label: SET });
  await page.getByRole('button', { name: 'Xếp câu' }).click();
  await expect(page.getByText('Không tìm thấy câu: khong-co')).toBeVisible();
  const row = page.locator('div').filter({ hasText: new RegExp(`^${SET} ·`) }).last();
  await row.getByRole('button', { name: 'Mở cho học sinh' }).click();
  await expect(page.getByText(/mọi câu đều đã duyệt/)).toBeVisible();
  sql(`update questions set qa_status = 'approved' where id = 'e2e-${run}'`);
  await row.getByRole('button', { name: 'Mở cho học sinh' }).click();
  await expect(page.getByText(`Đã mở ${SET}`)).toBeVisible();

  await page.getByRole('button', { name: 'Gói bán' }).click();
  await page.getByRole('button', { name: /Sửa G45/ }).click();
  await page.getByRole('checkbox', { name: 'VANDA lớp 4–5' }).check();
  await page.getByRole('button', { name: 'Lưu gói' }).click();
  await expect(page.getByText('Mở: VANDA lớp 4–5')).toBeVisible();

  await page.getByRole('button', { name: 'Gia đình & cấp gói' }).click();
  await page.getByLabel(/Tìm gia đình/).fill(PARENT);
  await page.getByRole('button', { name: 'Tìm', exact: true }).click();
  await page.getByRole('button', { name: new RegExp(PARENT) }).click();
  await expect(page.getByText(/Từ đơn hàng/)).toBeVisible();
  page.on('dialog', (d) => void d.accept());
  await page.getByRole('button', { name: 'Thu hồi' }).click();
  await expect(page.getByText('Đã thu hồi').first()).toBeVisible();
  await page.getByLabel('Ghi chú').fill('Tặng');
  await page.getByRole('button', { name: 'Cấp gói', exact: true }).click();
  await expect(page.getByText('Cấp tay · Tặng')).toBeVisible();
  await page.getByRole('button', { name: 'Đăng xuất' }).click();
  await expect(page.getByText('Cổng Quản trị SciBee')).toBeVisible();

  await login(page);
  await expect(page.getByText(/Đang dùng · còn 365 ngày/)).toBeVisible();
  await expect(page.getByText('Đã ngừng')).toBeVisible();
});
