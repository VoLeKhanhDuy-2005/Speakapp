---
title : "Amazon Cognito User Pool"
date : 2026-12-14
weight : 2
chapter : false
pre : " <b> 5.1.2. </b> "
---

**Purpose:** Manage user sign-up, sign-in, and JWT tokens.

#### 5.1.2.1. Preparation

##### Step 1: Open CloudFront

(1) Search for “cloudfront” in the search bar.  
(2) Select **CloudFront**.

![Open Amazon CloudFront](/images/5-Workshop/5.1-AI-Backend/5.1.2-cognito/01-mo-cloudfront.png)

##### Step 2: Open the distribution

(1) Select **Distributions**.  
(2) Click **speakapp-webui** created in section **5.2.3** (DevOps & Infrastructure).

![Select speakapp-webui distribution](/images/5-Workshop/5.1-AI-Backend/5.1.2-cognito/02-chon-distribution.png)

##### Step 3: Copy the domain

Copy the **Distribution domain name** (for example, d2x7zn5ucdcfbu.cloudfront.net).

![Distribution domain name](/images/5-Workshop/5.1-AI-Backend/5.1.2-cognito/03-distribution-domain.png)

#### 5.1.2.2. Create the User Pool

##### Step 1: Open Cognito

(1) Search for “cognito” in the search bar.  
(2) Select **Cognito**.

![Open Amazon Cognito](/images/5-Workshop/5.1-AI-Backend/5.1.2-cognito/03a-mo-cognito.png)

(1) Open **User pools** in the Cognito Console, Tokyo Region.  
(2) Click **Create user pool**.

![User pools page](/images/5-Workshop/5.1-AI-Backend/5.1.2-cognito/04-trang-user-pools.png)

##### Step 2: Configure application details

(1) Application type: **Single-page application (SPA)**.  
(2) Application name: speakapp.

![SPA application type](/images/5-Workshop/5.1-AI-Backend/5.1.2-cognito/05-loai-ung-dung-spa.png)

##### Step 3: Sign-in options

(1) Sign-in: select **Email**.  
(2) Self-registration: select **Enable self-registration** (allow users to sign up).

![Email sign-in](/images/5-Workshop/5.1-AI-Backend/5.1.2-cognito/06-dang-nhap-email.png)

##### Step 4: Return URL

(1) Enter https://<Your Distribution domain name>/callback (for example, https://d2x7zn5ucdcfbu.cloudfront.net/callback) in **Return URL**.  
(2) Click **Create user directory**.

![Return URL](/images/5-Workshop/5.1-AI-Backend/5.1.2-cognito/07-return-url.png)

Creation result:
![Evidence: User pool created](/images/5-Workshop/5.1-AI-Backend/5.1.2-cognito/08-user-pool-da-tao.png)
