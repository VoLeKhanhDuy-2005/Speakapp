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

#### 1.5 Kế hoạch và Timeline thực hiện

**Phân chia vai trò trong nhóm**

Dự án được thực hiện trong 3 tuần (Tuần 8 – Tuần 10, từ 23/11/2026 đến 11/12/2026), chia thành hai nhóm phối hợp song song:

- **Nhóm Thiết kế:** phụ trách phân tích bài toán, thiết kế kiến trúc 6 lớp và luồng xử lý 13 bước, cấu trúc bảng DynamoDB/S3, thiết kế bảo mật nhiều lớp, xây dựng giả định lưu lượng 100 MAU, ước tính chi phí trên AWS Pricing Calculator, soạn kịch bản kiểm thử giao diện người dùng và biên soạn tài liệu Proposal.
- **Nhóm Triển khai:** phụ trách tiếp nhận thông số kỹ thuật từ nhóm Thiết kế, dựng hạ tầng và cấu hình các dịch vụ AWS (CloudFront, WAF, Cognito, API Gateway, Lambda API/Worker, IAM/STS, Bedrock Nova 2.5 Sonic, SQS/DLQ, DynamoDB, S3, CloudWatch/SNS/Budgets), tinh chỉnh ứng dụng theo phản hồi kiểm thử và phối hợp hoàn thiện tài liệu Workshop.

**Bảng 1.2. Kế hoạch và tiến độ thực hiện dự án (Tuần 8 – Tuần 10)**

| Giai đoạn | Thời gian | Mục tiêu chính | Công việc trọng tâm | Đầu ra |
| --- | --- | --- | --- | --- |
| **Tuần 8:** Khởi động & Nghiên cứu kỹ thuật | 23/11/2026 – 27/11/2026 | Chốt đề tài, phạm vi và nắm vững giới hạn dịch vụ AWS cốt lõi | - Họp nhóm chốt bài toán AI SpeakApp, phạm vi ngoài workshop và phân chia 2 nhóm.<br>- Nghiên cứu Amazon Bedrock Nova 2.5 Sonic (`InvokeModelWithBidirectionalStream`, route In-Region `ap-northeast-1`, quota 20 phiên đồng thời).<br>- Tìm hiểu Voice Broker qua AWS STS (session policy hẹp, session tag `userId`) và upload Audio qua S3 Presigned URL.<br>- Phân tích Cognito Authorizer, SQS + DLQ, giới hạn concurrency Lambda Worker và conditional write/TTL trên DynamoDB. | - Tài liệu chốt phạm vi bài toán.<br>- Khung kiến trúc 6 lớp và bảng tổng hợp ràng buộc kỹ thuật. |
| **Tuần 9:** Thiết kế chi tiết, Ước tính chi phí & Dựng hạ tầng | 30/11/2026 – 04/12/2026 | Hoàn thiện thiết kế bàn giao, dự toán chi phí và triển khai hạ tầng AWS | - Chốt luồng request End-to-End 13 bước, cấu trúc 4 bảng DynamoDB (`Topics`, `Transcripts`, `Mistakes`, `VoiceSessions`) và 2 bucket S3 tách biệt.<br>- Chi tiết hóa bảo mật nhiều lớp (CloudFront OAC, 2 Web ACL của WAF, Least Privilege) và bàn giao cho nhóm Triển khai dựng hạ tầng trên AWS.<br>- Xây dựng bảng giả định lưu lượng 100 MAU và ước tính chi phí trên AWS Pricing Calculator (76,50 USD/tháng, quy đổi token qua Nova Lite).<br>- Soạn kịch bản kiểm thử giao diện người dùng và hỗ trợ nhóm Triển khai xử lý vướng mắc. | - Bản thiết kế chi tiết & cấu trúc dữ liệu.<br>- Bảng ước tính chi phí trên AWS Pricing Calculator.<br>- Bộ kịch bản kiểm thử giao diện web & hạ tầng AWS cơ bản. |
| **Tuần 10:** Kiểm thử thực tế & Hoàn thiện báo cáo | 07/12/2026 – 11/12/2026 | Nghiệm thu trải nghiệm người dùng, tinh chỉnh hệ thống và hoàn tất tài liệu | - Đóng vai người dùng thật kiểm thử luồng chính (đăng nhập Cognito, cấp quyền micro HTTPS, hội thoại giọng nói hai chiều) và các kịch bản biên (`maxSeconds`, mở trùng phiên, lưu audio, xem lịch sử lỗi).<br>- Phản hồi để nhóm Triển khai tinh chỉnh giao diện và thông báo trạng thái.<br>- Biên soạn các phần Bảo mật, Tối ưu chi phí, Đánh giá AWS Well-Architected Framework, Hướng phát triển và Kết luận.<br>- Rà soát chéo toàn bộ Proposal, Workshop Overview và đồng bộ song ngữ Việt – Anh. | - Hệ thống AI SpeakApp hoạt động end-to-end đã qua kiểm thử.<br>- Bộ tài liệu Proposal & Workshop hoàn chỉnh (song ngữ Việt – Anh). |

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

