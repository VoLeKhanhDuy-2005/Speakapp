---
title : "Dọn dẹp tài nguyên"
date : 2026-12-14
weight : 3
chapter : false
pre : " <b> 5.3. </b> "
---

Phần này trình bày quy trình dọn dẹp toàn bộ tài nguyên của SpeakApp (gồm cả phần **AI & Backend – Người 1** và **DevOps & Hạ tầng – Người 2**) theo đúng thứ tự phụ thuộc để tránh lỗi khi xóa và tránh phát sinh chi phí ngoài ý muốn. Tất cả tài nguyên regional nằm tại **Asia Pacific (Tokyo), ap-northeast-1** (riêng CloudFront và Web ACL của CloudFront nằm ở phạm vi **Global / us-east-1**).

Thứ tự dọn dẹp: **CloudWatch Alarm** → **CloudFront** → **AWS WAF** → **API Gateway** → **Lambda & Layer** → **S3** → **SQS** → **Cognito User Pool** → **DynamoDB** → **CloudWatch Log groups** → **SNS & Budgets** → **IAM Roles & Access key** → **(Tùy chọn) Kiểm tra lại qua AWS CLI**.

#### 5.3.1. CloudWatch Alarm (Người 2)

**Mục đích:** Xóa 4 alarm trước để khi các tài nguyên khác bị gỡ, hệ thống không còn phát sinh cảnh báo và email không cần thiết.

##### Bước 1: Mở CloudWatch

(1) Tìm “cloudwatch”.  
(2) Chọn CloudWatch.

![Mở CloudWatch](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/01-mo-cloudwatch.png)

##### Bước 2: Chọn các alarm cần xóa

(1) Chọn Alarms.  
(2) Chọn cả 4 alarm: speakapp-dlq-has-messages, speakapp-worker-errors, speakapp-api-5xx, speakapp-api-errors.  
(3) Nhấn Actions.  
(4) Chọn Delete.

![Chọn 4 alarm và Actions → Delete](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/02-chon-4-alarm-va-actions-delete.png)

##### Bước 3: Xác nhận xóa

Hộp thoại liệt kê 4 alarm, nhấn Delete để xác nhận.

![Minh chứng: Hộp thoại xác nhận xóa 4 alarm](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/03-hop-thoai-xac-nhan-xoa-4-alarm.png)

#### 5.3.2. CloudFront: distribution, function, OAC (Người 2)

**Mục đích:** Ngừng truy cập giao diện web. Distribution phải ở trạng thái Disabled thì mới xóa được; Function và Origin Access Control chỉ xóa được khi không còn distribution nào dùng. Distribution WS57-FCAJ-Hien không thuộc SpeakApp nên không xóa.

##### Bước 1: Mở CloudFront

(1) Tìm “cloudfront”.  
(2) Chọn CloudFront.

![Mở CloudFront](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/04-mo-cloudfront.png)

##### Bước 2: Tắt distribution

(1) Chọn distribution speakapp-webui.  
(2) Nhấn Disable, sau đó xác nhận Disable.

![Chọn speakapp-webui và nhấn Disable](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/05-chon-speakapp-webui-va-nhan-disable.png)

![Minh chứng: Hộp thoại xác nhận Disable](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/06-hop-thoai-xac-nhan-disable.png)

##### Bước 3: Xóa distribution

Khi trạng thái là Disabled:  
(1) Chọn distribution speakapp-webui.  
(2) Nhấn Delete, sau đó xác nhận Delete.

![Distribution ở trạng thái Disabled, nhấn Delete](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/07-distribution-o-trang-thai-disabled-nhan-delete.png)

![Minh chứng: Hộp thoại xác nhận xóa distribution](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/08-hop-thoai-xac-nhan-xoa-distribution.png)

##### Bước 4: Xóa CloudFront Function

(1) Chọn Functions.  
(2) Chọn speakapp-spa-rewrite.  
(3) Nhấn Delete, sau đó xác nhận Delete.

![Chọn function speakapp-spa-rewrite](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/09-chon-function-speakapp-spa-rewrite.png)

![Minh chứng: Hộp thoại xác nhận xóa function](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/10-hop-thoai-xac-nhan-xoa-function.png)

##### Bước 5: Xóa Origin Access Control

(1) Chọn Security → Origin access.  
(2) Chọn OAC của bucket Web UI (tên bắt đầu bằng oac-speakapp-webui-utehihihaha).  
(3) Nhấn Delete.  
Console báo OAC đang gắn với distribution thì không xóa được, nên phải xóa distribution xong mới xóa được OAC.

![Chọn OAC của bucket Web UI](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/11-chon-oac-cua-bucket-web-ui.png)

