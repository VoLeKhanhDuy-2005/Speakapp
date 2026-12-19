---
title : "Lambda API (Voice Broker)"
date : 2026-12-14
weight : 3
chapter : false
pre : " <b> 5.1.3. </b> "
---

**Purpose:** Validate input and quotas, issue short-lived credentials to the browser, save transcripts, enqueue analysis requests to SQS, and generate presigned URLs for audio uploads.

#### 5.1.3.1. Preparation

**5.1.3.1.1. Get ANALYZE_QUEUE_URL (Amazon SQS)**

##### Step 1: Open Amazon SQS and select the queue

(1) Search for “sqs” in the search bar.  
(2) Select **Simple Queue Service**.

![Open Amazon SQS](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/00-mo-sqs.png)

(1) Select **Queues**.  
(2) Select the speakapp-tasks queue (created in section **5.2.6** — DevOps & Infrastructure).

![Queue list](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/01-danh-sach-queue.png)

##### Step 2: Copy the URL

The URL has the format https://sqs.ap-northeast-1.amazonaws.com/<ACCOUNT_ID>/speakapp-tasks.

![speakapp-tasks URL](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/02-url-speakapp-tasks.png)

**5.1.3.1.2. Get AUDIO_BUCKET (Amazon S3)**

##### Step 1: Open Amazon S3

(1) Search for “s3” in the search bar.  
(2) Select **S3**.

![Open Amazon S3](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/02a-mo-s3.png)

##### Step 2: Get the AUDIO_BUCKET name

Note down the audio bucket name (speakapp-audio-utehihihaha, created in section **5.2.3** — DevOps & Infrastructure).

![AUDIO_BUCKET name](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/02b-audio-bucket.png)

**5.1.3.1.3. Get COGNITO_APP_CLIENT_ID (Amazon Cognito)**

##### Step 1: Open Amazon Cognito

(1) Search for “cognito” in the search bar.  
(2) Select **Cognito**.

![Open Amazon Cognito](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/02c-mo-cognito.png)

##### Step 2: Get COGNITO_APP_CLIENT_ID

Select the User Pool created in section **5.1.2** (User pool - -afsmw).

![Select User Pool](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/02d-chon-user-pool.png)

(1) Select **App clients**.  
(2) Copy the **Client ID** of the speakapp app client.

![Get Client ID of the speakapp app client](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/02e-cognito-app-client-id.png)

**5.1.3.1.4. Get CORS_ALLOW_ORIGIN (Amazon CloudFront)**

##### Step 1: Open CloudFront

(1) Search for “cloudfront” in the search bar.  
(2) Select **CloudFront**.

![Open Amazon CloudFront](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/02f-mo-cloudfront.png)

##### Step 2: Get CORS_ALLOW_ORIGIN

Select the **speakapp-webui** distribution (created in section **5.2.3** — DevOps & Infrastructure).

![Select speakapp-webui distribution](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/02g-chon-distribution.png)

Copy the **Distribution domain name** (in the screenshot, d2x7zn5ucdcfbu.cloudfront.net), then prepend https:// (forming https://d2x7zn5ucdcfbu.cloudfront.net) to use for the CORS_ALLOW_ORIGIN variable.

![Get Distribution domain name for CORS_ALLOW_ORIGIN](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/02h-cors-allow-origin.png)

#### 5.1.3.2. Create the function

##### Step 1: Open Lambda

(1) Search for “lambda” in the search bar.  
(2) Select **Lambda**.

![Open AWS Lambda](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/02i-mo-lambda.png)

(1) Select **Event Functions** in the Lambda Console.  
(2) Click **Create Event Function**.

![Create Event Function button](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/03-nut-create-function.png)

##### Step 2: Name and runtime

(1) Function name: speakapp-api.  
(2) Runtime: Python 3.12.

![Name and runtime](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/04-ten-va-runtime.png)

##### Step 3: Execution role

Under **Additional settings**:  
(1) Enable **Custom execution role**.  
(2) Select speakapp-lambda-api-role (created in section **5.2.5** — DevOps & Infrastructure).  
(3) Click **Save**.

![Select execution role](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/05-chon-role.png)

##### Step 4: Create the function

Click **Create Event Function**.

![Confirm function creation](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/06-xac-nhan-tao.png)

##### Step 5: Dismiss the guide

Click **Dismiss**.

![Dismiss guide banner](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/07-dong-huong-dan.png)

#### 5.1.3.3. Configure timeout

##### Step 1: Open General configuration

(1) Select the **Configuration** tab.  
(2) Select **General configuration**.  
(3) Click **Edit**.

![General configuration](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/08-general-configuration.png)

##### Step 2: Set timeout

(1) Enter a timeout of **10** seconds.  
(2) Click **Save**.

![10-second timeout](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/09-timeout.png)

#### 5.1.3.4. Environment variables

##### Step 1: Open Environment variables

(1) Select the **Configuration** tab.  
(2) Select **Environment variables**.  
(3) Click **Edit**.

![Environment variables](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/10-environment-variables.png)

##### Step 2: Add variables

Click **Add environment variable** to add input rows.

![Add environment variable](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/11-them-bien.png)

##### Step 3: Enter key–value pairs

Enter the following values and click **Save**.

```
ANALYZE_QUEUE_URL=https://sqs.ap-northeast-1.amazonaws.com/<ACCOUNT_ID>/speakapp-tasks
AUDIO_BUCKET=speakapp-audio-utehihihaha
COGNITO_APP_CLIENT_ID=<CLIENT_ID>
CORS_ALLOW_ORIGIN=https://d2x7zn5ucdcfbu.cloudfront.net
LATE_COMPLETE_SECONDS=300
MAX_GLOBAL_ACTIVE=20
MAX_RESUMES=20
MAX_SESSION_SECONDS=420
MAX_SESSIONS_PER_DAY=5
MISTAKES_TABLE=Mistakes
SONIC_MODEL=amazon.nova-2-5-sonic
SONIC_ROLE_ARN=arn:aws:iam::<ACCOUNT_ID>:role/speakapp-sonic-role
TOPICS_TABLE=Topics
TRANSCRIPTS_TABLE=Transcripts
VOICE_AUTH_MODE=sts-lab
VOICE_SESSIONS_TABLE=VoiceSessions
```

![Environment variables (part 1)](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/12-bien-moi-truong-1.png)

![Environment variables (part 2)](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/13-bien-moi-truong-2.png)

#### 5.1.3.5. Paste code and deploy

Download sample source code: [lambda_api_hoan_chinh.py](/source-code/lambda_api_hoan_chinh.py)

##### Step 1: Deploy

(1) Open the **Code** tab.  
(2) Paste the code from lambda_api_hoan_chinh.py into lambda_function.py.  
(3) Click **Deploy**.

![Paste Lambda API code](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/14-dan-code.png)

![Evidence: Deployed successfully](/images/5-Workshop/5.1-AI-Backend/5.1.3-lambda-api/15-deploy-thanh-cong.png)
