---
title : "AWS WAF"
date : 2026-12-10
weight : 8
chapter : false
pre : " <b> 5.2.8. </b> "
---

#### 5.2.8.1. Web ACL của CloudFront: thêm giới hạn tần suất

**Mục đích:** Giới hạn số lần xin phiên thoại từ mỗi địa chỉ IP ngay tại biên CloudFront. Mỗi phiên thoại gọi Bedrock và tốn chi phí, nên việc giới hạn giúp chống lạm dụng. Vượt ngưỡng sẽ bị chặn và nhận mã 429.

##### Bước 1: Mở WAF

(1) Tìm “waf”.  
(2) Chọn WAF & Shield.

![Mở AWS WAF](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/01-mo-aws-waf.png)

##### Bước 2: Chọn Web ACL

(1) Chọn CreatedByCloudFront-471dc2e1 (được tạo ở us-east-1).  
(2) Manage rules.

![Web ACL của CloudFront](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/02-web-acl-cua-cloudfront.png)

##### Bước 3: Thêm rule

Web ACL đã có ba managed rule: Amazon IP reputation list, Common Rule Set, Known Bad Inputs. Nhấn Add rule.

![Minh chứng: Ba managed rule có sẵn](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/03-ba-managed-rule-co-san.png)

##### Bước 4: Chọn Custom rule

(1) Custom rule.  
(2) Next.

![Loại rule](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/04-loai-rule.png)

##### Bước 5: Chọn Rate-based rule

(1) Rate-based rule.  
(2) Next.

![Rate-based rule](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/05-rate-based-rule.png)

##### Bước 6: Đặt tên và ngưỡng

Action: Block.  
(1) Tên rule: rate-limit-voice-sessions.  
(2) Rate limit: 20 request trong 5 phút, tính theo Source IP.

![Ngưỡng giới hạn](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/06-nguong-gioi-han.png)

##### Bước 7: Điều kiện đường dẫn

(1) Only consider requests that match the criteria.  
(2) matches all the statements (AND).  
(3) Inspect: URI path.  
(4) Starts with string.  
(5) /api/voice-sessions.

![Điều kiện URI path](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/07-dieu-kien-uri-path.png)

##### Bước 8: Điều kiện phương thức

(1) Inspect: HTTP method.  
(2) Exactly matches string.  
(3) POST.

![Điều kiện HTTP method](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/08-dieu-kien-http-method.png)

##### Bước 9: Phản hồi tùy chỉnh

(1) Bật Custom response.  
(2) Response code: 429.  
(3) Response body: rate-limit-json.  
(4) Nội dung JSON thông báo quá nhiều request.  
(5) Save rule.

![Phản hồi 429](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/09-phan-hoi-429.png)

#### 5.2.8.2. Web ACL cho API Gateway (Tokyo)

**Mục đích:** Tạo Web ACL riêng cho API Gateway tại Tokyo để bảo vệ ngay tại API, gồm danh sách IP có uy tín xấu và giới hạn tần suất xin phiên thoại.

##### Bước 1: Tạo Web ACL Regional

(1) Region Tokyo.  
(2) Region scope: Regional.  
(3) Create protection pack (web ACL).

![Tạo Web ACL Regional](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/10-tao-web-acl-regional.png)

##### Bước 2: Thông tin ứng dụng

(1) App category: API & integration services.  
(2) App focus: API.  
(3) Add resources → Add regional resources.

![Khai báo ứng dụng](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/11-khai-bao-ung-dung.png)

##### Bước 3: Chọn tài nguyên

(1) Chọn speakapp-api - prod.  
(2) Add.

![Gắn stage prod](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/12-gan-stage-prod.png)

##### Bước 4: Chọn kiểu bảo vệ

(1) Build your own pack.  
(2) AWS-managed rule group.  
(3) Next.

![Tự chọn rule](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/13-tu-chon-rule.png)

##### Bước 5: Thêm managed rule

Chọn Amazon IP reputation list và nhấn Add rule.

![Minh chứng: Amazon IP reputation list](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/14-amazon-ip-reputation-list.png)

![Minh chứng: Thêm rule group](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/15-them-rule-group.png)

##### Bước 6: Đặt tên và tạo

(1) Name: speakapp-api-waf.  
(2) Create protection pack (web ACL).

![Tạo speakapp-api-waf](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/16-tao-speakapp-api-waf.png)

![Minh chứng: Đã gắn Web ACL vào API](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/17-da-gan-web-acl-vao-api.png)

##### Bước 7: Thêm rule giới hạn tần suất

(1) Chọn mục rules.  
(2) Add rule.

![Quản lý rule](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/18-quan-ly-rule.png)

##### Bước 8: Chọn Custom rule

(1) Custom rule.  
(2) Next.

![Loại rule](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/19-loai-rule.png)

##### Bước 9: Chọn Rate-based rule

(1) Rate-based rule.  
(2) Next.

![Rate-based rule](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/20-rate-based-rule.png)

##### Bước 10: Khai báo bằng JSON

(1) Chọn JSON.  
(2) Khai báo rule rate-limit-voice-sessions: URI path kết thúc bằng /api/voice-sessions, method POST, chặn và trả 429.  
(3) Add rule.

![JSON của rule trên API Gateway](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/21-json-cua-rule-tren-api-gateway.png)

```json
{
  "Name": "rate-limit-voice-sessions",
  "Priority": 10,
  "Statement": {
    "RateBasedStatement": {
      "Limit": 20, "EvaluationWindowSec": 300, "AggregateKeyType": "IP",
      "ScopeDownStatement": {
        "AndStatement": { "Statements": [
          { "ByteMatchStatement": {
              "SearchString": "/api/voice-sessions",
              "FieldToMatch": { "UriPath": {} },
              "TextTransformations": [{ "Priority": 0, "Type": "NONE" }],
              "PositionalConstraint": "ENDS_WITH" } },
          { "ByteMatchStatement": {
              "SearchString": "POST",
              "FieldToMatch": { "Method": {} },
              "TextTransformations": [{ "Priority": 0, "Type": "NONE" }],
              "PositionalConstraint": "EXACTLY" } }
        ] }
      }
    }
  },
  "Action": { "Block": { "CustomResponse": { "ResponseCode": 429 } } },
  "VisibilityConfig": {
    "SampledRequestsEnabled": true,
    "CloudWatchMetricsEnabled": true,
    "MetricName": "rate-limit-voice-sessions"
  }
}
```
