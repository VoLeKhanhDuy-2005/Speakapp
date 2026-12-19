---
title : "Amazon S3 (Web UI) and CloudFront"
date : 2026-12-10
weight : 3
chapter : false
pre : " <b> 5.2.3. </b> "
---

#### 5.2.3.1. Create the Web UI Bucket

**Purpose:** The Web UI bucket stores static frontend assets (HTML/CSS/JS). The bucket is kept private so that only CloudFront can read its contents, preventing direct access from the Internet.

##### Step 1: Open the S3 Service

(1) Search for “s3”.  
(2) Select S3.

![Open Amazon S3](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/01-mo-amazon-s3.png)

##### Step 2: Open the Create Bucket Page

(1) Select General purpose buckets.  
(2) Select the General purpose buckets tab.  
(3) Click Create bucket.

![Bucket list](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/02-danh-sach-bucket.png)

##### Step 3: General Configuration

(1) Bucket type: General purpose.  
(2) Bucket namespace: Global namespace.  
(3) Bucket name: speakapp-webui-utehihihaha (Tokyo Region).

![General configuration of Web UI bucket](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/03-cau-hinh-chung-cua-bucket-web-ui.png)

##### Step 4: Object Ownership and Block Public Access

(1) Select ACLs disabled.  
(2) Keep Block all public access enabled.

![Object Ownership and Block Public Access](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/04-object-ownership-va-block-public-access.png)

##### Step 5: Versioning and Encryption

(1) Bucket Versioning: Disable.  
(2) Encryption: SSE-S3.  
(3) Bucket Key: Enable.

![Versioning and encryption](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/05-versioning-va-ma-hoa.png)

##### Step 6: Create the Bucket

Keep the Standard storage class and click Create bucket.

![Evidence: Create bucket button](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/06-nut-create-bucket.png)

![Evidence: Bucket created successfully](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/07-bucket-tao-thanh-cong.png)

#### 5.2.3.2. Upload a Test Page to the Bucket

**Purpose:** Upload a test index.html page to the bucket so there is content to verify the website after creating CloudFront. The actual UI is uploaded in section 5.2.9.

##### Step 1: Open the Upload Page

(1) Select General purpose buckets.  
(2) Open the speakapp-webui-utehihihaha bucket.  
(3) Click Upload.

![Open Upload page](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/08-mo-trang-upload.png)

##### Step 2: Select the File

Click Add files and select index.html (a test page containing “Hello SpeakApp”).

![Evidence: Add files button](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/09-nut-add-files.png)

##### Step 3: Upload the File

(1) Select index.html.  
(2) Click Upload.

![Upload index.html](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/10-tai-index-html.png)

![Evidence: Upload succeeded](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/11-upload-thanh-cong.png)

#### 5.2.3.3. Create a CloudFront Distribution

**Purpose:** CloudFront distributes the website over HTTPS (browsers only allow microphone access over HTTPS) and uses Origin Access Control so that only this distribution can read the bucket. WAF is enabled to filter malicious requests at the edge.

##### Step 1: Open CloudFront

(1) Search for “cloudfront”.  
(2) Select CloudFront.

![Open CloudFront](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/12-mo-cloudfront.png)

##### Step 2: Create a Distribution

(1) Select Distributions.  
(2) Click Create distribution.

![Distributions list](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/13-danh-sach-distribution.png)

##### Step 3: Distribution Details

(1) Distribution name: speakapp-webui.  
(2) Description: SpeakApp web UI.  
(3) Select Single website configuration.  
(4) Click Next.

![Get started step](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/14-buoc-get-started.png)

##### Step 4: Choose Origin Type

(1) Origin type: Amazon S3.  
(2) Click Browse S3.

![Specify origin step](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/15-buoc-specify-origin.png)

##### Step 5: Select the Bucket

(1) Select speakapp-webui-utehihihaha.  
(2) Click Choose.

![Select bucket as origin](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/16-chon-bucket-lam-origin.png)

##### Step 6: Configure Private Access (OAC)

(1) Select Allow private S3 bucket access to CloudFront.  
(2) Use recommended origin settings.  
(3) Use recommended cache settings tailored to serving S3 content.  
(4) Click Next.

![Origin settings](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/17-thiet-lap-origin.png)

##### Step 7: Enable WAF Protection

(1) Select Enable security protections (CloudFront automatically creates a Web ACL).  
(2) Click Next.

![Enable security step](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/18-buoc-enable-security.png)

##### Step 8: Finish

Review the settings and click Create distribution.

![Evidence: Review and create](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/19-review-and-create.png)

![Evidence: Distribution created](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/20-distribution-da-duoc-tao.png)

##### Step 9: Check the Bucket Policy

(1) Select General purpose buckets.  
(2) Open the Web UI bucket and go to the Permissions tab.  
(3) Confirm that only cloudfront.amazonaws.com is granted s3:GetObject, conditioned on the exact ARN of the distribution.

