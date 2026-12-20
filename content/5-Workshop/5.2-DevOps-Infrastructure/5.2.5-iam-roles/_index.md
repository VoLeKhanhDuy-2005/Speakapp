---
title : "IAM Roles"
date : 2026-12-10
weight : 5
chapter : false
pre : " <b> 5.2.5. </b> "
---

#### 5.2.5.1. Role for Lambda API

**Purpose:** Lambda API needs permissions to write logs, read/write DynamoDB, send messages to SQS, and generate presigned URLs for S3 Audio. The role grants only these permissions, following the least-privilege principle.

##### Step 1: Open IAM

(1) Search for “iam”.  
(2) Select IAM.

![Open IAM](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.5-iam-roles/01-mo-iam.png)

##### Step 2: Create a Role

(1) Select Roles.  
(2) Click Create role.

![Roles list](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.5-iam-roles/02-danh-sach-role.png)

##### Step 3: Choose Trusted Entity

(1) AWS service.  
(2) Service: Lambda.  
(3) Use case: Lambda.  
(4) Next.

![Trusted entity for Lambda API](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.5-iam-roles/03-trusted-entity-cho-lambda-api.png)

##### Step 4: Attach Logging Permissions

(1) Use existing policy.  
(2) Search for AWSLambdaBasicExecutionRole.  
(3) Select the policy.  
(4) Do not use a permissions boundary.  
(5) Next.

![Attach AWSLambdaBasicExecutionRole](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.5-iam-roles/04-gan-awslambdabasicexecutionrole.png)

##### Step 5: Name and Create the Role

Role name: speakapp-lambda-api-role. Review and click Create role.

![Evidence: Role name](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.5-iam-roles/05-ten-role.png)

![Evidence: Create role button](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.5-iam-roles/06-nut-create-role.png)

##### Step 6: Open the Created Role

(1) Search for “speakapp”.  
(2) Open speakapp-lambda-api-role.

![Created role](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.5-iam-roles/07-role-da-tao.png)

##### Step 7: Create an Inline Policy

(1) Permissions tab.  
(2) Add permissions → Create inline policy.

![Add inline policy](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.5-iam-roles/08-them-inline-policy.png)

##### Step 8: Enter the Policy

(1) Select JSON.  
(2) Enter the policy for DynamoDB, SQS, and S3 Audio.  
(3) Next. This is the initial version, which is updated in section 5.2.5.4.

![Initial policy for Lambda API](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.5-iam-roles/09-policy-ban-dau-cua-lambda-api.png)

```json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Sid": "DynamoDBAccess", "Effect": "Allow",
      "Action": ["dynamodb:GetItem", "dynamodb:PutItem",
                 "dynamodb:UpdateItem", "dynamodb:DeleteItem",
                 "dynamodb:ConditionCheckItem", "dynamodb:Query", "dynamodb:Scan"],
      "Resource": [
        "arn:aws:dynamodb:ap-northeast-1:<ACCOUNT_ID>:table/Mistakes",
        "arn:aws:dynamodb:ap-northeast-1:<ACCOUNT_ID>:table/Mistakes/index/*",
        "arn:aws:dynamodb:ap-northeast-1:<ACCOUNT_ID>:table/Topics",
        "arn:aws:dynamodb:ap-northeast-1:<ACCOUNT_ID>:table/Topics/index/*",
        "arn:aws:dynamodb:ap-northeast-1:<ACCOUNT_ID>:table/Transcripts",
        "arn:aws:dynamodb:ap-northeast-1:<ACCOUNT_ID>:table/Transcripts/index/*",
        "arn:aws:dynamodb:ap-northeast-1:<ACCOUNT_ID>:table/VoiceSessions",
        "arn:aws:dynamodb:ap-northeast-1:<ACCOUNT_ID>:table/VoiceSessions/index/*" ] },
    { "Sid": "SendToQueue", "Effect": "Allow",
      "Action": "sqs:SendMessage",
      "Resource": "arn:aws:sqs:ap-northeast-1:<ACCOUNT_ID>:speakapp-tasks" },
    { "Sid": "AudioPresignedUrl", "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject"],
      "Resource": "arn:aws:s3:::speakapp-audio-utehihihaha/*" }
  ]
}
```

##### Step 9: Save the Policy

(1) Policy name: speakapp-lambda-api-policy.  
(2) Create policy.

![Create policy](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.5-iam-roles/10-tao-policy.png)