![Minh chứng: Thông báo OAC đang gắn với distribution](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/12-thong-bao-oac-dang-gan-voi-distribution.png)

#### 5.3.3. AWS WAF: 2 Web ACL (Người 2)

**Mục đích:** Web ACL chỉ xóa được khi không còn tài nguyên nào gắn vào. Vì vậy phải gỡ liên kết (Disassociate) khỏi stage prod của speakapp-api trước rồi mới xóa. Web ACL của API Gateway nằm ở Tokyo, Web ACL của CloudFront nằm ở phạm vi Global.

##### Bước 1: Mở WAF & Shield

(1) Tìm “waf”.  
(2) Chọn WAF & Shield.

![Mở AWS WAF](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/13-mo-aws-waf.png)

##### Bước 2: Mở danh sách tài nguyên của Web ACL API Gateway

(1) Chọn speakapp-api-waf (Region Tokyo).  
(2) Nhấn Actions.  
(3) Chọn Manage resources.

![Chọn speakapp-api-waf](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/14-chon-speakapp-api-waf.png)

##### Bước 3: Gỡ liên kết với API Gateway

(1) Tài nguyên speakapp-api - prod đang gắn vào Web ACL.  
(2) Nhấn Disassociate.

![Tài nguyên gắn với speakapp-api-waf](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/15-tai-nguyen-gan-voi-speakapp-api-waf.png)

##### Bước 4: Xác nhận gỡ liên kết

(1) Nhập “disassociate”.  
(2) Nhấn Disassociate.

![Xác nhận Disassociate](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/16-xac-nhan-disassociate.png)

##### Bước 5: Mở chi tiết Web ACL

(1) Chọn speakapp-api-waf.  
(2) Nhấn Actions.  
(3) Chọn Manage details.

![Mở Manage details](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/17-mo-manage-details.png)

![Minh chứng: Nút Delete của Web ACL](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/18-nut-delete-cua-web-acl.png)

##### Bước 6: Xóa Web ACL của API Gateway

(1) Nhập “delete”.  
(2) Nhấn Delete.

![Xác nhận xóa speakapp-api-waf](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/19-xac-nhan-xoa-speakapp-api-waf.png)

##### Bước 7: Mở tài nguyên của Web ACL CloudFront

Chuyển Region scope sang CloudFront (Global).  
(1) Chọn CreatedByCloudFront-471dc2e1.  
(2) Nhấn Actions.  
(3) Chọn Manage resources. Mục Delete đang bị mờ.

![Web ACL của CloudFront](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/20-web-acl-cua-cloudfront.png)

##### Bước 8: Kiểm tra tài nguyên gắn với Web ACL

(1) Web ACL đang gắn với distribution speakapp-webui (E25KR04D6IYRK3).  
(2) Disassociate chỉ dùng khi distribution vẫn còn tồn tại. Nếu distribution đã xóa ở mục 5.3.2 thì không còn tài nguyên nào gắn vào.

![Distribution gắn với Web ACL CloudFront](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/21-distribution-gan-voi-web-acl-cloudfront.png)

##### Bước 9: Xóa Web ACL của CloudFront

(1) Chọn CreatedByCloudFront-471dc2e1.  
(2) Nhấn Actions.  
(3) Chọn Manage details.  
Nút Delete chỉ bấm được khi không còn tài nguyên gắn vào.

![Mở Manage details của Web ACL CloudFront](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/22-mo-manage-details-cua-web-acl-cloudfront.png)

![Minh chứng: Nút Delete bị mờ khi Web ACL còn gắn distribution](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/23-nut-delete-bi-mo-khi-web-acl-con-gan-distributio.png)

#### 5.3.4. Amazon API Gateway (Người 1)

**Mục đích:** Xóa REST API speakapp-api và stage prod sau khi đã gỡ speakapp-api-waf, đồng thời ngừng hoàn toàn việc cấp phiên thoại và gọi Bedrock từ phía API.

##### Bước 1: Mở API Gateway và chọn REST API

(1) Tìm “apig”.  
(2) Chọn **API Gateway**.  
Sau đó chọn speakapp-api (REST API, Regional).

![Mở API Gateway](/images/5-Workshop/5.3-Cleanup/5.3.4-api-gateway/01-mo-api-gateway.png)

![Chọn REST API speakapp-api](/images/5-Workshop/5.3-Cleanup/5.3.4-api-gateway/02-chon-speakapp-api.png)

##### Bước 2: Xóa API

Trong trang Resources:  
(1) Chọn **API actions**.  
(2) Chọn **Delete API**.

