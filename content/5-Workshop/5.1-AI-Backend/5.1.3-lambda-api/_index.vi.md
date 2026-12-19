---
title : "Lambda API (Voice Broker)"
date : 2026-12-14
weight : 3
chapter : false
pre : " <b> 5.1.3. </b> "
---

**Mục đích:** Kiểm tra đầu vào và hạn mức, cấp credentials ngắn hạn cho trình duyệt, lưu bản ghi chữ, đưa yêu cầu phân tích vào SQS và tạo presigned URL cho audio.

#### 5.1.3.1. Chuẩn bị

**5.1.3.1.1. Lấy ANALYZE_QUEUE_URL (Amazon SQS)**

##### Bước 1: Mở Amazon SQS và chọn queue

(1) Tìm “sqs” trên thanh tìm kiếm.  
(2) Chọn **Simple Queue Service**.

![Mở Amazon SQS](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/00-mo-sqs.png)

(1) Chọn **Queues**.  
(2) Chọn queue speakapp-tasks (được tạo ở mục **5.2.6** — DevOps & Hạ tầng).

![Danh sách queue](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/01-danh-sach-queue.png)

##### Bước 2: Sao chép URL

URL có dạng https://sqs.ap-northeast-1.amazonaws.com/<ACCOUNT_ID>/speakapp-tasks.

![URL của speakapp-tasks](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/02-url-speakapp-tasks.png)

**5.1.3.1.2. Lấy AUDIO_BUCKET (Amazon S3)**

##### Bước 1: Mở Amazon S3

(1) Tìm “s3” trên thanh tìm kiếm.  
(2) Chọn **S3**.

![Mở Amazon S3](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/02a-mo-s3.png)

##### Bước 2: Lấy tên AUDIO_BUCKET

Ghi lại tên bucket audio (speakapp-audio-utehihihaha, được tạo ở mục **5.2.3** — DevOps & Hạ tầng).

![Tên bucket AUDIO_BUCKET](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/02b-audio-bucket.png)

**5.1.3.1.3. Lấy COGNITO_APP_CLIENT_ID (Amazon Cognito)**

##### Bước 1: Mở Amazon Cognito

(1) Tìm “cognito” trên thanh tìm kiếm.  
(2) Chọn **Cognito**.

![Mở Amazon Cognito](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/02c-mo-cognito.png)

##### Bước 2: Lấy COGNITO_APP_CLIENT_ID

Chọn User Pool đã tạo ở mục **5.1.2** (User pool - -afsmw).

![Chọn User Pool](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/02d-chon-user-pool.png)

(1) Chọn **App clients**.  
(2) Sao chép **Client ID** của app client speakapp.

![Lấy Client ID của app client speakapp](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/02e-cognito-app-client-id.png)

**5.1.3.1.4. Lấy CORS_ALLOW_ORIGIN (Amazon CloudFront)**

##### Bước 1: Mở CloudFront

(1) Tìm “cloudfront” trên thanh tìm kiếm.  
(2) Chọn **CloudFront**.

![Mở Amazon CloudFront](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/02f-mo-cloudfront.png)

##### Bước 2: Lấy CORS_ALLOW_ORIGIN

Chọn distribution **speakapp-webui** (được tạo ở mục **5.2.3** — DevOps & Hạ tầng).

![Chọn distribution speakapp-webui](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/02g-chon-distribution.png)

Sao chép **Distribution domain name** (trong ảnh là d2x7zn5ucdcfbu.cloudfront.net), sau đó thêm tiền tố https:// (thành https://d2x7zn5ucdcfbu.cloudfront.net) để dùng cho biến CORS_ALLOW_ORIGIN.

![Lấy Distribution domain name cho CORS_ALLOW_ORIGIN](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/02h-cors-allow-origin.png)

#### 5.1.3.2. Tạo function

##### Bước 1: Mở Lambda

