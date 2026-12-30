import { expect, test } from '@playwright/test';

test.describe('SciBee Academy — E2E Smoke Suite', () => {
  test('1. B2C Home loads cleanly on desktop & mobile with zero internal leaks', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));

    await page.goto('/');
    await expect(page.getByText('SciBee Academy').first()).toBeVisible();

    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toMatch(/Cổ đông/i);
    expect(bodyText).not.toMatch(/\bMRR\b/);
    expect(bodyText).not.toMatch(/90%\s*phụ huynh/i);

    await page.setViewportSize({ width: 390, height: 844 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(2);
    expect(errors).toEqual([]);
  });

  test('2. Full 10-question IKSC exam flow (deselect, glossary modal, submit radar)', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));

    await page.goto('/');
    await page.getByRole('tab', { name: /Thi thử & Luyện đề/i }).click();
    await expect(page.getByRole('heading', { name: /Thư viện bộ đề chính thức/i })).toBeVisible();
    await page.getByRole('button', { name: /Bắt đầu làm bài ngay/i }).click();
    await page.getByRole('button', { name: /Vào làm luôn/i }).click();

    const firstArticle = page.locator('article').first();
    await firstArticle.locator('button').filter({ hasText: /^A/ }).first().click();
    await expect(page.getByText('Đã trả lời: 1/10')).toBeVisible();

    await firstArticle.getByRole('button', { name: 'Bỏ chọn' }).click();
    await expect(page.getByText('Đã trả lời: 0/10')).toBeVisible();

    await firstArticle.locator('button').filter({ hasText: /^A/ }).first().click();
    await page.locator('article').nth(1).locator('button').filter({ hasText: /^B/ }).first().click();

    const glossBtn = page.locator('button.gloss-term').first();
    await glossBtn.click();
    await expect(page.getByRole('button', { name: 'Nghe phát âm' })).toBeVisible();
    await page.getByRole('button', { name: 'Đóng' }).click();

    await page.getByRole('button', { name: /Nộp bài →/i }).click();
    await expect(page.getByRole('button', { name: /In Phiếu Câu Làm Sai/i })).toBeVisible();
    await expect(page.getByRole('img', { name: /Biểu đồ Radar/i })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('3. Interactive Labs: 6 labs across all 5 strands render cleanly', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));

    await page.goto('/');
    await page.getByRole('tab', { name: /6 Lab tương tác/i }).click();
    await expect(page.getByText('6.00 W').first()).toBeVisible();

    await page.getByRole('button', { name: /Bóng B1/i }).click();
    await expect(page.getByText('Hở mạch')).toBeVisible();
    await expect(page.getByText('6.00 W').first()).toBeVisible();

    await page.getByRole('button', { name: /Đòn bẩy/i }).click();
    await expect(page.getByText(/CÂN BẰNG/i)).toBeVisible();

    await page.getByRole('button', { name: /Nhật thực/i }).click();
    await expect(page.getByText(/NHẬT THỰC!/i)).toBeVisible();

    await page.getByRole('button', { name: /Tách hỗn hợp/i }).click();
    await expect(page.getByRole('heading', { name: /Lab Hóa học: Tách hỗn hợp/i })).toBeVisible();

    await page.getByRole('button', { name: /Vòng tuần hoàn Nước/i }).click();
    await expect(page.getByRole('heading', { name: /Lab Trái đất: Vòng tuần hoàn Nước/i })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('4. VPBank VietQR modal displays real beneficiary account and generates 8-digit non-phone order code', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /Giữ suất 249K/i }).click();
    await expect(page.getByText('906288528').first()).toBeVisible();
    await expect(page.getByText(/Hộ kinh doanh sách APP ANBEE/i).first()).toBeVisible();

    const modal = page.locator('div.fixed.inset-0').last();
    await modal.getByPlaceholder(/Nguyễn Thị Hoa/i).fill('Phụ huynh Test');
    await modal.getByPlaceholder(/0912345678/i).fill('0912345678');
    await modal.getByRole('checkbox').first().check();
    await modal.getByRole('button', { name: /Tạo mã VietQR/i }).click();
    await expect(modal.getByText(/SCIBEE \d{8}/).first()).toBeVisible();
    const modalText = await modal.innerText();
    expect(modalText).not.toContain('SCIBEE 345678');
  });

  test('5. Parent Corner PIN unlock shows A4 sheet & #admin cloud link', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('tab', { name: /Góc Ba Mẹ/i }).click();
    await page.getByPlaceholder(/Nhập PIN/i).fill('2027');
    await page.getByRole('button', { name: /Mở khóa Góc Ba Mẹ/i }).click();
    await expect(page.getByRole('button', { name: /In Phiếu A4/i })).toBeVisible();

    await page.getByRole('button', { name: /Cấu hình & Quản trị/i }).click();
    await expect(page.getByRole('link', { name: /Mở Cổng Quản trị/i })).toHaveAttribute('href', '#admin');
  });

  test('6. Admin Portal (#admin) renders Supabase Auth screen pre-filled', async ({ page }) => {
    await page.goto('/#admin');
    await expect(page.getByText('Cổng Quản trị SciBee')).toBeVisible();
    await expect(page.locator('input[type="email"]')).toHaveValue('phuongndfree@gmail.com');
  });

  test('7. Interactive CoursePlayer (4 steps + short-circuit warning) & Privacy Modal', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));

    await page.goto('/');
    await page.getByRole('tab', { name: /Khóa học/i }).click();
    await page.locator('[data-course-id="mach-dien-co-ban"]').getByRole('button', { name: /Vào học miễn phí/i }).click();
    await expect(page.getByRole('heading', { name: /Mạch điện cơ bản/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /1\. Chẩn đoán/i })).toBeVisible();

    await page.getByRole('button', { name: /2\. Lab/i }).click();
    await page.getByRole('button', { name: /Hai đèn song song/i }).click();
    await page.getByRole('button', { name: /Nối tắt đèn 1/i }).click();
    await expect(page.getByText(/Ngắn mạch nguồn!/i)).toBeVisible();

    await page.getByRole('button', { name: /Chính sách dữ liệu cá nhân/i }).click();
    await expect(page.getByRole('dialog', { name: /Chính sách dữ liệu cá nhân/i })).toBeVisible();
    await page.getByRole('button', { name: /Đóng chính sách/i }).click();
    expect(errors).toEqual([]);
  });

  test('8. Exam Hubs (Trang tinh 2): directory filter, 5-block detail, free mock handoff & mobile layout', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));

    await page.goto('/');
    await page.getByRole('tab', { name: /Các Kỳ Thi/i }).click();
    await expect(page.getByRole('heading', { name: /Các Kỳ Thi & Lộ Trình Theo Cấp Độ/i })).toBeVisible();

    await page.getByRole('button', { name: 'Lớp 4–5' }).click();
    await page.getByRole('button', { name: /Xem trang HKISO/i }).click();

    await expect(page.getByRole('heading', { name: /1\. Tổng quan thể lệ/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /2\. Lịch thi/i })).toBeVisible();
    await expect(page.locator('#hub-mock').getByText(/3\. Đề thi thử miễn phí/i)).toBeVisible();
    await expect(page.getByRole('heading', { name: /4\. Các gói luyện thi/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /5\. Sách & App gợi ý/i })).toBeVisible();

    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toMatch(/drive\.google\.com/i);
    expect(bodyText).not.toMatch(/Cổ đông/i);
    expect(bodyText).not.toMatch(/\bMRR\b/);

    await page.setViewportSize({ width: 390, height: 844 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(2);

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.getByRole('button', { name: /Làm đề thi thử miễn phí ngay/i }).click();
    await expect(page.getByRole('button', { name: /Bắt đầu làm bài ngay/i })).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('9. Photosynthesis 4-step course (F-11-Pilot): Lab stomata control & mobile layout', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));

    await page.goto('/');
    await page.getByRole('tab', { name: /Khóa học/i }).click();
    await page.locator('[data-course-id="quang-hop-thoat-hoi-nuoc"]').getByRole('button', { name: /Vào học miễn phí/i }).click();
    await expect(page.getByRole('heading', { name: /Quang hợp & Thoát hơi nước/i })).toBeVisible();

    await page.getByRole('button', { name: /2\. Lab/i }).click();
    await expect(page.getByText(/Quang hợp & thoát hơi nước ổn định/i)).toBeVisible();
    await page.getByRole('button', { name: /Đóng khí khổng/i }).click();
    await expect(page.getByText(/Khí khổng đóng — Nghẽn trao đổi khí/i)).toBeVisible();

    await page.setViewportSize({ width: 390, height: 844 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(2);
    expect(errors).toEqual([]);
  });

  test('10. Lever 4-step course (F-11-B1): balanced preset, slider tilt change & mobile layout', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));

    await page.goto('/');
    await page.getByRole('tab', { name: /Khóa học/i }).click();
    await page.locator('[data-course-id="luc-don-bay-archimedes"]').getByRole('button', { name: /Vào học miễn phí/i }).click();
    await expect(page.getByRole('heading', { name: /Lực & Đòn bẩy Archimedes/i })).toBeVisible();

    await page.getByRole('button', { name: /2\. Lab/i }).click();
    await expect(page.getByText('CÂN BẰNG', { exact: true })).toBeVisible();

    await page.getByLabel(/Khối lượng m1/i).fill('40');
    await page.getByLabel(/Khối lượng m1/i).dispatchEvent('input');
    await expect(page.getByText('NGHIÊNG TRÁI')).toBeVisible();

    await page.setViewportSize({ width: 390, height: 844 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(2);
    expect(errors).toEqual([]);
  });

  test('11. Sponsor Blitz: 6 courses visible, Separation Lab magnet success, Topic Practice + HKISO rule', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));

    await page.goto('/');
    await page.getByRole('tab', { name: /Khóa học/i }).click();
    await expect(page.locator('[data-course-id]')).toHaveCount(6);

    await page.locator('[data-course-id="hon-hop-hoa-tan-tach-chat"]').getByRole('button', { name: /Vào học miễn phí/i }).click();
    await page.getByRole('button', { name: /2\. Lab/i }).click();
    await page.getByRole('button', { name: /Mạt sắt \+ Cát/i }).click();
    await page.getByRole('button', { name: /Nam châm/i }).click();
    await expect(page.getByText(/Tách thành công \(100%\)/i)).toBeVisible();

    await page.getByRole('tab', { name: /Thi thử & Luyện đề/i }).click();
    await page.getByRole('button', { name: /Luyện tập theo từng Trụ cột/i }).click();
    await page.getByRole('button', { name: 'Hóa học', exact: true }).click();
    await page.getByRole('button', { name: /Luật HKISO/i }).click();
    await page.getByRole('button', { name: /Bắt đầu làm bài ngay/i }).click();
    await page.getByRole('button', { name: /Vào làm luôn/i }).click();
    await expect(page.getByText(/Bài tập chuyên đề/i)).toBeVisible();

    await page.setViewportSize({ width: 390, height: 844 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(2);
    expect(errors).toEqual([]);
  });
});