![Kiến trúc tổng thể hệ thống](/images/2-Proposal/architecture.png)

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

#### 3.3 Thiết kế cơ sở dữ liệu

AI SpeakApp không sử dụng máy chủ cơ sở dữ liệu tự quản trị. Dữ liệu nghiệp vụ được lưu trên Amazon DynamoDB (cơ sở dữ liệu NoSQL được quản lý hoàn toàn), còn bản ghi âm được lưu trên Amazon S3. Toàn bộ tài nguyên đặt tại Region Asia Pacific (Tokyo – `ap-northeast-1`) phù hợp với kiến trúc serverless của hệ thống.

**Bảng 3.2. Thành phần lưu trữ của hệ thống**

| Thành phần | Khóa chính | Vai trò | Thuộc tính chính |
| --- | --- | --- | --- |
| DynamoDB – `Topics` | `topicId` | Danh mục chủ đề hội thoại và kịch bản nhập vai | `title`, `level` (CEFR), `role`, `systemPrompt`, `active` |
| DynamoDB – `VoiceSessions` | `pk`, `sk` | Phiên thoại, khóa phiên đang hoạt động, hạn mức theo ngày, cấu hình hệ thống và vị trí phiên đồng thời | `status`, `startedAtEpoch`, `expiresAt`, `leaseExpiresAt`, `slotId`, `secondsUsed`, `sessionCount`, `reservedSeconds`, `voice_enabled`, `globalLimit` |
| DynamoDB – `Transcripts` | `userId`, `sessionId` | Bản ghi chữ của từng buổi nói và trạng thái phân tích | `turns`, `transcriptHash`, `analysisStatus`, `mistakeCount` |
| DynamoDB – `Mistakes` | `userId`, `mistakeId` | Lịch sử lỗi sai của từng người dùng | `sessionId`, `category`, `original`, `correction`, `explanation` |
| Amazon S3 (Audio) | `audio/{userId}/{sessionId}.webm` | Bản ghi âm của người học | Bucket private, mã hóa SSE-S3, tối đa 10 MB/tệp |

Các điểm thiết kế chính:

- **Định danh người dùng:** `userId` là giá trị `sub` (UUID) trong JWT do Amazon Cognito cấp. Lambda (API) chỉ lấy định danh từ token đã xác thực, không tin `userId` do máy khách gửi, nên mỗi người dùng chỉ truy cập được dữ liệu của mình.
- **Bảng `VoiceSessions` dùng thiết kế một bảng cho nhiều loại mục (Single-Table Design):** các loại mục được phân biệt bằng khóa sắp xếp `sk`:
  - `USER#{userId}` / `SESSION#{sessionId}`: thông tin một phiên, với `status` thuộc `ALLOCATING`, `ACTIVE`, `COMPLETED`, `CANCELLED`, `EXPIRED`, `ERROR`.
  - `USER#{userId}` / `LOCK#ACTIVE`: khóa bảo đảm mỗi người dùng chỉ có một phiên đang hoạt động.
  - `USER#{userId}` / `DAY#{yyyy-mm-dd}`: bộ đếm hạn mức theo ngày (múi giờ Asia/Ho_Chi_Minh).
  - `SYSTEM` / `CONFIG`: công tắc `voice_enabled` và `globalLimit` (giá trị khởi tạo 20).
  - `SYSTEM` / `SLOT#{01..N}`: vị trí cho phép phiên thoại chạy đồng thời.
