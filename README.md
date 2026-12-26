# Sổ đăng bài · Vercel

Giao diện nằm trong public/index.html. Hàm Node.js api/sheet.js chuyển yêu cầu đồng bộ và ảnh đến Google Apps Script hiện có. Google Sheets và bot Zalo tiếp tục dùng cấu hình hiện tại.

## Bật đồng bộ tự động

1. Nếu đang dùng kết nối trực tiếp, bấm Đồng bộ ngay và kiểm tra trạng thái Google Sheets trước khi chuyển. Dữ liệu chưa lưu và bản nháp cục bộ không tự chuyển giữa hai chế độ.
2. Trong Vercel → Project → Settings → Environment Variables, đặt hai biến cho Production và giữ kín giá trị.
   - BRIDGE_KEY dùng đúng khóa trong Script Properties của dự án cầu nối Google Apps Script. Đây là khóa 72 ký tự của cầu nối, khác với token Zalo và mã triển khai.
   - APP_PASSWORD là mật khẩu chung mới, ít nhất 12 ký tự. Nên dùng chuỗi ngẫu nhiên dài và riêng biệt.
3. APPS_SCRIPT_URL là tùy chọn. Chỉ đặt khi đổi URL Web App kết thúc bằng /exec.
4. Redeploy bản Production. Dùng cùng tên miền Vercel trên các máy. Nhập mật khẩu chung và chọn Ghi nhớ 30 ngày trên thiết bị riêng. Không cần nhập khóa API vào trình duyệt hay chuyển tệp.

Mỗi người biết mật khẩu chung đều có quyền đọc, sửa, xóa dữ liệu. Khi đổi mật khẩu và triển khai lại, các phiên cũ không thể gọi API mới. Đăng xuất đóng phiên trên trình duyệt hiện tại. Dữ liệu đã lưu cục bộ có thể vẫn còn trên thiết bị. Chỉ dùng trên thiết bị tin cậy. Không lưu bí mật, tệp .sbd hoặc bản sao dữ liệu trong Git.

## Tương thích

Nếu cả hai biến chính đều trống, giao diện giữ kết nối Apps Script trực tiếp như trước. Nếu thiếu một biến, kiểm tra lại cấu hình và triển khai lại. Bản xem trước cần dùng dữ liệu thử riêng. Không đưa khóa Production vào bản triển khai từ mã chưa tin cậy.

## Kiểm tra

Chạy node test.cjs bằng Node 22 trở lên để thử truyền tệp cũ và kiểm tra API bằng dữ liệu mô phỏng. Không ghi vào Google Sheets thật.
