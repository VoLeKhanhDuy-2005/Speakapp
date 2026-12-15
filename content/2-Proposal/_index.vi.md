---
title: "Bản đề xuất"
date: 2026-12-14
weight: 2
chapter: false
pre: " <b> 2. </b> "
---

# AI SpeakApp

## Ứng dụng luyện nói tiếng Anh thời gian thực với AI trên AWS

### Thông tin nhóm dự án

| STT | Họ và tên        | Mã số sinh viên | Vai trò     |
| --: | ---------------- | --------------- | ----------- |
|   1 | Võ Lê Khánh Duy  | 23110196        | Trưởng nhóm |
|   2 | Văn Phú Hiền     | 23110213        | Thành viên  |
|   3 | Trần Triều Dương | 23110200        | Thành viên  |
|   4 | Nguyễn Tấn Thành | 23133068        | Thành viên  |

### PHẦN 1. TỔNG QUAN DỰ ÁN

#### 1.1 Bối cảnh

Trong quá trình học ngoại ngữ, kỹ năng nói tiếng Anh (Speaking) thường là rào cản lớn nhất đối với người học do thiếu môi trường giao tiếp thường xuyên, tâm lý ngại mắc lỗi và chi phí cao khi luyện tập cùng giáo viên bản ngữ. Phần lớn các ứng dụng luyện nói truyền thống chỉ dừng ở mức nhận diện câu đọc mẫu hoặc hiển thị dòng sửa lỗi ngữ pháp thụ động sau khi hoàn thành bài tập, khiến người học khó hình thành phản xạ tự nhiên và dễ lặp lại lỗi cũ.

Các mô hình AI xử lý giọng nói theo thời gian thực cho phép người học trò chuyện hai chiều thay vì chỉ đọc câu mẫu hoặc nhận góp ý sau bài tập. AI SpeakApp cho phép người học luyện nói theo chủ đề với AI nhập vai. Khi người học mắc lỗi, AI tiếp tục hội thoại dựa trên câu vừa nghe; sau buổi nói, hệ thống phân tích transcript và lưu lỗi để người học xem lại. Ứng dụng dùng kiến trúc serverless trên AWS, tính phí theo mức sử dụng và mở rộng theo tải.

#### 1.2 Mục tiêu

**Mục tiêu chức năng**

- Cung cấp giao diện web cho phép người dùng đăng ký, đăng nhập và quản lý phiên luyện nói an toàn.
- Cho phép chọn chủ đề hội thoại nhập vai và giao tiếp giọng nói hai chiều với AI theo thời gian thực.
- Tự động tạo bản ghi chữ (transcript) của buổi hội thoại và hỗ trợ lưu trữ tệp ghi âm (tùy chọn).
- Tự động phân tích lỗi sai tiếng Anh sau mỗi buổi nói và lưu lịch sử lỗi theo từng người dùng để ôn tập.
- Kiểm soát hạn mức sử dụng (một phiên/người dùng, thời lượng theo ngày, số phiên toàn hệ thống và công tắc `voice_enabled`) để đảm bảo công bằng và kiểm soát chi phí.

**Mục tiêu kỹ thuật**

- Triển khai kiến trúc serverless sáu lớp trên AWS tại Region Asia Pacific (Tokyo), kết hợp lớp biên toàn cầu Amazon CloudFront và AWS WAF.
- Kết nối stream âm thanh hai chiều độ trễ thấp trực tiếp từ trình duyệt tới Amazon Bedrock Nova 2.5 Sonic thông qua Voice Broker cấp credentials tạm thời, quyền tối thiểu bằng AWS STS.
- Tái sử dụng một model Nova 2.5 Sonic cho hội thoại giọng nói thời gian thực và phân tích lỗi bất đồng bộ qua Amazon SQS, DLQ và AWS Lambda (Worker).
- Áp dụng bảo mật nhiều lớp gồm HTTPS, Origin Access Control (OAC), hai Web ACL của AWS WAF, Cognito JWT Authorizer, session policy theo nguyên tắc Least Privilege và Presigned URL cho tệp âm thanh.
- Thiết lập giám sát tập trung và cảnh báo vượt ngưỡng ngân sách bằng Amazon CloudWatch, Amazon SNS và AWS Budgets.

#### 1.3 Phạm vi dự án

**Phạm vi chức năng**

- Quản lý tài khoản và xác thực người dùng qua Amazon Cognito User Pool.
- Quản lý danh sách chủ đề hội thoại và kịch bản nhập vai phản ứng theo lỗi sai.
- Cấp phát phiên thoại, kiểm soát hạn mức trong DynamoDB và theo dõi thời lượng qua heartbeat định kỳ.
- Hội thoại giọng nói hai chiều trực tiếp với Nova 2.5 Sonic và trích xuất bản ghi chữ.
- Phân tích lỗi sai bất đồng bộ qua SQS, chuẩn hóa kết quả theo schema JSON cố định và lưu lịch sử lỗi.
- Lưu trữ riêng tư bản ghi âm trên Amazon S3 thông qua Presigned URL có thời hạn ngắn.

**Phạm vi triển khai**

- **Biên và Frontend:** Amazon S3 (Web UI), Amazon CloudFront (OAC), AWS WAF với hai Web ACL gắn với CloudFront và API Gateway.
- **Xác thực và API:** Amazon Cognito User Pool, Amazon API Gateway (Cognito Authorizer).
- **AI và xử lý serverless:** Amazon Bedrock (Nova 2.5 Sonic), AWS Lambda (API + Voice Broker), AWS IAM/STS (Sonic Role), Amazon SQS + DLQ và AWS Lambda (Worker).
- **Lưu trữ và giám sát:** Amazon DynamoDB, Amazon S3 (Audio Private), Amazon CloudWatch, Amazon SNS và AWS Budgets.

**Ngoài phạm vi hiện tại**