- **Hạn mức sử dụng:** mỗi phiên tối đa 420 giây, mỗi người dùng tối đa 5 phiên/ngày, toàn hệ thống tối đa 20 phiên đồng thời. Giới hạn này khớp hạn mức 20 phiên stream hai chiều của Amazon Bedrock. Các mục khóa và vị trí có thuộc tính `ttlDeleteAfter` (hết hạn cộng 24 giờ) phục vụ cơ chế TTL.
- **Bảo toàn tính nhất quán bằng giao dịch có điều kiện:** DynamoDB không có khóa ngoại, nên việc bắt đầu phiên dùng một giao dịch `TransactWriteItems` gồm năm thao tác: kiểm tra `SYSTEM/CONFIG`, tạo `SESSION`, tạo `LOCK#ACTIVE`, tăng bộ đếm `DAY` và chiếm một `SLOT`. Nếu một điều kiện không thỏa, toàn bộ giao dịch bị hủy. Mã phiên chính là `clientRequestId` (UUID v4) do máy khách sinh, nên gửi lại cùng yêu cầu không tạo thêm phiên.
- **Bảng `Transcripts`:** mỗi buổi nói là một mục chứa danh sách lượt thoại (`USER` hoặc `AI`), tối đa 100 lượt, mỗi lượt không quá 2.000 ký tự. Trường `analysisStatus` nhận các giá trị `PENDING`, `QUEUED`, `ENQUEUE_FAILED`, `ANALYZED`, `NOT_APPLICABLE`, giúp theo dõi và đưa lại hàng đợi các bản ghi chưa phân tích.
- **Bảng `Mistakes`:** khóa sắp xếp `mistakeId` có dạng `SESSION#{sessionId}#MISTAKE#0001` (số thứ tự đệm đủ bốn chữ số), cho phép truy vấn toàn bộ lỗi của người dùng hoặc lọc lỗi của một phiên theo tiền tố khóa. Mỗi lần phân tích được giới hạn tối đa 10 lỗi; kết quả vượt giới hạn bị từ chối. Đầu ra của mô hình được xem là dữ liệu chưa đáng tin cậy và được kiểm tra cấu trúc JSON: các trường `category`, `original`, `correction`, `explanation` bắt buộc là chuỗi dài từ 1 đến 1.000 ký tự, đồng thời loại các lỗi chỉ khác nhau về hoa thường hoặc dấu câu. Khóa được xác định trước kết hợp ghi có điều kiện khi bản ghi chưa tồn tại giúp thao tác ghi lặp lại, khi SQS gửi thông điệp nhiều lần, không tạo bản ghi trùng.
- **Lưu trữ âm thanh:** bucket `speakapp-audio-utehihihaha` ở chế độ private, chặn truy cập công khai, CORS chỉ cho phép domain CloudFront. Tệp chỉ được tải lên khi phiên đã hoàn tất, thông qua Presigned URL hiệu lực 120 giây. Vòng đời `expire-audio-30d` tự động xóa tệp sau 30 ngày.
- **Truy cập dữ liệu:** danh sách chủ đề dùng Scan có lọc (bảng nhỏ, ít thay đổi); lịch sử phiên và lỗi dùng Query theo khóa phân vùng và tiền tố khóa sắp xếp; các thao tác kiểm tra điều kiện dùng đọc nhất quán mạnh (`ConsistentRead`).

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

### PHẦN 4. TRIỂN KHAI VÀ KIỂM THỬ

#### 4.1 Môi trường triển khai

AI SpeakApp được triển khai hoàn toàn trên **Amazon Web Services (AWS)** theo kiến trúc **serverless**, vì vậy không có máy chủ, máy ảo hay container nào cần quản trị. Các tài nguyên chính đặt tại Region **Asia Pacific (Tokyo) – ap-northeast-1**, nơi Amazon Nova 2.5 Sonic được sử dụng theo route In-Region. Riêng **Amazon CloudFront** là dịch vụ toàn cầu nên Web ACL của **AWS WAF** gắn với CloudFront được tạo ở **US East (N. Virginia) – us-east-1**.

Hệ thống chỉ có một môi trường triển khai (production), trong đó **Amazon API Gateway** chạy ở stage prod. Tài nguyên được đặt tên theo tiền tố speakapp- để dễ lọc, dễ phân quyền và dễ dọn dẹp sau workshop (riêng bốn bảng DynamoDB dùng tên Topics, VoiceSessions, Transcripts, Mistakes). Mỗi thành viên làm việc bằng một **IAM User** riêng (nguoi1-backend, nguoi2-devops) thay cho tài khoản root, giúp truy vết ai đã thay đổi cấu hình nào. Công việc được chia làm hai mảng: **Người 1** phụ trách AI và backend (DynamoDB, Cognito, Lambda, API Gateway, Bedrock); **Người 2** phụ trách hạ tầng và vận hành (S3, CloudFront, IAM Role, SQS, WAF, CloudWatch, SNS, Budgets và triển khai giao diện).

Giao diện web được lưu ở bucket S3 riêng tư và chỉ CloudFront đọc được thông qua **Origin Access Control (OAC)**. Mọi request /api/\* đi qua cùng tên miền CloudFront rồi chuyển tới API Gateway, nơi **Cognito Authorizer** xác thực JWT trước khi gọi Lambda. Trình duyệt kết nối trực tiếp với Nova 2.5 Sonic bằng credentials ngắn hạn do Lambda API (Voice Broker) cấp qua STS, còn việc phân tích lỗi sai được tách sang hàng đợi SQS để xử lý bất đồng bộ.

**Bảng 4.1. Cấu hình môi trường triển khai**

