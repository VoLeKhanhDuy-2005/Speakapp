---
title : "Amazon API Gateway (REST API + Cognito Authorizer)"
date : 2026-12-14
weight : 4
chapter : false
pre : " <b> 5.1.4. </b> "
---

**Mục đích:** Xác thực request bằng Cognito Authorizer trước khi chuyển đến Lambda speakapp-api.

#### 5.1.4.1. Chuẩn bị

##### Bước 1: Lấy User Pool ID

(1) Vào mục **User pools** của Cognito Console.  
(2) Lấy <USER_POOL_ID> của pool đã tạo.

![User Pool ID](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/01-user-pool-id.png)

##### Bước 2: Mở User pool

Nhấn vào tên User pool đã tạo.

![Mở User pool](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/02-mo-user-pool.png)

##### Bước 3: Lấy Client ID

(1) Chọn **App clients**.  
(2) Sao chép **Client ID** của app client speakapp.

![Client ID](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/03-client-id.png)

#### 5.1.4.2. Tạo REST API

##### Bước 1: Mở API Gateway

(1) Tìm “apiga” trên thanh tìm kiếm.  
(2) Chọn **API Gateway**.

![Mở API Gateway](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/03a-mo-api-gateway.png)

Nhấn **Create API**.

![Nút Create API](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/04-nut-create-api.png)

##### Bước 2: Chọn REST API

Tại mục **REST API**, nhấn **Build**.

![Chọn REST API](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/05-chon-rest-api.png)

##### Bước 3: Đặt tên

(1) API name: speakapp-api.  
(2) Nhấn **Create API**.

![Đặt tên API](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/06-dat-ten-api.png)

#### 5.1.4.3. Tạo resource

##### Bước 1: Tạo /api

Tại **Resources**, nhấn **Create resource**.

![Nút Create resource](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/07-nut-create-resource.png)

(1) Resource path chọn /.  
(2) Resource name nhập api.  
(3) Nhấn **Create resource**.

![Resource /api](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/08-resource-api.png)

##### Bước 2: Tạo /api/health

(1) Chọn resource /api.  
(2) Nhấn **Create resource**.

![Chọn resource /api](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/09-chon-api.png)

(1) Resource path chọn /api/.  
(2) Resource name nhập health.  
(3) Nhấn **Create resource**.

![Resource /api/health](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/10-resource-health.png)

##### Bước 3: Tạo các resource còn lại

Thực hiện tương tự với (1) Resource path, (2) Resource name, (3) bật CORS (nếu có trong bảng) và (4) nhấn **Create resource**.

| Resource path (node cha) | Resource name | Bật CORS |
|---|---|---|
| /api/ | topics | Có |
| /api/ | voice-sessions | Có |
| /api/voice-sessions/ | {sessionId} | Không |
| /api/voice-sessions/{sessionId}/ | heartbeat | Có |
| /api/voice-sessions/{sessionId}/ | resume | Có |
| /api/voice-sessions/{sessionId}/ | complete | Có |
| /api/voice-sessions/{sessionId}/ | cancel | Có |
| /api/voice-sessions/{sessionId}/ | mistakes | Có |
| /api/voice-sessions/{sessionId}/ | audio-upload-url | Có |
| /api/ | me | Không |
| /api/me/ | quota | Có |

![Resource topics](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/11-resource-topics.png)

![Resource voice-sessions](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/12-resource-voice-sessions.png)

![Resource {sessionId}](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/13-resource-sessionid.png)

![Resource heartbeat](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/14-resource-heartbeat.png)

![Resource resume](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/15-resource-resume.png)

![Resource complete](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/16-resource-complete.png)

![Resource cancel](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/17-resource-cancel.png)

![Resource mistakes](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/18-resource-mistakes.png)

![Resource audio-upload-url](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/19-resource-audio-upload-url.png)

![Resource me](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/20-resource-me.png)

![Resource quota](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/21-resource-quota.png)

#### 5.1.4.4. Tạo method

##### Bước 1: Mở trang tạo method

Thực hiện mẫu với resource /api/health:  
(1) Chọn resource /api/health.  
(2) Nhấn **Create method**.

![Tạo method](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/22-tao-method.png)

##### Bước 2: Cấu hình integration

(1) Chọn Method type: **GET**.  
(2) Integration type: **Lambda function**.  
(3) Bật **Lambda proxy integration** (bắt buộc để Lambda nhận httpMethod, resource, pathParameters, requestContext.authorizer.claims).