![Chọn API actions → Delete API](/images/5-Workshop/5.3-Cleanup/5.3.4-api-gateway/03-api-actions-delete-api.png)

##### Bước 3: Xác nhận xóa API

(1) Nhập confirm.  
(2) Nhấn **Delete**.

![Xác nhận xóa speakapp-api](/images/5-Workshop/5.3-Cleanup/5.3.4-api-gateway/04-xac-nhan-xoa-api.png)

Khi xóa REST API, các resource, method, stage prod và speakapp-cognito-user-pool-authorizer gắn trong API cũng được xóa theo.

#### 5.3.5. AWS Lambda và Lambda Layer (Người 1)

**Mục đích:** Xóa hai function speakapp-api và speakapp-analyze-worker (khi xóa speakapp-analyze-worker, SQS trigger gắn với speakapp-tasks cũng tự động bị gỡ), sau đó xóa layer nova-sonic-dependencies. Không xóa execution role vì sẽ xóa ở mục 5.3.12.

##### Bước 1: Mở Lambda

(1) Tìm “lambda”.  
(2) Chọn **Lambda**.

![Mở AWS Lambda](/images/5-Workshop/5.3-Cleanup/5.3.5-lambda/01-mo-lambda.png)

##### Bước 2: Chọn và xóa speakapp-api và speakapp-analyze-worker

Trong Event Functions:  
(1) Chọn cả speakapp-api và speakapp-analyze-worker.  
(2) Chọn **Actions**.  
(3) Chọn **Delete**.

![Chọn hai Lambda function và Actions → Delete](/images/5-Workshop/5.3-Cleanup/5.3.5-lambda/02-chon-hai-lambda-function.png)

##### Bước 3: Xác nhận xóa hai Lambda function

(1) Nhập confirm.  
(2) Nhấn **Delete**.

![Xác nhận xóa hai Lambda function](/images/5-Workshop/5.3-Cleanup/5.3.5-lambda/03-xac-nhan-xoa-functions.png)

##### Bước 4: Chọn và xóa Lambda Layer nova-sonic-dependencies

(1) Trong Lambda Console, chọn **Layers**.  
(2) Chọn nova-sonic-dependencies.  
(3) Nhấn **Delete**.

![Chọn Lambda Layer nova-sonic-dependencies](/images/5-Workshop/5.3-Cleanup/5.3.5-lambda/04-chon-layer-nova-sonic.png)

##### Bước 5: Xác nhận xóa Lambda Layer

(1) Nhập confirm.  
(2) Nhấn **Delete**.

![Xác nhận xóa Lambda Layer](/images/5-Workshop/5.3-Cleanup/5.3.5-lambda/05-xac-nhan-xoa-layer.png)

#### 5.3.6. Amazon S3: 2 bucket (Người 2)

**Mục đích:** Bucket S3 phải trống thì mới xóa được, nên làm hai bước: xóa toàn bộ object (Empty) rồi xóa bucket (Delete). Các bước dưới đây thực hiện cho bucket Web UI, bucket Audio làm tương tự.

##### Bước 1: Mở S3

(1) Tìm “s3”.  
(2) Chọn S3.

![Mở Amazon S3](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/24-mo-amazon-s3.png)

##### Bước 2: Chọn bucket cần làm trống

(1) Chọn speakapp-webui-utehihihaha.  
(2) Nhấn Empty.

![Chọn bucket Web UI](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/25-chon-bucket-web-ui.png)

##### Bước 3: Làm trống bucket

(1) Nhập “permanently delete”.  
(2) Nhấn Empty.

![Xác nhận làm trống bucket](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/26-xac-nhan-lam-trong-bucket.png)

##### Bước 4: Xóa bucket

(1) Chọn bucket speakapp-webui-utehihihaha.  
(2) Nhấn Delete, nhập đúng tên bucket và nhấn Delete bucket.

![Nút Delete của bucket](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/27-nut-delete-cua-bucket.png)

##### Bước 5: Bucket Audio

Thực hiện tương tự cho bucket speakapp-audio-utehihihaha.

#### 5.3.7. Amazon SQS: 2 queue (Người 2)

**Mục đích:** Xóa queue chính trước, sau đó xóa DLQ, vì queue chính đang tham chiếu DLQ. Các bước dưới đây thực hiện cho queue chính, DLQ làm tương tự.

##### Bước 1: Mở SQS

(1) Tìm “sqs”.  
(2) Chọn Simple Queue Service.

![Mở Amazon SQS](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/28-mo-amazon-sqs.png)

##### Bước 2: Chọn queue chính

(1) Chọn speakapp-tasks.  
(2) Nhấn Delete.

