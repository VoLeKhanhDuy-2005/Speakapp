---
title: "Workshop"
date: 2026-12-14
weight: 5
chapter: false
pre: " <b> 5. </b> "
---

# Deploying SpeakApp on AWS (Serverless AI & DevOps)

#### Overview

This workshop presents the design, deployment, and cleanup process for **SpeakApp** — a serverless web application for AI-powered English speaking practice (**Amazon Bedrock - Nova 2.5 Sonic**). The system is primarily deployed in the **Asia Pacific (Tokyo), ap-northeast-1** Region and is divided into two collaborative parts between two members:

- **Member 1 - AI & Backend:** configures the DynamoDB database, user authentication with Cognito, API handling and voice-session issuance via Lambda + API Gateway, asynchronous mistake analysis with Lambda Worker + Lambda Layer, Bedrock model verification and CloudWatch Logs retention.
- **Member 2 - DevOps & Infrastructure:** sets up IAM accounts, cost alerts (SNS, AWS Budgets), Web UI hosting and delivery (S3 + CloudFront), private audio storage (S3), IAM Roles permissions, SQS/DLQ queues, CloudWatch Alarms monitoring, edge protection with AWS WAF and frontend deployment.

#### Contents

1. [AI & Backend Configuration (Member 1)](5.1-AI-Backend/)
2. [AWS Infrastructure Configuration (DevOps - Member 2)](5.2-DevOps-Infrastructure/)
3. [Resource Cleanup](5.3-Cleanup/)