| Thành phần | Công nghệ / Dịch vụ | Cấu hình |
| --- | --- | --- |
| Cloud Platform / Region | AWS | ap-northeast-1 (Tokyo); Web ACL của CloudFront ở us-east-1 |
| Quản trị truy cập | AWS IAM User | nguoi1-backend, nguoi2-devops; đăng nhập Console bằng IAM User, không dùng root |
| Frontend | Amazon S3 (Web UI) | Bucket speakapp-webui-utehihihaha; private, Block all public access, ACL tắt, mã hóa SSE-S3 (bật Bucket Key), không bật Versioning |
| Phân phối nội dung | Amazon CloudFront | Distribution speakapp-webui (d2x7zn5ucdcfbu.cloudfront.net, ID E25KR04D6IYRK3); origin S3 qua OAC; Default root object index.html; chuyển HTTP sang HTTPS; custom error response 403/404 trả /index.html (mã 200) |
| Định tuyến SPA | CloudFront Function | speakapp-spa-rewrite (runtime cloudfront-js-2.0), gắn vào Viewer request của behavior mặc định |
| Kết nối API | CloudFront Origin và Behavior | Origin API Gateway (path /prod, chỉ HTTPS, TLS tối thiểu 1.2); behavior /api/\* dùng CachingDisabled và AllViewerExceptHostHeader để chuyển tiếp header Authorization |
| Bảo mật biên | AWS WAF | Web ACL CreatedByCloudFront-471dc2e1 (CloudFront) có 3 managed rule (Amazon IP reputation list, Common Rule Set, Known Bad Inputs); Web ACL speakapp-api-waf (API Gateway, Regional) có Amazon IP reputation list; cả hai có rate-based rule rate-limit-voice-sessions (20 request/5 phút/IP, trả 429) |
| Xác thực | Amazon Cognito | User Pool với app client speakapp (SPA); đăng nhập bằng Email, bật tự đăng ký; Return URL https://[domain CloudFront]/callback |
| API | Amazon API Gateway | REST API speakapp-api, stage prod, Lambda proxy integration; Cognito Authorizer speakapp-cognito-user-pool-authorizer gắn cho 10 method (trừ GET /api/health); bật CORS cho domain CloudFront |
| Xử lý nghiệp vụ | AWS Lambda (API / Voice Broker) | speakapp-api, Python 3.12, timeout 10 giây; giới hạn 420 giây/phiên, 5 phiên/ngày/người dùng, 20 phiên đồng thời toàn hệ thống |
| Phân tích bất đồng bộ | AWS Lambda (Worker) và Layer | speakapp-analyze-worker, Python 3.12, 256 MB, timeout 30 giây; Layer nova-sonic-dependencies (x86_64); SQS trigger từ speakapp-tasks |
| AI | Amazon Bedrock | Model amazon.nova-2-5-sonic tại Tokyo, dùng cho hội thoại giọng nói và phân tích transcript |
| Cơ sở dữ liệu | Amazon DynamoDB | 4 bảng Topics, VoiceSessions, Transcripts, Mistakes; dữ liệu mẫu gồm 3 chủ đề (travel A2, daily B1, job-interview B2) và item cấu hình SYSTEM/CONFIG (voice_enabled, globalLimit = 20) |
| Hàng đợi | Amazon SQS và DLQ | speakapp-tasks (Standard, visibility timeout 180 giây, lưu 4 ngày, mã hóa SSE-SQS); speakapp-tasks-dlq (lưu 14 ngày); chuyển sang DLQ sau 3 lần nhận thất bại |
| Lưu trữ âm thanh | Amazon S3 (Audio) | Bucket speakapp-audio-utehihihaha; private, SSE-S3, CORS cho PUT/GET từ domain CloudFront, Lifecycle expire-audio-30d xóa object sau 30 ngày |
| Phân quyền dịch vụ | AWS IAM Role | speakapp-lambda-api-role, speakapp-lambda-worker-role, speakapp-sonic-role (chỉ Lambda API được assume, chỉ gọi model Nova 2.5 Sonic) |
| Giám sát | Amazon CloudWatch | 4 alarm; log group của hai Lambda lưu 30 ngày |
| Thông báo | Amazon SNS | Topic Standard speakapp-alerts, đăng ký email của hai thành viên |
| Chi phí | AWS Budgets | speakapp-monthly-budget 80 USD/tháng |

**Hình 4.1. Môi trường triển khai AI SpeakApp**

![Môi trường triển khai AI SpeakApp](/images/2-Proposal/moi-truong-trien-khai.jpg)

#### 4.2 Quy trình triển khai hệ thống

