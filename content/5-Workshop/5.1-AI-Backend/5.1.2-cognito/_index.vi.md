---
title : "Amazon Cognito User Pool"
date : 2026-12-14
weight : 2
chapter : false
pre : " <b> 5.1.2. </b> "
---

**Mục đích:** Quản lý đăng ký, đăng nhập và token JWT cho người dùng.

#### 5.1.2.1. Chuẩn bị

##### Bước 1: Mở CloudFront

(1) Tìm “cloudfront” trên thanh tìm kiếm.  
(2) Chọn **CloudFront**.

![Mở Amazon CloudFront](/images/5-Workshop/5.1-AI-Backend/5.1.2-cognito/01-mo-cloudfront.png)

##### Bước 2: Mở distribution

(1) Chọn **Distributions**.  
(2) Nhấn vào **speakapp-webui** được tạo ở mục **5.2.3** (DevOps & Hạ tầng).

![Chọn distribution speakapp-webui](/images/5-Workshop/5.1-AI-Backend/5.1.2-cognito/02-chon-distribution.png)

##### Bước 3: Sao chép domain

Sao chép **Distribution domain name** (ví dụ d2x7zn5ucdcfbu.cloudfront.net).

![Distribution domain name](/images/5-Workshop/5.1-AI-Backend/5.1.2-cognito/03-distribution-domain.png)

#### 5.1.2.2. Tạo User Pool

##### Bước 1: Mở Cognito

(1) Tìm “cognito” trên thanh tìm kiếm.  
(2) Chọn **Cognito**.

![Mở Amazon Cognito](/images/5-Workshop/5.1-AI-Backend/5.1.2-cognito/03a-mo-cognito.png)

(1) Vào mục **User pools** của Cognito Console, Region Tokyo.  
(2) Nhấn **Create user pool**.

![Trang User pools](/images/5-Workshop/5.1-AI-Backend/5.1.2-cognito/04-trang-user-pools.png)

##### Bước 2: Khai báo ứng dụng

(1) Application type: **Single-page application (SPA)**.  
(2) Application name: speakapp.

![Loại ứng dụng SPA](/images/5-Workshop/5.1-AI-Backend/5.1.2-cognito/05-loai-ung-dung-spa.png)

##### Bước 3: Tùy chọn đăng nhập

(1) Sign-in: chọn **Email**.  
(2) Self-registration: chọn **Enable self-registration** (cho phép đăng ký).

![Đăng nhập bằng Email](/images/5-Workshop/5.1-AI-Backend/5.1.2-cognito/06-dang-nhap-email.png)

##### Bước 4: Return URL

(1) Nhập https://<Distribution domain name của bạn>/callback (ví dụ https://d2x7zn5ucdcfbu.cloudfront.net/callback) vào ô **Return URL**.  
(2) Nhấn **Create user directory**.

![Return URL](/images/5-Workshop/5.1-AI-Backend/5.1.2-cognito/07-return-url.png)

Kết quả tạo thành công
![Minh chứng: User pool đã tạo](/images/5-Workshop/5.1-AI-Backend/5.1.2-cognito/08-user-pool-da-tao.png)

#### 5.1.2.3. Cấu hình Sign-out URL và OIDC scopes

##### Bước 1: Mở cấu hình Login pages

(1) Chọn **App clients**.  
(2) Chọn app client speakapp.

![Chọn app client speakapp](/images/5-Workshop/5.1-AI-Backend/5.1.2-cognito/08a-chon-app-client.png)

(1) Chọn tab **Login pages**.  
(2) Nhấn **Edit** tại mục **Managed login pages configuration**.

![Mở chỉnh sửa Login pages](/images/5-Workshop/5.1-AI-Backend/5.1.2-cognito/09-login-pages-edit.png)

##### Bước 2: Thêm Allowed sign-out URLs

Tại mục **Allowed sign-out URLs - optional**:  
(1) Nhấn **Add another URL**.  
(2) Nhập https://<Distribution domain name của bạn> (ví dụ https://d2x7zn5ucdcfbu.cloudfront.net).

![Thêm Allowed sign-out URL](/images/5-Workshop/5.1-AI-Backend/5.1.2-cognito/10-sign-out-url.png)

##### Bước 3: Bật OIDC scopes và lưu

Tại mục **OpenID Connect scopes**:  
(1) Mở danh sách **Select OIDC scopes**.  
(2) Tích chọn thêm **Profile** (giữ nguyên **OpenID**, **Email**, **Phone**).

![Chọn OpenID Connect scopes](/images/5-Workshop/5.1-AI-Backend/5.1.2-cognito/11-oidc-scopes.png)

Nhấn **Save changes**.

![Lưu cấu hình Login pages](/images/5-Workshop/5.1-AI-Backend/5.1.2-cognito/12-save-changes.png)