- Phát triển chi tiết mã nguồn frontend từ đầu (sử dụng sẵn bản build giao diện web tĩnh).
- Chấm điểm phát âm chi tiết theo từng âm (phoneme-level scoring).
- Hỗ trợ ngôn ngữ khác ngoài tiếng Anh.
- Xây dựng pipeline triển khai tự động CI/CD.

#### 1.4 Tổng quan giải pháp

AI SpeakApp kết hợp hội thoại thời gian thực với phân tích transcript sau buổi nói. Khi người dùng mở phiên, Lambda (API) kiểm tra hạn mức trong DynamoDB, gọi AWS STS để assume IAM Role (Sonic), rồi trả credentials tạm thời có quyền giới hạn để trình duyệt kết nối trực tiếp với Nova 2.5 Sonic. Sau buổi nói, API lưu transcript vào DynamoDB và gửi yêu cầu phân tích qua SQS. Lambda (Worker) gửi transcript tới `InvokeModelWithBidirectionalStream`, chuẩn hóa danh sách lỗi thành JSON rồi lưu kết quả.

**Bảng 1.1. Tổng quan dự án**

| Hạng mục             | Mô tả                                                                                                                |
| -------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Tên dự án            | AI SpeakApp                                                                                                          |
| Loại hệ thống        | Ứng dụng luyện nói tiếng Anh thời gian thực với AI                                                                   |
| Đối tượng sử dụng    | Người học tiếng Anh cần luyện phản xạ giao tiếp và ôn tập lỗi sai                                                    |
| Mô hình AI cốt lõi   | Amazon Bedrock – Nova 2.5 Sonic (hội thoại giọng nói và phân tích văn bản)                                           |
| Nền tảng đám mây     | AWS – Region Asia Pacific (Tokyo)                                                                                    |
| Kiến trúc triển khai | Serverless sáu lớp (event-driven và bidirectional streaming)                                                         |
| Dịch vụ AWS          | S3, CloudFront, WAF, Cognito, API Gateway, Lambda, IAM/STS, SQS (+ DLQ), Bedrock, DynamoDB, CloudWatch, SNS, Budgets |
| Lưu trữ dữ liệu      | Amazon DynamoDB và Amazon S3 (Web UI tĩnh và Audio riêng tư)                                                         |
| Giám sát và chi phí  | CloudWatch, SNS, AWS Budgets; ước tính 76,50 USD/tháng cho 100 MAU                                                   |

### PHẦN 2. PHÂN TÍCH BÀI TOÁN VÀ GIẢI PHÁP ĐỀ XUẤT

#### 2.1 Phát biểu bài toán

Trong quá trình tự luyện nói tiếng Anh, người học và hệ thống kỹ thuật thường đối mặt với bốn vấn đề chính:

- **Thiếu tương tác thực tế và khó ghi nhớ lỗi sai:** Công cụ học truyền thống chủ yếu kiểm tra đọc theo mẫu hoặc sửa lỗi ngữ pháp bằng văn bản sau khi làm bài, khiến người học thiếu phản xạ giao tiếp thực tế và nhanh quên lỗi đã mắc.
- **Độ trễ cao ở kiến trúc AI ghép nối:** Chuỗi Speech-to-Text → LLM → Text-to-Speech phải trung chuyển dữ liệu qua nhiều máy chủ, làm tăng độ trễ và giảm tính tự nhiên của hội thoại.
- **Rủi ro bảo mật khi kết nối trực tiếp từ trình duyệt:** Cấp AWS credentials dài hạn hoặc quyền quá rộng để giảm độ trễ có thể làm lộ khóa truy cập và bị khai thác trái phép.
- **Khó kiểm soát chi phí và phiên đồng thời:** Token giọng nói có chi phí cao; Amazon Bedrock giới hạn mặc định 20 phiên stream hai chiều đồng thời cho mỗi tài khoản trong mỗi Region. Nếu không kiểm soát thời lượng, số phiên và lưu lượng phân tích nền, hệ thống có thể cạn hạn mức hoặc vượt ngân sách.

#### 2.2 Giải pháp đề xuất

Giải pháp gồm bốn phần:

- AI nhập vai theo chủ đề và phản hồi dựa trên câu người học vừa nói, để lỗi xuất hiện trong ngữ cảnh hội thoại.
- Để giảm độ trễ, trình duyệt stream âm thanh hai chiều trực tiếp với Nova 2.5 Sonic bằng SigV4. Lambda (API) cấp credentials tạm thời qua AWS STS; session policy giới hạn quyền gọi model và gắn session tag `userId`. DynamoDB cùng heartbeat dùng để kiểm soát thời lượng phiên.
- Sau buổi nói, Lambda (API) gửi transcript qua SQS để Lambda (Worker) phân tích bằng Nova 2.5 Sonic. Giới hạn concurrency và retry/backoff giúp xử lý throttling mà không chiếm hết hạn mức phiên dành cho người dùng.
- Cognito Authorizer xác thực request; hai Web ACL của AWS WAF bảo vệ CloudFront và API Gateway. Bản ghi âm dùng Presigned URL ngắn hạn, còn AWS Budgets theo dõi chi phí.

#### 2.3 Luồng hoạt động hệ thống

Quy trình hoạt động tổng thể gồm năm giai đoạn:

1. **Truy cập và xác thực:** Người dùng truy cập ứng dụng qua HTTPS, request được lọc qua CloudFront và AWS WAF; sau đó đăng nhập bằng Cognito User Pool để nhận JWT.
2. **Chọn chủ đề và xin phiên thoại:** Frontend lấy danh sách chủ đề và yêu cầu mở phiên. Lambda (API/Voice Broker) kiểm tra hạn mức trong DynamoDB, assume IAM Role (Sonic) qua STS và trả credentials tạm thời, `sessionId` cùng `maxSeconds`.
3. **Hội thoại giọng nói thời gian thực:** Trình duyệt stream âm thanh hai chiều trực tiếp tới Nova 2.5 Sonic và gửi heartbeat định kỳ để cập nhật thời lượng, đóng stream khi hết `maxSeconds`.
4. **Lưu dữ liệu và phân tích lỗi bất đồng bộ:** Frontend gửi transcript tới API và tùy chọn tải âm thanh lên S3 bằng Presigned URL. Lambda (API) lưu transcript, giải phóng vị trí phiên và đẩy yêu cầu vào SQS; Lambda (Worker) phân tích rồi lưu lỗi vào `Mistakes`.
5. **Giám sát và cảnh báo:** CloudWatch theo dõi log và lỗi DLQ; AWS Budgets theo dõi chi phí; SNS gửi email cảnh báo tới quản trị viên.

