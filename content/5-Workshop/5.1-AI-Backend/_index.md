---
title : "AI & Backend Configuration"
date : 2026-12-14
weight : 1
chapter : false
pre : " <b> 5.1. </b> "
---

This section presents the AI & Backend configuration performed by Member 1 for SpeakApp, a serverless AI English speaking practice application. The primary deployment Region is Asia Pacific (Tokyo), ap-northeast-1.

#### Configured Resources

| Category | Resources |
| --- | --- |
| DynamoDB | Topics, VoiceSessions, Transcripts, Mistakes |
| Cognito | App client speakapp (SPA) |
| Lambda | speakapp-api, speakapp-analyze-worker; layer nova-sonic-dependencies |
| API Gateway | REST API speakapp-api, stage prod |
| Bedrock | amazon.nova-2-5-sonic |
| CloudWatch | Log groups for both Lambda functions, 30-day retention |

Convention: The numbers (1), (2), (3)... in the instructions match the numbered callouts in the screenshots.

#### Contents

1. [Amazon DynamoDB](5.1.1-dynamodb/)
2. [Amazon Cognito User Pool](5.1.2-cognito/)
3. [Lambda API (Voice Broker)](5.1.3-lambda-api/)
4. [Amazon API Gateway](5.1.4-api-gateway/)
5. [Lambda Worker and Lambda Layer](5.1.5-lambda-worker/)
6. [Amazon Bedrock](5.1.6-bedrock/)
7. [CloudWatch Log groups](5.1.7-cloudwatch-logs/)
