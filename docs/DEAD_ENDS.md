# DEAD ENDS & BÀI HỌC CẤM KỴ — SciBee Academy

> **Bắt buộc đọc đầu phiên.** Mọi hướng đã thất bại, bị bác bỏ hoặc gây xung đột được ghi lại tại đây để không Agent nào lặp lại.

- `[DEAD-END]` **Một policy RLS dùng chung cho `anon` và `authenticated` có truy vấn bảng phụ mà `anon` không đọc được** — *(từ `chaund-N0`)*: `anon` bị từ chối toàn bộ lần ghi kể cả khi điều kiện `or` phía trước đúng. **Luôn tách policy theo role (`TO anon` / `TO authenticated`).**
- `[DEAD-END]` **Đặt hàm `SECURITY DEFINER` trong schema `public`, hoặc dùng `user_metadata` / `auth.role()` trong RLS** — tạo lỗ hổng gọi RPC công khai hoặc tự nâng quyền. Luôn đặt helper trong schema `private`, `SET search_path = ''`, kiểm tra `auth.uid()`, và `REVOKE ALL FROM public, anon`.
- `[DEAD-END]` **Chạy thẳng 11 migration local của `chaund-N0` (`20261229000100..001100`) lên Supabase Cloud (`gnknstycuylfxrxvuowj`)** — xung đột trực tiếp với `002_admin_and_settings.sql` (`site_settings`, `private.staff_allowlist`, `teacher_qa`). Bắt buộc viết **migration cầu nối `003_learning_and_entitlements.sql`**.
- `[DEAD-END]` **Dùng `DROP POLICY` / `DROP TRIGGER` trong `supabase_mcp.execute_sql` hoặc gửi DDL quá lớn qua `apply_migration`** — bị treo timeout 3 phút. Luôn dùng SQL idempotent không có `DROP` (`DO $$ BEGIN IF NOT EXISTS ... END $$;`) chia thành từng batch ngắn.
- `[DEAD-END]` **Dùng email giả `.invalid` cho tài khoản nhân sự (`admin` / `teacher` / `scientist`)** — nhân sự cần email thật để xác nhận bảo mật, nhận Magic Link và khôi phục mật khẩu (giữ email thật như `phuongndfree@gmail.com`). Chỉ cân nhắc username/PIN đơn giản cho hồ sơ trẻ em (`students`).
- `[DEAD-END]` **Over-engineering bằng Knowledge Graph Embeddings (`TransE`/`RotatE`), NVIDIA NeMo Guardrails, hoặc tự code WebGL 3D cho 100+ chủ đề** — xem [`ADR-001`](./ADR/001-dag-sql-over-kg-embeddings.md), [`ADR-002`](./ADR/002-phet-plus-hero-labs.md), [`ADR-003`](./ADR/003-grounded-edge-fn-over-nemo.md).
- `[DEAD-END]` **Làm việc local nhiều ngày không mở Draft PR / không cập nhật `docs/HANDOFF.md`** — đã dẫn tới việc hai Agent xây song song `#admin` và `/crm`. Luôn mở **Draft PR** ngay khi bắt đầu ticket mới.