#### 2.4 Lợi ích của giải pháp đề xuất

- Người học có thể luyện hội thoại theo chủ đề và xem lại các lỗi được lưu sau mỗi buổi nói.
- Lambda xử lý request theo nhu cầu; SQS tách phần phân tích transcript khỏi phiên thoại, nên tác vụ nền không phải giữ người dùng chờ kết quả.
- Cognito, WAF và credentials STS có quyền giới hạn bảo vệ các điểm truy cập chính. Hạn mức phiên và AWS Budgets giúp theo dõi, kiểm soát mức sử dụng.
- Với giả định 100 MAU trong bảng 5.1, chi phí dự kiến là 76,50 USD/tháng.

### PHẦN 3. THIẾT KẾ VÀ KIẾN TRÚC HỆ THỐNG

#### 3.1 Kiến trúc tổng thể hệ thống

AI SpeakApp được thiết kế theo kiến trúc serverless gồm sáu lớp, tách biệt luồng tương tác thời gian thực và xử lý bất đồng bộ:

1. **Biên và Frontend:** S3 (Web UI) lưu giao diện tĩnh ở chế độ private; CloudFront đọc qua OAC, phân phối HTTPS và định tuyến `/api/*` tới API Gateway. Hai Web ACL của WAF bảo vệ CloudFront và API Gateway, bao gồm rate-based rule.
2. **Xác thực và API:** Cognito User Pool quản lý đăng ký, đăng nhập và JWT; API Gateway dùng Cognito Authorizer xác thực request trước khi gọi Lambda.
3. **AI hội thoại giọng nói:** Nova 2.5 Sonic xử lý nghe/nói hai chiều theo thời gian thực, cấu hình vai diễn theo chủ đề và trả transcript.
4. **Xử lý nghiệp vụ và phân tích bất đồng bộ:** Lambda (API) đóng vai trò Voice Broker, kiểm tra hạn mức, tạo Presigned URL và gọi STS để assume IAM Role (Sonic) với session policy cùng tag `userId`. SQS + DLQ chuyển phần phân tích transcript ra khỏi luồng hội thoại. Lambda (Worker) dùng execution role riêng và giới hạn concurrency; worker gửi transcript tới Nova 2.5 Sonic qua `InvokeModelWithBidirectionalStream`, kiểm tra JSON rồi retry/backoff nếu gặp throttling.
5. **Dữ liệu và lưu trữ:** DynamoDB lưu chủ đề, transcript, lịch sử lỗi và trạng thái/hạn mức phiên. S3 Audio là bucket private riêng, chỉ nhận bản ghi qua Presigned URL ngắn hạn.
6. **Giám sát và chi phí:** CloudWatch thu thập log và cảnh báo khi DLQ có message lỗi; SNS gửi email; AWS Budgets theo dõi chi phí cho các luồng giọng nói và văn bản.

**Hình 3.1. Kiến trúc tổng thể hệ thống**

![Kiến trúc tổng thể hệ thống](/images/architecture.png)

#### 3.2 Kiến trúc triển khai trên AWS

Hệ thống triển khai tại Asia Pacific (Tokyo – `ap-northeast-1`) để phục vụ người dùng tại Việt Nam và đáp ứng route In-Region của Nova 2.5 Sonic. Web ACL của AWS WAF gắn với CloudFront triển khai tại US East (N. Virginia – `us-east-1`) theo đặc thù dịch vụ toàn cầu.

**Bảng 3.1. Các dịch vụ AWS sử dụng**

| Dịch vụ AWS                     | Nhóm chức năng        | Vai trò trong hệ thống                                                            |
| ------------------------------- | --------------------- | --------------------------------------------------------------------------------- |
| Amazon S3 (Web UI)              | Biên và Frontend      | Lưu giao diện tĩnh private, chỉ CloudFront truy cập qua OAC                       |
| Amazon CloudFront               | Biên và Frontend      | Phân phối HTTPS và định tuyến `/api/*` tới API Gateway                            |
| AWS WAF                         | Bảo mật biên          | Hai Web ACL bảo vệ CloudFront/API Gateway và giới hạn tần suất                    |
| Amazon Cognito User Pool        | Xác thực              | Quản lý người dùng và cấp JWT                                                     |
| Amazon API Gateway              | API                   | Tiếp nhận REST API, xác thực JWT trước khi gọi Lambda                             |
| AWS Lambda (API + Voice Broker) | Xử lý serverless      | Xử lý nghiệp vụ, hạn mức, Presigned URL và yêu cầu STS                            |
| AWS IAM / STS (Sonic Role)      | Phân quyền và bảo mật | Cấp credentials tạm thời với session policy `bedrock:InvokeModel` và tag `userId` |
| Amazon Bedrock (Nova 2.5 Sonic) | AI                    | Hội thoại hai chiều và phân tích lỗi văn bản qua bidirectional stream             |
| Amazon SQS + DLQ                | Hàng đợi bất đồng bộ  | Tách phân tích khỏi hội thoại, lưu yêu cầu thất bại để xử lý                      |
| AWS Lambda (Worker)             | Xử lý serverless      | Phân tích transcript, kiểm tra JSON và lưu lỗi vào DynamoDB                       |
| Amazon DynamoDB                 | Cơ sở dữ liệu         | Lưu `Topics`, `Transcripts`, `Mistakes`, `VoiceSessions` và hạn mức               |
| Amazon S3 (Audio)               | Lưu trữ               | Bucket private lưu âm thanh qua Presigned URL                                     |
| Amazon CloudWatch               | Giám sát              | Thu thập log và đặt cảnh báo cho DLQ/lỗi thực thi                                 |
| Amazon SNS                      | Thông báo             | Gửi email cảnh báo sự cố và ngân sách                                             |
| AWS Budgets                     | Quản trị chi phí      | Theo dõi chi phí và cảnh báo khi vượt ngưỡng                                      |

