---
title : "Resource Cleanup"
date : 2026-12-14
weight : 3
chapter : false
pre : " <b> 5.3. </b> "
---

This section presents the procedure for cleaning up all SpeakApp resources (covering both **AI & Backend – Member 1** and **DevOps & Infrastructure – Member 2**) in the proper dependency order to avoid deletion errors and prevent unexpected charges. All regional resources are located in **Asia Pacific (Tokyo), ap-northeast-1** (except CloudFront and the CloudFront Web ACL, which are in **Global / us-east-1**).

Cleanup order: **CloudWatch Alarm** → **CloudFront** → **AWS WAF** → **API Gateway** → **Lambda & Layer** → **S3** → **SQS** → **Cognito User Pool** → **DynamoDB** → **CloudWatch Log groups** → **SNS & Budgets** → **IAM Roles & Access key** → **(Optional) Verify via AWS CLI**.

#### 5.3.1. CloudWatch Alarm (Member 2)

**Purpose:** Delete the 4 alarms first so that removing other resources does not trigger unnecessary alerts and emails.

##### Step 1: Open CloudWatch

(1) Search for “cloudwatch”.  
(2) Select CloudWatch.

![Open CloudWatch](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/01-mo-cloudwatch.png)

##### Step 2: Select the alarms to delete

(1) Select Alarms.  
(2) Select all 4 alarms: speakapp-dlq-has-messages, speakapp-worker-errors, speakapp-api-5xx, speakapp-api-errors.  
(3) Click Actions.  
(4) Select Delete.

![Select 4 alarms and Actions → Delete](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/02-chon-4-alarm-va-actions-delete.png)

##### Step 3: Confirm deletion

The dialog lists the 4 alarms; click Delete to confirm.

![Evidence: Confirmation dialog to delete 4 alarms](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/03-hop-thoai-xac-nhan-xoa-4-alarm.png)

#### 5.3.2. CloudFront: distribution, function, OAC (Member 2)

**Purpose:** Stop web UI access. A distribution must be in the Disabled state before it can be deleted; the Function and Origin Access Control can only be deleted once no distribution is using them. The WS57-FCAJ-Hien distribution does not belong to SpeakApp, so do not delete it.

##### Step 1: Open CloudFront

(1) Search for “cloudfront”.  
(2) Select CloudFront.

![Open CloudFront](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/04-mo-cloudfront.png)

##### Step 2: Disable the distribution

(1) Select the speakapp-webui distribution.  
(2) Click Disable, then confirm Disable.

![Select speakapp-webui and click Disable](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/05-chon-speakapp-webui-va-nhan-disable.png)

![Evidence: Disable confirmation dialog](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/06-hop-thoai-xac-nhan-disable.png)

##### Step 3: Delete the distribution

Once the status is Disabled:  
(1) Select the speakapp-webui distribution.  
(2) Click Delete, then confirm Delete.

![Distribution in Disabled state, click Delete](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/07-distribution-o-trang-thai-disabled-nhan-delete.png)

![Evidence: Distribution deletion confirmation dialog](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/08-hop-thoai-xac-nhan-xoa-distribution.png)

##### Step 4: Delete the CloudFront Function

(1) Select Functions.  
(2) Select speakapp-spa-rewrite.  
(3) Click Delete, then confirm Delete.

![Select speakapp-spa-rewrite function](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/09-chon-function-speakapp-spa-rewrite.png)

![Evidence: Function deletion confirmation dialog](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/10-hop-thoai-xac-nhan-xoa-function.png)

##### Step 5: Delete Origin Access Control

(1) Select Security → Origin access.  
(2) Select the OAC of the Web UI bucket (name starting with oac-speakapp-webui-utehihihaha).  
(3) Click Delete.  
The console reports that an OAC attached to a distribution cannot be deleted, so the distribution must be deleted first before deleting the OAC.

![Select OAC of the Web UI bucket](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/11-chon-oac-cua-bucket-web-ui.png)

![Evidence: Notice that OAC is attached to a distribution](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/12-thong-bao-oac-dang-gan-voi-distribution.png)

