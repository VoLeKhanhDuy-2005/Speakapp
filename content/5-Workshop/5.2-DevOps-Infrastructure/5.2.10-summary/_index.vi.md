---
title : "Tổng kết"
date : 2026-12-10
weight : 10
chapter : false
pre : " <b> 5.2.10. </b> "
---

| Hạng mục | Kết quả kiểm chứng trong báo cáo |
| --- | --- |
| SNS và Budgets | Email thử đã nhận; ngân sách đã tạo |
| S3 Web UI và CloudFront | Website chạy qua HTTPS; /api/\* đến được API (401 khi thiếu token) |
| S3 Audio | Riêng tư, mã hóa, CORS, lifecycle 30 ngày |
| IAM | Ba role đã cấu hình |
| SQS và DLQ | Gửi và nhận message thử thành công |
| CloudWatch | Bốn alarm; alarm DLQ đã gửi email |
| WAF | Đã cấu hình rule cho CloudFront và API Gateway; chưa kiểm thử chặn 429 |
| Triển khai giao diện web | Build, đồng bộ lên S3 và tạo invalidation; bucket có đủ file giao diện |
| Dọn dẹp tài nguyên | Quy trình dọn dẹp theo từng nhóm tài nguyên, ảnh minh chứng ở mục 5.3 |
