---
title: "Workshop"
date: 2026-12-14
weight: 5
chapter: false
pre: " <b> 5. </b> "
---

# Triển khai SpeakApp trên AWS (Serverless AI & DevOps)

#### Tổng quan

Workshop trình bày quy trình thiết kế, triển khai và dọn dẹp hệ thống **SpeakApp** — ứng dụng web serverless hỗ trợ luyện nói tiếng Anh với AI (**Amazon Bedrock - Nova 2.5 Sonic**). Hệ thống được triển khai chính tại Region **Asia Pacific (Tokyo), `ap-northeast-1`** và chia làm hai phần phối hợp giữa hai thành viên:

- **Người 1 - AI & Backend:** cấu hình cơ sở dữ liệu DynamoDB, xác thực người dùng với Cognito, xử lý API và cấp phiên thoại qua Lambda + API Gateway, phân tích lỗi bất đồng bộ với Lambda Worker + Lambda Layer, kiểm tra model Bedrock và thiết lập lưu trữ CloudWatch Logs.
- **Người 2 - DevOps & Hạ tầng:** thiết lập tài khoản IAM, cảnh báo chi phí (SNS, AWS Budgets), lưu trữ & phân phối Web UI (S3 + CloudFront), lưu trữ audio riêng tư (S3), phân quyền IAM Roles, hàng đợi SQS/DLQ, giám sát CloudWatch Alarms, bảo vệ biên bằng AWS WAF và triển khai giao diện web.

#### Nội dung

1. [Cấu hình AI & Backend (Người 1)](5.1-AI-Backend/)
2. [Cấu hình hạ tầng AWS (DevOps - Người 2)](5.2-DevOps-Infrastructure/)
3. [Dọn dẹp tài nguyên](5.3-Cleanup/)