![Evidence: Role has both policies](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.5-iam-roles/11-role-co-du-hai-policy.png)

#### 5.2.5.2. Role for Lambda Worker

**Purpose:** Lambda Worker needs permissions to receive and delete SQS messages, invoke Bedrock (Nova 2.5 Sonic) to analyze mistakes, and write results to DynamoDB.

##### Step 1: Choose Trusted Entity

(1) AWS service.  
(2) Service: Lambda.  
(3) Use case: Lambda.  
(4) Next.

![Trusted entity for Lambda Worker](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.5-iam-roles/12-trusted-entity-cho-lambda-worker.png)

##### Step 2: Attach Logging Permissions

(1) Use existing policy.  
(2) Search for AWSLambdaBasicExecutionRole.  
(3) Select the policy.  
(4) Do not use a permissions boundary.  
(5) Next.

![Attach AWSLambdaBasicExecutionRole](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.5-iam-roles/13-gan-awslambdabasicexecutionrole.png)

##### Step 3: Name and Create the Role

Role name: speakapp-lambda-worker-role, click Create role.

![Evidence: Role name](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.5-iam-roles/14-ten-role.png)

![Evidence: Create role button](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.5-iam-roles/15-nut-create-role.png)

##### Step 4: Open the Worker Role

(1) Search for “speak”.  
(2) Open speakapp-lambda-worker-role.

![List of speakapp roles](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.5-iam-roles/16-danh-sach-role-speakapp.png)

##### Step 5: Create an Inline Policy

(1) Permissions tab.  
(2) Create inline policy.

![Add inline policy](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.5-iam-roles/17-them-inline-policy.png)

##### Step 6: Enter the Policy

(1) Select JSON.  
(2) Enter permissions to read SQS, invoke Bedrock, and read/write DynamoDB.  
(3) Next.

![Lambda Worker policy](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.5-iam-roles/18-policy-cua-lambda-worker.png)

```json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Sid": "ReadFromQueue", "Effect": "Allow",
      "Action": ["sqs:ReceiveMessage", "sqs:DeleteMessage", "sqs:GetQueueAttributes"],
      "Resource": "arn:aws:sqs:ap-northeast-1:<ACCOUNT_ID>:speakapp-tasks" },
    { "Sid": "CallBedrock", "Effect": "Allow",
      "Action": ["bedrock:InvokeModel"], "Resource": "*" },
    { "Sid": "SaveMistakes", "Effect": "Allow",
      "Action": ["dynamodb:GetItem", "dynamodb:PutItem",
                 "dynamodb:UpdateItem", "dynamodb:Query"],
      "Resource": [
        "arn:aws:dynamodb:ap-northeast-1:<ACCOUNT_ID>:table/Mistakes",
        "arn:aws:dynamodb:ap-northeast-1:<ACCOUNT_ID>:table/Mistakes/index/*",
        "arn:aws:dynamodb:ap-northeast-1:<ACCOUNT_ID>:table/Transcripts",
        "arn:aws:dynamodb:ap-northeast-1:<ACCOUNT_ID>:table/Transcripts/index/*",
        "arn:aws:dynamodb:ap-northeast-1:<ACCOUNT_ID>:table/Topics",
        "arn:aws:dynamodb:ap-northeast-1:<ACCOUNT_ID>:table/Topics/index/*",
        "arn:aws:dynamodb:ap-northeast-1:<ACCOUNT_ID>:table/VoiceSessions" ] }
  ]
}
```

##### Step 7: Save the Policy

(1) Policy name: speakapp-lambda-worker-policy.  
(2) Create policy.

![Create policy](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.5-iam-roles/19-tao-policy.png)

![Evidence: Worker role has both policies](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.5-iam-roles/20-role-worker-co-du-hai-policy.png)

#### 5.2.5.3. Sonic Role for Voice Broker

**Purpose:** The Sonic role only allows Lambda API to assume it through STS and only permits invoking the Nova 2.5 Sonic model. The browser receives short-lived credentials from this role to connect directly to the model without holding long-lived credentials.

According to the workshop architecture, Lambda API (Voice Broker) calls STS to assume this role and issues short-lived credentials to the browser.

##### Step 1: Create Role with a Custom Trust Policy

(1) Select Custom trust policy.  
(2) Allow only speakapp-lambda-api-role to perform sts:AssumeRole and sts:TagSession.

![Custom trust policy](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.5-iam-roles/21-custom-trust-policy.png)