![Chọn Lambda proxy integration](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/23-lambda-proxy.png)

##### Bước 3: Chọn Lambda function

(1) Region ap-northeast-1.  
(2) Chọn Lambda speakapp-api.  
(3) Nhấn **Create method**.

![Chọn Lambda speakapp-api](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/24-chon-lambda.png)

![Minh chứng: Tạo method thành công](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/25-method-thanh-cong.png)

##### Bước 4: Tạo các method còn lại

Thực hiện tương tự cho toàn bộ các endpoint trong bảng sau:

| HTTP Method | Resource path |
|---|---|
| GET | /api/me/quota |
| GET | /api/topics |
| GET | /api/voice-sessions |
| POST | /api/voice-sessions |
| POST | /api/voice-sessions/{sessionId}/audio-upload-url |
| POST | /api/voice-sessions/{sessionId}/cancel |
| POST | /api/voice-sessions/{sessionId}/complete |
| POST | /api/voice-sessions/{sessionId}/heartbeat |
| GET | /api/voice-sessions/{sessionId}/mistakes |
| POST | /api/voice-sessions/{sessionId}/resume |

#### 5.1.4.5. Cognito Authorizer

##### Bước 1: Tạo Authorizer

Ở menu trái của speakapp-api:  
(1) Chọn **Authorizers**.  
(2) Nhấn **Create authorizer**.

![Trang Authorizers](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/26-trang-authorizers.png)

(1) Authorizer name: speakapp-cognito-user-pool-authorizer.  
(2) Authorizer type: **Cognito**.  
(3) Cognito user pool Region: ap-northeast-1.  
(4) Chọn User Pool đã tạo.  
(5) Token source: Authorization.  
(6) Nhấn **Create authorizer**.

![Cấu hình Authorizer](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/27-cau-hinh-authorizer.png)

![Minh chứng: Authorizer đã tạo](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/28-authorizer-da-tao.png)

##### Bước 2: Quay lại trang Resources

Nhấn vào **speakapp-api** trên thanh điều hướng (hoặc chọn **Resources** ở menu trái) để quay lại danh sách resource.

![Quay lại trang Resources của speakapp-api](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/28a-chon-resources.png)

##### Bước 3: Gắn vào từng method

Thực hiện mẫu với GET /api/topics:  
(1) Chọn method GET /api/topics.  
(2) Mở tab **Method request**.  
(3) Nhấn **Edit**.

![Method request](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/29-method-request.png)

Sau đó cấu hình Authorizer:  
(1) Authorization: chọn speakapp-cognito-user-pool-authorizer.  
(2) Authorization scopes: nhập openid.  
(3) Nhấn **Add**, rồi nhấn **Save**.

![Chọn Authorizer và scope](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/30-chon-authorizer.png)

![Lưu Method request](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/31-luu-method-request.png)

![Minh chứng: Gắn Authorizer thành công](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/32-gan-thanh-cong.png)

Thực hiện tương tự cho **9 method sau**:

- GET /api/me/quota
- GET /api/voice-sessions
- POST /api/voice-sessions
- POST /api/voice-sessions/{sessionId}/audio-upload-url
- POST /api/voice-sessions/{sessionId}/cancel
- POST /api/voice-sessions/{sessionId}/complete
- POST /api/voice-sessions/{sessionId}/heartbeat
- GET /api/voice-sessions/{sessionId}/mistakes
- POST /api/voice-sessions/{sessionId}/resume

##### Bước 4: Deploy API

Sau khi gắn xong, nhấn **Deploy API**.

![Nút Deploy API](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/33-nut-deploy-api.png)

(1) Stage: chọn **\*New stage\***.  
(2) Stage name: prod.  
(3) Nhấn **Deploy**.

![Tạo stage prod](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/34-stage-prod.png)

![Minh chứng: Deploy thành công](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/35-deploy-thanh-cong.png)

#### 5.1.4.6. Chức năng của từng endpoint