Hệ thống được triển khai thủ công trên **AWS Management Console** theo thứ tự phụ thuộc giữa các tài nguyên (ví dụ: cần có Role trước khi tạo Lambda, cần có CloudFront domain trước khi cấu hình Cognito và CORS). Riêng giao diện web được tự động hóa bằng script deploy.ps1. Quy trình gồm các bước sau:

1. Tạo **IAM User** cho từng thành viên, bật quyền xem Billing cho IAM User (IAM Access to Billing) để theo dõi chi phí.
2. Tạo **Amazon SNS** topic speakapp-alerts, đăng ký và xác nhận email của hai thành viên, gửi thông báo thử; tạo ngân sách speakapp-monthly-budget 80 USD/tháng trong **AWS Budgets**.
3. Tạo bucket **Amazon S3 (Web UI)** ở chế độ riêng tư, sau đó tạo **Amazon CloudFront** distribution dùng OAC, bật WAF, đặt Default root object index.html và custom error response 403/404 cho ứng dụng SPA.
4. Tạo bucket **Amazon S3 (Audio)** riêng tư, mã hóa SSE-S3, cấu hình CORS cho domain CloudFront và Lifecycle xóa file sau 30 ngày.
5. Tạo ba **IAM Role** theo nguyên tắc quyền tối thiểu: speakapp-lambda-api-role, speakapp-lambda-worker-role và speakapp-sonic-role (trust policy chỉ cho Lambda API assume).
6. Tạo hàng đợi **Amazon SQS** speakapp-tasks và **DLQ** speakapp-tasks-dlq, gắn DLQ với maximum receives = 3, gửi và nhận message thử để kiểm tra.
7. Tạo bốn bảng **Amazon DynamoDB**, nạp 3 chủ đề mẫu và item cấu hình SYSTEM/CONFIG; tạo **Amazon Cognito** User Pool với Return URL là domain CloudFront.
8. Tạo Lambda **speakapp-api** (cấu hình timeout, biến môi trường, dán code và Deploy), sau đó tạo **REST API** speakapp-api trên API Gateway gồm các resource, method (Lambda proxy), Cognito Authorizer và CORS, rồi Deploy lên stage prod.
9. Tạo Lambda **speakapp-analyze-worker**, đóng gói thư viện aws-sdk-bedrock-runtime thành Lambda Layer nova-sonic-dependencies, gắn Layer, cấu hình biến môi trường, dán code và gắn SQS speakapp-tasks làm trigger (Batch size = 1, Maximum concurrency = 2); kiểm tra model amazon.nova-2-5-sonic khả dụng tại Tokyo bằng AWS CLI.
10. Thêm API Gateway làm origin thứ hai của CloudFront và tạo behavior /api/\*; kiểm thử bằng cách gọi POST /api/voice-sessions không kèm token, kết quả 401 Unauthorized cho thấy request đã tới API Gateway.
11. Cấu hình **AWS WAF**: thêm rate-based rule rate-limit-voice-sessions vào Web ACL của CloudFront và tạo Web ACL speakapp-api-waf gắn với stage prod.
12. Tạo bốn **CloudWatch Alarm** gửi thông báo qua SNS, đặt thời gian lưu log 30 ngày cho hai Lambda và kiểm thử alarm DLQ bằng message giả lập.
13. Tạo CloudFront Function speakapp-spa-rewrite gắn vào behavior mặc định, khai báo .env.production, build giao diện (npm ci, npm run build), cấu hình AWS CLI và chạy deploy.ps1 để đồng bộ file lên S3 và tạo invalidation cho CloudFront.

Script deploy.ps1 tự động hóa các thao tác: kiểm tra danh tính AWS đang dùng, cài thư viện, kiểm tra kiểu và build; đồng bộ thư mục assets lên S3 với cache dài hạn (max-age 1 năm, immutable); đồng bộ các file còn lại với cache-control no-cache và xóa file cũ; cuối cùng tạo invalidation cho /index.html, /worklets/\* và / để người dùng nhận bản mới. Nhờ vậy mỗi lần cập nhật giao diện chỉ cần chạy một lệnh.

**Hình 4.2. Quy trình triển khai AI SpeakApp**

![Quy trình triển khai AI SpeakApp](/images/2-Proposal/quy-trinh-trien-khai-vi.png)

#### 4.3 Kiểm thử hệ thống

Hoạt động kiểm thử được thực hiện theo hướng End-to-End từ góc độ người dùng thật trên giao diện web (truy cập qua HTTPS), kết hợp đối chiếu trạng thái dữ liệu và log trên các dịch vụ AWS phía sau (Cognito, API Gateway, Lambda, DynamoDB, SQS/DLQ, S3 và CloudWatch).

**Bảng 4.2. Kịch bản và kết quả kiểm thử hệ thống AI SpeakApp**

