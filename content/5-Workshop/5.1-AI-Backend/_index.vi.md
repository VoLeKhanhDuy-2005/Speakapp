---
title : "Cấu hình AI & Backend"
date : 2026-12-14
weight : 1
chapter : false
pre : " <b> 5.1. </b> "
---

Báo cáo trình bày phần AI & Backend do Người 1 thực hiện cho SpeakApp, ứng dụng serverless luyện nói tiếng Anh với AI. Region triển khai chính là Asia Pacific (Tokyo), ap-northeast-1.

#### Các tài nguyên đã cấu hình

| Hạng mục | Tài nguyên |
| --- | --- |
| DynamoDB | Topics, VoiceSessions, Transcripts, Mistakes |
| Cognito | App client speakapp (SPA) |
| Lambda | speakapp-api, speakapp-analyze-worker; layer nova-sonic-dependencies |
| API Gateway | REST API speakapp-api, stage prod |
| Bedrock | amazon.nova-2-5-sonic |
| CloudWatch | Log group của hai Lambda, lưu 30 ngày |

Quy ước: các số (1), (2), (3)… trong phần hướng dẫn trùng với số đánh trên ảnh.

#### Nội dung

1. [Amazon DynamoDB](5.1.1-dynamodb/)
2. [Amazon Cognito User Pool](5.1.2-cognito/)
3. [Lambda API (Voice Broker)](5.1.3-lambda-api/)
4. [Amazon API Gateway](5.1.4-api-gateway/)
5. [Lambda Worker và Lambda Layer](5.1.5-lambda-worker/)
6. [Amazon Bedrock](5.1.6-bedrock/)
7. [CloudWatch Log groups](5.1.7-cloudwatch-logs/)