![Chọn queue speakapp-tasks](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/29-chon-queue-speakapp-tasks.png)

##### Bước 3: Xác nhận xóa

(1) Nhập “confirm”.  
(2) Nhấn Delete.

![Xác nhận xóa queue](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/30-xac-nhan-xoa-queue.png)

##### Bước 4: Xóa DLQ

Thực hiện tương tự cho queue speakapp-tasks-dlq.

#### 5.3.8. Amazon Cognito User Pool (Người 1)

**Mục đích:** Xóa User Pool và app client speakapp sau khi API Gateway không còn sử dụng Cognito Authorizer.

##### Bước 1: Mở Cognito

(1) Tìm “cognito”.  
(2) Chọn **Cognito**.

![Mở Amazon Cognito](/images/5-Workshop/5.3-Cleanup/5.3.8-cognito/01-mo-cognito.png)

##### Bước 2: Chọn User Pool

(1) Chọn User Pool đã tạo ở mục 5.1.2 (User pool - -afsmw).  
(2) Nhấn **Delete**.

![Chọn User Pool và nhấn Delete](/images/5-Workshop/5.3-Cleanup/5.3.8-cognito/02-chon-user-pool.png)

##### Bước 3: Xác nhận xóa domain và User Pool

(1) Tích chọn cả **Delete Cognito domain ... that you assigned** và **Deactivate deletion protection**.  
(2) Nhập tên User Pool (User pool - -afsmw) vào ô xác nhận.  
(3) Nhấn **Delete**.

![Xác nhận xóa User Pool](/images/5-Workshop/5.3-Cleanup/5.3.8-cognito/03-xac-nhan-xoa-user-pool.png)

#### 5.3.9. Amazon DynamoDB (Người 1)

**Mục đích:** Xóa bốn bảng dữ liệu của SpeakApp: Topics, VoiceSessions, Transcripts và Mistakes.

##### Bước 1: Mở DynamoDB

(1) Tìm “dynamodb”.  
(2) Chọn **DynamoDB**.

![Mở Amazon DynamoDB](/images/5-Workshop/5.3-Cleanup/5.3.9-dynamodb/01-mo-dynamodb.png)

##### Bước 2: Chọn bốn bảng và xóa

(1) Chọn **Tables**.  
(2) Chọn cả 4 bảng: Mistakes, Topics, Transcripts, VoiceSessions.  
(3) Nhấn **Delete**.

![Chọn 4 bảng DynamoDB và nhấn Delete](/images/5-Workshop/5.3-Cleanup/5.3.9-dynamodb/02-chon-bon-bang-va-delete.png)

##### Bước 3: Xác nhận xóa

(1) Giữ tùy chọn **Delete all CloudWatch alarms for the 4 tables tables selected**, không chọn tạo on-demand backup, nhập confirm.  
(2) Nhấn **Delete**.

![Xác nhận xóa 4 bảng DynamoDB](/images/5-Workshop/5.3-Cleanup/5.3.9-dynamodb/03-xac-nhan-xoa-bon-bang.png)

#### 5.3.10. CloudWatch Log groups (Người 1)

**Mục đích:** Xóa log group của hai Lambda vì xóa Lambda function không tự xóa log group.

##### Bước 1: Mở CloudWatch

(1) Tìm “cloudwatch”.  
(2) Chọn **CloudWatch**.

![Mở CloudWatch](/images/5-Workshop/5.3-Cleanup/5.3.10-cloudwatch-logs/01-mo-cloudwatch.png)

##### Bước 2: Chọn và xóa Log groups

(1) Chọn **Logs**.  
(2) Chọn **Log Management**.  
(3) Chọn /aws/lambda/speakapp-analyze-worker và /aws/lambda/speakapp-api.  
(4) Chọn **Actions**.  
(5) Chọn **Delete log group(s)**.  
Sau đó nhấn **Delete** để xác nhận.

![Chọn 2 log group và Actions → Delete log group(s)](/images/5-Workshop/5.3-Cleanup/5.3.10-cloudwatch-logs/02-chon-log-groups-va-delete.png)

![Xác nhận xóa log groups](/images/5-Workshop/5.3-Cleanup/5.3.10-cloudwatch-logs/03-xac-nhan-xoa-log-groups.png)

#### 5.3.11. Amazon SNS và AWS Budgets (Người 2)

**Mục đích:** Xóa các subscription trước rồi mới xóa topic speakapp-alerts, sau đó xóa ngân sách speakapp-monthly-budget. Hai ngân sách còn lại không thuộc SpeakApp nên giữ nguyên.

##### Bước 1: Mở SNS

(1) Tìm “sns”.  
(2) Chọn Simple Notification Service.