| Mã TC | Hạng mục kiểm thử | Kịch bản thực hiện | Kết quả kỳ vọng | Trạng thái |
| --- | --- | --- | --- | --- |
| **TC01** | Truy cập HTTPS & Xác thực Cognito | Truy cập ứng dụng qua CloudFront HTTPS; thực hiện đăng ký, đăng nhập Cognito để nhận JWT; thử gọi `/api/*` khi không có hoặc dùng token không hợp lệ. | Đăng nhập thành công và nhận JWT hợp lệ; request không có token hoặc token sai bị API Gateway (Cognito Authorizer) từ chối (`401 Unauthorized`). | Đạt |
| **TC02** | Tải chủ đề & Cấp quyền micro | Sau khi đăng nhập, mở màn hình chọn chủ đề và bấm bắt đầu luyện nói trên trình duyệt. | Danh sách chủ đề tải đầy đủ từ bảng `Topics` trong DynamoDB; trình duyệt hiển thị hộp thoại cấp quyền micro bình thường nhờ kết nối HTTPS. | Đạt |
| **TC03** | Hội thoại giọng nói hai chiều với Nova 2.5 Sonic | Chọn chủ đề nhập vai, nói chuyện trực tiếp với AI; thử cả trường hợp nói đúng lẫn cố ý mắc lỗi ngữ pháp/từ vựng. | Voice Broker cấp credentials STS tạm thời, `sessionId` và `maxSeconds`; trình duyệt stream hai chiều mượt với Nova 2.5 Sonic; AI phản ứng tự nhiên theo đúng câu vừa nghe (kể cả câu nói sai) và duy trì mạch hội thoại. | Đạt |
| **TC04** | Kiểm soát thời lượng `maxSeconds` & Heartbeat | Duy trì phiên thoại đến gần mốc `maxSeconds` và theo dõi các request heartbeat định kỳ mỗi 30 giây. | Frontend gửi heartbeat đều đặn để backend cộng dồn `secondsUsed` trong `VoiceSessions`; khi hết `maxSeconds`, frontend tự động đóng stream. | Đạt |
| **TC05** | Giới hạn 1 phiên/người dùng | Giữ phiên thoại đang hoạt động ở tab thứ nhất, mở thêm tab thứ hai cùng tài khoản và gửi yêu cầu mở phiên mới (`POST /api/voice-sessions`). | Conditional write trong DynamoDB chặn tạo phiên trùng; API trả về mã lỗi `429` và giao diện hiển thị thông báo rõ ràng cho người dùng. | Đạt |
| **TC06** | Lưu transcript & Phân tích lỗi bất đồng bộ | Kết thúc phiên nói, gửi bản ghi chữ (transcript) về API và kiểm tra màn hình lịch sử lỗi sai sau vài giây. | API lưu transcript vào bảng `Transcripts`, giải phóng slot phiên, đẩy message vào SQS và phản hồi ngay; Lambda (Worker) phân tích qua Nova 2.5 Sonic, kiểm tra JSON đúng schema và lưu kết quả vào bảng `Mistakes`. | Đạt |
| **TC07** | Lưu bản ghi âm qua Presigned URL | Bật tùy chọn lưu tệp ghi âm sau buổi nói; kiểm tra đường dẫn trực tiếp tới object trong bucket S3 Audio. | Frontend nhận Presigned URL ngắn hạn từ Lambda (API) và PUT tệp âm thanh trực tiếp lên S3 Audio thành công; truy cập công khai trực tiếp vào bucket bị từ chối. | Đạt |
| **TC08** | Xử lý lỗi nền & Cảnh báo DLQ | Mô phỏng trường hợp message phân tích lỗi thất bại lặp lại ở Lambda (Worker). | SQS retry theo cấu hình rồi chuyển message vào DLQ để không mất dữ liệu; CloudWatch Alarm kích hoạt và gửi thông báo qua Amazon SNS. | Đạt |

**Đánh giá sau kiểm thử:**

Các luồng chức năng cốt lõi và kịch bản biên (giới hạn phiên, đếm ngược `maxSeconds`, phân tích lỗi bất đồng bộ và lưu bản ghi âm riêng tư) đều hoạt động đúng như thiết kế. Qua quá trình kiểm thử thực tế trên giao diện, nhóm Thiết kế đã tổng hợp một số điểm chưa thuận tiện về thông báo trạng thái phiên và phản hồi để nhóm Triển khai tinh chỉnh trước khi chốt sản phẩm.

#### 4.4 Giám sát và vận hành

Trong quá trình vận hành, **Amazon CloudWatch** được dùng để giám sát trạng thái của các thành phần serverless, **Amazon SNS** gửi email cảnh báo đến quản trị viên và **AWS Budgets** theo dõi chi phí. Vì hệ thống không có máy chủ nên không cần theo dõi CPU hay bộ nhớ của máy; thay vào đó, các chỉ số được theo dõi tập trung vào lỗi của Lambda, lỗi 5xx của API Gateway và số message còn tồn trong DLQ.

