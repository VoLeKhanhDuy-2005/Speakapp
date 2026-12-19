---
title : "AWS Infrastructure Configuration (DevOps)"
date : 2026-12-10
weight : 2
chapter : false
pre : " <b> 5.2. </b> "
---

This report presents the AWS infrastructure configuration performed by Member 2 (DevOps) for SpeakApp, a serverless AI-powered English speaking practice application. The primary deployment Region is Asia Pacific (Tokyo), ap-northeast-1.

![Overall system architecture](/images/5-Workshop/5.2-DevOps-Infrastructure/overview/01-kien-truc-tong-quan-cua-he-thong.jpg)

#### Configured Resources

| Item | Resource |
| --- | --- |
| IAM user | nguoi1-backend, nguoi2-devops |
| SNS, Budgets | speakapp-alerts; speakapp-monthly-budget (80 USD/month) |
| Web UI | Bucket speakapp-webui-utehihihaha; CloudFront speakapp-webui (d2x7zn5ucdcfbu.cloudfront.net) |
| Audio | Bucket speakapp-audio-utehihihaha; lifecycle expire-audio-30d |
| IAM role | speakapp-lambda-api-role, speakapp-lambda-worker-role, speakapp-sonic-role |
| SQS | speakapp-tasks, speakapp-tasks-dlq |
| CloudWatch | speakapp-dlq-has-messages, speakapp-api-errors, speakapp-worker-errors, speakapp-api-5xx |
| WAF | CreatedByCloudFront-471dc2e1 (CloudFront); speakapp-api-waf (API Gateway) |
| UI Deployment | CloudFront Function speakapp-spa-rewrite; script deploy.ps1 |

Convention: the numbers (1), (2), (3)... in the instructions match the numbers marked on the screenshots.

#### Contents

1. [Preparation: Create IAM Users for Team Members (Using Root Account)](5.2.1-iam-user/)
2. [Amazon SNS and AWS Budgets](5.2.2-sns-budgets/)
3. [Amazon S3 (Web UI) and CloudFront](5.2.3-s3-cloudfront/)
4. [Amazon S3 Audio (Private)](5.2.4-s3-audio/)
5. [IAM Roles](5.2.5-iam-roles/)
6. [Amazon SQS and Dead-Letter Queue](5.2.6-sqs-dlq/)
7. [CloudWatch Alarms via SNS](5.2.7-cloudwatch-alarm/)
8. [AWS WAF](5.2.8-waf/)
9. [Web UI Deployment (Deploy)](5.2.9-deploy/)
10. [Summary](5.2.10-summary/)
