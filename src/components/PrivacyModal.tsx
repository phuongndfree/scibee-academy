import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import type { SiteConfig } from '../types';
import { PRIVACY_VERSION } from '../config/privacy';

// Bản hiển thị của docs/chinh-sach-du-lieu-NHAP.md. Sửa một bên thì sửa cả bên kia và đổi PRIVACY_VERSION.
const UPDATING = <em>(đang cập nhật)</em>;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-1.5">
      <h3 className="text-sm font-extrabold text-[var(--ink)]">{title}</h3>
      {children}
    </section>
  );
}

function List({ items }: { items: ReactNode[] }) {
  return (
    <ul className="list-disc space-y-1 pl-5">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

export function PrivacyModal({ open, config, onClose }: { open: boolean; config: SiteConfig; onClose: () => void }) {
  if (!open) return null;
  const zalo = config.contact.zaloPhone || UPDATING;
  return (
    <div
      className="no-print fixed inset-0 z-[60] flex items-center justify-center bg-black/65 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Chính sách dữ liệu cá nhân"
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6 shadow-2xl space-y-4 text-xs leading-relaxed text-[var(--ink-soft)]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-3">
          <div>
            <h2 className="text-lg font-black text-[var(--ink)]">Chính sách dữ liệu cá nhân</h2>
            <p className="text-[var(--muted)]">Bản tạm thời, đang hoàn thiện · Phiên bản {PRIVACY_VERSION}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng chính sách"
            className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-1.5 text-[var(--muted)] cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <Section title="1. Ai giữ dữ liệu của bạn">
          <p>
            {config.brandName} do <strong>{config.bank.accountNameDisplay}</strong> vận hành. Địa chỉ: {UPDATING}. Mã số: {UPDATING}. Liên hệ về
            dữ liệu: Zalo {zalo}, email {config.contact.email || UPDATING}.
          </p>
        </Section>

        <Section title="2. Chúng tôi thu thập gì và để làm gì">
          <List
            items={[
              <><strong>Nhận tài liệu miễn phí:</strong> tên bố/mẹ, số Zalo, khối lớp của con, mã giới thiệu; để gửi tài liệu và nhắc lịch thi.</>,
              <><strong>Tài khoản phụ huynh:</strong> tên đăng nhập, họ tên, số điện thoại hoặc email, tên gọi và khối lớp của con; để đăng nhập, lưu kết quả học và hỗ trợ.</>,
              <><strong>Đặt mua:</strong> các thông tin trên cùng gói học, số tiền, mã đơn; để xác nhận thanh toán, mở gói học, hỗ trợ và hoàn tiền.</>,
              <><strong>Chuyển khoản:</strong> thông tin giao dịch do ngân hàng gửi; để đối chiếu với đơn hàng.</>,
              <><strong>Làm bài và báo lỗi:</strong> câu trả lời, điểm, thời gian, nội dung báo lỗi; để chấm bài và cải thiện câu hỏi.</>,
            ]}
          />
          <p>
            Làm bài khi chưa đăng nhập thì bài gửi về không kèm tên hay số điện thoại. Khi phụ huynh đăng nhập, bài làm được lưu vào hồ sơ của con.
            Chúng tôi chỉ cần tên gọi ở nhà, không hỏi trường học hay ảnh của con. Xin đừng ghi thông tin cá nhân vào ô báo lỗi.
          </p>
        </Section>

        <Section title="3. Sự đồng ý của bạn">
          <p>
            Chúng tôi chỉ nhận thông tin khi bạn tự tích vào ô đồng ý. Nhận tin ưu đãi là lựa chọn riêng, không bắt buộc. Bạn có thể rút lại
            đồng ý bất cứ lúc nào qua Zalo {zalo}; việc này không ảnh hưởng tới những gì đã xử lý trước đó.
          </p>
        </Section>

        <Section title="4. Dữ liệu của trẻ em">
          <p>
            Các biểu mẫu dành cho bố, mẹ hoặc người giám hộ, không dành cho học sinh. Chúng tôi không công khai tên, điểm hay hình ảnh của con.
            Nếu phát hiện trẻ tự gửi thông tin mà bố mẹ chưa đồng ý, chúng tôi sẽ xóa.
          </p>
        </Section>

        <Section title="5. Ai khác nhận được dữ liệu">
          <p>Chúng tôi không bán dữ liệu cá nhân. Các bên sau tham gia vận hành web:</p>
          <List
            items={[
              <><strong>Supabase:</strong> lưu đơn hàng, thông tin liên hệ và bài làm. Nơi đặt máy chủ: {UPDATING}; dữ liệu có thể nằm ngoài Việt Nam.</>,
              <><strong>GitHub Pages:</strong> nơi đặt trang web, có thể ghi nhận địa chỉ IP khi bạn truy cập.</>,
              <><strong>VietQR (img.vietqr.io):</strong> tạo mã QR, nhận số tiền và mã đơn.</>,
              <><strong>{config.bank.name} và Zalo:</strong> khi bạn chuyển khoản hoặc nhắn tin, theo chính sách của họ.</>,
              <><strong>Cơ quan nhà nước:</strong> khi pháp luật yêu cầu.</>,
            ]}
          />
          <p>Cộng tác viên giới thiệu không được xem số điện thoại của bạn.</p>
        </Section>

        <Section title="6. Lưu bao lâu">
          <List
            items={[
              'Thông tin nhận tài liệu: 12 tháng hoặc tới khi bạn yêu cầu xóa.',
              <>Đơn hàng: hết thời hạn gói học, sau đó theo thời hạn lưu chứng từ kế toán {UPDATING}.</>,
              'Tài khoản, hồ sơ con và bài làm trong hồ sơ: tới khi bạn yêu cầu xóa.',
              'Bài làm và báo lỗi không gắn với tên: 24 tháng.',
              'Trình duyệt của bạn lưu lịch sử làm bài, bài làm dở, báo lỗi và cài đặt. Xóa dữ liệu trang web trong trình duyệt là xóa hết.',
            ]}
          />
        </Section>

        <Section title="7. Quyền của bạn">
          <p>
            Bạn có thể yêu cầu xem, sửa, xóa, nhận bản sao, hạn chế hoặc phản đối việc xử lý, rút lại đồng ý và khiếu nại. Nhắn Zalo {zalo} kèm số
            điện thoại đã đăng ký; chúng tôi có thể hỏi thêm để chắc chắn đúng là bạn.
          </p>
          <List
            items={[
              'Xác nhận đã nhận yêu cầu: trong 2 ngày làm việc.',
              'Xem, sửa, nhận bản sao: trong 10 ngày.',
              'Rút đồng ý, hạn chế, phản đối: trong 15 ngày.',
              'Xóa: trong 20 ngày, trừ phần pháp luật buộc phải giữ.',
            ]}
          />
          <p>Nếu cần thêm thời gian, chúng tôi sẽ báo trước và nêu lý do.</p>
        </Section>

        <Section title="8. Bảo vệ dữ liệu và thay đổi chính sách">
          <p>
            Chúng tôi giới hạn người được xem đơn hàng và số điện thoại. Nếu xảy ra lộ dữ liệu ảnh hưởng tới bạn, chúng tôi sẽ báo cho bạn và cơ
            quan chức năng theo quy định. Khi đổi chính sách, chúng tôi cập nhật phiên bản ở đầu trang; nếu dùng dữ liệu cho mục đích mới, chúng
            tôi sẽ hỏi lại ý kiến của bạn.
          </p>
        </Section>
      </div>
    </div>
  );
}
