
---
title : "CloudWatch Log groups"
date : 2026-12-14
weight : 7
chapter : false
pre : " <b> 5.1.7. </b> "
---

**Mục đích:** Tạo log group và đặt thời gian lưu log cho hai Lambda tránh lưu log vĩnh viễn dẫn đến phải trả phí lưu trữ tăng dần theo thời gian.

##### Bước 1: Mở CloudWatch

(1) Tìm “cloudwatch” trên thanh tìm kiếm.  
(2) Chọn **CloudWatch**.

![Mở CloudWatch](/images/5-Workshop/5.1-AI-Backend/5.1.7-cloudwatch-logs/00-mo-cloudwatch.png)

##### Bước 2: Tạo log group

(1) Vào **Log Management**.  
(2) Nhấn **Create log group**.

![Tạo log group](/images/5-Workshop/5.1-AI-Backend/5.1.7-cloudwatch-logs/00a-tao-log-group.png)

##### Bước 3: Cấu hình và đặt retention

(1) Log group name: /aws/lambda/speakapp-api.  
(2) Retention setting: chọn **1 month (30 days)**.  
(3) Nhấn **Create**.

![Cấu hình log group](/images/5-Workshop/5.1-AI-Backend/5.1.7-cloudwatch-logs/00b-cau-hinh-log-group.png)

Thực hiện tương tự cho /aws/lambda/speakapp-analyze-worker.