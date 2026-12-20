---
title : "Amazon SNS and AWS Budgets"
date : 2026-12-10
weight : 2
chapter : false
pre : " <b> 5.2.2. </b> "
---

#### 5.2.2.1. Allow IAM Users to View Billing Information

**Purpose:** By default, only the root account can view billing and cost information. Enable IAM Access so that the nguoi2-devops user can access the Billing and Budgets pages to monitor costs in later steps.

##### Step 1: Open the Account Page

Sign in as the root user, open the account menu, and select Account.

![Evidence: Open Account page](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.2-sns-budgets/01-mo-trang-account.png)

##### Step 2: Open Billing Access Settings

Under IAM user and role access to Billing information (currently Deactivated), click Edit.

![Evidence: Billing access before enabling](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.2-sns-budgets/02-quyen-billing-truoc-khi-bat.png)

##### Step 3: Activate IAM Access

(1) Select Activate IAM Access.  
(2) Click Update.

![Activate IAM Access](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.2-sns-budgets/03-kich-hoat-iam-access.png)

![Evidence: Activated status](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.2-sns-budgets/04-trang-thai-activated.png)

#### 5.2.2.2. Create an SNS Topic and Email Subscriptions

**Purpose:** The speakapp-alerts topic is the central alert channel for the system. Subscribe team members' emails so alerts from CloudWatch (DLQ errors, Lambda errors, API errors) are delivered to their inboxes without needing to open the console. Each subscription must be confirmed via email before notifications can be received.

##### Step 1: Open the SNS Service

Select the Tokyo Region.  
(1) Search for “sns”.  
(2) Select Simple Notification Service.

![Open Amazon SNS](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.2-sns-budgets/05-mo-amazon-sns.png)

##### Step 2: Create a Topic

(1) Select Topics.  
(2) Click Create topic.

![Topics list](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.2-sns-budgets/06-danh-sach-topics.png)

##### Step 3: Configure the Topic

(1) Select Type: Standard.  
(2) Enter Name: speakapp-alerts. Keep the remaining settings at their defaults.

![Configure topic](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.2-sns-budgets/07-cau-hinh-topic.png)

##### Step 4: Finish Creating the Topic

Scroll to the bottom of the page and click Create topic.

![Evidence: Create topic button](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.2-sns-budgets/08-nut-create-topic.png)

![Evidence: speakapp-alerts topic created](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.2-sns-budgets/09-topic-speakapp-alerts-da-tao.png)

##### Step 5: Open the Create Subscription Page

(1) Select Subscriptions.  
(2) Click Create subscription.

![Subscriptions list](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.2-sns-budgets/10-danh-sach-subscriptions.png)

##### Step 6: Subscribe an Email for Alerts

(1) Select the Topic ARN of speakapp-alerts.  
(2) Protocol: Email.  
(3) Endpoint: team member's email address.  
(4) Click Create subscription.

![Configure subscription](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.2-sns-budgets/11-cau-hinh-subscription.png)

![Evidence: Pending confirmation status](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.2-sns-budgets/12-trang-thai-pending-confirmation.png)

##### Step 7: Confirm via Email

Open the AWS Notifications email, click Confirm subscription, and confirm on the page that opens.

![Evidence: Confirmation email](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.2-sns-budgets/13-email-xac-nhan.png)

![Evidence: Confirm subscription page](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.2-sns-budgets/14-trang-confirm-subscription.png)

![Evidence: Confirmation succeeded](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.2-sns-budgets/15-xac-nhan-thanh-cong.png)

![Evidence: Subscription Confirmed](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.2-sns-budgets/16-subscription-da-confirmed.png)

##### Step 8: Subscribe the Remaining Member

Repeat for the second team member's email.

![Evidence: Second member's subscription](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.2-sns-budgets/17-subscription-cua-thanh-vien-thu-hai.png)

![Evidence: Both subscriptions Confirmed](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.2-sns-budgets/18-ca-hai-subscription-da-confirmed.png)

#### 5.2.2.3. Test Sending a Notification

**Purpose:** Verify that the alert channel works properly by sending a test notification and confirming the email is received, before attaching real alarms to the topic.

##### Step 1: Select the Topic

(1) Select speakapp-alerts.  
(2) Click Publish message.

![Select topic](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.2-sns-budgets/19-chon-topic.png)

##### Step 2: Compose the Notification

(1) Subject: test.  
(2) Select Identical payload for all delivery protocols.  
(3) Message body: test thông báo.

![Test notification content](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.2-sns-budgets/20-noi-dung-thong-bao-thu.png)

##### Step 3: Send and Verify

Click Publish message, then check the email inbox.

![Evidence: Publish notification](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.2-sns-budgets/21-gui-thong-bao.png)

![Evidence: Email received](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.2-sns-budgets/22-email-nhan-duoc.png)

#### 5.2.2.4. Create a Cost Budget

**Purpose:** The Bedrock model (Nova 2.5 Sonic) is billed based on usage, so a budget is needed to control costs. A budget of 80 USD/month sends emails when actual cost reaches 85% or 100%, or when forecasted cost reaches 100%.

##### Step 1: Open AWS Budgets

(1) Search for “budgets”.  
(2) Select Budgets.

![Open AWS Budgets](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.2-sns-budgets/23-mo-aws-budgets.png)

##### Step 2: Create a Budget

Click Create budget.

![Evidence: Budgets list](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.2-sns-budgets/24-danh-sach-ngan-sach.png)

##### Step 3: Choose a Budget Template

(1) Select Use a template (simplified).  
(2) Select Monthly cost budget.

![Select Monthly cost budget template](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.2-sns-budgets/25-chon-mau-monthly-cost-budget.png)

##### Step 4: Configure the Budget

(1) Budget name: speakapp-monthly-budget.  
(2) Amount: 80.00 USD (set slightly above the team's estimated cost of about 76.50 USD/month to avoid false alerts).  
(3) Email recipients: both team members' emails.  
(4) Click Create budget.  
This template alerts when actual cost reaches 85% and 100%, or when forecasted cost reaches 100%. Emails are sent directly by Budgets to the recipients.

![Configure budget](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.2-sns-budgets/26-cau-hinh-ngan-sach.png)

![Evidence: Budget created](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.2-sns-budgets/27-ngan-sach-da-tao.png)

![Evidence: Alert threshold details](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.2-sns-budgets/28-chi-tiet-nguong-canh-bao.png)