![Evidence: Next button](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.5-iam-roles/22-nut-next.png)

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": { "AWS": "arn:aws:iam::<ACCOUNT_ID>:role/speakapp-lambda-api-role" },
    "Action": ["sts:AssumeRole", "sts:TagSession"]
  }]
}
```

##### Step 2: Name the Role

(1) Role name: speakapp-sonic-role.  
(2) Description: Role Sonic cho Voice Broker.

![Role name and description](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.5-iam-roles/23-ten-va-mo-ta-role.png)

##### Step 3: Create the Role

Do not attach any policy at this step; click Create role.

![Evidence: Create role button](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.5-iam-roles/24-nut-create-role.png)

![Evidence: Sonic role created](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.5-iam-roles/25-role-sonic-da-tao.png)

##### Step 4: Create an Inline Policy

(1) Permissions tab.  
(2) Create inline policy.

![Add inline policy](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.5-iam-roles/26-them-inline-policy.png)

##### Step 5: Grant Permission to Invoke Nova 2.5 Sonic

(1) Select JSON.  
(2) Allow bedrock:InvokeModel on the exact model ARN.  
(3) Next.

![Sonic role policy](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.5-iam-roles/27-policy-cua-role-sonic.png)

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Sid": "InvokeNovaSonic", "Effect": "Allow",
    "Action": "bedrock:InvokeModel",
    "Resource": "arn:aws:bedrock:ap-northeast-1::foundation-model/amazon.nova-2-5-sonic"
  }]
}
```

##### Step 6: Save the Policy

(1) Policy name: speakapp-sonic-policy.  
(2) Create policy.

![Create policy for Sonic role](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.5-iam-roles/28-tao-policy-cho-role-sonic.png)

#### 5.2.5.4. Update the Lambda API Policy

**Purpose:** Adjust the Lambda API policy to match the final design: scope DynamoDB to speakapp-\* tables, keep only PutObject on S3, and add permission to assume the Sonic role.

##### Step 1: Edit the Policy

(1) Select JSON.  
(2) Scope DynamoDB to speakapp-\* tables, keep only s3:PutObject on S3, and add permission to assume the Sonic role.  
(3) Next.

![Final Lambda API policy](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.5-iam-roles/29-policy-cuoi-cung-cua-lambda-api.png)

```json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Sid": "DynamoDBAccess", "Effect": "Allow",
      "Action": ["dynamodb:GetItem", "dynamodb:PutItem", "dynamodb:UpdateItem",
                 "dynamodb:DeleteItem", "dynamodb:ConditionCheckItem",
                 "dynamodb:Query", "dynamodb:Scan"],
      "Resource": [
        "arn:aws:dynamodb:ap-northeast-1:<ACCOUNT_ID>:table/Mistakes",
        "arn:aws:dynamodb:ap-northeast-1:<ACCOUNT_ID>:table/Mistakes/index/*",
        "arn:aws:dynamodb:ap-northeast-1:<ACCOUNT_ID>:table/Topics",
        "arn:aws:dynamodb:ap-northeast-1:<ACCOUNT_ID>:table/Topics/index/*",
        "arn:aws:dynamodb:ap-northeast-1:<ACCOUNT_ID>:table/Transcripts",
        "arn:aws:dynamodb:ap-northeast-1:<ACCOUNT_ID>:table/Transcripts/index/*",
        "arn:aws:dynamodb:ap-northeast-1:<ACCOUNT_ID>:table/VoiceSessions",
        "arn:aws:dynamodb:ap-northeast-1:<ACCOUNT_ID>:table/VoiceSessions/index/*" ] },
    { "Sid": "SendToQueue", "Effect": "Allow", "Action": "sqs:SendMessage",
      "Resource": "arn:aws:sqs:ap-northeast-1:<ACCOUNT_ID>:speakapp-tasks" },
    { "Sid": "AudioPresignedUrl", "Effect": "Allow", "Action": "s3:PutObject",
      "Resource": "arn:aws:s3:::speakapp-audio-utehihihaha/*" },
    { "Sid": "AssumeSonicRole", "Effect": "Allow",
      "Action": ["sts:AssumeRole", "sts:TagSession"],
      "Resource": "arn:aws:iam::<ACCOUNT_ID>:role/speakapp-sonic-role" }
  ]
}
```

##### Step 2: Save Changes

Verify the four services (DynamoDB, S3, SQS, STS) and click Save changes.

![Evidence: Save updated policy](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.5-iam-roles/30-luu-policy-da-cap-nhat.png)
