---
title : "Web UI Deployment (Deploy)"
date : 2026-12-10
weight : 9
chapter : false
pre : " <b> 5.2.9. </b> "
---

Once the infrastructure is ready, the web interface (frontend) is bundled into static files, uploaded to the Web UI bucket, and CloudFront's cache is invalidated so users receive the latest version.

#### 5.2.9.1. Create the Production Environment Configuration File

**Purpose:** The frontend needs Cognito details (User Pool, Client, Domain) and the API address when building for production. These values are declared in `.env.production`. Values such as `<USER_POOL_ID>` are provided by Member 1.

##### Step 1: Create `.env.production`

In the project's `frontend` folder:  
(1) Click the New File icon.  
(2) Name the file `.env.production` and enter the environment variables shown below. `VITE_API_BASE_URL` is left empty because `/api/*` requests go through the same CloudFront domain.

![Create .env.production file](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.9-deploy/01-tao-file-env-production.png)

```ini
VITE_COGNITO_REGION=ap-northeast-1
VITE_COGNITO_USER_POOL_ID=<USER_POOL_ID>
VITE_COGNITO_CLIENT_ID=<CLIENT_ID>
VITE_COGNITO_DOMAIN=<COGNITO_DOMAIN>
VITE_API_TOKEN_TYPE=email
VITE_API_BASE_URL=
VITE_VOICE_GATEWAY_OVERRIDE=
```

#### 5.2.9.2. Create a CloudFront Function for SPA Routing

**Purpose:** An SPA has routes that do not exist as files in S3. This function runs at the edge and rewrites paths without a file extension to `/index.html` so the application's router can handle them. The function is attached only to the default behavior, so it does not affect `/api/*` requests.

##### Step 1: Open CloudFront

(1) Search for “cloudfront”.  
(2) Select CloudFront.

![Open CloudFront](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.9-deploy/02-mo-cloudfront.png)

##### Step 2: Create a Function

(1) Select Functions.  
(2) Click Create function.

![CloudFront Functions list](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.9-deploy/03-danh-sach-cloudfront-functions.png)

##### Step 3: Set Name and Runtime

(1) Function name: speakapp-spa-rewrite.  
(2) Runtime: cloudfront-js-2.0.  
(3) Click Create.

![Declare function](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.9-deploy/04-khai-bao-function.png)

##### Step 4: Enter Code and Save

(1) Enter the code below into Function code.  
(2) Click Save changes.  
(3) Select the Publish tab.

![Code of speakapp-spa-rewrite function](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.9-deploy/05-ma-cua-function-speakapp-spa-rewrite.png)

```javascript
function handler(event) {
  var request = event.request;
  var uri = request.uri;

  if (uri.lastIndexOf('.') > uri.lastIndexOf('/')) {
    return request;
  }

  request.uri = '/index.html';
  return request;
}
```

##### Step 5: Publish the Function

Click Publish function to deploy the function to live.

![Evidence: Publish function](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.9-deploy/06-publish-function.png)

#### 5.2.9.3. Attach the Function to the Default Behavior

**Purpose:** Attach the function to the Viewer request event of the Default behavior so every request to the UI passes through the function.

##### Step 1: Open the Distribution

(1) Select Distributions.  
(2) Open the speakapp-webui distribution.

![Select speakapp-webui distribution](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.9-deploy/07-chon-distribution-speakapp-webui.png)

##### Step 2: Edit the Default Behavior

(1) Select the Behaviors tab.  
(2) Select the Default (\*) behavior.  
(3) Click Edit.

![Select Default (*) behavior](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.9-deploy/08-chon-behavior-default.png)

##### Step 3: Attach the Function

Under Function associations:  
(1) Viewer request: select CloudFront Functions.  
(2) Select the speakapp-spa-rewrite function.  
(3) Click Save changes.

![Attach function to Viewer request](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.9-deploy/09-gan-function-vao-viewer-request.png)

#### 5.2.9.4. Build the Frontend

**Purpose:** Install dependencies and bundle the application into static files in the `dist` directory, which will be uploaded to S3.

##### Step 1: Install Dependencies

In the `frontend` directory, run `npm ci`.

![Evidence: Run npm ci](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.9-deploy/10-chay-npm-ci.png)

##### Step 2: Build the Application

Run `npm run build`. The output is generated in the `dist` directory (including `index.html` and the `assets` folder).

![Evidence: Run npm run build](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.9-deploy/11-chay-npm-run-build.png)

