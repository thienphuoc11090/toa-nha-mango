# Tòa nhà Mango

Xem trang: https://toa-nha-mango.thienphuoc11090.workers.dev

Game mô phỏng doanh nghiệp MangoTrip. Trang tĩnh, không cần build, không có máy chủ hay dữ liệu khách hàng.

- `public/`: toàn bộ trang web
- `wrangler.jsonc`: cấu hình Cloudflare Workers

Bản này là bản công khai: chức danh chung, quy trình giản lược để minh họa.

## Tự động cập nhật

Nối kho GitHub này với Cloudflare một lần (Workers & Pages, chọn Import a repository):

- Build command: để trống
- Deploy command: `npx wrangler deploy`
- Nhánh: `main`

Sau đó mỗi lần nhánh `main` thay đổi, Cloudflare tự đưa bản mới lên địa chỉ `workers.dev`.