![Bucket policy for CloudFront](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/21-bucket-policy-cho-cloudfront.png)

```json
{
  "Version": "2008-10-17",
  "Id": "PolicyForCloudFrontPrivateContent",
  "Statement": [{
    "Sid": "AllowCloudFrontServicePrincipal",
    "Effect": "Allow",
    "Principal": { "Service": "cloudfront.amazonaws.com" },
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::speakapp-webui-utehihihaha/*",
    "Condition": { "ArnLike": {
      "AWS:SourceArn": "arn:aws:cloudfront::<ACCOUNT_ID>:distribution/E25KR04D6IYRK3" } }
  }]
}
```

#### 5.2.3.4. Configure Default Root Object

**Purpose:** When a user visits the root domain, CloudFront needs to know which file to return. Set index.html as the Default root object so the home page displays properly.

##### Step 1: Open Settings

(1) Select Distributions.  
(2) Open distribution E25KR04D6IYRK3.  
(3) Select the General tab.  
(4) Click Edit.

![Default root object is empty](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/22-default-root-object-dang-de-trong.png)

##### Step 2: Enter the Default File

Under Default root object, enter index.html.

![Evidence: Enter index.html](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/23-nhap-index-html.png)

##### Step 3: Save and Verify

Click Save changes, wait for deployment, then visit the CloudFront domain.

![Evidence: Save changes button](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/24-nut-save-changes.png)

![Evidence: Default root object is index.html](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/25-default-root-object-la-index-html.png)

![Evidence: Website displayed over HTTPS](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/26-website-hien-thi-qua-https.png)

#### 5.2.3.5. Error Pages for SPA

**Purpose:** A Single Page Application (SPA) has routes that do not correspond to any file in S3. Configure CloudFront to return index.html (status 200) so the browser-side router handles them instead of showing 403/404 errors.

##### Step 1: Create Custom Error Response

(1) Select the Error pages tab.  
(2) Click Create custom error response.

![Error pages tab](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/27-tab-error-pages.png)

##### Step 2: Configure 403 and 404 Error Codes

(1) HTTP error code: 403.  
(2) Error caching minimum TTL: 0.  
(3) Customize error response: Yes.  
(4) Response page path: /index.html.  
(5) HTTP Response code: 200.  
(6) Click Create custom error response. Repeat the same steps for 404.

![Configure 403 error page](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/28-cau-hinh-trang-loi-403.png)

![Evidence: Both 403 and 404 error pages](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/29-hai-trang-loi-403-va-404.png)

#### 5.2.3.6. Add the API Gateway Origin

**Purpose:** Define API Gateway as the second origin so CloudFront can forward API requests. The origin path /prod corresponds to the prod stage of the API.

##### Step 1: Open the Create Origin Page

(1) Open the distribution.  
(2) Select the Origins tab.  
(3) Click Create origin.

![Origins tab](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/30-tab-origins.png)

##### Step 2: Configure the Origin

(1) Origin domain: the execute-api domain of API Gateway (provided by Member 1).  
(2) Origin path: /prod.  
(3) Name: speakapp-api. Protocol HTTPS only, minimum TLSv1.2.

![API Gateway origin](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/31-origin-api-gateway.png)

##### Step 3: Create the Origin

Keep the remaining settings and click Create origin.

![Evidence: Create origin button](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/32-nut-create-origin.png)

#### 5.2.3.7. Add the /api/* Behavior

**Purpose:** The /api/\* behavior forwards API requests to API Gateway, disables caching, and forwards the Authorization (JWT) header so the Cognito Authorizer can authenticate users.

##### Step 1: Open the Create Behavior Page

(1) Select the Behaviors tab.  
(2) Click Create behavior. The default behavior is already set to Redirect HTTP to HTTPS.

![Behaviors tab](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/33-tab-behaviors.png)

##### Step 2: Path Pattern and Origin

(1) Path pattern: /api/\*.  
(2) Select the API Gateway origin.  
Select Redirect HTTP to HTTPS and allow all methods: GET, HEAD, OPTIONS, PUT, POST, PATCH, DELETE.

![Configure /api/* behavior](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/34-cau-hinh-behavior-api.png)

##### Step 3: Cache Policy and Origin Request Policy

Cache policy: CachingDisabled.  
(1) Origin request policy: AllViewerExceptHostHeader, so that the Authorization (JWT) header reaches the API.  
(2) Click Create behavior.

![Cache and origin request policies](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/35-chinh-sach-cache-va-origin-request.png)

##### Step 4: Test

Call POST /api/voice-sessions through CloudFront without sending a token. The 401 Unauthorized result confirms that the request reached API Gateway and was rejected due to missing authentication.

![Evidence: /api/* behavior and curl result](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.3-s3-cloudfront/36-behavior-api-va-ket-qua-curl.png)