| Endpoint | Chức năng | Khi nào frontend gọi? |
|---|---|---|
| GET /api/health | Kiểm tra API backend còn hoạt động không (không cần đăng nhập) | Khi test hệ thống hoặc monitoring |
| GET /api/topics | Lấy danh sách chủ đề đang hoạt động, hỗ trợ lọc theo level, từ khóa và phân trang | Khi mở trang chọn chủ đề |
| GET /api/me/quota | Xem số lượt đã dùng/còn lại trong ngày, thời gian đã dùng và phiên đang diễn ra (nếu có) | Khi mở Dashboard hoặc trước khi luyện |
| POST /api/voice-sessions | Tạo phiên luyện nói mới: kiểm tra quota, giữ chỗ (slot), trả về system prompt và credential tạm thời (STS) để kết nối voice | Khi nhấn Start Speaking |
| POST /api/voice-sessions/{sessionId}/heartbeat | Ghi nhận thời gian đã nói vào quota và trả về thời gian còn lại; trả 409 nếu phiên đã quá hạn, hoặc không còn ACTIVE (vd. đã hoàn tất/hủy từ tab khác); frontend nhận 409 sẽ dừng heartbeat và kết thúc phiên |
| POST /api/voice-sessions/{sessionId}/resume | Cấp lại credential tạm thời cho phiên đang diễn ra (giới hạn số lần và tần suất) | Khi người dùng bấm "Tiếp tục phiên cũ", khi reload trang/quay lại phòng đang có phiên hoặc sau khi kết nối AI bị ngắt do chờ quá lâu |
| POST /api/voice-sessions/{sessionId}/cancel | Hủy phiên đang diễn ra, ghi nhận thời gian đã dùng và giải phóng slot, không phân tích lỗi | Khi người dùng chọn hủy phiên cũ đang dở |
| POST /api/voice-sessions/{sessionId}/complete | Kết thúc phiên, lưu transcript và đưa vào hàng đợi SQS để AI phân tích lỗi bất đồng bộ | Khi nhấn Finish, hết thời gian, hoặc gửi lại từ bản sao lưu ở trang Sessions (có tự retry tối đa 3 lần) |
| GET /api/voice-sessions | Lấy lịch sử phiên luyện nói, hỗ trợ lọc theo trạng thái, từ khóa, có lỗi hay không và phân trang | Khi mở trang History |
| GET /api/voice-sessions/{sessionId}/mistakes | Xem trạng thái phân tích và danh sách lỗi AI đã tìm ra cho một phiên | Khi xem kết quả buổi luyện |
| POST /api/voice-sessions/{sessionId}/audio-upload-url | Cấp URL tạm thời (hết hạn sau 120 giây) để upload bản ghi âm tối đa 10 MB lên S3 | Tự động, ngay sau khi complete thành công |

#### 5.1.4.7. CORS cho REST API + React

Bật CORS cho các resource cần gọi từ trình duyệt:

##### Bước 1: Quay lại trang Resources

Nhấn vào **speakapp-api** trên thanh điều hướng (hoặc chọn **Resources** ở menu trái) để quay lại danh sách resource.

![Quay lại trang Resources của speakapp-api](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/28a-chon-resources.png)

##### Bước 2: Preflight OPTIONS

Thực hiện mẫu với resource /api/topics:  
(1) Chọn resource /api/topics.  
(2) Nhấn **Enable CORS**.

![Enable CORS cho /api/topics](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/36-enable-cors.png)

(1) Access-Control-Allow-Methods: tích chọn tất cả các lựa chọn hiển thị (GET/POST/OPTIONS tương ứng của resource).  
(2) Access-Control-Allow-Headers: Content-Type,Authorization.  
(3) Access-Control-Allow-Origin: https://d2x7zn5ucdcfbu.cloudfront.net (thay bằng domain CloudFront của bạn - xem cách lấy ở mục **5.1.3.1.4**).  
(4) Nhấn **Save**.

![Cấu hình CORS](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/37-cau-hinh-cors.png)

Thực hiện tương tự cho **8 resource còn lại**:

- /api/me/quota
- /api/voice-sessions
- /api/voice-sessions/{sessionId}/audio-upload-url
- /api/voice-sessions/{sessionId}/cancel
- /api/voice-sessions/{sessionId}/complete
- /api/voice-sessions/{sessionId}/heartbeat
- /api/voice-sessions/{sessionId}/mistakes
- /api/voice-sessions/{sessionId}/resume

##### Bước 3: Deploy lại

Nhấn **Deploy API**, (1) chọn stage prod, (2) nhấn **Deploy**.

![Nút Deploy API sau khi bật CORS](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/38-deploy-sau-cors.png)

![Chọn stage prod](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/39-chon-stage.png)

![Minh chứng: Deploy CORS thành công](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/40-deploy-cors-thanh-cong.png)