#### 3.4 Luồng xử lý chi tiết

Luồng request End-to-End gồm 13 bước:

1. Người dùng mở website qua HTTPS; AWS WAF lọc request tại CloudFront.
2. CloudFront phục vụ HTML/CSS/JS từ S3 Web UI qua OAC.
3. Người dùng đăng nhập qua Cognito User Pool và nhận JWT.
4. Frontend gửi request `/api/*` kèm JWT qua CloudFront tới API Gateway.
5. WAF Web ACL của API Gateway lọc request; Cognito Authorizer xác thực JWT rồi API Gateway gọi Lambda (API).
6. Lambda kiểm tra `voice_enabled`, giới hạn một phiên/người dùng bằng conditional write, hạn mức thời gian/ngày và tổng số phiên đang mở; trả lỗi 429 nếu vượt hạn mức.
7. Nếu hợp lệ, Lambda assume IAM Role (Sonic) qua STS với session policy hẹp và tag `userId`, ghi phiên vào `VoiceSessions` kèm `expiresAt`, rồi trả credentials tạm thời, `sessionId` và `maxSeconds`.
8. Trình duyệt stream âm thanh hai chiều trực tiếp tới Nova 2.5 Sonic bằng SigV4, đếm ngược `maxSeconds` và gửi heartbeat định kỳ.
9. Khi kết thúc, frontend gửi transcript về API. Lambda lưu vào DynamoDB, chốt thời gian, giải phóng vị trí phiên và gửi yêu cầu phân tích vào SQS.
10. SQS kích hoạt Lambda (Worker) theo concurrency đã giới hạn.
11. Worker mở phiên `InvokeModelWithBidirectionalStream`, gửi transcript dưới dạng event văn bản, nhận kết quả và kiểm tra JSON theo schema; retry/backoff nếu lỗi.
12. Worker lưu lỗi vào `Mistakes`; yêu cầu thất bại nhiều lần được chuyển vào DLQ để phát cảnh báo qua CloudWatch và SNS.
13. Nếu cần lưu âm thanh, frontend xin Presigned URL qua API; Lambda kiểm tra ngữ cảnh và ký URL ngắn hạn, sau đó trình duyệt PUT trực tiếp tệp lên S3 Audio.

#### 3.5 Công nghệ sử dụng

**Bảng 3.3. Công nghệ sử dụng trong hệ thống**

| Nhóm công nghệ           | Công nghệ / tiêu chuẩn                                       | Mục đích                                                                  |
| ------------------------ | ------------------------------------------------------------ | ------------------------------------------------------------------------- |
| Frontend                 | HTML5, CSS3, JavaScript (Static Web App)                     | Giao diện luyện nói, thu âm qua Web API và stream âm thanh hai chiều      |
| Giao thức và xác thực    | HTTPS, REST API, JWT, AWS SigV4, Bidirectional Streaming     | Mã hóa truyền tải, xác thực API và stream trực tiếp tới Bedrock           |
| Serverless Backend       | AWS Lambda (x86, 512 MB ephemeral storage), API Gateway, SQS | Xử lý API, Voice Broker, hàng đợi và Worker                               |
| AI và xử lý ngôn ngữ     | Amazon Bedrock – Nova 2.5 Sonic                              | Speech-to-Speech và phân tích lỗi văn bản trả JSON                        |
| Cơ sở dữ liệu và lưu trữ | Amazon DynamoDB (Standard), Amazon S3 (Standard)             | Lưu dữ liệu phiên/lỗi, conditional write, TTL, giao diện tĩnh và âm thanh |
| Bảo mật và giám sát      | AWS WAF, Cognito, IAM/STS, CloudWatch, SNS, AWS Budgets      | Bảo vệ nhiều lớp, Least Privilege, log/alarm và quản lý chi phí           |

---

### PHẦN 5. BẢO MẬT VÀ TỐI ƯU CHI PHÍ

#### 5.1 Bảo mật hệ thống

Hệ thống lưu trữ tài khoản người dùng, bản ghi chữ của các buổi luyện nói, lịch sử lỗi sai và bản ghi âm. Đồng thời, trình duyệt kết nối trực tiếp tới Amazon Bedrock để hội thoại giọng nói, nên hệ thống cần kiểm soát chặt quyền truy cập và mức sử dụng. Các biện pháp bảo mật được áp dụng theo từng lớp của kiến trúc như sau.

**Biên và truy cập:**

- Toàn bộ truy cập đi qua Amazon CloudFront bằng giao thức HTTPS. Đây cũng là điều kiện bắt buộc để trình duyệt cho phép sử dụng micro.
- AWS WAF được triển khai với hai Web ACL: một Web ACL gắn với CloudFront (kèm các managed rule group lọc truy cập độc hại phổ biến) và một Web ACL gắn với Amazon API Gateway. Web ACL thứ hai giúp bảo vệ API kể cả khi endpoint bị gọi trực tiếp mà không đi qua CloudFront. Hệ thống áp dụng rate-based rule để giới hạn tần suất đối với endpoint xin phiên thoại.
- Bucket Amazon S3 chứa giao diện web ở chế độ private, chỉ CloudFront được đọc thông qua Origin Access Control (OAC).

**Xác thực và phân quyền:**

- Amazon Cognito User Pool quản lý đăng ký, đăng nhập và cấp token JWT cho người dùng.
- Amazon API Gateway sử dụng Cognito Authorizer để xác thực mọi request trước khi chuyển đến AWS Lambda.
- Mỗi Lambda có execution role riêng, chỉ được cấp các quyền tối thiểu cần cho chức năng của mình (Least Privilege).

