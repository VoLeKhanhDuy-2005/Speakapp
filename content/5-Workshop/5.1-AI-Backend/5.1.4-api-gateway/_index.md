---
title : "Amazon API Gateway (REST API + Cognito Authorizer)"
date : 2026-12-14
weight : 4
chapter : false
pre : " <b> 5.1.4. </b> "
---

**Purpose:** Authenticate requests using a Cognito Authorizer before forwarding them to the speakapp-api Lambda function.

#### 5.1.4.1. Preparation

##### Step 1: Get the User Pool ID

(1) Go to **User pools** in the Cognito Console.  
(2) Note the <USER_POOL_ID> of the pool you created.

![User Pool ID](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/01-user-pool-id.png)

##### Step 2: Open the User pool

Click the name of the User pool you created.

![Open User pool](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/02-mo-user-pool.png)

##### Step 3: Get the Client ID

(1) Select **App clients**.  
(2) Copy the **Client ID** of the speakapp app client.

![Client ID](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/03-client-id.png)

#### 5.1.4.2. Create the REST API

##### Step 1: Open API Gateway

(1) Search for “apiga” in the search bar.  
(2) Select **API Gateway**.

![Open API Gateway](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/03a-mo-api-gateway.png)

Click **Create API**.

![Create API button](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/04-nut-create-api.png)

##### Step 2: Choose REST API

Under **REST API**, click **Build**.

![Select REST API](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/05-chon-rest-api.png)

##### Step 3: Set the name

(1) API name: speakapp-api.  
(2) Click **Create API**.

![Set API name](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/06-dat-ten-api.png)

#### 5.1.4.3. Create resources

##### Step 1: Create /api

Under **Resources**, click **Create resource**.

![Create resource button](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/07-nut-create-resource.png)

(1) Resource path: select /.  
(2) Resource name: enter api.  
(3) Click **Create resource**.

![/api resource](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/08-resource-api.png)

##### Step 2: Create /api/health

(1) Select the /api resource.  
(2) Click **Create resource**.

![Select /api resource](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/09-chon-api.png)

(1) Resource path: select /api/.  
(2) Resource name: enter health.  
(3) Click **Create resource**.

![/api/health resource](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/10-resource-health.png)

##### Step 3: Create the remaining resources

Repeat the same process with (1) Resource path, (2) Resource name, (3) enable CORS (if indicated in the table), and (4) click **Create resource**.

| Resource path (parent node) | Resource name | Enable CORS |
|---|---|---|
| /api/ | topics | Yes |
| /api/ | voice-sessions | Yes |
| /api/voice-sessions/ | {sessionId} | No |
| /api/voice-sessions/{sessionId}/ | heartbeat | Yes |
| /api/voice-sessions/{sessionId}/ | resume | Yes |
| /api/voice-sessions/{sessionId}/ | complete | Yes |
| /api/voice-sessions/{sessionId}/ | cancel | Yes |
| /api/voice-sessions/{sessionId}/ | mistakes | Yes |
| /api/voice-sessions/{sessionId}/ | audio-upload-url | Yes |
| /api/ | me | No |
| /api/me/ | quota | Yes |

![topics resource](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/11-resource-topics.png)

![voice-sessions resource](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/12-resource-voice-sessions.png)

![{sessionId} resource](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/13-resource-sessionid.png)

![heartbeat resource](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/14-resource-heartbeat.png)

![resume resource](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/15-resource-resume.png)

![complete resource](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/16-resource-complete.png)

![cancel resource](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/17-resource-cancel.png)

![mistakes resource](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/18-resource-mistakes.png)

![audio-upload-url resource](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/19-resource-audio-upload-url.png)

![me resource](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/20-resource-me.png)

![quota resource](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/21-resource-quota.png)

#### 5.1.4.4. Create methods

##### Step 1: Open the Create method page

Use the /api/health resource as an example:  
(1) Select the /api/health resource.  
(2) Click **Create method**.

