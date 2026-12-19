---
title : "CloudWatch Log groups"
date : 2026-12-14
weight : 7
chapter : false
pre : " <b> 5.1.7. </b> "
---

**Purpose:** Create log groups and set log retention for both Lambda functions to avoid storing logs indefinitely and incurring increasing storage costs over time.

##### Step 1: Open CloudWatch

(1) Search for “cloudwatch” in the search bar.  
(2) Select **CloudWatch**.

![Open CloudWatch](/images/5-Workshop/5.1-AI-Backend/5.1.7-cloudwatch-logs/00-mo-cloudwatch.png)

##### Step 2: Create a log group

(1) Go to **Log Management**.  
(2) Click **Create log group**.

![Create log group](/images/5-Workshop/5.1-AI-Backend/5.1.7-cloudwatch-logs/00a-tao-log-group.png)

##### Step 3: Configure and set retention

(1) Log group name: /aws/lambda/speakapp-api.  
(2) Retention setting: select **1 month (30 days)**.  
(3) Click **Create**.

![Configure log group](/images/5-Workshop/5.1-AI-Backend/5.1.7-cloudwatch-logs/00b-cau-hinh-log-group.png)

Repeat the same steps for /aws/lambda/speakapp-analyze-worker.