**Bảo mật phiên hội thoại giọng nói (Voice Broker):**

- Trình duyệt không nhận AWS credentials dài hạn. Lambda (API) đóng vai trò Voice Broker, gọi AWS STS để assume IAM Role (Sonic) và trả về credentials tạm thời.
- Mỗi lần assume role đều đi kèm session policy chỉ cho phép `bedrock:InvokeModel` trên đúng ARN của model Nova 2.5 Sonic, cùng session tag `userId` để truy vết hoạt động của từng người dùng.
- IAM Role (Sonic) chỉ cho phép Lambda (API) assume, không cấp cho trình duyệt hay dịch vụ khác.
- Lambda (Worker) không dùng role này. Worker sử dụng execution role riêng, chỉ được cấp `bedrock:InvokeModel` trên cùng model ARN, và không cấp credentials cho trình duyệt.

**Kiểm soát hạn mức sử dụng:**

- Cờ cấu hình `voice_enabled` trong DynamoDB đóng vai trò công tắc tắt khẩn cấp tính năng hội thoại giọng nói.
- Mỗi người dùng chỉ được mở tối đa một phiên tại một thời điểm, được đảm bảo bằng ghi có điều kiện (conditional write) trong bảng VoiceSessions.
- Hệ thống áp dụng hạn mức thời gian sử dụng theo ngày và giới hạn số phiên đang mở trên toàn hệ thống. Khi vượt hạn mức, API trả mã lỗi 429.
- Mỗi bản ghi phiên có `expiresAt`. Phiên quá hạn được coi là đã giải phóng vị trí, không phụ thuộc vào thời điểm TTL của DynamoDB thực sự xóa dữ liệu.
- Amazon Bedrock đặt hạn mức mặc định 20 phiên stream hai chiều đồng thời cho mỗi tài khoản trong mỗi Region. Vì hệ thống dùng một model duy nhất, các phiên phân tích lỗi của Lambda (Worker) cũng chiếm hạn mức này. Do đó cần giới hạn concurrency của Lambda (Worker) và SQS, đồng thời xử lý throttling bằng retry kèm backoff, để việc phân tích không làm cạn vị trí dành cho các phiên hội thoại của người dùng.

**Bảo mật dữ liệu và tệp âm thanh:**

- Bucket Audio là bucket private, tách riêng khỏi bucket giao diện và không cấp quyền upload trực tiếp cho trình duyệt bằng IAM credentials.
- Việc tải bản ghi âm chỉ sử dụng một cơ chế duy nhất là Presigned URL do Lambda (API) tạo, có thời hạn ngắn. Khóa đối tượng (object key) do backend kiểm soát, loại và kích thước tệp được giới hạn ở tầng ứng dụng.
- Execution role của Lambda (API) chỉ có quyền `s3:PutObject` trên prefix Audio.
- Dữ liệu lưu trên Amazon S3 và Amazon DynamoDB được mã hóa khi lưu trữ theo cấu hình mặc định của AWS.

**Độ tin cậy, giám sát và chi phí:**

- Yêu cầu phân tích lỗi được tách khỏi buổi hội thoại bằng Amazon SQS. Yêu cầu thất bại nhiều lần được chuyển vào Dead Letter Queue (DLQ) để không bị mất.
- Amazon CloudWatch thu thập log và đặt cảnh báo khi DLQ có yêu cầu lỗi. Cảnh báo được gửi tới quản trị viên qua Amazon SNS.
- AWS Budgets theo dõi chi phí và cảnh báo khi vượt ngưỡng, vì Nova 2.5 Sonic được dùng cho cả hội thoại thời gian thực lẫn phân tích bản ghi chữ, và chi phí phụ thuộc vào mức sử dụng của cả hai luồng.

Những biện pháp trên giúp hệ thống hạn chế các rủi ro chính gồm truy cập trái phép, lạm dụng tài nguyên AI tốn kém và mất dữ liệu phân tích, đồng thời giữ cho trình duyệt chỉ nắm quyền truy cập hẹp và ngắn hạn.

#### 5.2 Chi phí triển khai dự kiến

Hệ thống được triển khai theo kiến trúc serverless, tính phí theo mức sử dụng thực tế. Chi phí được ước tính bằng AWS Pricing Calculator tại Region Asia Pacific (Tokyo) cho quy mô 100 người dùng hoạt động mỗi tháng (MAU). Riêng Web ACL của AWS WAF gắn với CloudFront được tính theo Region US East (N. Virginia) vì đây là dịch vụ toàn cầu.

**Bảng 5.1. Giả định lưu lượng cho 100 MAU**

| Chỉ số                               | Giả định                                                                                                                                        |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Tần suất sử dụng                     | 8 buổi/người dùng/tháng, tổng 800 phiên thoại/tháng                                                                                             |
| Thời lượng mỗi phiên                 | Trung bình 5 phút, tổng 4.000 phút hội thoại/tháng (240.000 giây)                                                                               |
| Request API                          | ~15 request/phiên (danh sách chủ đề, xin phiên thoại, 10 heartbeat mỗi 30 giây, gửi bản ghi chữ, xin Presigned URL), tổng ~12.000 request/tháng |
| Bản ghi chữ và kết quả phân tích lỗi | ~5 KB/phiên                                                                                                                                     |
| Bản ghi âm lưu trên S3               | ~1 MB/phút, ~5 MB/phiên, ~4 GB/tháng                                                                                                            |
| Giao diện web tĩnh                   | ~5 MB                                                                                                                                           |
| Token giọng nói của Nova 2.5 Sonic   | ~25 token/giây, giả định người dùng nói 50% và AI nói 50% thời lượng, tương đương ~3M token input và ~3M token output mỗi tháng                 |
| Token văn bản của Nova 2.5 Sonic     | ~1,2M token input và ~0,8M token output mỗi tháng (system prompt, bản ghi chữ của phiên thoại và phân tích lỗi)                                 |

