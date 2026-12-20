---
title : "Lambda Worker và Lambda Layer"
date : 2026-12-14
weight : 5
chapter : false
pre : " <b> 5.1.5. </b> "
---

**Mục đích:** Nhận yêu cầu từ SQS, gọi Nova 2.5 Sonic để phân tích lỗi từ bản ghi chữ và lưu kết quả.

#### 5.1.5.1. Tạo function

##### Bước 1: Mở Lambda

(1) Tìm “lambda” trên thanh tìm kiếm.  
(2) Chọn **Lambda**.

![Mở AWS Lambda](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/00-mo-lambda.png)

(1) Chọn **Event Functions** trong Lambda Console.  
(2) Nhấn **Create Event Function**.

![Nút Create Event Function](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/01-nut-create-function.png)

##### Bước 2: Tên và runtime

(1) Function name: speakapp-analyze-worker.  
(2) Runtime: Python 3.12.

![Tên và runtime](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/02-ten-va-runtime.png)

##### Bước 3: Chọn execution role

Tại **Additional settings**:  
(1) Bật **Custom execution role**.  
(2) Chọn speakapp-lambda-worker-role (được tạo ở mục **5.2.5** — DevOps & Hạ tầng).  
(3) Nhấn **Save**.

![Custom execution role](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/03-custom-role.png)

##### Bước 4: Tạo function

Nhấn **Create Event Function**.

![Tạo function](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/04-tao-function.png)

##### Bước 5: Đóng hướng dẫn

Nhấn **Dismiss**.

![Đóng hộp hướng dẫn](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/05-dong-huong-dan.png)

![Minh chứng: Tạo function thành công](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/06-tao-thanh-cong.png)

##### Bước 6: Cấu hình Memory và Timeout

(1) Chọn tab **Configuration**.  
(2) Chọn **General configuration**.  
(3) Nhấn **Edit**.

![General configuration](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/07-general-configuration.png)

Nhập Memory **256 MB** và Timeout **30 giây**.

![Memory 256 MB](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/08-memory.png)

Nhấn **Save**.

![Lưu cấu hình](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/09-luu-cau-hinh.png)

#### 5.1.5.2. Tạo Lambda Layer trên Windows

Thư viện phụ thuộc được đóng gói trong Lambda Layer, tách biệt với mã nguồn của function.

##### Bước 1: Tạo thư mục

Mở PowerShell trong VS Code, chạy:

```powershell
mkdir nova-sonic-layer
cd nova-sonic-layer
mkdir python
```

![Minh chứng: Tạo thư mục thành công](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/10-tao-thu-muc.png)

##### Bước 2: Cài thư viện tương thích Lambda

```powershell
python -m pip install "aws-sdk-bedrock-runtime[awscrt]" --platform manylinux2014_x86_64 --platform manylinux_2_28_x86_64 --implementation cp --python-version 3.12 --only-binary=:all: --target python
```

![Minh chứng: Cài thư viện thành công](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/11-cai-thu-vien.png)

##### Bước 3: Nén ZIP

Nén thư mục python thành file nova-sonic-layer.zip.

![File nova-sonic-layer.zip](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/12-file-zip.png)

#### 5.1.5.3. Upload và gắn Layer

##### Bước 1: Tạo layer

(1) Mở Lambda Console, chọn **Layers**.  
(2) Nhấn **Create layer**.

![Create layer](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/13-create-layer.png)

##### Bước 2: Cấu hình layer

(1) Name: nova-sonic-dependencies.  
(2) Compatible architectures: x86_64.  
(3) Runtime: Python 3.12.  
(4) Chọn **Create from a .zip file**.  
(5) Nhấn **Choose file**, chọn nova-sonic-layer.zip.

![Cấu hình layer](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/14-cau-hinh-layer.png)

Nhấn **Create**.

![Upload file ZIP](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/15-upload-zip.png)

##### Bước 3: Mở function

(1) Chọn **Event Functions**.  
(2) Chọn **speakapp-analyze-worker**.

![Chọn function speakapp-analyze-worker](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/11a-chon-worker-function.png)

Mở tab **Code**, kéo xuống **Layers**, chọn **Edit**, nhấn **Add a layer**.

![Tab Code](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/16-tab-code.png)

![Phần Layers](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/17-phan-layers.png)

![Add a layer](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/18-add-layer.png)

##### Bước 4: Custom layers

(1) Chọn **Custom layers**.  
(2) Chọn nova-sonic-dependencies.  
(3) Chọn version vừa tạo.  
(4) Nhấn **Add**.

![Chọn custom layer](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/19-custom-layer.png)

Nhấn **Save**.

![Minh chứng: Gắn layer](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/20-gan-layer.png)

#### 5.1.5.4. Biến môi trường

##### Bước 1: Mở Environment variables

Chọn **Configuration → Environment variables → Edit**.

![Environment variables](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/21-environment-variables.png)

##### Bước 2: Thêm 7 biến

Nhấn **Add environment variable** 7 lần.

![Thêm biến](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/22-them-bien.png)

##### Bước 3: Nhập giá trị

(1) Nhập 7 cặp key–value bên dưới.  
(2) Nhấn **Save**.

```
TOPICS_TABLE=Topics
TRANSCRIPTS_TABLE=Transcripts
MISTAKES_TABLE=Mistakes
VOICE_SESSIONS_TABLE=VoiceSessions
MODEL_ID=amazon.nova-2-5-sonic
SONIC_REGION=ap-northeast-1
SONIC_TIMEOUT_SECONDS=22
```

![Biến môi trường Worker](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/23-bien-worker.png)

#### 5.1.5.5. Dán code và deploy

Tải mã nguồn mẫu: [lambda_worker_hoan_chinh.py](/source-code/lambda_worker_hoan_chinh.py)

##### Bước 1: Deploy

(1) Mở tab **Code**.  
(2) Dán code từ file lambda_worker_hoan_chinh.py vào lambda_function.py.  
(3) Nhấn **Deploy**.

![Dán code Worker](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/24-dan-code.png)

![Minh chứng: Deploy thành công](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/25-deploy-thanh-cong.png)

#### 5.1.5.6. Gắn SQS Trigger

**Mục đích:** Kết nối queue speakapp-tasks (được tạo ở mục **5.2.6** - DevOps & Hạ tầng) làm nguồn kích hoạt tự động cho speakapp-analyze-worker mỗi khi có yêu cầu phân tích mới.

##### Bước 1: Mở trang Add trigger

Trong function speakapp-analyze-worker:  
(1) Chọn tab **Configuration**.  
(2) Chọn **Triggers**.  
(3) Nhấn **Add trigger**.

![Mở trang Add trigger](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/26-mo-add-trigger.png)

##### Bước 2: Cấu hình SQS trigger

(1) Trigger configuration: chọn **SQS**.  
(2) SQS queue: chọn speakapp-tasks.  
(3) Bật **Activate trigger**.

![Cấu hình SQS queue và Activate trigger](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/27-cau-hinh-sqs-trigger-1.png)

(4) Batch size: nhập 1.  
(5) Maximum concurrency: nhập 2 (giới hạn số worker chạy song song để kiểm soát chi phí).

![Cấu hình Batch size và Maximum concurrency](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/28-cau-hinh-sqs-trigger-2.png)

(6) Nhấn **Add**.

![Xác nhận thêm SQS trigger](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/29-xac-nhan-add-trigger.png)

![Minh chứng: Thêm SQS trigger thành công](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/30-trigger-thanh-cong.png)
