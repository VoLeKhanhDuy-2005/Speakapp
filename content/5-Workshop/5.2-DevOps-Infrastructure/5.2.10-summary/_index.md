---
title : "Summary"
date : 2026-12-10
weight : 10
chapter : false
pre : " <b> 5.2.10. </b> "
---

| Item | Verification Result in Report |
| --- | --- |
| SNS and Budgets | Test email received; budget created |
| S3 Web UI and CloudFront | Website runs over HTTPS; /api/\* reaches the API (401 when token is missing) |
| S3 Audio | Private, encrypted, CORS, 30-day lifecycle |
| IAM | Three roles configured |
| SQS and DLQ | Test message sent and received successfully |
| CloudWatch | Four alarms; DLQ alarm sent an email |
| WAF | Rules configured for CloudFront and API Gateway; 429 blocking not yet tested |
| Web UI Deployment | Built, synced to S3, and invalidated; bucket contains all UI files |
| Resource Cleanup | Cleanup procedure by resource group, with screenshot evidence in section 5.3 |