**Bảng 5.2. Chi phí triển khai dự kiến**

| Dịch vụ AWS                                | Vai trò                                                    | Chi phí dự kiến (USD/tháng)               |
| ------------------------------------------ | ---------------------------------------------------------- | ----------------------------------------- |
| Amazon Bedrock – Nova 2.5 Sonic (Speech)   | Hội thoại giọng nói hai chiều                              | 56,12                                     |
| AWS WAF – Web ACL của CloudFront (US East) | Lọc truy cập độc hại ở biên (1 rule, 3 managed rule group) | 9,01                                      |
| AWS WAF – Web ACL của API Gateway (Tokyo)  | Bảo vệ API, giới hạn tần suất (2 rule)                     | 7,01                                      |
| Amazon Bedrock – Nova 2.5 Sonic (Text)     | System prompt, bản ghi chữ và phân tích lỗi                | 3,12                                      |
| Amazon CloudWatch                          | Thu thập log (0,5 GB) và 4 cảnh báo (DLQ, lỗi thực thi)    | 0,78                                      |
| Amazon DynamoDB                            | Lưu chủ đề, bản ghi chữ, lỗi sai, phiên thoại và hạn mức   | 0,29                                      |
| Amazon S3                                  | Lưu giao diện web và bản ghi âm (5 GB)                     | 0,13                                      |
| Amazon API Gateway                         | Tiếp nhận và xác thực request API                          | 0,04                                      |
| Amazon Cognito                             | Quản lý người dùng và token JWT                            | 0,00                                      |
| Amazon CloudFront                          | Phân phối nội dung qua HTTPS                               | 0,00                                      |
| AWS Lambda                                 | Xử lý API, Voice Broker và Worker                          | 0,00                                      |
| Amazon SQS                                 | Hàng đợi phân tích bất đồng bộ và DLQ                      | 0,00                                      |
| Amazon SNS                                 | Gửi email cảnh báo cho quản trị viên                       | 0,00                                      |
| **Tổng chi phí dự kiến**                   |                                                            | **76,50 USD/tháng (918,00 USD/12 tháng)** |