![Evidence: dist directory after build](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.9-deploy/12-thu-muc-dist-sau-khi-build.png)

#### 5.2.9.5. Install and Configure AWS CLI

**Purpose:** The deployment script uses the AWS CLI to upload files to S3 and invalidate the CloudFront cache, so the machine needs the AWS CLI installed and configured with the access key of the `nguoi2-devops` IAM user. Access keys and secrets are confidential; do not include them in reports or source code repositories.

##### Step 1: Install AWS CLI

Run `winget install Amazon.AWSCLI`.

![Evidence: Install AWS CLI with winget](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.9-deploy/13-cai-aws-cli-bang-winget.png)

##### Step 2: Open the Create Access Key Page

(1) Go to IAM → IAM users and open the `nguoi2-devops` user.  
(2) Select IAM users.  
(3) Click Create access key.

![nguoi2-devops user page](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.9-deploy/14-trang-user-nguoi2-devops.png)

##### Step 3: Choose Use Case

(1) Select Application running outside AWS.  
(2) Click Next.

![Choose access key use case](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.9-deploy/15-chon-use-case-cho-access-key.png)

##### Step 4: Create Access Key

Leave Description tag blank and click Create access key.

![Evidence: Create access key](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.9-deploy/16-tao-access-key.png)

##### Step 5: Retrieve the Access Key

(1) Copy the Access key.  
(2) Copy the Secret access key. The secret is shown only once.  
(3) Click Done.

![Retrieve access key and secret](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.9-deploy/17-lay-access-key-va-secret.png)

##### Step 6: Configure AWS CLI

Run `aws configure`, enter the Access Key ID, Secret Access Key, Default region name `ap-northeast-1`, and Default output format `json`.

![Evidence: Configure AWS CLI](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.9-deploy/18-cau-hinh-aws-cli.png)

#### 5.2.9.6. Run the Deployment Script

**Purpose:** The `deploy.ps1` script automates the entire process: building, uploading files to S3, and invalidating the CloudFront cache. As a result, each UI update takes a single command.

##### Step 1: Run the Script

Set the `BUCKET` and `DISTRIBUTION_ID` environment variables, allow script execution in the current session, and run `deploy.ps1`. The script performs:

- Verifies the `BUCKET`, `DISTRIBUTION_ID` variables and the active AWS identity.
- Installs dependencies, type-checks, and builds in the `frontend` directory.
- Syncs the `assets` folder to S3 with long-term caching (max-age of 1 year, immutable).
- Syncs the remaining files with `no-cache` cache-control and deletes obsolete files (`--delete`).
- Creates an invalidation for `/index.html`, `/worklets/*`, and `/` so CloudFront serves the latest version.

![Evidence: deploy.ps1 script and run command](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.9-deploy/19-script-deploy-ps1-va-lenh-chay.png)

```powershell
$env:BUCKET="speakapp-webui-utehihihaha"
$env:DISTRIBUTION_ID="E25KR04D6IYRK3"
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\deploy\deploy.ps1
```

```powershell
$ErrorActionPreference = "Stop"
if (-not $env:BUCKET) { throw "Cần đặt `$env:BUCKET" }
if (-not $env:DISTRIBUTION_ID) { throw "Cần đặt `$env:DISTRIBUTION_ID" }
$Region = if ($env:REGION) { $env:REGION } else { "ap-northeast-1" }

aws sts get-caller-identity --query Arn --output text

Push-Location frontend
npm ci
npx tsc --noEmit
npm run build
Pop-Location

aws s3 sync frontend/dist/assets "s3://$($env:BUCKET)/assets" --region $Region --cache-control "public,max-age=31536000,immutable"
aws s3 sync frontend/dist "s3://$($env:BUCKET)" --region $Region --exclude "assets/*" --cache-control "no-cache" --delete
aws cloudfront create-invalidation --distribution-id $env:DISTRIBUTION_ID --paths "/index.html" "/worklets/*" "/"
Write-Host "Xong."
```

##### Step 2: Verify the Result

Open the `speakapp-webui-utehihihaha` bucket in S3 and confirm the UI files have been uploaded: the `assets` and `worklets` folders, `favicon.svg`, `hero-robot.jpg`, `icons.svg`, and `index.html`.

![Evidence: Web UI bucket contents after deployment](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.9-deploy/20-noi-dung-bucket-web-ui-sau-khi-trien-khai.png)
