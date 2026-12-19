---
title : "Amazon SQS and Dead-Letter Queue"
date : 2026-12-10
weight : 6
chapter : false
pre : " <b> 5.2.6. </b> "
---

#### 5.2.6.1. Create the DLQ

**Purpose:** The DLQ retains messages that fail processing repeatedly so they are not lost, storing them for up to 14 days to allow time to investigate the root cause.

##### Step 1: Open SQS

(1) Search for “SQS”.  
(2) Select Simple Queue Service.

![Open Amazon SQS](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.6-sqs-dlq/01-mo-amazon-sqs.png)

##### Step 2: Create a Queue

Click Create queue.

![Evidence: Queue list](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.6-sqs-dlq/02-danh-sach-queue.png)

##### Step 3: Configure the DLQ

(1) Type: Standard.  
(2) Name: speakapp-tasks-dlq.  
(3) Message retention period: 14 days.

![Configure DLQ](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.6-sqs-dlq/03-cau-hinh-dlq.png)

##### Step 4: Encryption and Access Policy

Keep SSE-SQS encryption and the Basic access policy (queue owner only).

![Evidence: Encryption and access policy](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.6-sqs-dlq/04-ma-hoa-va-access-policy.png)

##### Step 5: Finish

Click Create queue.

![Evidence: Create queue button](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.6-sqs-dlq/05-nut-create-queue.png)

![Evidence: DLQ created](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.6-sqs-dlq/06-dlq-da-tao.png)

#### 5.2.6.2. Create the Main Queue

**Purpose:** The main queue decouples mistake analysis from the voice conversation, keeping user responses fast. Messages that fail 3 times are moved to the DLQ. The 180-second visibility timeout must be greater than or equal to the Lambda Worker timeout.

##### Step 1: Create a New Queue

Click Create queue.

![Evidence: Create main queue](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.6-sqs-dlq/07-tao-queue-chinh.png)

##### Step 2: Configure the Queue

(1) Standard.  
(2) Name: speakapp-tasks.  
(3) Visibility timeout: 180 seconds (must be greater than or equal to the Lambda Worker timeout).  
(4) Message retention: 4 days.

![Configure speakapp-tasks](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.6-sqs-dlq/08-cau-hinh-speakapp-tasks.png)

##### Step 3: Encryption and Access Policy

Keep SSE-SQS and the Basic access policy.

![Evidence: Main queue encryption](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.6-sqs-dlq/09-ma-hoa-queue-chinh.png)

##### Step 4: Attach the DLQ

(1) Dead-letter queue: Enabled.  
(2) Select the speakapp-tasks-dlq ARN.  
(3) Maximum receives: 3.  
(4) Create queue.

![Configure redrive policy](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.6-sqs-dlq/10-cau-hinh-redrive-policy.png)

![Evidence: Main queue created](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.6-sqs-dlq/11-queue-chinh-da-tao.png)

#### 5.2.6.3. Test the Queue

**Purpose:** Send and receive a test message to confirm both queues are working.

##### Step 1: Check the DLQ and Open the Send Message Page

(1) Dead-letter queue tab.  
(2) Confirm the DLQ ARN and Maximum receives = 3.  
(3) Send and receive messages.

![Redrive policy](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.6-sqs-dlq/12-redrive-policy.png)

##### Step 2: Send a Test Message

(1) Message body: test.  
(2) Send message.

![Send message](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.6-sqs-dlq/13-gui-message.png)

##### Step 3: Receive the Message

Click Poll for messages, open the message, and check its contents.

![Evidence: Message received](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.6-sqs-dlq/14-nhan-duoc-message.png)

![Evidence: Message contents](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.6-sqs-dlq/15-noi-dung-message.png)

![Evidence: Both queues after testing](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.6-sqs-dlq/16-hai-queue-sau-kiem-thu.png)