#### 5.3.3. AWS WAF: 2 Web ACLs (Member 2)

**Purpose:** A Web ACL can only be deleted when no resources are associated with it. Therefore, you must disassociate it from the prod stage of speakapp-api first before deleting. The API Gateway Web ACL is in Tokyo, and the CloudFront Web ACL is in Global scope.

##### Step 1: Open WAF & Shield

(1) Search for “waf”.  
(2) Select WAF & Shield.

![Open AWS WAF](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/13-mo-aws-waf.png)

##### Step 2: Open the resource list of the API Gateway Web ACL

(1) Select speakapp-api-waf (Tokyo Region).  
(2) Click Actions.  
(3) Select Manage resources.

![Select speakapp-api-waf](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/14-chon-speakapp-api-waf.png)

##### Step 3: Disassociate from API Gateway

(1) The resource speakapp-api - prod is associated with the Web ACL.  
(2) Click Disassociate.

![Resource associated with speakapp-api-waf](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/15-tai-nguyen-gan-voi-speakapp-api-waf.png)

##### Step 4: Confirm disassociation

(1) Type “disassociate”.  
(2) Click Disassociate.

![Confirm Disassociate](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/16-xac-nhan-disassociate.png)

##### Step 5: Open Web ACL details

(1) Select speakapp-api-waf.  
(2) Click Actions.  
(3) Select Manage details.

![Open Manage details](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/17-mo-manage-details.png)

![Evidence: Delete button of the Web ACL](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/18-nut-delete-cua-web-acl.png)

##### Step 6: Delete the API Gateway Web ACL

(1) Type “delete”.  
(2) Click Delete.

![Confirm deletion of speakapp-api-waf](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/19-xac-nhan-xoa-speakapp-api-waf.png)

##### Step 7: Open the resources of the CloudFront Web ACL

Switch the Region scope to CloudFront (Global).  
(1) Select CreatedByCloudFront-471dc2e1.  
(2) Click Actions.  
(3) Select Manage resources. The Delete option is currently disabled.

![CloudFront Web ACL](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/20-web-acl-cua-cloudfront.png)

##### Step 8: Check resources associated with the Web ACL

(1) The Web ACL is associated with the speakapp-webui distribution (E25KR04D6IYRK3).  
(2) Disassociate is only used when the distribution still exists. If the distribution was already deleted in section 5.3.2, no resources remain associated.

![Distribution associated with CloudFront Web ACL](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/21-distribution-gan-voi-web-acl-cloudfront.png)

##### Step 9: Delete the CloudFront Web ACL

(1) Select CreatedByCloudFront-471dc2e1.  
(2) Click Actions.  
(3) Select Manage details.  
The Delete button is only enabled when no resources remain associated.

![Open Manage details of the CloudFront Web ACL](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/22-mo-manage-details-cua-web-acl-cloudfront.png)

![Evidence: Delete button disabled while Web ACL is still attached to distribution](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/23-nut-delete-bi-mo-khi-web-acl-con-gan-distributio.png)

#### 5.3.4. Amazon API Gateway (Member 1)

**Purpose:** Delete the speakapp-api REST API and prod stage after detaching speakapp-api-waf, completely stopping voice session issuance and Bedrock calls from the API side.

##### Step 1: Open API Gateway and select the REST API

(1) Search for “apig”.  
(2) Select **API Gateway**.  
Then select speakapp-api (REST API, Regional).

![Open API Gateway](/images/5-Workshop/5.3-Cleanup/5.3.4-api-gateway/01-mo-api-gateway.png)

![Select speakapp-api REST API](/images/5-Workshop/5.3-Cleanup/5.3.4-api-gateway/02-chon-speakapp-api.png)

##### Step 2: Delete the API

On the Resources page:  
(1) Select **API actions**.  
(2) Select **Delete API**.

![Select API actions → Delete API](/images/5-Workshop/5.3-Cleanup/5.3.4-api-gateway/03-api-actions-delete-api.png)

##### Step 3: Confirm API deletion

(1) Type confirm.  
(2) Click **Delete**.

