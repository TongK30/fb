# Sổ đăng bài · Vercel

Bản web tĩnh từ phiên bản 36. Mã nguồn giao diện nằm trong public/index.html. Website gọi trực tiếp Google Apps Script đã triển khai. Google Sheets, ảnh và bot Zalo tiếp tục dùng hệ thống hiện tại. Gói này không chứa mã máy chủ Apps Script hay bản sao dữ liệu.

## Đưa lên GitHub và Vercel

1. Giải nén. Tạo kho riêng tư trên GitHub. Tải nội dung đã giải nén lên thư mục gốc, giữ nguyên public/index.html và vercel.json. Không tải nguyên ZIP.
2. Vào https://vercel.com/new và nhập kho GitHub. Chọn Other, thư mục gốc của kho, giữ nguyên thiết lập build mặc định. Thư mục đầu ra public đã khai báo trong vercel.json. Không cần cài gói hay thêm biến môi trường.
3. Chọn Deploy rồi mở tên miền Production cố định. Dùng cùng tên miền khi cập nhật.

## Chuyển kết nối lần đầu

1. Trên trang cũ đang có dữ liệu, vào Cấu hình, bấm Đồng bộ ngay và kiểm tra số trang, số bài. Nếu đang báo lỗi, giữ nguyên trình duyệt cũ và xử lý lỗi trước.
2. Trong Kết nối máy khác, đặt mật khẩu riêng ít nhất 10 ký tự rồi chọn Xuất tệp kết nối.
3. Trên trang Vercel, mở Cấu hình → Nhập tệp kết nối. Chọn tệp .sbd, nhập mật khẩu và bấm Nhập tệp kết nối. Đối chiếu số liệu trước khi xác nhận.
4. Kiểm tra Google Sheets ✓ và lịch sử. Mỗi trình duyệt hoặc tên miền mới cần kết nối một lần. Bản nháp lưu cục bộ không tự chuyển. Link ghép máy tạo trên trang cũ sẽ mở tên miền cũ, nên dùng tệp cho lần chuyển tên miền này.

## Giữ riêng dữ liệu

URL Web App Apps Script đã được điền sẵn và có thể nhìn thấy trong trình duyệt. Khóa BRIDGE_KEY và token Zalo không được đóng gói. Không đưa khóa, link ghép máy, tệp kết nối hay bản sao dữ liệu lên GitHub. Chỉ cho phép người tin cậy sửa mã triển khai. Nếu thay deployment, cập nhật presetEndpoint trong public/index.html và kết nối lại.

## Kiểm tra

Chạy node test.cjs với Node 22 trở lên để thử tải trang, nhập tệp kết nối giả lập và đồng bộ mà không ghi vào Sheets thật.
