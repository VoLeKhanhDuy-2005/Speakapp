---
title : "Preparation: Create IAM Users for Team Members (Using Root Account)"
date : 2026-12-10
weight : 1
chapter : false
pre : " <b> 5.2.1. </b> "
---

**Purpose:** Create separate IAM accounts for each team member to work on the AWS Console without using the root account for daily tasks. This is more secure and makes it possible to trace who changed which configuration.

#### Step 1: Specify User Details

Go to IAM → IAM users → Create user.  
(1) Enter User name: nguoi2-devops.  
(2) Select Provide user access to the AWS Management Console.  
(3) Select Custom password and enter a password.  
(4) Click Next.

![Specify IAM user details](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.1-iam-user/01-khai-bao-thong-tin-iam-user.png)

#### Step 2: Set Permissions

(1) Select Attach policies directly.  
(2) Select the AdministratorAccess policy, then click Next.

![Attach policy to IAM user](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.1-iam-user/02-gan-policy-cho-iam-user.png)

#### Step 3: Review and Create User

Review the details and click Create user.

![Evidence: Review and create page](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.1-iam-user/03-trang-review-and-create.png)

![Evidence: User created successfully](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.1-iam-user/04-tao-user-thanh-cong.png)

#### Step 4: Download Sign-in Credentials

Click Download .csv file and store the file in a safe place; do not include this file in reports or source code repositories.

![Evidence: Download sign-in credentials file](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.1-iam-user/05-tai-file-thong-tin-dang-nhap.png)

#### Step 5: Verify the User List

Confirm that both users nguoi1-backend (created following the same steps as Member 2) and nguoi2-devops have been created and have Console access enabled.

![Evidence: IAM user list](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.1-iam-user/06-danh-sach-iam-user.png)

![Evidence: Console access status](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.1-iam-user/07-trang-thai-console-access.png)