![Confirm deletion of speakapp-api](/images/5-Workshop/5.3-Cleanup/5.3.4-api-gateway/04-xac-nhan-xoa-api.png)

Deleting the REST API also deletes its resources, methods, the prod stage, and speakapp-cognito-user-pool-authorizer attached to the API.

#### 5.3.5. AWS Lambda and Lambda Layer (Member 1)

**Purpose:** Delete both speakapp-api and speakapp-analyze-worker functions (deleting speakapp-analyze-worker also automatically removes the SQS trigger attached to speakapp-tasks), then delete the nova-sonic-dependencies layer. Do not delete the execution roles yet, as they will be deleted in section 5.3.12.

##### Step 1: Open Lambda

(1) Search for “lambda”.  
(2) Select **Lambda**.

![Open AWS Lambda](/images/5-Workshop/5.3-Cleanup/5.3.5-lambda/01-mo-lambda.png)

##### Step 2: Select and delete speakapp-api and speakapp-analyze-worker

Under Event Functions:  
(1) Select both speakapp-api and speakapp-analyze-worker.  
(2) Click **Actions**.  
(3) Select **Delete**.

![Select two Lambda functions and Actions → Delete](/images/5-Workshop/5.3-Cleanup/5.3.5-lambda/02-chon-hai-lambda-function.png)

##### Step 3: Confirm deletion of both Lambda functions

(1) Type confirm.  
(2) Click **Delete**.

![Confirm deletion of two Lambda functions](/images/5-Workshop/5.3-Cleanup/5.3.5-lambda/03-xac-nhan-xoa-functions.png)

##### Step 4: Select and delete the nova-sonic-dependencies Lambda Layer

(1) In the Lambda Console, select **Layers**.  
(2) Select nova-sonic-dependencies.  
(3) Click **Delete**.

![Select nova-sonic-dependencies Lambda Layer](/images/5-Workshop/5.3-Cleanup/5.3.5-lambda/04-chon-layer-nova-sonic.png)

##### Step 5: Confirm Lambda Layer deletion

(1) Type confirm.  
(2) Click **Delete**.

![Confirm Lambda Layer deletion](/images/5-Workshop/5.3-Cleanup/5.3.5-lambda/05-xac-nhan-xoa-layer.png)

#### 5.3.6. Amazon S3: 2 buckets (Member 2)

**Purpose:** An S3 bucket must be empty before it can be deleted, so perform two steps: delete all objects (Empty) and then delete the bucket (Delete). The steps below are for the Web UI bucket; do the same for the Audio bucket.

##### Step 1: Open S3

(1) Search for “s3”.  
(2) Select S3.

![Open Amazon S3](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/24-mo-amazon-s3.png)

##### Step 2: Select the bucket to empty

(1) Select speakapp-webui-utehihihaha.  
(2) Click Empty.

![Select Web UI bucket](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/25-chon-bucket-web-ui.png)

##### Step 3: Empty the bucket

(1) Type “permanently delete”.  
(2) Click Empty.

![Confirm emptying bucket](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/26-xac-nhan-lam-trong-bucket.png)

##### Step 4: Delete the bucket

(1) Select the speakapp-webui-utehihihaha bucket.  
(2) Click Delete, enter the exact bucket name, and click Delete bucket.

![Bucket Delete button](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/27-nut-delete-cua-bucket.png)

##### Step 5: Audio bucket

Repeat the same steps for the speakapp-audio-utehihihaha bucket.

#### 5.3.7. Amazon SQS: 2 queues (Member 2)

**Purpose:** Delete the main queue first, then delete the DLQ, because the main queue references the DLQ. The steps below are for the main queue; do the same for the DLQ.

##### Step 1: Open SQS

(1) Search for “sqs”.  
(2) Select Simple Queue Service.

![Open Amazon SQS](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/28-mo-amazon-sqs.png)

##### Step 2: Select the main queue

(1) Select speakapp-tasks.  
(2) Click Delete.

![Select speakapp-tasks queue](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/29-chon-queue-speakapp-tasks.png)

##### Step 3: Confirm deletion

(1) Type “confirm”.  
(2) Click Delete.

