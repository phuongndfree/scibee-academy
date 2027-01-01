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

  test('3. Interactive Labs: 8 labs across all 5 strands render cleanly', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));

    await page.goto('/');
    await page.getByRole('tab', { name: /8 Lab tương tác/i }).click();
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

    await page.getByRole('button', { name: /Quang học/i }).click();
    await expect(page.getByRole('heading', { name: /Lab Quang học/i })).toBeVisible();

    await page.getByRole('button', { name: /Tim & Phổi/i }).click();
    await expect(page.getByRole('heading', { name: /Lab Sinh học: Tim & Phổi/i })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('4. VPBank VietQR modal displays real beneficiary account', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /Giữ suất 249K/i }).click();
    await expect(page.getByText('906288528').first()).toBeVisible();
    await expect(page.getByText(/Hộ kinh doanh sách APP ANBEE/i).first()).toBeVisible();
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

  test('11. Sponsor Blitz: 8 courses visible, Separation Lab magnet success, Topic Practice + HKISO rule', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));

    await page.goto('/');
    await page.getByRole('tab', { name: /Khóa học/i }).click();
    await expect(page.locator('[data-course-id]')).toHaveCount(8);
    await expect(page.locator('[data-course-id="anh-sang-phan-xa-khuc-xa"]')).toBeVisible();
    await expect(page.locator('[data-course-id="he-tuan-hoan-ho-hap-nguoi"]')).toBeVisible();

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

  test('12. Original English exam & specialist keyword highlight toggle (F-17)', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));

    await page.goto('/');
    await expect(page.getByRole('button', { name: /Từ chuyên ngành: BẬT/i })).toBeVisible();

    await page.getByRole('tab', { name: /Thi thử & Luyện đề/i }).click();
    await page.getByRole('button', { name: /Bắt đầu làm bài ngay/i }).click();
    await page.getByRole('button', { name: /Vào làm luôn/i }).click();

    await expect(page.locator('.gloss-term').first()).toBeVisible();
    await page.locator('.gloss-term').first().click();
    await expect(page.getByRole('button', { name: 'Nghe phát âm' })).toBeVisible();
    await page.getByRole('button', { name: 'Đóng' }).click();

    await page.getByRole('button', { name: /KEYWORD: BẬT/i }).click();
    await expect(page.getByRole('button', { name: /KEYWORD: TẮT/i })).toBeVisible();
    await expect(page.locator('.gloss-term')).toHaveCount(0);

    await page.getByRole('button', { name: /KEYWORD: TẮT/i }).click();
    await expect(page.locator('.gloss-term').first()).toBeVisible();

    await page.setViewportSize({ width: 390, height: 844 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(2);
    expect(errors).toEqual([]);
  });

  test('13. Option glossary click does not pick answer, wrong answer flows to A4 sheet, and draft/paid rows never leak', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));

    let interceptedSupabase = false;
    await page.route('**/rest/v1/questions*', async (route) => {
      interceptedSupabase = true;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            id: 'LIVE-G45-01',
            skill_node_id: 'PHY-MAT-01',
            grade: 4,
            strand: 'physics',
            level: 'L1',
            curriculum_tags: ['HKISO', 'IKSC'],
            lab_id: null,
            stem_en: 'Which property allows aluminium foil to bend without snapping?',
            stem_vi: 'Tính chất nào giúp lá nhôm uốn cong không gãy?',
            options_json: [
              { key: 'A', en: 'Brittle', vi: 'Giòn' },
              { key: 'B', en: 'Malleable', vi: 'Dễ dát mỏng' },
              { key: 'C', en: 'Magnetic', vi: 'Từ tính' },
              { key: 'D', en: 'Soluble', vi: 'Hòa tan' },
            ],
            correct_key: 'B',
            distractors_json: { A: 'Sai — giòn dễ vỡ.', B: 'Đúng — dễ dát mỏng.', C: 'Sai.', D: 'Sai.' },
            vocab_keys: ['malleable', 'brittle'],
            socratic_json: ['Think about rolling foil.'],
            audit_source: 'SciBee QA Test',
            svg_markup: null,
            qa_status: 'approved',
            access_tier: 'free',
            question_origin: 'past_paper',
            usage_type: 'exam',
            source_file: 'iksc_test.pdf',
          },
          {
            id: 'LIVE-G23-01',
            skill_node_id: 'BIO-G23-01',
            grade: 2,
            strand: 'biology',
            level: 'L1',
            curriculum_tags: ['IKSC'],
            lab_id: null,
            stem_en: 'Grade 2 approved plant root question.',
            stem_vi: 'Câu hỏi rễ cây lớp 2.',
            options_json: [
              { key: 'A', en: 'Root', vi: 'Rễ' },
              { key: 'B', en: 'Leaf', vi: 'Lá' },
              { key: 'C', en: 'Flower', vi: 'Hoa' },
              { key: 'D', en: 'Seed', vi: 'Hạt' },
            ],
            correct_key: 'A',
            distractors_json: { A: 'Đúng.', B: 'Sai.', C: 'Sai.', D: 'Sai.' },
            vocab_keys: [],
            socratic_json: ['Look underground.'],
            audit_source: 'SciBee QA Test',
            svg_markup: null,
            qa_status: 'approved',
            access_tier: 'free',
            question_origin: 'original',
            usage_type: 'both',
            source_file: 'g23_test.csv',
          },
          {
            id: 'LEAK-DRAFT',
            skill_node_id: 'PHY-00',
            grade: 4,
            strand: 'physics',
            level: 'L1',
            curriculum_tags: ['HKISO'],
            lab_id: null,
            stem_en: 'SECRET_DRAFT_SHOULD_NEVER_RENDER',
            stem_vi: 'Nháp',
            options_json: [
              { key: 'A', en: 'One', vi: '' },
              { key: 'B', en: 'Two', vi: '' },
              { key: 'C', en: 'Three', vi: '' },
              { key: 'D', en: 'Four', vi: '' },
            ],
            correct_key: 'A',
            distractors_json: { A: '', B: '', C: '', D: '' },
            vocab_keys: [],
            socratic_json: [],
            audit_source: '',
            svg_markup: null,
            qa_status: 'draft',
            access_tier: 'free',
          },
          {
            id: 'LEAK-PAID',
            skill_node_id: 'PHY-00',
            grade: 4,
            strand: 'physics',
            level: 'L1',
            curriculum_tags: ['HKISO'],
            lab_id: null,
            stem_en: 'SECRET_PAID_SHOULD_NEVER_RENDER',
            stem_vi: 'Trả phí',
            options_json: [
              { key: 'A', en: 'One', vi: '' },
              { key: 'B', en: 'Two', vi: '' },
              { key: 'C', en: 'Three', vi: '' },
              { key: 'D', en: 'Four', vi: '' },
            ],
            correct_key: 'A',
            distractors_json: { A: '', B: '', C: '', D: '' },
            vocab_keys: [],
            socratic_json: [],
            audit_source: '',
            svg_markup: null,
            qa_status: 'approved',
            access_tier: 'paid',
          },
        ]),
      });
    });
    await page.route('**/rest/v1/glossary_terms*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          { term: 'malleable', ipa: '/ˈmæl.i.ə.bəl/', vi: 'dễ dát mỏng', strand: 'Vật lý', explain_vi: 'Có thể uốn hoặc dát mỏng không gãy.', example_vi: 'Aluminium foil is malleable.' },
          { term: 'brittle', ipa: '/ˈbrɪt.əl/', vi: 'giòn', strand: 'Vật lý', explain_vi: 'Dễ nứt vỡ khi uốn.', example_vi: 'Glass is brittle.' },
        ]),
      });
    });

    await page.goto('/');
    await page.getByRole('tab', { name: /Thi thử & Luyện đề/i }).click();
    await expect(page.getByRole('button', { name: /^Khối 4 \(/ })).toBeVisible();
    await page.getByRole('button', { name: /Bắt đầu làm bài ngay/i }).click();
    await page.getByRole('button', { name: /Vào làm luôn/i }).click();

    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toContain('SECRET_DRAFT_SHOULD_NEVER_RENDER');
    expect(bodyText).not.toContain('SECRET_PAID_SHOULD_NEVER_RENDER');

    if (interceptedSupabase) {
      await expect(page.getByText(/aluminium foil/i)).toBeVisible();
      // Clicking glossary term inside option B must open modal WITHOUT selecting option B
      await page.locator('article').first().locator('button span.gloss-term').first().click();
      await expect(page.getByRole('button', { name: 'Nghe phát âm' })).toBeVisible();
      await page.getByRole('button', { name: 'Đóng' }).click();
      await expect(page.getByText('Đã trả lời: 0/1')).toBeVisible();

      // Answer wrongly (A), submit, and confirm question lands on A4 Wrong Answer Sheet
      await page.locator('article').first().locator('button').filter({ hasText: /^A/ }).first().click();
      await page.getByRole('button', { name: /Nộp bài →/i }).click();
      await page.getByRole('button', { name: /In Phiếu Câu Làm Sai/i }).click();
      await page.getByPlaceholder(/Nhập PIN/i).fill('2027');
      await page.getByRole('button', { name: /Mở khóa Góc Ba Mẹ/i }).click();
      await expect(page.getByText(/aluminium foil/i)).toBeVisible();

      // Verify Grade 2 filter isolates LIVE-G23-01
      await page.getByRole('tab', { name: /Thi thử & Luyện đề/i }).click();
      await page.getByRole('button', { name: /^Khối 2 \(/ }).click();
      await page.getByRole('button', { name: /Bắt đầu làm bài ngay/i }).click();
      await page.getByRole('button', { name: /Vào làm luôn/i }).click();
      await expect(page.getByText(/Grade 2 approved plant root question/i)).toBeVisible();
    } else {
      // Fallback catalog mode (e.g., CI without VITE_SUPABASE_URL)
      const optionGloss = page.locator('article button span.gloss-term');
      if ((await optionGloss.count()) > 0) {
        await optionGloss.first().click();
        await expect(page.getByRole('button', { name: 'Nghe phát âm' })).toBeVisible();
        await page.getByRole('button', { name: 'Đóng' }).click();
        await expect(page.getByText(/Đã trả lời: 0\//)).toBeVisible();
      }
      await page.locator('article').first().locator('button').filter({ hasText: /^A/ }).first().click();
      await page.getByRole('button', { name: /Nộp bài →/i }).click();
      await expect(page.getByRole('button', { name: /In Phiếu Câu Làm Sai/i })).toBeVisible();
    }

    expect(errors).toEqual([]);
  });

  test('14. F-15 purchase-learning flow: random 8-digit order code, HKISO purchased exam set scoring, draft reload & A4 sheet', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));

    let interceptedRpc = false;
    await page.route('**/rest/v1/orders*', async (route) => {
      await route.fulfill({ status: 201, contentType: 'application/json', body: '{}' });
    });
    await page.route('**/rest/v1/rpc/list_exam_sets*', async (route) => {
      interceptedRpc = true;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            id: 'set-hkiso-1',
            name: 'HKISO Mini Set',
            certification_id: 'hkiso',
            certification: 'HKISO',
            grade_from: 4,
            grade_to: 5,
            access_tier: 'paid',
            duration_minutes: 30,
            question_count: 2,
            unlocked: true,
          },
        ]),
      });
    });
    await page.route('**/rest/v1/rpc/get_exam_set*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          questions: [
            {
              id: 'PAID-HK-1',
              skill_node_id: 'PHY-MAT-1',
              grade: 4,
              strand: 'physics',
              level: 'L1',
              curriculum_tags: ['HKISO'],
              lab_id: null,
              stem_en: 'Paid HKISO conductor test question?',
              stem_vi: 'Câu hỏi trả phí HKISO về chất dẫn điện?',
              options_json: [
                { key: 'A', en: 'Copper', vi: 'Đồng' },
                { key: 'B', en: 'Rubber', vi: 'Cao su' },
                { key: 'C', en: 'Wood', vi: 'Gỗ' },
                { key: 'D', en: 'Glass', vi: 'Thủy tinh' },
              ],
              correct_key: 'A',
              distractors_json: { A: 'Đúng — đồng dẫn điện.', B: 'Sai.', C: 'Sai.', D: 'Sai.' },
              vocab_keys: [],
              socratic_json: ['Think about wires.'],
              audit_source: 'Paid Test Set',
              svg_markup: null,
            },
            {
              id: 'PAID-HK-2',
              skill_node_id: 'BIO-PL-1',
              grade: 4,
              strand: 'biology',
              level: 'L1',
              curriculum_tags: ['HKISO'],
              lab_id: null,
              stem_en: 'Paid HKISO leaf gas test question?',
              stem_vi: 'Câu hỏi trả phí HKISO về lá cây?',
              options_json: [
                { key: 'A', en: 'Oxygen', vi: 'Oxy' },
                { key: 'B', en: 'Carbon dioxide', vi: 'CO2' },
                { key: 'C', en: 'Salt', vi: 'Muối' },
                { key: 'D', en: 'Sand', vi: 'Cát' },
              ],
              correct_key: 'B',
              distractors_json: { A: 'Sai.', B: 'Đúng — CO2.', C: 'Sai.', D: 'Sai.' },
              vocab_keys: [],
              socratic_json: ['Think about intake gas.'],
              audit_source: 'Paid Test Set',
              svg_markup: null,
            },
          ],
          glossary: [],
        }),
      });
    });

    // 1. Verify VietQR creates 8-digit random order code (not last 6 digits of phone 123456)
    await page.goto('/');
    await page.getByRole('button', { name: /Giữ suất 249K/i }).click();
    const qrForm = page.locator('form').filter({ has: page.getByPlaceholder('VD: 0912345678') });
    await qrForm.getByPlaceholder('VD: Nguyễn Thị Hoa').fill('Phụ huynh Test');
    await qrForm.getByPlaceholder('VD: 0912345678').fill('0900123456');
    await qrForm.getByRole('checkbox').first().check();
    await qrForm.locator('button[type=submit]').click();
    await expect(page.getByText(/SCIBEE \d{8}/).first()).toBeVisible();
    const modalText = await page.locator('body').innerText();
    expect(modalText).not.toContain('SCIBEE 123456');
    await page.getByRole('button', { name: 'Đóng' }).first().click();

    // 2. Verify PurchasedExamSetsPanel & HKISO (+2/-1) + reload persistence + history + A4 wrong sheet
    await page.getByRole('tab', { name: /Thi thử & Luyện đề/i }).click();
    await expect(page.getByRole('heading', { name: /Thư viện bộ đề Olympic chính thức/i })).toBeVisible();

    if (interceptedRpc) {
      await page.getByRole('button', { name: /Vào làm bộ đề →/i }).click();
      await page.getByRole('button', { name: /Vào làm luôn/i }).click();
      await expect(page.getByText(/Đúng \+2 · Bỏ trống 0 · Sai −1/).first()).toBeVisible();

      // Answer Q1 correctly (A) and Q2 wrongly (A)
      await page.locator('article').nth(0).locator('button').filter({ hasText: /^A/ }).first().click();
      await page.locator('article').nth(1).locator('button').filter({ hasText: /^A/ }).first().click();
      await expect(page.getByText('Đã trả lời: 2/2')).toBeVisible();

      // Reload must preserve draft (F15-Error B2)
      await page.reload();
      await page.getByRole('tab', { name: /Thi thử & Luyện đề/i }).click();
      await page.getByRole('button', { name: /Làm tiếp bài dở/i }).click();
      await expect(page.getByText('Đã trả lời: 2/2')).toBeVisible();

      // Submit: HKISO (+2 - 1 = 1 / 4)
      await page.getByRole('button', { name: /Nộp bài →/i }).click();
      await expect(page.getByText('1 / 4 điểm')).toBeVisible();

      // Parent corner: A4 wrong sheet includes PAID-HK-2 (B3) and history shows exact name & count (B4)
      await page.getByRole('button', { name: /In Phiếu Câu Làm Sai/i }).click();
      await page.getByPlaceholder(/Nhập PIN/i).fill('2027');
      await page.getByRole('button', { name: /Mở khóa Góc Ba Mẹ/i }).click();
      await expect(page.getByText(/Paid HKISO leaf gas test question/i)).toBeVisible();
      await page.getByRole('button', { name: /Lịch sử & Báo lỗi/i }).click();
      await expect(page.getByText(/HKISO Mini Set \(2 câu\)/i)).toBeVisible();
    }

    expect(errors).toEqual([]);
  });

  test('15. F-19: Quick Diagnostic 6Q (3 tiers + ANBEE books), Glossary Notebook (flashcard), SIMSO hub & Footer legal modal', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));

    await page.goto('/');
    await page.getByRole('button', { name: /Test nhanh 5 phút/i }).first().click();
    await expect(page.getByRole('heading', { name: /Chẩn đoán nhanh năng lực Khoa học Quốc tế/i })).toBeVisible();

    await page.getByRole('button', { name: /^Khối 4–5/ }).click();
    await page.getByRole('button', { name: /Bắt đầu Test nhanh 6 câu/i }).click();

    // Verify glossary highlight modal works inside diagnostic if highlighted term present
    const firstGloss = page.locator('article button.gloss-term').first();
    if ((await firstGloss.count()) > 0) {
      await firstGloss.click();
      await expect(page.getByRole('button', { name: 'Nghe phát âm' })).toBeVisible();
      await page.getByRole('button', { name: 'Đóng' }).click();
    }

    // Answer all 6 questions by clicking the option answer text directly (must NOT pop glossary)
    for (let i = 0; i < 6; i++) {
      await page.locator('article button[data-option-key="A"] span.block').click();
      if (i < 5) {
        await page.getByRole('button', { name: /Câu tiếp theo/i }).click();
      } else {
        await page.getByRole('button', { name: /Xem kết quả chẩn đoán/i }).click();
      }
    }

    await expect(page.getByText(/Kết quả chẩn đoán nhanh/i)).toBeVisible();
    await expect(page.getByText(/ANBEE Books/i).first()).toBeVisible();

    // Glossary Notebook: search, bookmark, flashcard flip
    await page.getByRole('tab', { name: /Sổ từ vựng/i }).click();
    await expect(page.getByRole('heading', { name: /Sổ từ vựng Khoa học/i })).toBeVisible();
    await page.getByPlaceholder(/Tìm từ tiếng Anh/i).fill('photo');
    await expect(page.locator('article').first()).toBeVisible();
    await page.getByPlaceholder(/Tìm từ tiếng Anh/i).fill('');
    await page.locator('article button[aria-label^="Lưu "]').first().click();
    await page.getByRole('button', { name: /Thẻ Flashcard/i }).click();
    await page.getByRole('button', { name: /Lật thẻ xem nghĩa/i }).click();
    await expect(page.getByRole('button', { name: /Ẩn nghĩa/i })).toBeVisible();

    // SIMSO Exam Hub (9th hub)
    await page.getByRole('tab', { name: /Các Kỳ Thi/i }).click();
    await expect(page.getByRole('button', { name: /Xem trang SIMSO/i })).toBeVisible();
    await page.getByRole('button', { name: /Xem trang SIMSO/i }).click();
    await expect(page.getByRole('heading', { name: /1\. Tổng quan thể lệ/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /5\. Sách & App gợi ý/i })).toBeVisible();

    // Footer copyright disclaimer, NO public Admin link & PolicyModal
    const footerText = await page.locator('footer').innerText();
    expect(footerText).toMatch(/không liên kết chính thức/i);
    expect(footerText).not.toMatch(/Quản trị/i);
    await page.locator('footer').getByRole('button', { name: /Chính sách hoàn tiền/i }).click();
    await expect(page.getByRole('dialog', { name: /Chính sách hoàn tiền/i })).toBeVisible();
    await page.getByRole('button', { name: /Đã hiểu/i }).click();

    // VietQR modal clarifies Free vs 249K (365 ngày) & has no confusing "phiếu bình chọn"
    await page.getByRole('button', { name: /Giữ suất 249K/i }).click();
    await expect(page.getByText(/365 ngày/i).first()).toBeVisible();
    expect(await page.locator('body').innerText()).not.toMatch(/phiếu bình chọn/i);
    await page.getByRole('button', { name: 'Đóng' }).first().click();

    // Mobile horizontal overflow check on SIMSO detail page
    await page.setViewportSize({ width: 390, height: 844 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(2);
    expect(errors).toEqual([]);
  });

  test('18. F-18 Paper Exam: A4 print view with bubble sheet, grade answer string with 4 rules & flow to A4 wrong sheet', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));

    await page.goto('/');
    await page.getByRole('tab', { name: /Đề giấy A4/i }).click();
    await expect(page.getByRole('heading', { name: /In Đề Giấy A4 & Chấm Đề Giấy/i })).toBeVisible();
    await expect(page.getByText(/Phiếu tô đáp án/i)).toBeVisible();
    await page.getByRole('button', { name: /^hkiso$/i }).click();
    const printedCode = ((await page.getByText(/^Mã đề: /).textContent()) ?? '').replace('Mã đề: ', '');
    expect(printedCode).toMatch(/^K45-Q10-HK-[0-9A-F]{8}$/);
    await page.getByRole('button', { name: /^iksc$/i }).click();

    // Switch to Grader mode, enter a 10-question answer string, grade with HKISO rule
    await page.getByRole('button', { name: /2\. Chấm Đề Giấy/i }).click();
    const gradeButton = page.getByRole('button', { name: /Chấm điểm & Lưu Phiếu câu sai A4/i });
    const savedCount = () =>
      page.evaluate(() => JSON.parse(localStorage.getItem('scibee_attempts_v1') || '[]').length);
    await expect(gradeButton).toBeDisabled(); // blank sheet

    // A code from a paper the bank no longer yields blocks grading; the printed one restores its rule
    await page.locator('#paper-code-input').fill('K45-Q10-HK-00000000');
    await page.locator('#paper-answer-input').fill('ABCDA');
    await expect(page.getByRole('alert')).toContainText(/không khớp/i);
    await expect(gradeButton).toBeDisabled();
    await page.locator('#paper-code-input').fill(printedCode);
    await expect(page.getByText(/Khớp với tờ đề đã in/i)).toBeVisible();

    await page.locator('#paper-answer-input').fill('1A 2B C D');
    await expect(page.getByText(/Không đọc được: C, D/)).toBeVisible();
    await expect(gradeButton).toBeDisabled();
    await page.locator('#paper-answer-input').fill('A B C D A - C D A B');
    await expect(page.getByText('Đã chọn: 9/10')).toBeVisible();
    await expect(page.getByText('Bỏ trống: 1')).toBeVisible();
    await gradeButton.click();
    await expect(page.getByText(/Đã chấm xong & lưu vào lịch sử Góc Ba Mẹ/i)).toBeVisible();
    await expect(gradeButton).toBeDisabled(); // no duplicate attempt
    expect(await savedCount()).toBe(1);

    // Another paper must not keep the previous result on screen
    await page.locator('#paper-code-input').fill('');
    await page.getByRole('button', { name: 'Chuyên đề', exact: true }).click();
    await expect(page.getByText(/Đã chấm xong & lưu/i)).toHaveCount(0);
    await page.getByRole('button', { name: '10 câu', exact: true }).click();
    await page.locator('#paper-answer-input').fill('A B C D A - C D A B');
    await gradeButton.click();

    // Jump straight to Parent Corner A4 sheet & check mobile overflow
    await page.getByRole('button', { name: /Mở Phiếu câu sai A4/i }).click();
    await page.getByRole('button', { name: /Mở nhanh bằng PIN/i }).click();
    await expect(page.getByText(/Tự động gom câu sai từ lần thi gần nhất/i)).toBeVisible();

    await page.getByRole('tab', { name: /Đề giấy A4/i }).click();
    await page.setViewportSize({ width: 390, height: 844 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(2);
    expect(errors).toEqual([]);
  });
});
