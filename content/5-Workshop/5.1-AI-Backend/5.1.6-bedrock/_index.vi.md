---
title : "Amazon Bedrock (Nova 2.5 Sonic)"
date : 2026-12-14
weight : 6
chapter : false
pre : " <b> 5.1.6. </b> "
---

**Mục đích:** Nova 2.5 Sonic dùng cho hội thoại giọng nói và phân tích lỗi từ bản ghi chữ.

##### Bước 1: Kiểm tra model tại Tokyo

(1) Mở **CloudShell**.  
(2) Chạy lệnh:

```bash
aws bedrock get-foundation-model \
  --model-identifier amazon.nova-2-5-sonic \
  --region ap-northeast-1
```

![Minh chứng: Model Nova 2.5 Sonic ở trạng thái ACTIVE](/images/5-Workshop/5.1-AI-Backend/5.1.6-bedrock/01-model-active.png)

Kết quả trả về có "status": "ACTIVE", "responseStreamingSupported": true cùng inputModalities / outputModalities gồm SPEECH và TEXT cho biết model đã sẵn sàng tại Region ap-northeast-1.