![Confirm queue deletion](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/30-xac-nhan-xoa-queue.png)

##### Step 4: Delete the DLQ

Repeat the same steps for the speakapp-tasks-dlq queue.

#### 5.3.8. Amazon Cognito User Pool (Member 1)

**Purpose:** Delete the User Pool and the speakapp app client after API Gateway no longer uses the Cognito Authorizer.

##### Step 1: Open Cognito

(1) Search for “cognito”.  
(2) Select **Cognito**.

![Open Amazon Cognito](/images/5-Workshop/5.3-Cleanup/5.3.8-cognito/01-mo-cognito.png)

##### Step 2: Select the User Pool

(1) Select the User Pool created in section 5.1.2 (User pool - -afsmw).  
(2) Click **Delete**.

![Select User Pool and click Delete](/images/5-Workshop/5.3-Cleanup/5.3.8-cognito/02-chon-user-pool.png)

##### Step 3: Confirm deletion of the domain and User Pool

(1) Check both **Delete Cognito domain ... that you assigned** and **Deactivate deletion protection**.  
(2) Enter the User Pool name (User pool - -afsmw) in the confirmation box.  
(3) Click **Delete**.

![Confirm User Pool deletion](/images/5-Workshop/5.3-Cleanup/5.3.8-cognito/03-xac-nhan-xoa-user-pool.png)

#### 5.3.9. Amazon DynamoDB (Member 1)

**Purpose:** Delete the four SpeakApp tables: Topics, VoiceSessions, Transcripts, and Mistakes.

##### Step 1: Open DynamoDB

(1) Search for “dynamodb”.  
(2) Select **DynamoDB**.

![Open Amazon DynamoDB](/images/5-Workshop/5.3-Cleanup/5.3.9-dynamodb/01-mo-dynamodb.png)

##### Step 2: Select all four tables and delete

(1) Select **Tables**.  
(2) Select all 4 tables: Mistakes, Topics, Transcripts, VoiceSessions.  
(3) Click **Delete**.

![Select 4 DynamoDB tables and click Delete](/images/5-Workshop/5.3-Cleanup/5.3.9-dynamodb/02-chon-bon-bang-va-delete.png)

##### Step 3: Confirm deletion

(1) Keep **Delete all CloudWatch alarms for the 4 tables tables selected** checked, leave on-demand backup unchecked, and type confirm.  
(2) Click **Delete**.

![Confirm deletion of 4 DynamoDB tables](/images/5-Workshop/5.3-Cleanup/5.3.9-dynamodb/03-xac-nhan-xoa-bon-bang.png)

#### 5.3.10. CloudWatch Log groups (Member 1)

**Purpose:** Delete the log groups of both Lambda functions, because deleting a Lambda function does not automatically delete its log group.

##### Step 1: Open CloudWatch

(1) Search for “cloudwatch”.  
(2) Select **CloudWatch**.

![Open CloudWatch](/images/5-Workshop/5.3-Cleanup/5.3.10-cloudwatch-logs/01-mo-cloudwatch.png)

##### Step 2: Select and delete Log groups

(1) Select **Logs**.  
(2) Select **Log Management**.  
(3) Select /aws/lambda/speakapp-analyze-worker and /aws/lambda/speakapp-api.  
(4) Click **Actions**.  
(5) Select **Delete log group(s)**.  
Then click **Delete** to confirm.

![Select 2 log groups and Actions → Delete log group(s)](/images/5-Workshop/5.3-Cleanup/5.3.10-cloudwatch-logs/02-chon-log-groups-va-delete.png)

![Confirm log groups deletion](/images/5-Workshop/5.3-Cleanup/5.3.10-cloudwatch-logs/03-xac-nhan-xoa-log-groups.png)

#### 5.3.11. Amazon SNS and AWS Budgets (Member 2)

**Purpose:** Delete the subscriptions first and then delete the speakapp-alerts topic, then delete the speakapp-monthly-budget budget. The other two budgets do not belong to SpeakApp, so keep them.

##### Step 1: Open SNS

(1) Search for “sns”.  
(2) Select Simple Notification Service.

![Open Amazon SNS](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/31-mo-amazon-sns.png)

