# Hệ thống Đánh giá, Xếp loại Viên chức (KPI) – Trường THPT Nguyễn Du

## Hướng dẫn triển khai GitHub + Vercel + Google Drive

1. **Đẩy mã nguồn lên GitHub & Vercel**:
   - Tạo repository mới trên GitHub và tải toàn bộ các tệp trong gói này lên (`index.html`, `vercel.json`, `google-apps-script/Code.gs`).
   - Đăng nhập [Vercel](https://vercel.com), chọn **Add New Project** → kết nối repository GitHub → nhấn **Deploy**.

2. **Kết nối Google Drive (`Minh-chung-danh-gia-vien-chuc`)**:
   - Mở [Google Apps Script](https://script.google.com) bằng tài khoản quản trị Google Drive (`tungninhbinh79ai@gmail.com`).
   - Tạo dự án mới, dán nội dung tệp `google-apps-script/Code.gs` vào trình soạn thảo.
   - Nhấn **Deploy → New deployment → Web app** (Execute as: *Me*, Who has access: *Anyone*) và sao chép URL `/exec`.

3. **Kích hoạt đồng bộ đa thiết bị**:
   - Đăng nhập ứng dụng bằng tài khoản Hiệu trưởng (`hieutruong@c3nguyendu.edu.vn`, mật khẩu mặc định `Nguyendu1976@`).
   - Bấm nút **Google Drive** trên thanh tiêu đề, dán URL Web app `/exec` và nhấn **Lưu cấu hình** + **Đẩy dữ liệu lên Drive**.
   - Từ lúc này, mọi tài khoản, mật khẩu đã đổi, điểm đánh giá và tệp minh chứng sẽ tự động đồng bộ trên tất cả thiết bị và lưu đúng vào thư mục `Minh-chung-danh-gia-vien-chuc/<Tên viên chức>/<Năm học>` trên Google Drive.