Các nội dung giám sát gồm:

- Message tồn trong DLQ (ApproximateNumberOfMessagesVisible), cho biết yêu cầu phân tích lỗi sai bị thất bại nhiều lần.
- Số lỗi (Errors) của Lambda speakapp-api và speakapp-analyze-worker.
- Lỗi phía máy chủ (5XXError) của API Gateway speakapp-api.
- Log của hai Lambda trong CloudWatch Logs, lưu 30 ngày.
- Số request bị chặn hoặc bị giới hạn bởi AWS WAF (rule của Web ACL API Gateway bật CloudWatch metrics và lấy mẫu request).
- Chi phí sử dụng AWS so với ngân sách 80 USD/tháng.

**Bảng 4.3. Cấu hình cảnh báo CloudWatch**

| Alarm | Metric | Điều kiện | Thông báo |
| --- | --- | --- | --- |
| speakapp-dlq-has-messages | SQS ApproximateNumberOfMessagesVisible của speakapp-tasks-dlq | Maximum ≥ 1 trong 1 phút | SNS speakapp-alerts khi In alarm và khi trở lại OK |
| speakapp-api-errors | Lambda Errors của speakapp-api | Sum ≥ 1 trong 5 phút | SNS speakapp-alerts |
| speakapp-worker-errors | Lambda Errors của speakapp-analyze-worker | Sum ≥ 1 trong 5 phút | SNS speakapp-alerts |
| speakapp-api-5xx | API Gateway 5XXError của speakapp-api | ≥ 1 trong 5 phút | SNS speakapp-alerts |

Alarm DLQ và alarm Lambda đặt Missing data là "Treat as good" để không phát cảnh báo sai khi hệ thống chưa có lưu lượng. Để kiểm chứng kênh cảnh báo, nhóm đã gửi một message giả vào DLQ: alarm speakapp-dlq-has-messages chuyển sang trạng thái ALARM và email cảnh báo được gửi qua SNS; sau đó cả bốn alarm đều ở trạng thái OK.

Về chi phí, ước tính cho 100 người dùng hoạt động mỗi tháng (800 phiên thoại, mỗi phiên khoảng 5 phút) là khoảng 76,50 USD/tháng, trong đó Amazon Bedrock chiếm phần lớn (khoảng 59 USD). Ngân sách speakapp-monthly-budget được đặt ở mức 80 USD/tháng, cao hơn mức ước tính để tránh cảnh báo giả, và gửi email trực tiếp đến hai thành viên khi chi phí thực tế đạt 85% hoặc 100%, hoặc khi chi phí dự báo đạt 100%.

Ngoài cảnh báo, hệ thống có các cơ chế kiểm soát vận hành ngay trong ứng dụng: cờ voice_enabled trong DynamoDB cho phép tắt nhanh tính năng hội thoại giọng nói khi cần; giới hạn 5 phiên mỗi ngày cho mỗi người dùng, tối đa 420 giây mỗi phiên và 20 phiên đồng thời toàn hệ thống; **AWS WAF** giới hạn tần suất xin phiên thoại (20 request trong 5 phút trên mỗi IP). Các cơ chế này hạn chế việc lạm dụng và kiểm soát chi phí gọi Bedrock.

**Bảng 4.4. Tổng hợp nội dung giám sát và vận hành**

| Thành phần | Nội dung giám sát | Công cụ |
| --- | --- | --- |
| Lambda API và Worker | Số lỗi, log chi tiết (lưu 30 ngày) | CloudWatch Alarm, CloudWatch Logs |
| API Gateway | Lỗi 5xx | CloudWatch Alarm |
| SQS DLQ | Message xử lý thất bại (lưu tối đa 14 ngày) | CloudWatch Alarm, SNS |
| AWS WAF | Request bị chặn bởi rate-based rule và managed rule | WAF metrics, sampled requests |
| Amazon Bedrock | Chi phí gọi model Nova 2.5 Sonic | AWS Budgets |
| Amazon S3 (Audio) | Tự động xóa bản ghi âm sau 30 ngày | S3 Lifecycle |
| Chi phí tổng thể | Chi phí thực tế và dự báo so với 80 USD/tháng | AWS Budgets, SNS/email |

