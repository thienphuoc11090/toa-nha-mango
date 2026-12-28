# Tòa nhà Mango

Xem trang: https://toa-nha-mango.mangotrip.workers.dev

Game mô phỏng doanh nghiệp MangoTrip. Không cần build. Kho này không chứa dữ liệu khách hàng.

- `public/`: toàn bộ trang web
- `src/worker.js`: máy chủ nhỏ cho phần Việc thật, chỉ trả số khi nhập đúng mã
- `wrangler.jsonc`: cấu hình Cloudflare Workers

Phần Việc thật tắt cho tới khi đặt đủ ba giá trị bí mật trong Cloudflare (Settings, Variables and Secrets): `MA_VAO`, `DIA_CHI_SHEET`, `KHOA_SHEET`. Không ghi các giá trị này vào kho.

Bản này là bản công khai: chức danh chung, quy trình giản lược để minh họa.

## Tự động cập nhật

Nối kho GitHub này với Cloudflare một lần (Workers & Pages, chọn Import a repository):

- Build command: để trống
- Deploy command: `npx wrangler deploy`
- Nhánh: `main`

Sau đó mỗi lần nhánh `main` thay đổi, Cloudflare tự đưa bản mới lên địa chỉ `workers.dev`.
