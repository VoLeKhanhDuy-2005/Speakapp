---
title : "CloudWatch Alarms via SNS"
date : 2026-12-10
weight : 7
chapter : false
pre : " <b> 5.2.7. </b> "
---

#### 5.2.7.1. Alarm for DLQ

**Purpose:** Alert immediately when the DLQ has a message, meaning an analysis request failed repeatedly. The alarm sends a notification to the speakapp-alerts SNS topic so administrators can handle it promptly.

##### Step 1: Open CloudWatch

(1) Search for “cloudwatch”.  
(2) Select CloudWatch.

![Open CloudWatch](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/01-mo-cloudwatch.png)

##### Step 2: Create an Alarm

(1) Select Alarms.  
(2) Create alarm.

![Alarms list](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/02-danh-sach-alarm.png)

##### Step 3: Select Data Source

(1) Metrics.  
(2) Classic.  
(3) Select metric.

![Select data source](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/03-chon-nguon-du-lieu.png)

##### Step 4: Find the DLQ Metric

Select SQS → Queue Metrics, and filter by speakapp-tasks-dlq.

![Evidence: SQS namespace](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/04-namespace-sqs.png)

![Evidence: Queue Metrics](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/05-queue-metrics.png)

![Evidence: Filter by DLQ name](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/06-loc-theo-ten-dlq.png)

##### Step 5: Select the Metric

(1) Select ApproximateNumberOfMessagesVisible.  
(2) Select metric.

![Select metric](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/07-chon-metric.png)

##### Step 6: Alert Condition

(1) Statistic: Maximum.  
(2) Period: 1 minute.  
(3) Greater/Equal.  
(4) Threshold: 1.  
(5) Missing data: Treat as good.  
(6) Next.

![DLQ alarm condition](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/08-dieu-kien-cua-alarm-dlq.png)

##### Step 7: Notification Actions

(1) In alarm state.  
(2) Select an existing SNS topic.  
(3) speakapp-alerts.  
(4) Add notification for OK state.  
(5) Select an existing SNS topic.  
(6) speakapp-alerts.

![In alarm and OK notifications](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/09-thong-bao-in-alarm-va-ok.png)

![Evidence: Next button](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/10-nut-next.png)

##### Step 8: Name the Alarm

(1) Alarm name: speakapp-dlq-has-messages.  
(2) Enter description.  
(3) Next.

![Alarm name and description](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/11-ten-va-mo-ta-alarm.png)

##### Step 9: Create the Alarm

Review and click Create alarm.

![Evidence: Review alarm](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/12-review-alarm.png)

![Evidence: Alarm created](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/13-alarm-da-tao.png)

#### 5.2.7.2. Test the DLQ Alarm

**Purpose:** Send a simulated message to the DLQ to verify that the alarm transitions to the ALARM state and an alert email is sent.

##### Step 1: Open the DLQ

(1) Go to Amazon SQS → Queues.  
(2) Open speakapp-tasks-dlq.

![Select DLQ](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/14-chon-dlq.png)

##### Step 2: Send a Simulated Error Message

Click Send and receive messages.

![Evidence: Open send message page](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/15-mo-trang-gui-message.png)

##### Step 3: Enter Content

(1) Enter: loi gia lap de test alarm.  
(2) Send message.

![Simulated message](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/16-message-gia-lap.png)

##### Step 4: Monitor Status

(1) Go to CloudWatch → Alarms.  
(2) Open speakapp-dlq-has-messages.

![Alarm before state transition](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/17-alarm-truoc-khi-chuyen-trang-thai.png)

##### Step 5: Result

The alarm transitions to In alarm and an email is sent via SNS.

![Evidence: Alarm chart and history](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/18-do-thi-va-lich-su-alarm.png)

![Evidence: OK state email](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/19-email-trang-thai-ok.png)

![Evidence: ALARM state email](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/20-email-trang-thai-alarm.png)

#### 5.2.7.3. Lambda API Error Alarm

**Purpose:** Detect runtime errors of Lambda API early (1 or more errors within 5 minutes) and notify via SNS.

##### Step 1: Select Data Source

(1) Metrics.  
(2) Classic.  
(3) Select metric.

![Create new alarm](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/21-tao-alarm-moi.png)

##### Step 2: Find the Lambda Metric

Select Lambda → By Function Name.

![Evidence: Lambda namespace](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/22-namespace-lambda.png)

![Evidence: By Function Name](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/23-by-function-name.png)

##### Step 3: Select the Metric

(1) Function speakapp-api, metric Errors.  
(2) Select metric.

![Errors metric of speakapp-api](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/24-metric-errors-cua-speakapp-api.png)

##### Step 4: Condition

(1) Statistic: Sum, period 5 minutes.  
(2) Greater/Equal.  
(3) Threshold 1.  
(4) Treat missing data as good.  
(5) Next.

![Alarm condition](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/25-dieu-kien-alarm.png)

##### Step 5: Notification

In alarm state, select the speakapp-alerts topic, then click Next.

![Evidence: Select SNS topic](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/26-chon-sns-topic.png)

![Evidence: Next button](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/27-nut-next.png)

##### Step 6: Name the Alarm

(1) speakapp-api-errors.  
(2) Error description.  
(3) Next.

![Name and description](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/28-ten-va-mo-ta.png)

##### Step 7: Create the Alarm

Click Create alarm.

![Evidence: Review and create alarm](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/29-review-va-tao-alarm.png)

#### 5.2.7.4. Lambda Worker Error Alarm

**Purpose:** Similar to section 5.2.7.3, applied to Lambda Worker, the mistake-analysis function.

##### Step 1: Select the Metric

Follow the same steps as section 5.2.7.3 and select the Errors metric of speakapp-analyze-worker.

![Evidence: Worker Errors metric](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/30-metric-errors-cua-worker.png)

##### Step 2: Name the Alarm

(1) speakapp-worker-errors.  
(2) Error description. Complete the remaining steps as in section 5.2.7.3.

![Worker alarm name](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/31-ten-alarm-worker.png)

#### 5.2.7.5. API Gateway 5xx Error Alarm

**Purpose:** Detect when API Gateway returns 5xx errors, which are server-side errors experienced by users.

##### Step 1: Find the Metric

Select ApiGateway → By Api Name.

![Evidence: ApiGateway namespace](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/32-namespace-apigateway.png)

![Evidence: By Api Name](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/33-by-api-name.png)

##### Step 2: Select the Metric

Select 5XXError of speakapp-api.

![Evidence: 5XXError metric](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/34-metric-5xxerror.png)

##### Step 3: Name the Alarm

(1) speakapp-api-5xx.  
(2) Description: API Gateway tra loi 5xx. Condition is ≥ 1 within 5 minutes.

![5xx alarm name](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/35-ten-alarm-5xx.png)

![Evidence: All four alarms in OK state](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.7-cloudwatch-alarm/36-bon-alarm-deu-o-trang-thai-ok.png)