![Create method](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/22-tao-method.png)

##### Step 2: Configure integration

(1) Select Method type: **GET**.  
(2) Integration type: **Lambda function**.  
(3) Enable **Lambda proxy integration** (required so Lambda receives httpMethod, resource, pathParameters, and requestContext.authorizer.claims).

![Enable Lambda proxy integration](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/23-lambda-proxy.png)

##### Step 3: Select the Lambda function

(1) Region ap-northeast-1.  
(2) Select the speakapp-api Lambda function.  
(3) Click **Create method**.

![Select speakapp-api Lambda](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/24-chon-lambda.png)

![Evidence: Method created successfully](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/25-method-thanh-cong.png)

##### Step 4: Create the remaining methods

Repeat the same process for all endpoints in the table below:

| HTTP Method | Resource path |
|---|---|
| GET | /api/me/quota |
| GET | /api/topics |
| GET | /api/voice-sessions |
| POST | /api/voice-sessions |
| POST | /api/voice-sessions/{sessionId}/audio-upload-url |
| POST | /api/voice-sessions/{sessionId}/cancel |
| POST | /api/voice-sessions/{sessionId}/complete |
| POST | /api/voice-sessions/{sessionId}/heartbeat |
| GET | /api/voice-sessions/{sessionId}/mistakes |
| POST | /api/voice-sessions/{sessionId}/resume |

#### 5.1.4.5. Cognito Authorizer

##### Step 1: Create the Authorizer

In the left menu of speakapp-api:  
(1) Select **Authorizers**.  
(2) Click **Create authorizer**.

![Authorizers page](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/26-trang-authorizers.png)

(1) Authorizer name: speakapp-cognito-user-pool-authorizer.  
(2) Authorizer type: **Cognito**.  
(3) Cognito user pool Region: ap-northeast-1.  
(4) Select the User Pool you created.  
(5) Token source: Authorization.  
(6) Click **Create authorizer**.

![Configure Authorizer](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/27-cau-hinh-authorizer.png)

![Evidence: Authorizer created](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/28-authorizer-da-tao.png)

##### Step 2: Return to the Resources page

Click **speakapp-api** in the navigation breadcrumb (or select **Resources** in the left menu) to return to the resource list.

![Return to speakapp-api Resources page](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/28a-chon-resources.png)

##### Step 3: Attach to each method

Use GET /api/topics as an example:  
(1) Select the GET /api/topics method.  
(2) Open the **Method request** tab.  
(3) Click **Edit**.

![Method request](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/29-method-request.png)

Then configure the Authorizer:  
(1) Authorization: select speakapp-cognito-user-pool-authorizer.  
(2) Authorization scopes: enter openid.  
(3) Click **Add**, then click **Save**.

![Select Authorizer and scope](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/30-chon-authorizer.png)

![Save Method request](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/31-luu-method-request.png)

![Evidence: Authorizer attached successfully](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/32-gan-thanh-cong.png)

Repeat the same steps for the **following 9 methods**:

- GET /api/me/quota
- GET /api/voice-sessions
- POST /api/voice-sessions
- POST /api/voice-sessions/{sessionId}/audio-upload-url
- POST /api/voice-sessions/{sessionId}/cancel
- POST /api/voice-sessions/{sessionId}/complete
- POST /api/voice-sessions/{sessionId}/heartbeat
- GET /api/voice-sessions/{sessionId}/mistakes
- POST /api/voice-sessions/{sessionId}/resume

##### Step 4: Deploy the API

Once attached, click **Deploy API**.

![Deploy API button](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/33-nut-deploy-api.png)

(1) Stage: select **\*New stage\***.  
(2) Stage name: prod.  
(3) Click **Deploy**.

![Create prod stage](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/34-stage-prod.png)

![Evidence: Deployed successfully](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/35-deploy-thanh-cong.png)

#### 5.1.4.6. Function of each endpoint