##### Step 2: Delete a subscription

(1) Select Subscriptions.  
(2) Select a subscription of speakapp-alerts.  
(3) Click Delete, then confirm Delete.

![Select subscription](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/32-chon-subscription.png)

![Evidence: Subscription deletion confirmation dialog](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/33-hop-thoai-xac-nhan-xoa-subscription.png)

##### Step 3: Remaining subscription

Repeat the same steps for the other email subscription.

##### Step 4: Delete the topic

(1) Select Topics.  
(2) Select speakapp-alerts.  
(3) Click Delete.

![Select speakapp-alerts topic](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/34-chon-topic-speakapp-alerts.png)

##### Step 5: Confirm topic deletion

(1) Type “delete me”.  
(2) Click Delete.

![Confirm topic deletion](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/35-xac-nhan-xoa-topic.png)

##### Step 6: Open AWS Budgets

(1) Search for “budgets”.  
(2) Select Budgets.

![Open AWS Budgets](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/36-mo-aws-budgets.png)

##### Step 7: Delete the budget

(1) Select speakapp-monthly-budget.  
(2) Click Actions.  
(3) Select Delete, then click Confirm.

![Select speakapp-monthly-budget](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/37-chon-ngan-sach-speakapp-monthly-budget.png)

![Evidence: Budget deletion confirmation dialog](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/38-hop-thoai-xac-nhan-xoa-ngan-sach.png)

#### 5.3.12. IAM Roles and Access key (Member 2)

**Purpose:** Delete the 3 roles created once the Lambda functions are no longer using them, then deactivate and delete the long-term access key of nguoi2-devops (section 5.2.9.5).

##### Step 1: Open IAM

(1) Search for “iam”.  
(2) Select IAM.

![Open IAM](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/39-mo-iam.png)

##### Step 2: Select the roles to delete

(1) Select Roles.  
(2) Search for “speakapp”.  
(3) Select the 3 roles: speakapp-lambda-api-role, speakapp-lambda-worker-role, speakapp-sonic-role.  
(4) Click Delete.

![Select 3 speakapp roles](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/40-chon-3-role-speakapp.png)

##### Step 3: Confirm deletion

Type “delete” and click Delete.

![Evidence: Confirmation dialog to delete 3 roles](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/41-hop-thoai-xac-nhan-xoa-3-role.png)

##### Step 4: Open user nguoi2-devops

(1) Select IAM users.  
(2) Select user nguoi2-devops.

![Open IAM](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/42-mo-iam.png)

![IAM users list](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/43-danh-sach-iam-users.png)

##### Step 5: Deactivate and delete the access key

(1) Select the Security credentials tab, and under Access keys click Actions → Delete.  
(2) Click Deactivate, enter the Access key ID to confirm, and click Delete.

![Access key of nguoi2-devops](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/44-access-key-cua-nguoi2-devops.png)

![Confirm access key deletion](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.11-cleanup/45-xac-nhan-xoa-access-key.png)

#### 5.3.13. (Optional) Verify via AWS CLI

Open **CloudShell** in the Tokyo Region and run the following commands to confirm that all SpeakApp resources have been completely deleted:

```bash
aws apigateway get-rest-apis --region ap-northeast-1 --query "items[?name=='speakapp-api'].{Name:name,Id:id}"
aws lambda list-functions --region ap-northeast-1 --query "Functions[?FunctionName=='speakapp-api' || FunctionName=='speakapp-analyze-worker'].FunctionName"
aws lambda list-layers --region ap-northeast-1 --query "Layers[?LayerName=='nova-sonic-dependencies'].LayerName"
aws cognito-idp list-user-pools --max-results 60 --region ap-northeast-1 --query "UserPools[].{Name:Name,Id:Id}"
aws dynamodb list-tables --region ap-northeast-1 --query "TableNames[?@=='Topics' || @=='VoiceSessions' || @=='Transcripts' || @=='Mistakes']"
aws logs describe-log-groups --region ap-northeast-1 --log-group-name-prefix /aws/lambda/speakapp- --query "logGroups[].logGroupName"
```
