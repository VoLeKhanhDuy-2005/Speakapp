---
title : "Amazon S3 Audio (Private)"
date : 2026-12-10
weight : 4
chapter : false
pre : " <b> 5.2.4. </b> "
---

#### 5.2.4.1. Create the Audio Bucket

**Purpose:** The Audio bucket stores learners' audio recordings. The bucket is private, blocks public access, encrypts data, and is kept separate from the Web UI bucket.

##### Step 1: Open the S3 Service

(1) Search for “s3”.  
(2) Select S3.

![Open Amazon S3](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.4-s3-audio/01-mo-amazon-s3.png)

##### Step 2: Open the Create Bucket Page

(1) Select the General purpose buckets tab.  
(2) Click Create bucket.

![Bucket list](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.4-s3-audio/02-danh-sach-bucket.png)

##### Step 3: General Configuration

(1) General purpose.  
(2) Global namespace.  
(3) Bucket name: speakapp-audio-utehihihaha (Tokyo).

![Name the Audio bucket](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.4-s3-audio/03-dat-ten-bucket-audio.png)

##### Step 4: Block Public Access

(1) ACLs disabled.  
(2) Block all public access. This configuration is the same as the Web UI bucket.

![Object Ownership and Block Public Access](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.4-s3-audio/04-object-ownership-va-block-public-access.png)

##### Step 5: Enable Encryption

(1) Versioning: Disable.  
(2) SSE-S3.  
(3) Bucket Key: Enable.

![Versioning and encryption](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.4-s3-audio/05-versioning-va-ma-hoa.png)

##### Step 6: Create and Verify the Bucket

Click Create bucket, then open the Permissions tab to confirm Block all public access is On.

![Evidence: Create bucket button](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.4-s3-audio/06-nut-create-bucket.png)

![Evidence: Audio bucket is private](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.4-s3-audio/07-bucket-audio-o-che-do-rieng-tu.png)

#### 5.2.4.2. Configure CORS

**Purpose:** The browser uploads audio recordings to S3 using a presigned URL from a web page hosted on the CloudFront domain, which differs from the S3 domain. CORS allows the CloudFront domain to send PUT/GET requests to the bucket.

##### Step 1: Open the CORS Section

In the Permissions tab, under Cross-origin resource sharing (CORS), click Edit.

![Evidence: CORS section](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.4-s3-audio/08-muc-cors.png)

##### Step 2: Enter the Configuration

(1) Paste the JSON configuration allowing PUT and GET from the CloudFront domain.  
(2) Click Save changes.

![Enter CORS configuration](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.4-s3-audio/09-nhap-cau-hinh-cors.png)

![Evidence: CORS saved successfully](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.4-s3-audio/10-luu-cors-thanh-cong.png)

```json
[
  {
    "AllowedOrigins": ["https://d2x7zn5ucdcfbu.cloudfront.net"],
    "AllowedMethods": ["PUT", "GET"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3000
  }
]
```

#### 5.2.4.3. Lifecycle Rule to Delete Files After 30 Days

**Purpose:** Automatically delete audio recordings after 30 days and clean up incomplete uploads to reduce storage costs and avoid retaining user data longer than necessary.

##### Step 1: Create a Lifecycle Rule

(1) Select the Management tab.  
(2) Click Create lifecycle rule.

![Management tab](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.4-s3-audio/11-tab-management.png)

##### Step 2: Scope and Actions

(1) Rule name: expire-audio-30d.  
(2) Apply to all objects in the bucket.  
(3) Check the acknowledgment box.  
(4) Select Expire current versions of objects and Delete expired object delete markers or incomplete multipart uploads.

![Configure lifecycle rule](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.4-s3-audio/12-cau-hinh-lifecycle-rule.png)

##### Step 3: Number of Days

(1) Days after object creation: 30.  
(2) Delete incomplete multipart uploads after 1 day.

![Expiration period](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.4-s3-audio/13-thoi-han-xoa.png)

##### Step 4: Finish

Click Create rule.

![Evidence: Create rule button](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.4-s3-audio/14-nut-create-rule.png)

![Evidence: Rule is Enabled](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.4-s3-audio/15-rule-o-trang-thai-enabled.png)
