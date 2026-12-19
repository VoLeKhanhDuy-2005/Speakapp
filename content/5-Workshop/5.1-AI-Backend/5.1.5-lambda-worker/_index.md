---
title : "Lambda Worker and Lambda Layer"
date : 2026-12-14
weight : 5
chapter : false
pre : " <b> 5.1.5. </b> "
---

**Purpose:** Receive requests from SQS, invoke Nova 2.5 Sonic to analyze mistakes from transcripts, and save the results.

#### 5.1.5.1. Create the function

##### Step 1: Open Lambda

(1) Search for “lambda” in the search bar.  
(2) Select **Lambda**.

![Open AWS Lambda](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/00-mo-lambda.png)

(1) Select **Event Functions** in the Lambda Console.  
(2) Click **Create Event Function**.

![Create Event Function button](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/01-nut-create-function.png)

##### Step 2: Name and runtime

(1) Function name: speakapp-analyze-worker.  
(2) Runtime: Python 3.12.

![Name and runtime](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/02-ten-va-runtime.png)

##### Step 3: Select execution role

Under **Additional settings**:  
(1) Enable **Custom execution role**.  
(2) Select speakapp-lambda-worker-role (created in section **5.2.5** — DevOps & Infrastructure).  
(3) Click **Save**.

![Custom execution role](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/03-custom-role.png)

##### Step 4: Create the function

Click **Create Event Function**.

![Create function](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/04-tao-function.png)

##### Step 5: Dismiss the guide

Click **Dismiss**.

![Dismiss guide banner](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/05-dong-huong-dan.png)

![Evidence: Function created successfully](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/06-tao-thanh-cong.png)

##### Step 6: Configure Memory and Timeout

(1) Select the **Configuration** tab.  
(2) Select **General configuration**.  
(3) Click **Edit**.

![General configuration](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/07-general-configuration.png)

Enter Memory **256 MB**.

![256 MB Memory](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/08-memory.png)

Click **Save**.

![Save configuration](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/09-luu-cau-hinh.png)

#### 5.1.5.2. Build the Lambda Layer on Windows

Use a Lambda Layer so you can update code directly in the Lambda Console without repackaging dependencies every time.

##### Step 1: Create the directory

Open PowerShell in VS Code and run:

```powershell
mkdir nova-sonic-layer
cd nova-sonic-layer
mkdir python
```

![Evidence: Directory created successfully](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/10-tao-thu-muc.png)

##### Step 2: Install Lambda-compatible libraries

```powershell
python -m pip install "aws-sdk-bedrock-runtime[awscrt]" --platform manylinux2014_x86_64 --platform manylinux_2_28_x86_64 --implementation cp --python-version 3.12 --only-binary=:all: --target python
```

![Evidence: Libraries installed successfully](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/11-cai-thu-vien.png)

##### Step 3: Compress into ZIP

Compress the python folder into nova-sonic-layer.zip.

![nova-sonic-layer.zip file](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/12-file-zip.png)

#### 5.1.5.3. Upload and attach the Layer

##### Step 1: Create the layer

(1) Open the Lambda Console and select **Layers**.  
(2) Click **Create layer**.

![Create layer](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/13-create-layer.png)

##### Step 2: Configure the layer

(1) Name: nova-sonic-dependencies.  
(2) Compatible architectures: x86_64.  
(3) Runtime: Python 3.12.  
(4) Select **Create from a .zip file**.  
(5) Click **Choose file** and select nova-sonic-layer.zip.

![Configure layer](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/14-cau-hinh-layer.png)

Click **Create**.

![Upload ZIP file](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/15-upload-zip.png)

##### Step 3: Open the function

(1) Select **Event Functions**.  
(2) Select **speakapp-analyze-worker**.

![Select speakapp-analyze-worker function](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/11a-chon-worker-function.png)

Open the **Code** tab, scroll down to **Layers**, click **Edit**, and click **Add a layer**.

![Code tab](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/16-tab-code.png)

![Layers section](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/17-phan-layers.png)

![Add a layer](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/18-add-layer.png)

##### Step 4: Custom layers

(1) Select **Custom layers**.  
(2) Select nova-sonic-dependencies.  
(3) Select the version you just created.  
(4) Click **Add**.

![Select custom layer](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/19-custom-layer.png)

Click **Save**.

![Evidence: Layer attached](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/20-gan-layer.png)

#### 5.1.5.4. Environment variables

##### Step 1: Open Environment variables

Select **Configuration → Environment variables → Edit**.

![Environment variables](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/21-environment-variables.png)

##### Step 2: Add 7 variables

Click **Add environment variable** 7 times.

![Add variables](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/22-them-bien.png)

##### Step 3: Enter values

(1) Enter the 7 key–value pairs below.  
(2) Click **Save**.

```
TOPICS_TABLE=Topics
TRANSCRIPTS_TABLE=Transcripts
MISTAKES_TABLE=Mistakes
VOICE_SESSIONS_TABLE=VoiceSessions
MODEL_ID=amazon.nova-2-5-sonic
SONIC_REGION=ap-northeast-1
SONIC_TIMEOUT_SECONDS=22
```

![Worker environment variables](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/23-bien-worker.png)

#### 5.1.5.5. Paste code and deploy

Download sample source code: [lambda_worker_hoan_chinh.py](/source-code/lambda_worker_hoan_chinh.py)

##### Step 1: Deploy

(1) Open the **Code** tab.  
(2) Paste the code from lambda_worker_hoan_chinh.py into lambda_function.py.  
(3) Click **Deploy**.

![Paste Worker code](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/24-dan-code.png)

![Evidence: Deployed successfully](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/25-deploy-thanh-cong.png)

#### 5.1.5.6. Attach SQS Trigger

**Purpose:** Connect the speakapp-tasks queue (created in section **5.2.6** — DevOps & Infrastructure) as an automatic trigger for speakapp-analyze-worker whenever a new analysis request arrives.

##### Step 1: Open the Add trigger page

In the speakapp-analyze-worker function:  
(1) Select the **Configuration** tab.  
(2) Select **Triggers**.  
(3) Click **Add trigger**.

![Open Add trigger page](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/26-mo-add-trigger.png)

##### Step 2: Configure the SQS trigger

(1) Trigger configuration: select **SQS**.  
(2) SQS queue: select speakapp-tasks.  
(3) Enable **Activate trigger**.

![Configure SQS queue and Activate trigger](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/27-cau-hinh-sqs-trigger-1.png)

(4) Batch size: enter 1.  
(5) Maximum concurrency: enter 2 (limits concurrent worker executions to control costs).

![Configure Batch size and Maximum concurrency](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/28-cau-hinh-sqs-trigger-2.png)

(6) Click **Add**.

![Confirm adding SQS trigger](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/29-xac-nhan-add-trigger.png)

![Evidence: SQS trigger added successfully](/images/5-Workshop/5.1-AI-Backend/5.1.5-lambda-worker/30-trigger-thanh-cong.png)