(1) Tìm “lambda” trên thanh tìm kiếm.  
(2) Chọn **Lambda**.

![Mở AWS Lambda](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/02i-mo-lambda.png)

(1) Chọn **Event Functions** trong Lambda Console.  
(2) Nhấn **Create Event Function**.

![Nút Create Event Function](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/03-nut-create-function.png)

##### Bước 2: Tên và runtime

(1) Function name: speakapp-api.  
(2) Runtime: Python 3.12.

![Tên và runtime](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/04-ten-va-runtime.png)

##### Bước 3: Execution role

Tại **Additional settings**:  
(1) Bật **Custom execution role**.  
(2) Chọn speakapp-lambda-api-role (được tạo ở mục **5.2.5** — DevOps & Hạ tầng).  
(3) Nhấn **Save**.

![Chọn execution role](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/05-chon-role.png)

##### Bước 4: Tạo function

Nhấn **Create Event Function**.

![Xác nhận tạo function](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/06-xac-nhan-tao.png)

##### Bước 5: Đóng hướng dẫn

Nhấn **Dismiss**.

![Đóng hộp hướng dẫn](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/07-dong-huong-dan.png)

#### 5.1.3.3. Cấu hình timeout

##### Bước 1: Mở cấu hình chung

(1) Chọn tab **Configuration**.  
(2) Chọn **General configuration**.  
(3) Nhấn **Edit**.

![General configuration](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/08-general-configuration.png)

##### Bước 2: Đặt timeout

(1) Nhập timeout **10** giây.  
(2) Nhấn **Save**.

![Timeout 10 giây](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/09-timeout.png)

#### 5.1.3.4. Biến môi trường

##### Bước 1: Mở Environment variables

(1) Chọn tab **Configuration**.  
(2) Chọn **Environment variables**.  
(3) Nhấn **Edit**.

![Environment variables](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/10-environment-variables.png)

##### Bước 2: Thêm biến

Nhấn **Add environment variable** để thêm dòng nhập.

![Thêm biến môi trường](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/11-them-bien.png)

##### Bước 3: Nhập các cặp key–value

Nhập các giá trị sau rồi nhấn **Save**.

```
ANALYZE_QUEUE_URL=https://sqs.ap-northeast-1.amazonaws.com/<ACCOUNT_ID>/speakapp-tasks
AUDIO_BUCKET=speakapp-audio-utehihihaha
COGNITO_APP_CLIENT_ID=<CLIENT_ID>
CORS_ALLOW_ORIGIN=https://d2x7zn5ucdcfbu.cloudfront.net
LATE_COMPLETE_SECONDS=300
MAX_GLOBAL_ACTIVE=20
MAX_RESUMES=20
MAX_SESSION_SECONDS=420
MAX_SESSIONS_PER_DAY=5
MISTAKES_TABLE=Mistakes
SONIC_MODEL=amazon.nova-2-5-sonic
SONIC_ROLE_ARN=arn:aws:iam::<ACCOUNT_ID>:role/speakapp-sonic-role
TOPICS_TABLE=Topics
TRANSCRIPTS_TABLE=Transcripts
VOICE_AUTH_MODE=sts-lab
VOICE_SESSIONS_TABLE=VoiceSessions
```

![Biến môi trường (phần đầu)](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/12-bien-moi-truong-1.png)

![Biến môi trường (phần cuối)](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/13-bien-moi-truong-2.png)

#### 5.1.3.5. Dán code và deploy

Tải mã nguồn mẫu: [lambda_api_hoan_chinh.py](/source-code/lambda_api_hoan_chinh.py)

##### Bước 1: Deploy

(1) Mở tab **Code**.  
(2) Dán code từ file lambda_api_hoan_chinh.py vào file lambda_function.py.  
(3) Nhấn **Deploy**.

![Dán code Lambda API](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/14-dan-code.png)

![Minh chứng: Deploy thành công](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/15-deploy-thanh-cong.png)