Có thể xem chi phí trên [AWS Pricing Calculator](https://calculator.aws/#/estimate?id=77dce1f3537fc0b300520069348b2ce48b5f00ff)

_Ghi chú:_ Các dịch vụ có chi phí 0,00 USD nằm trong mức miễn phí (Free Tier) của AWS hoặc có chi phí không đáng kể ở quy mô này. AWS Budgets, IAM và STS không phát sinh chi phí đáng kể.

Một số chỉ số tham khảo từ ước tính:

- Chi phí trung bình khoảng 0,77 USD cho mỗi người dùng mỗi tháng, khoảng 0,096 USD cho mỗi phiên thoại và khoảng 0,019 USD cho mỗi phút hội thoại.
- Amazon Bedrock chiếm khoảng 77,4% tổng chi phí. AWS WAF chiếm khoảng 20,9% (16,02 USD, chi phí cố định của hai Web ACL). Các dịch vụ còn lại chiếm khoảng 1,6%.
- Mỗi người dùng tăng thêm (40 phút luyện nói mỗi tháng) làm chi phí Bedrock tăng khoảng 0,59 USD/tháng. Phần chi phí cố định chủ yếu là AWS WAF.

**Lưu ý về cách ước tính Amazon Bedrock**

AWS Pricing Calculator hiện chưa có danh mục Nova 2.5 Sonic. Vì vậy, bản ước tính dùng model Nova Lite có sẵn trên công cụ (0,072 USD/1M token input và 0,288 USD/1M token output) làm đơn vị tính, tách thành hai mục Amazon Bedrock riêng (Speech và Text) và quy đổi số lượng token theo công thức:

> Token quy đổi = Token thực × Giá thực ÷ Giá Nova Lite

Nova 2.5 Sonic tính phí theo hai tầng riêng: token giọng nói (speech) và token văn bản (text). Giá của Region Tokyo và kết quả quy đổi được thể hiện trong Bảng 5.3.

**Bảng 5.3. Quy đổi token Amazon Bedrock trong AWS Pricing Calculator**

| Mục                     | Giá thực (input / output, USD/1M token) | Token thực/tháng (input / output) | Token quy đổi (input / output) | Chi phí (USD/tháng) |
| ----------------------- | --------------------------------------- | --------------------------------- | ------------------------------ | ------------------- |
| Nova 2.5 Sonic (Speech) | 3,7411 / 14,9643                        | ~3,0M / ~3,0M                     | 155,88M / 155,88M              | 56,12               |
| Nova 2.5 Sonic (Text)   | 0,396 / 3,311                           | ~1,2M / ~0,8M                     | 6,60M / 9,19M                  | 3,12                |

**Các giải pháp tối ưu chi phí**

Để kiểm soát chi phí vận hành, hệ thống áp dụng và đề xuất các giải pháp sau:

- Giới hạn thời lượng mỗi phiên bằng `maxSeconds` và hạn mức thời gian theo ngày cho từng người dùng, vì hội thoại giọng nói là khoản chi lớn nhất.
- Sử dụng công tắc `voice_enabled` và giới hạn số phiên đồng thời toàn hệ thống để chủ động dừng hoặc giảm tải khi chi phí tăng bất thường.
- Dùng một model duy nhất cho cả hội thoại và phân tích lỗi, giúp đơn giản hóa cấu hình, quyền truy cập và theo dõi chi phí. Việc phân tích lỗi chạy bất đồng bộ qua SQS nên có thể kiểm soát tốc độ và số lần gọi.
- Giữ nội dung phân tích ngắn gọn (giới hạn độ dài bản ghi chữ gửi đi, schema JSON đầu ra cố định và gọn) để giảm token văn bản.
- Hai Web ACL của AWS WAF chiếm khoảng 21% tổng chi phí. Có thể chỉ bật các managed rule group thật sự cần thiết (mỗi nhóm khoảng 1 USD/tháng theo bản ước tính) và cân nhắc chỉ dùng một Web ACL nếu có cơ chế khác chặn việc gọi trực tiếp API Gateway.
- Chỉ lưu bản ghi âm khi cần thiết và áp dụng vòng đời lưu trữ (S3 Lifecycle) để chuyển sang lớp lưu trữ rẻ hơn hoặc xóa sau một thời gian, tránh chi phí S3 tăng dần theo từng tháng.
- Có thể tạm tắt AWS WAF trong môi trường phát triển và kiểm thử để tiết kiệm chi phí cố định.
- Thiết lập AWS Budgets với nhiều ngưỡng cảnh báo và gửi thông báo qua Amazon SNS.
- Tận dụng Free Tier và mô hình trả tiền theo mức sử dụng của các dịch vụ serverless, đồng thời xóa các tài nguyên không còn sử dụng sau khi hoàn thành workshop.

### PHẦN 6. ĐÁNH GIÁ VÀ HƯỚNG PHÁT TRIỂN

#### 6.1 Đánh giá theo AWS Well-Architected Framework

Hệ thống được đánh giá dựa trên sáu trụ cột của AWS Well-Architected Framework nhằm xem xét mức độ đáp ứng các yêu cầu về vận hành, bảo mật, độ tin cậy, hiệu năng, chi phí và tính bền vững.

**Bảng 6.1. Đánh giá hệ thống theo AWS Well-Architected Framework**

| Trụ cột                | Nội dung áp dụng                                                                                                                                                                                                                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Operational Excellence | Kiến trúc serverless không cần quản trị máy chủ. Log của các thành phần được thu thập tập trung tại Amazon CloudWatch, cảnh báo gửi quản trị viên qua Amazon SNS. Một model duy nhất giúp việc cấu hình và vận hành đơn giản hơn. Pipeline CI/CD nằm ngoài phạm vi hiện tại.                      |
| Security               | Amazon Cognito và Cognito Authorizer xác thực mọi request. Hai Web ACL của AWS WAF bảo vệ CloudFront và API Gateway. S3 private với OAC. Presigned URL ngắn hạn cho tệp âm thanh. Credentials tạm thời kèm session policy hẹp cho phiên giọng nói, execution role riêng cho Lambda (Worker).      |
| Reliability            | Amazon SQS và DLQ tách và bảo toàn các yêu cầu phân tích lỗi. Retry kèm backoff và giới hạn concurrency của Worker giúp xử lý throttling. Các dịch vụ managed (Lambda, DynamoDB, S3, SQS) có khả năng chịu lỗi cao. Công tắc `voice_enabled` và hạn mức sử dụng giúp bảo vệ hệ thống khi quá tải. |
| Performance Efficiency | Trình duyệt stream âm thanh trực tiếp tới Amazon Bedrock để giảm độ trễ. Amazon CloudFront phân phối giao diện. Việc phân tích lỗi chạy bất đồng bộ nên không làm chậm buổi hội thoại. Các dịch vụ serverless tự mở rộng theo tải.                                                                |
| Cost Optimization      | Mô hình trả tiền theo mức sử dụng và Free Tier. Hạn mức thời gian và `maxSeconds` kiểm soát chi phí chính của Bedrock. AWS Budgets cảnh báo vượt ngưỡng.                                                                                                                                          |
| Sustainability         | Tài nguyên serverless chỉ chạy khi có yêu cầu, không duy trì máy chủ nhàn rỗi. Có thể giảm lưu trữ dư thừa bằng S3 Lifecycle cho bản ghi âm.                                                                                                                                                      |

Kết quả đánh giá cho thấy kiến trúc đáp ứng tốt các nguyên tắc cơ bản của AWS Well-Architected Framework đối với một hệ thống Generative AI chạy serverless ở quy mô workshop. Các điểm cần cải thiện tiếp theo gồm tự động hóa triển khai (CI/CD), đo đạc token thực để hiệu chỉnh chi phí, kiểm soát hạn mức đồng thời của Nova 2.5 Sonic giữa hội thoại và phân tích, và bổ sung vòng đời lưu trữ cho bản ghi âm.

#### 6.2 Hướng phát triển

Trong tương lai, hệ thống có thể được mở rộng và hoàn thiện theo các hướng sau:

- Đo số token thực của Nova 2.5 Sonic (cả hội thoại giọng nói và phân tích lỗi) qua các phiên thử nghiệm để hiệu chỉnh ước tính chi phí và hạn mức sử dụng.
- Đánh giá việc tách phân tích lỗi sang một model văn bản chuyên dụng khi chi phí hoặc hạn mức phiên đồng thời của Nova 2.5 Sonic trở thành điểm nghẽn.
- Xây dựng pipeline CI/CD và quản lý hạ tầng bằng mã (Infrastructure as Code) để triển khai ổn định, lặp lại được.
- Bổ sung chấm điểm phát âm chi tiết theo từng âm và mở rộng hỗ trợ thêm các ngôn ngữ khác ngoài tiếng Anh.
- Áp dụng S3 Lifecycle cho bản ghi âm và bổ sung tùy chọn người dùng đồng ý lưu trữ.
- Mở rộng hạn mức phiên đồng thời của Nova 2.5 Sonic bằng cách liên hệ đội ngũ tài khoản AWS khi số người dùng tăng.
- Tinh chỉnh các managed rule group của AWS WAF và bổ sung Amazon CloudWatch Dashboard để tăng cường bảo vệ và giám sát tập trung.
- Phát triển tính năng ôn tập lỗi sai dựa trên lịch sử lỗi đã lưu và hiển thị thống kê tiến bộ của người học.

### PHẦN 7. KẾT LUẬN

#### 7.1 Kết quả đạt được

Dự án xây dựng kiến trúc serverless cho ứng dụng luyện nói tiếng Anh với AI trên Amazon Web Services (AWS). Khi người học nói sai, AI phản ứng theo đúng câu nói sai đó để người học dễ ghi nhớ lỗi, và mọi lỗi được lưu lại thành lịch sử phục vụ việc ôn tập.

Thông qua quá trình thực hiện, các mục tiêu chính đã đạt được gồm:

- Thiết kế và triển khai kiến trúc serverless gồm sáu lớp: Biên và Frontend, Xác thực và API, AI hội thoại giọng nói, Xử lý nghiệp vụ và phân tích bất đồng bộ, Dữ liệu và lưu trữ, Giám sát và chi phí.
- Tích hợp hội thoại giọng nói thời gian thực với Amazon Bedrock Nova 2.5 Sonic, trình duyệt kết nối trực tiếp bằng credentials hẹp và ngắn hạn do Voice Broker cấp.
- Sử dụng một model duy nhất là Nova 2.5 Sonic cho cả hội thoại giọng nói và phân tích lỗi, trong đó Lambda (Worker) gửi bản ghi chữ qua bidirectional stream với đầu vào văn bản và nhận kết quả JSON theo schema cố định.
- Xây dựng luồng phân tích lỗi bất đồng bộ bằng Amazon SQS và AWS Lambda, có DLQ để không mất yêu cầu thất bại.
- Xây dựng cơ chế kiểm soát hạn mức sử dụng với DynamoDB gồm giới hạn một phiên mỗi người dùng, hạn mức thời gian theo ngày, giới hạn số phiên toàn hệ thống và công tắc `voice_enabled`.
- Áp dụng các biện pháp bảo mật với Amazon Cognito, hai Web ACL của AWS WAF, Origin Access Control, Presigned URL và session policy theo nguyên tắc Least Privilege.
- Thiết lập giám sát bằng Amazon CloudWatch, Amazon SNS và AWS Budgets.
- Ước tính chi phí vận hành cho 100 MAU khoảng 76,50 USD/tháng.

#### 7.2 Hạn chế

Mặc dù đã đáp ứng các mục tiêu đề ra, hệ thống vẫn còn một số hạn chế:

- Chi phí của Amazon Bedrock chiếm khoảng 77,4% tổng chi phí và phụ thuộc vào các giả định chưa được đo thực tế (tốc độ token giọng nói, tỉ lệ thời gian nói của người dùng và AI, cách tính token đầu vào).
- Việc phân tích lỗi dùng chung Nova 2.5 Sonic qua bidirectional stream với đầu vào văn bản. Chi phí phần này đang được ước tính theo giá token văn bản. Nếu model đồng thời sinh âm thanh đầu ra thì phần đó có thể bị tính theo giá token giọng nói, làm chi phí tăng đáng kể, nên cần được kiểm chứng bằng phiên thử nghiệm.
- Phiên phân tích của Lambda (Worker) dùng chung hạn mức mặc định 20 phiên stream đồng thời mỗi Region với các phiên hội thoại, nên phải giới hạn concurrency và xử lý throttling để tránh ảnh hưởng người dùng.
- Việc gọi model qua `InvokeModelWithBidirectionalStream` đòi hỏi Worker khởi tạo và đóng phiên đúng thứ tự event, phức tạp hơn so với gọi model văn bản thông thường.
- AWS Pricing Calculator chưa có Nova 2.5 Sonic nên bản ước tính phải dùng model Nova Lite và quy đổi số token.
- Nova 2.5 Sonic chỉ hỗ trợ route In-Region, nên hội thoại giọng nói phụ thuộc vào một Region duy nhất.
- Credentials do STS cấp có thời hạn tối thiểu dài hơn một phiên thoại 5 phút, vì vậy việc giới hạn thực tế dựa vào session policy, hạn mức và heartbeat.
- AWS WAF với hai Web ACL chiếm khoảng 20,9% tổng chi phí ở quy mô nhỏ do là chi phí cố định.
- Bản ghi âm chưa có chính sách vòng đời nên chi phí S3 sẽ tăng dần theo thời gian.
- Chất lượng phân tích lỗi phụ thuộc vào chất lượng bản ghi chữ và khả năng xử lý văn bản của Nova 2.5 Sonic.
- Chưa có pipeline CI/CD, chưa chấm điểm phát âm chi tiết theo từng âm và chưa hỗ trợ ngôn ngữ khác ngoài tiếng Anh.

#### 7.3 Kết luận

AI SpeakApp là một giải pháp luyện nói tiếng Anh ứng dụng trí tuệ nhân tạo, được xây dựng theo kiến trúc serverless trên Amazon Web Services (AWS). Việc dùng Amazon Bedrock Nova 2.5 Sonic cho hội thoại giọng nói thời gian thực, đồng thời tái sử dụng chính model này để phân tích lỗi bất đồng bộ, giúp người học nhận phản hồi ngay trong lúc nói và lưu lại lịch sử lỗi để ôn tập, trong khi kiến trúc chỉ cần quản lý một model duy nhất.

Kiến trúc kết hợp các dịch vụ AWS Lambda, Amazon API Gateway, Amazon Cognito, Amazon DynamoDB, Amazon SQS, Amazon S3, Amazon CloudFront, AWS WAF, Amazon CloudWatch và AWS Budgets giúp hệ thống vận hành mà không cần quản trị máy chủ, tự động mở rộng theo nhu cầu và kiểm soát được cả bảo mật lẫn chi phí. Chi phí vận hành cho 100 người dùng hoạt động mỗi tháng được ước tính khoảng 76,50 USD, trong đó phần hội thoại giọng nói là khoản chi chính và cần tiếp tục được đo đạc để hiệu chỉnh.

Dự án không chỉ đáp ứng mục tiêu xây dựng một ứng dụng luyện nói tiếng Anh với AI mà còn giúp nhóm tích lũy kinh nghiệm thực tế trong việc thiết kế, bảo mật, ước tính chi phí và vận hành một ứng dụng Generative AI serverless trên AWS. Đây là nền tảng quan trọng để tiếp tục phát triển các hệ thống AI phục vụ giáo dục trong tương lai.