![Mở Amazon SNS](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/31-mo-amazon-sns.png)

##### Bước 2: Xóa subscription

(1) Chọn Subscriptions.  
(2) Chọn một subscription của speakapp-alerts.  
(3) Nhấn Delete, sau đó xác nhận Delete.

![Chọn subscription](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/32-chon-subscription.png)

![Minh chứng: Hộp thoại xác nhận xóa subscription](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/33-hop-thoai-xac-nhan-xoa-subscription.png)

##### Bước 3: Subscription còn lại

Thực hiện tương tự cho subscription của email còn lại.

##### Bước 4: Xóa topic

(1) Chọn Topics.  
(2) Chọn speakapp-alerts.  
(3) Nhấn Delete.

![Chọn topic speakapp-alerts](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/34-chon-topic-speakapp-alerts.png)

##### Bước 5: Xác nhận xóa topic

(1) Nhập “delete me”.  
(2) Nhấn Delete.

![Xác nhận xóa topic](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/35-xac-nhan-xoa-topic.png)

##### Bước 6: Mở AWS Budgets

(1) Tìm “budgets”.  
(2) Chọn Budgets.

![Mở AWS Budgets](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/36-mo-aws-budgets.png)

##### Bước 7: Xóa ngân sách

(1) Chọn speakapp-monthly-budget.  
(2) Nhấn Actions.  
(3) Chọn Delete, sau đó nhấn Confirm.

![Chọn ngân sách speakapp-monthly-budget](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/37-chon-ngan-sach-speakapp-monthly-budget.png)

![Minh chứng: Hộp thoại xác nhận xóa ngân sách](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/38-hop-thoai-xac-nhan-xoa-ngan-sach.png)

#### 5.3.12. IAM Roles và Access key (Người 2)

**Mục đích:** Xóa 3 role đã tạo khi các Lambda không còn sử dụng, sau đó vô hiệu hóa và xóa access key dài hạn của nguoi2-devops (mục 5.2.9.5).

##### Bước 1: Mở IAM

(1) Tìm “iam”.  
(2) Chọn IAM.

![Mở IAM](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/39-mo-iam.png)

##### Bước 2: Chọn các role cần xóa

(1) Chọn Roles.  
(2) Tìm “speakapp”.  
(3) Chọn 3 role: speakapp-lambda-api-role, speakapp-lambda-worker-role, speakapp-sonic-role.  
(4) Nhấn Delete.

![Chọn 3 role speakapp](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/40-chon-3-role-speakapp.png)

##### Bước 3: Xác nhận xóa

Nhập “delete” và nhấn Delete.

![Minh chứng: Hộp thoại xác nhận xóa 3 role](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/41-hop-thoai-xac-nhan-xoa-3-role.png)

##### Bước 4: Mở user nguoi2-devops

(1) Chọn IAM users.  
(2) Chọn user nguoi2-devops.

![Mở IAM](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/42-mo-iam.png)

![Danh sách IAM users](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/43-danh-sach-iam-users.png)

##### Bước 5: Vô hiệu hóa và xóa access key

(1) Chọn tab Security credentials, tại Access keys nhấn Actions → Delete.  
(2) Nhấn Deactivate, nhập Access key ID để xác nhận rồi nhấn Delete.

![Access key của nguoi2-devops](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/44-access-key-cua-nguoi2-devops.png)

![Xác nhận xóa access key](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/45-xac-nhan-xoa-access-key.png)

#### 5.3.13. (Tùy chọn) Kiểm tra lại qua AWS CLI

Mở **CloudShell** tại Region Tokyo và chạy các lệnh sau để xác nhận các tài nguyên của SpeakApp đã được xóa sạch:

```bash
aws apigateway get-rest-apis --region ap-northeast-1 --query "items[?name=='speakapp-api'].{Name:name,Id:id}"
aws lambda list-functions --region ap-northeast-1 --query "Functions[?FunctionName=='speakapp-api' || FunctionName=='speakapp-analyze-worker'].FunctionName"
aws lambda list-layers --region ap-northeast-1 --query "Layers[?LayerName=='nova-sonic-dependencies'].LayerName"
aws cognito-idp list-user-pools --max-results 60 --region ap-northeast-1 --query "UserPools[].{Name:Name,Id:Id}"
aws dynamodb list-tables --region ap-northeast-1 --query "TableNames[?@=='Topics' || @=='VoiceSessions' || @=='Transcripts' || @=='Mistakes']"
aws logs describe-log-groups --region ap-northeast-1 --log-group-name-prefix /aws/lambda/speakapp- --query "logGroups[].logGroupName"
```