| Endpoint | Function | When does the frontend call it? |
|---|---|---|
| GET /api/health | Checks whether the backend API is healthy (no sign-in required) | During system testing or monitoring |
| GET /api/topics | Retrieves the list of active topics, supporting filtering by level, keyword, and pagination | When opening the topic selection page |
| GET /api/me/quota | Checks daily sessions used/remaining, time used, and any active session | When opening the Dashboard or before starting practice |
| POST /api/voice-sessions | Creates a new speaking session: checks quota, reserves a slot, and returns the system prompt and temporary credentials (STS) for voice streaming | When clicking Start Speaking |
| POST /api/voice-sessions/{sessionId}/heartbeat | Records spoken time against the quota and returns remaining time; returns 409 if the session has expired or is no longer ACTIVE (e.g., completed/canceled from another tab); on receiving 409, the frontend stops the heartbeat and ends the session |
| POST /api/voice-sessions/{sessionId}/resume | Re-issues temporary credentials for an ongoing session (rate- and count-limited) | When the user clicks "Resume previous session", reloads/returns to a room with an active session, or after an AI connection drops due to idle timeout |
| POST /api/voice-sessions/{sessionId}/cancel | Cancels an ongoing session, records used time, and releases the slot without mistake analysis | When the user chooses to cancel an unfinished session |
| POST /api/voice-sessions/{sessionId}/complete | Ends the session, saves the transcript, and pushes a request to SQS for asynchronous AI mistake analysis | When clicking Finish, when time expires, or when resubmitting from the local backup on the Sessions page (with up to 3 automatic retries) |
| GET /api/voice-sessions | Retrieves speaking session history, supporting filtering by status, keyword, has-mistakes, and pagination | When opening the History page |
| GET /api/voice-sessions/{sessionId}/mistakes | Checks analysis status and retrieves the list of AI-detected mistakes for a session | When viewing session results |
| POST /api/voice-sessions/{sessionId}/audio-upload-url | Issues a short-lived presigned URL (expires in 120 seconds) to upload an audio recording up to 10 MB to S3 | Automatically, immediately after complete succeeds |

#### 5.1.4.7. CORS for REST API + React

Enable CORS for the resources called from the browser:

##### Step 1: Return to the Resources page

Click **speakapp-api** in the navigation breadcrumb (or select **Resources** in the left menu) to return to the resource list.

![Return to speakapp-api Resources page](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/28a-chon-resources.png)

##### Step 2: Preflight OPTIONS

Use the /api/topics resource as an example:  
(1) Select the /api/topics resource.  
(2) Click **Enable CORS**.

![Enable CORS for /api/topics](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/36-enable-cors.png)

(1) Access-Control-Allow-Methods: check all displayed options (the corresponding GET/POST/OPTIONS methods of the resource).  
(2) Access-Control-Allow-Headers: Content-Type,Authorization.  
(3) Access-Control-Allow-Origin: https://d2x7zn5ucdcfbu.cloudfront.net (replace with your CloudFront domain — see section **5.1.3.1.4**).  
(4) Click **Save**.

![Configure CORS](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/37-cau-hinh-cors.png)

Repeat the same steps for the **remaining 8 resources**:

- /api/me/quota
- /api/voice-sessions
- /api/voice-sessions/{sessionId}/audio-upload-url
- /api/voice-sessions/{sessionId}/cancel
- /api/voice-sessions/{sessionId}/complete
- /api/voice-sessions/{sessionId}/heartbeat
- /api/voice-sessions/{sessionId}/mistakes
- /api/voice-sessions/{sessionId}/resume

##### Step 3: Redeploy

Click **Deploy API**, (1) select stage prod, and (2) click **Deploy**.

![Deploy API button after enabling CORS](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/38-deploy-sau-cors.png)

![Select prod stage](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/39-chon-stage.png)

![Evidence: CORS deployed successfully](/images/5-Workshop/5.1-AI-Backend/5.1.4-api-gateway/40-deploy-cors-thanh-cong.png)
