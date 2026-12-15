# Vương Đức Hùng · AI Engineer

Portfolio tĩnh tiếng Việt và tiếng Anh. Hai trang dùng chung CSS, JavaScript và tài nguyên cục bộ. Trang hoạt động không cần API, cơ sở dữ liệu hay dịch vụ AI lúc chạy.

## Xem và chỉnh sửa

Mở `index.html` hoặc chạy `python -m http.server 8000 --bind 127.0.0.1` và vào [trang tiếng Việt](http://127.0.0.1:8000/) hoặc [trang tiếng Anh](http://127.0.0.1:8000/en.html).

- Chỉnh nội dung ở cả `index.html` và `en.html`. CV hiện tại là `assets/AI_ENGINEER_VUONG_DUC_HUNG_CV.pdf`. File `assets/cv.pdf` cũ chỉ được giữ trong thư mục nguồn.
- `portfolio.js` xử lý bộ lọc dự án, menu, hộp thoại, biểu đồ, sao chép email và hiệu ứng trỏ chuột. Khi tắt JavaScript, từng dự án vẫn mở được bằng thẻ `details` và có liên kết tới repo.
- Biểu đồ dùng số liệu từ [báo cáo đánh giá truy xuất](https://github.com/vdhung204/vietnamese_chunking/blob/main/FINAL_RESEARCH_SUMMARY.md). Cập nhật cả bảng 400 token trong hai trang và mảng `scores` khi đổi số liệu.
- Hình đầu trang là minh họa. Font Manrope được phục vụ cục bộ theo [SIL Open Font License](assets/manrope-LICENSE.txt).

## Nguồn ảnh dự án

- Vietnamese Chunking Lab dùng ảnh chụp [ứng dụng Streamlit](https://github.com/vdhung204/vietnamese_chunking/blob/a15ace2a4da3adc735b5d70f7e2b247b431c6c33/streamlit_app.py) sau khi tạo chỉ mục và truy xuất. Văn bản mẫu trích từ [Kinh tế lượng · VOER](https://www.voer.edu.vn/c/kinh-te-luong/2d2e6a46) theo [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
- LearnTube dùng ảnh trang chủ, câu hỏi và kết quả ở slide 11–12 trong [tài liệu gốc của nhóm](https://github.com/vdhung204/youtube-ai-learning-assistant/tree/bb431441791509df263ad6010e71b03af42727da/docs/final/source/assets). Ảnh được chuyển sang WebP, có bản thu nhỏ cho thẻ dự án.
- Tennis Ball Tracking dùng video `assets/tracking.mp4`. Ảnh bìa `assets/tracking-poster.webp` lấy từ giây 10,98 của video này.

## Triển khai

**GitHub Pages** có thể phục vụ trực tiếp mã nguồn từ nhánh `main`, thư mục gốc. Hãy kiểm tra các tệp sẽ công khai trước khi đẩy lên GitHub. Khi xuất bản từ gốc, tệp cũ được commit vẫn có thể truy cập bằng URL trực tiếp.

**Bản CDN** được tạo bằng `node build.mjs` mà không cần cài gói npm. Chạy trong checkout sạch khi phát hành. Chỉ triển khai nội dung thư mục `dist/` ở gốc tên miền để dùng các quy tắc trong `_headers`. Script chỉ sao chép tài nguyên được tham chiếu, giấy phép font và tệp cấu hình. Các lần build tiếp theo giữ lại tài nguyên đã băm của bản trước để phục vụ HTML còn trong cache.

- Đường dẫn tài nguyên chứa mã băm nội dung. Trình duyệt có thể giữ những tệp này trong một năm. HTML được kiểm tra lại ở trình duyệt, với thời gian lưu ở CDN là 5 phút.
- Nếu dịch vụ lưu trữ không đọc `_headers`, cấu hình quy tắc tương đương tại CDN. Bật nén Brotli hoặc gzip cho HTML, CSS và JS. Xác minh qua phản hồi HTTP thực tế, gồm cả đường dẫn sau chuyển hướng.
- Sau phát hành, kiểm tra trang Việt/Anh, tải đúng PDF, mở chi tiết ba dự án, đổi 400/800 token, phát video và sao chép email qua HTTPS.

## Kiểm chứng khả năng phục vụ

Điểm Lighthouse chỉ phản ánh trải nghiệm tải một trang trong môi trường đo. Khả năng phục vụ đồng thời phụ thuộc vào phân bố địa lý, tốc độ người dùng truy cập, tỷ lệ cache, băng thông và phần trăm khách mở video hoặc CV.

Trước một chiến dịch lớn, cần xác nhận hạn mức với nhà cung cấp CDN và thử tải tăng dần trên hạ tầng được phép. Đo tỷ lệ lỗi, p95/p99, cache hit, lưu lượng về máy chủ gốc và băng thông truyền tới người xem. Đo riêng trường hợp cache lạnh, cache nóng và phát video. Chưa có kết quả thử tải 100 triệu người đồng thời.

## Ghi công bản trước

Bản cũ tham khảo [Portfolio của Tomasz Gajda](https://www.figma.com/community/file/897605510384968096/portfolio-tomasz-gajda) theo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Bản hiện tại đã thay bố cục, màu sắc, nhận diện, nội dung và hình minh họa.