**Xử lý sự cố (đề xuất).** Khi nhận email alarm DLQ, quản trị viên mở speakapp-tasks-dlq để đọc nội dung message, xem log của speakapp-analyze-worker để tìm nguyên nhân (ví dụ JSON sai schema hoặc bị giới hạn tốc độ), sửa lỗi rồi xử lý lại hoặc xóa message; alarm tự trở về OK khi DLQ trống. Khi nhận alarm lỗi Lambda hoặc 5xx, đối chiếu thời điểm với log của hai Lambda. Khi chi phí tăng bất thường, kiểm tra chi phí theo dịch vụ (chủ yếu Bedrock) và đặt voice_enabled = false nếu cần.

**Hạn chế hiện tại.** Hệ thống chưa có alarm cho trường hợp Lambda bị throttle, thời gian chạy của Lambda, hay Bedrock và DynamoDB bị giới hạn tốc độ, chưa có dashboard CloudWatch để xem chung mọi chỉ số, và rule chặn 429 của AWS WAF chưa được kiểm thử.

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

#### 5.3 Rủi ro và phương án giảm thiểu

Trong quá trình thiết kế và vận hành AI SpeakApp trên AWS Serverless, nhóm xác định các rủi ro chính cùng phương án kiểm soát tương ứng như sau:

**Bảng 5.4. Ma trận rủi ro và phương án giảm thiểu**

| Nhóm rủi ro | Mô tả rủi ro | Mức độ ảnh hưởng | Phương án giảm thiểu |
| --- | --- | --- | --- |
| **Hạn mức & Hiệu năng** | Amazon Bedrock giới hạn mặc định 20 phiên `InvokeModelWithBidirectionalStream` đồng thời/Region; luồng phân tích lỗi của Lambda (Worker) dùng chung quota này có thể tranh chấp với phiên hội thoại realtime của người dùng. | Cao | Giới hạn concurrency của Lambda (Worker) và SQS; xử lý throttling bằng retry kèm exponential backoff; kiểm soát số phiên mở toàn hệ thống trong DynamoDB và yêu cầu tăng quota AWS khi mở rộng. |
| **Bảo mật phiên thoại** | Thời hạn tối thiểu của credentials tạm thời do AWS STS cấp dài hơn một phiên luyện nói 5 phút, tiềm ẩn nguy cơ người dùng giữ credentials để gọi Bedrock vượt thời lượng cho phép. | Cao | Gắn session policy hẹp chỉ cho phép `bedrock:InvokeModel` trên đúng ARN model và session tag `userId`; kết hợp giới hạn `maxSeconds` phía frontend, heartbeat định kỳ về backend, kiểm tra `expiresAt` trong DynamoDB và rate-based rule của AWS WAF. |
| **Chi phí AI vượt ngân sách** | Amazon Bedrock chiếm ~77,4% tổng chi phí; nếu người dùng lạm dụng phiên thoại hoặc model vô tình sinh âm thanh đầu ra trong luồng phân tích văn bản của Worker, chi phí token giọng nói có thể tăng đột biến. | Cao | Áp dụng hạn mức thời gian/ngày cho mỗi người dùng, giới hạn 1 phiên/người dùng bằng conditional write, thiết lập công tắc tắt khẩn cấp `voice_enabled`, cấu hình AWS Budgets cảnh báo nhiều ngưỡng qua SNS và kiểm chứng token thực tế qua phiên thử nghiệm. |
| **Chi phí cố định & Lưu trữ** | Hai Web ACL của AWS WAF tạo chi phí cố định (~16,02 USD/tháng, ~20,9% tổng chi phí ở quy mô 100 MAU); tệp ghi âm trên S3 tăng dần theo thời gian nếu không dọn dẹp. | Trung bình | Tạm tắt WAF ở môi trường dev/test, chỉ bật các managed rule group cần thiết; áp dụng S3 Lifecycle để chuyển lớp lưu trữ rẻ hơn hoặc tự động xóa tệp ghi âm cũ. |
| **Mất dữ liệu & Lỗi xử lý nền** | Lambda (Worker) gặp lỗi khi parse/validate JSON hoặc gặp sự cố kết nối Bedrock trong lúc phân tích transcript, gây mất lịch sử lỗi sai của người học. | Trung bình | Tách luồng phân tích qua Amazon SQS kèm Dead-Letter Queue (DLQ) để không mất message; đặt CloudWatch Alarm giám sát DLQ và gửi cảnh báo qua SNS để kịp thời xử lý. |
| **Phụ thuộc một Region** | Nova 2.5 Sonic yêu cầu định tuyến In-Region tại `ap-northeast-1` (Tokyo), nên hệ thống phụ thuộc vào tính sẵn sàng của một Region duy nhất. | Thấp – Trung bình | Theo dõi trạng thái dịch vụ qua CloudWatch/AWS Health, tách biệt lớp phân phối giao diện tĩnh qua CloudFront toàn cầu và cân nhắc mở rộng đa Region khi AWS hỗ trợ thêm Region cho model. |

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
