---
title: "Proposal"
date: 2026-12-14
weight: 2
chapter: false
pre: " <b> 2. </b> "
---

# AI SpeakApp

## An AI-powered real-time English speaking practice application on AWS

### Project Team

| No. | Full name        | Student ID | Role        |
| --: | ---------------- | ---------- | ----------- |
|   1 | Võ Lê Khánh Duy  | 23110196   | Team Leader |
|   2 | Văn Phú Hiền     | 23110213   | Member      |
|   3 | Trần Triều Dương | 23110200   | Member      |
|   4 | Nguyễn Tấn Thành | 23133068   | Member      |

### PART 1. PROJECT OVERVIEW

#### 1.1 Background

For language learners, English speaking is often the greatest challenge because they lack regular opportunities to communicate, feel anxious about making mistakes, and face high costs when practicing with native-speaking teachers. Many traditional speaking applications only recognize read-aloud exercises or passively display grammar corrections after an exercise is complete. As a result, learners struggle to develop natural conversational responses and may repeatedly make the same mistakes.

Real-time AI speech models allow learners to have two-way conversations instead of only reading sample sentences or receiving feedback after an exercise. AI SpeakApp lets learners practice topic-based conversations with an AI roleplay partner. When a learner makes a mistake, the AI continues the conversation based on what it heard; after the session, the system analyzes the transcript and saves mistakes for review. The application uses a serverless AWS architecture, charges based on usage, and scales with demand.

#### 1.2 Objectives

**Functional objectives**

- Provide a web interface where users can register, sign in, and securely manage speaking sessions.
- Let users choose roleplay conversation topics and have real-time two-way voice conversations with AI.
- Automatically produce a transcript of each conversation and optionally store audio recordings.
- Automatically analyze English mistakes after each session and save a per-user mistake history for review.
- Enforce usage limits (one session per user, daily duration, system-wide session count, and the `voice_enabled` switch) to ensure fair usage and control costs.

**Technical objectives**

- Deploy a six-layer AWS serverless architecture in the Asia Pacific (Tokyo) Region, combined with the global edge services Amazon CloudFront and AWS WAF.
- Establish low-latency, bidirectional audio streaming directly from the browser to Amazon Bedrock Nova 2.5 Sonic using temporary credentials issued by a Voice Broker with least-privilege permissions through AWS STS.
- Reuse a single Nova 2.5 Sonic model for real-time voice conversation and asynchronous mistake analysis through Amazon SQS, a DLQ, and AWS Lambda (Worker).
- Apply defense-in-depth security using HTTPS, Origin Access Control (OAC), two AWS WAF Web ACLs, a Cognito JWT Authorizer, least-privilege session policies, and presigned URLs for audio files.
- Set up centralized monitoring and budget-threshold alerts using Amazon CloudWatch, Amazon SNS, and AWS Budgets.

#### 1.3 Project Scope

**Functional scope**

- Manage accounts and authenticate users through Amazon Cognito User Pools.
- Manage conversation topics and roleplay scenarios that respond to mistakes.
- Issue voice sessions, enforce DynamoDB quotas, and track duration through periodic heartbeats.
- Support direct two-way voice conversations with Nova 2.5 Sonic and extract transcripts.
- Analyze mistakes asynchronously through SQS, normalize results to a fixed JSON schema, and save mistake history.
- Store audio recordings privately in Amazon S3 using short-lived presigned URLs.

**Implementation scope**

- **Edge and Frontend:** Amazon S3 (Web UI), Amazon CloudFront (OAC), and AWS WAF with two Web ACLs associated with CloudFront and API Gateway.
- **Authentication and API:** Amazon Cognito User Pool and Amazon API Gateway (Cognito Authorizer).
- **AI and serverless processing:** Amazon Bedrock (Nova 2.5 Sonic), AWS Lambda (API + Voice Broker), AWS IAM/STS (Sonic Role), Amazon SQS + DLQ, and AWS Lambda (Worker).
- **Storage and monitoring:** Amazon DynamoDB, Amazon S3 (private Audio bucket), Amazon CloudWatch, Amazon SNS, and AWS Budgets.

**Out of scope for this version**

- Developing detailed frontend source code from scratch (a pre-built static web UI is used).
- Phoneme-level pronunciation scoring.
- Support for languages other than English.
- Building a CI/CD deployment pipeline.

#### 1.4 Solution Overview

AI SpeakApp combines real-time conversation with post-session transcript analysis. When a user starts a session, Lambda (API) checks quotas in DynamoDB, assumes the IAM Role (Sonic) through AWS STS, and returns temporary, restricted credentials so the browser can connect directly to Nova 2.5 Sonic. After the conversation, the API saves the transcript in DynamoDB and sends an analysis request through SQS. Lambda (Worker) sends the transcript to `InvokeModelWithBidirectionalStream`, normalizes the mistake list as JSON, and saves the results.

**Table 1.1. Project Overview**

| Item                    | Description                                                                                                              |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Project name            | AI SpeakApp                                                                                                              |
| System type             | Real-time AI-powered English speaking practice application                                                               |
| Target users            | English learners who want to practice conversational responses and review mistakes                                       |
| Core AI model           | Amazon Bedrock – Nova 2.5 Sonic (voice conversation and text analysis)                                                   |
| Cloud platform          | AWS – Asia Pacific (Tokyo) Region                                                                                        |
| Deployment architecture | Six-layer serverless (event-driven and bidirectional streaming)                                                          |
| AWS services            | S3, CloudFront, WAF, Cognito, API Gateway, Lambda, IAM/STS, SQS (+ DLQ), Bedrock, DynamoDB, CloudWatch, SNS, and Budgets |
| Data storage            | Amazon DynamoDB and Amazon S3 (static Web UI and private Audio)                                                          |
| Monitoring and cost     | CloudWatch, SNS, and AWS Budgets; estimated at USD 76.50/month for 100 MAU                                               |

### PART 2. PROBLEM ANALYSIS AND PROPOSED SOLUTION

#### 2.1 Problem Statement

English learners and the supporting technical system face four main challenges during self-guided speaking practice:

- **Limited real interaction and difficulty remembering mistakes:** Traditional learning tools mainly check read-aloud exercises or provide written grammar corrections after an exercise. Learners get little practice responding naturally and may quickly forget their mistakes.
- **High latency in chained AI architectures:** A Speech-to-Text → LLM → Text-to-Speech pipeline must relay data through multiple servers, increasing latency and reducing the natural flow of conversation.
- **Security risks with direct browser connections:** Providing long-lived AWS credentials or overly broad permissions to reduce latency can expose access keys and enable unauthorized use.
- **Difficulty controlling costs and concurrent sessions:** Voice tokens are expensive, and Amazon Bedrock has a default limit of 20 concurrent bidirectional streaming sessions per account per Region. Without controls on session duration, session count, and background analysis traffic, the system may exhaust its quota or exceed its budget.

#### 2.2 Proposed Solution

The solution consists of four parts:

- The AI roleplays a selected topic and responds to what the learner just said, keeping mistakes within the context of the conversation.
- To reduce latency, the browser streams bidirectional audio directly to Nova 2.5 Sonic using SigV4. Lambda (API) issues temporary credentials through AWS STS; the session policy restricts model access and attaches a `userId` session tag. DynamoDB and heartbeats are used to control session duration.
- After a session, Lambda (API) sends the transcript to SQS for Lambda (Worker) to analyze with Nova 2.5 Sonic. Concurrency limits and retry/backoff help handle throttling without exhausting the session quota reserved for users.
- A Cognito Authorizer authenticates requests, and two AWS WAF Web ACLs protect CloudFront and API Gateway. Audio recordings use short-lived presigned URLs, while AWS Budgets tracks spending.

#### 2.3 System Workflow

The overall workflow consists of five stages:

1. **Access and authentication:** The user accesses the application over HTTPS. Requests are filtered through CloudFront and AWS WAF; the user then signs in through a Cognito User Pool and receives a JWT.
2. **Topic selection and session request:** The frontend retrieves the topic list and requests a session. Lambda (API/Voice Broker) checks DynamoDB quotas, assumes the IAM Role (Sonic) through STS, and returns temporary credentials, a `sessionId`, and `maxSeconds`.
3. **Real-time voice conversation:** The browser streams bidirectional audio directly to Nova 2.5 Sonic and sends periodic heartbeats to update session duration, closing the stream when `maxSeconds` is reached.
4. **Data storage and asynchronous mistake analysis:** The frontend submits the transcript to the API and may optionally upload audio to S3 using a presigned URL. Lambda (API) saves the transcript, releases the session slot, and enqueues an SQS request; Lambda (Worker) analyzes the transcript and saves mistakes to `Mistakes`.
5. **Monitoring and alerts:** CloudWatch monitors logs and DLQ errors; AWS Budgets tracks spending; SNS sends email alerts to administrators.

#### 2.4 Benefits of the Proposed Solution

- Learners can practice topic-based conversations and review saved mistakes after each session.
- Lambda processes requests on demand; SQS separates transcript analysis from the voice session so users do not have to wait for background results.
- Cognito, WAF, and restricted STS credentials protect the main access points. Session quotas and AWS Budgets help monitor and control usage.
- Under the 100-MAU assumptions in Table 5.1, the estimated cost is USD 76.50/month.

### PART 3. SYSTEM DESIGN AND ARCHITECTURE

#### 3.1 Overall System Architecture

AI SpeakApp is designed as a six-layer serverless architecture that separates real-time interaction from asynchronous processing:

1. **Edge and Frontend:** S3 (Web UI) stores static assets privately; CloudFront accesses them through OAC, distributes them over HTTPS, and routes `/api/*` to API Gateway. Two AWS WAF Web ACLs protect CloudFront and API Gateway, including rate-based rules.
2. **Authentication and API:** Cognito User Pool manages registration, sign-in, and JWTs; API Gateway uses a Cognito Authorizer to authenticate requests before invoking Lambda.
3. **Conversational Voice AI:** Nova 2.5 Sonic handles real-time two-way listening and speaking, applies the roleplay behavior for each topic, and returns a transcript.
4. **Business Logic and Asynchronous Analysis:** Lambda (API) acts as the Voice Broker, checks quotas, creates presigned URLs, and calls STS to assume the IAM Role (Sonic) with a session policy and `userId` tag. SQS + DLQ move transcript analysis out of the conversation flow. Lambda (Worker) uses a separate execution role and limited concurrency; it sends the transcript to Nova 2.5 Sonic through `InvokeModelWithBidirectionalStream`, validates the JSON, and retries with backoff when throttled.
5. **Data and Storage:** DynamoDB stores topics, transcripts, mistake history, and session status/quotas. S3 Audio is a separate private bucket that accepts recordings through short-lived presigned URLs.
6. **Monitoring and Cost:** CloudWatch collects logs and alerts when the DLQ contains failed messages; SNS sends emails; AWS Budgets tracks spending for voice and text workloads.

**Figure 3.1. Overall System Architecture**

![Overall System Architecture](/images/architecture.png)

#### 3.2 AWS Deployment Architecture

The system is deployed in Asia Pacific (Tokyo – `ap-northeast-1`) to serve users in Vietnam and support Nova 2.5 Sonic's In-Region routing. The AWS WAF Web ACL associated with CloudFront is deployed in US East (N. Virginia – `us-east-1`) due to the global-service requirements.

**Table 3.1. AWS Services Used**

| AWS service                     | Functional group           | Role in the system                                                                        |
| ------------------------------- | -------------------------- | ----------------------------------------------------------------------------------------- |
| Amazon S3 (Web UI)              | Edge and Frontend          | Privately stores the static UI; only CloudFront can access it through OAC                 |
| Amazon CloudFront               | Edge and Frontend          | Distributes content over HTTPS and routes `/api/*` to API Gateway                         |
| AWS WAF                         | Edge security              | Two Web ACLs protect CloudFront/API Gateway and apply rate limits                         |
| Amazon Cognito User Pool        | Authentication             | Manages users and issues JWTs                                                             |
| Amazon API Gateway              | API                        | Receives REST API requests and authenticates JWTs before invoking Lambda                  |
| AWS Lambda (API + Voice Broker) | Serverless processing      | Handles business logic, quotas, presigned URLs, and STS requests                          |
| AWS IAM / STS (Sonic Role)      | Authorization and security | Issues temporary credentials with a `bedrock:InvokeModel` session policy and `userId` tag |
| Amazon Bedrock (Nova 2.5 Sonic) | AI                         | Provides two-way conversation and text mistake analysis through bidirectional streaming   |
| Amazon SQS + DLQ                | Asynchronous queue         | Decouples analysis from conversation and retains failed requests for handling             |
| AWS Lambda (Worker)             | Serverless processing      | Analyzes transcripts, validates JSON, and saves mistakes to DynamoDB                      |
| Amazon DynamoDB                 | Database                   | Stores `Topics`, `Transcripts`, `Mistakes`, `VoiceSessions`, and quotas                   |
| Amazon S3 (Audio)               | Storage                    | Private bucket for audio recordings uploaded through presigned URLs                       |
| Amazon CloudWatch               | Monitoring                 | Collects logs and creates alerts for DLQ/execution errors                                 |
| Amazon SNS                      | Notifications              | Sends incident and budget alert emails                                                    |
| AWS Budgets                     | Cost management            | Tracks spending and alerts when thresholds are exceeded                                   |

#### 3.4 Detailed Processing Flow

The end-to-end request flow consists of 13 steps:

1. The user opens the website over HTTPS; AWS WAF filters the request at CloudFront.
2. CloudFront serves HTML/CSS/JS from the S3 Web UI through OAC.
3. The user signs in through a Cognito User Pool and receives a JWT.
4. The frontend sends `/api/*` requests with the JWT through CloudFront to API Gateway.
5. The API Gateway WAF Web ACL filters the request; the Cognito Authorizer validates the JWT, then API Gateway invokes Lambda (API).
6. Lambda checks `voice_enabled`, the one-session-per-user limit using a conditional write, the daily time quota, and the total number of open sessions; it returns HTTP 429 if a limit is exceeded.
7. If allowed, Lambda assumes the IAM Role (Sonic) through STS with a narrow session policy and `userId` tag, writes a `VoiceSessions` record with `expiresAt`, and returns temporary credentials, a `sessionId`, and `maxSeconds`.
8. The browser streams bidirectional audio directly to Nova 2.5 Sonic using SigV4, counts down `maxSeconds`, and sends periodic heartbeats.
9. At the end of the session, the frontend submits the transcript to the API. Lambda saves it to DynamoDB, finalizes the duration, releases the session slot, and enqueues an analysis request in SQS.
10. SQS triggers Lambda (Worker) with concurrency limited to the configured value.
11. The Worker opens an `InvokeModelWithBidirectionalStream` session, sends the transcript as text events, receives the result, and validates the JSON against the schema; it retries with backoff if an error occurs.
12. The Worker saves mistakes to `Mistakes`; requests that fail repeatedly are sent to the DLQ to trigger CloudWatch and SNS alerts.
13. If audio storage is needed, the frontend requests a presigned URL through the API. Lambda validates the context and signs a short-lived URL, then the browser uploads the file directly to S3 Audio using PUT.

#### 3.5 Technologies Used

**Table 3.3. Technologies Used in the System**

| Technology group            | Technology / standard                                        | Purpose                                                                         |
| --------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| Frontend                    | HTML5, CSS3, JavaScript (Static Web App)                     | Speaking practice UI, browser audio capture, and bidirectional audio streaming  |
| Protocol and authentication | HTTPS, REST API, JWT, AWS SigV4, Bidirectional Streaming     | Encrypts transport, authenticates API requests, and streams directly to Bedrock |
| Serverless Backend          | AWS Lambda (x86, 512 MB ephemeral storage), API Gateway, SQS | Handles APIs, Voice Broker, queue, and Worker                                   |
| AI and language processing  | Amazon Bedrock – Nova 2.5 Sonic                              | Speech-to-speech and JSON-formatted text mistake analysis                       |
| Database and storage        | Amazon DynamoDB (Standard), Amazon S3 (Standard)             | Stores session/mistake data, conditional writes, TTL, static UI, and audio      |
| Security and monitoring     | AWS WAF, Cognito, IAM/STS, CloudWatch, SNS, AWS Budgets      | Defense in depth, least privilege, logs/alarms, and cost management             |

---

### PART 5. SECURITY AND COST OPTIMIZATION

#### 5.1 System Security

The system stores user accounts, speaking-session transcripts, mistake history, and audio recordings. The browser also connects directly to Amazon Bedrock for voice conversations, so access and usage must be strictly controlled. Security measures are applied across the architecture layers as follows.

**Edge and access:**

- All access goes through Amazon CloudFront over HTTPS. HTTPS is also required for the browser to allow microphone access.
- AWS WAF is deployed with two Web ACLs: one associated with CloudFront (including managed rule groups to filter common malicious traffic) and one associated with Amazon API Gateway. The second Web ACL protects the API even if its endpoint is called directly without going through CloudFront. Rate-based rules limit requests to the voice-session endpoint.
- The Amazon S3 bucket containing the web UI is private; only CloudFront can read from it through Origin Access Control (OAC).

**Authentication and authorization:**

- Amazon Cognito User Pool manages registration, sign-in, and JWT issuance.
- Amazon API Gateway uses a Cognito Authorizer to authenticate every request before forwarding it to AWS Lambda.
- Each Lambda has a separate execution role with only the minimum permissions required for its function (least privilege).

**Voice session security (Voice Broker):**

- The browser never receives long-lived AWS credentials. Lambda (API) acts as the Voice Broker, calls AWS STS to assume the IAM Role (Sonic), and returns temporary credentials.
- Each role assumption uses a session policy that only allows `bedrock:InvokeModel` on the exact Nova 2.5 Sonic model ARN, together with a `userId` session tag to trace each user's activity.
- The IAM Role (Sonic) can only be assumed by Lambda (API); it is not granted to the browser or other services.
- Lambda (Worker) does not use this role. The Worker has its own execution role, scoped to `bedrock:InvokeModel` on the same model ARN, and does not issue credentials to the browser.

**Usage quota controls:**

- The `voice_enabled` configuration flag in DynamoDB acts as an emergency switch to disable voice conversations.
- Each user can have at most one active session, enforced by a conditional write to the `VoiceSessions` table.
- The system applies daily usage-duration limits and a system-wide limit on open sessions. The API returns HTTP 429 when a limit is exceeded.
- Each session record has an `expiresAt` value. An expired session is treated as having released its slot regardless of when DynamoDB's TTL process actually deletes the record.
- Amazon Bedrock has a default quota of 20 concurrent bidirectional streaming sessions per account per Region. Since the system uses a single model, Lambda (Worker) mistake-analysis sessions also consume this quota. Therefore, Lambda (Worker) and SQS concurrency must be limited, and throttling handled with retries and backoff so analysis does not exhaust capacity reserved for user conversations.

**Data and audio-file security:**

- The Audio bucket is private and separate from the UI bucket. The browser is not granted direct upload permissions through IAM credentials.
- Audio recordings are uploaded using a single mechanism: a short-lived presigned URL generated by Lambda (API). The backend controls the object key, while the application limits file type and size.
- The Lambda (API) execution role only has `s3:PutObject` permission on the Audio prefix.
- Data stored in Amazon S3 and Amazon DynamoDB is encrypted at rest using AWS default settings.

**Reliability, monitoring, and cost:**

- Mistake-analysis requests are decoupled from conversations using Amazon SQS. Requests that fail repeatedly are moved to a Dead-Letter Queue (DLQ) so they are not lost.
- Amazon CloudWatch collects logs and alerts when the DLQ contains failed requests. Alerts are sent to administrators through Amazon SNS.
- AWS Budgets tracks spending and alerts when thresholds are exceeded, since Nova 2.5 Sonic is used for both real-time voice and transcript analysis and costs depend on usage across both workloads.

These measures help mitigate the main risks of unauthorized access, costly AI resource abuse, and lost analysis data, while ensuring the browser receives only narrow, short-lived access.

#### 5.2 Estimated Deployment Cost

The system uses a serverless architecture and is charged according to actual usage. Costs are estimated using AWS Pricing Calculator for 100 monthly active users (MAU) in Asia Pacific (Tokyo). The AWS WAF Web ACL associated with CloudFront is estimated in US East (N. Virginia), because it is a global service.

**Table 5.1. Traffic Assumptions for 100 MAU**

| Metric                                 | Assumption                                                                                                                                               |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Usage frequency                        | 8 sessions/user/month, 800 voice sessions/month in total                                                                                                 |
| Session duration                       | 5 minutes on average, 4,000 conversation minutes/month (240,000 seconds)                                                                                 |
| API requests                           | ~15 requests/session (topic list, session request, 10 heartbeats every 30 seconds, transcript submission, presigned URL request), ~12,000 requests/month |
| Transcript and mistake-analysis result | ~5 KB/session                                                                                                                                            |
| Audio recordings stored in S3          | ~1 MB/minute, ~5 MB/session, ~4 GB/month                                                                                                                 |
| Static web UI                          | ~5 MB                                                                                                                                                    |
| Nova 2.5 Sonic voice tokens            | ~25 tokens/second; assuming the user speaks 50% and AI speaks 50% of the time, equivalent to ~3M input and ~3M output tokens/month                       |
| Nova 2.5 Sonic text tokens             | ~1.2M input and ~0.8M output tokens/month (system prompt, session transcript, and mistake analysis)                                                      |

**Table 5.2. Estimated Deployment Cost**

| AWS service                              | Role                                                        |                 Estimated cost (USD/month) |
| ---------------------------------------- | ----------------------------------------------------------- | -----------------------------------------: |
| Amazon Bedrock – Nova 2.5 Sonic (Speech) | Bidirectional voice conversation                            |                                      56.12 |
| AWS WAF – CloudFront Web ACL (US East)   | Edge threat filtering (1 rule, 3 managed rule groups)       |                                       9.01 |
| AWS WAF – API Gateway Web ACL (Tokyo)    | API protection and rate limiting (2 rules)                  |                                       7.01 |
| Amazon Bedrock – Nova 2.5 Sonic (Text)   | System prompt, transcript, and mistake analysis             |                                       3.12 |
| Amazon CloudWatch                        | Log ingestion (0.5 GB) and 4 alarms (DLQ, execution errors) |                                       0.78 |
| Amazon DynamoDB                          | Topics, transcripts, mistakes, voice sessions, and quotas   |                                       0.29 |
| Amazon S3                                | Web UI and audio recordings (5 GB)                          |                                       0.13 |
| Amazon API Gateway                       | API request handling and authentication                     |                                       0.04 |
| Amazon Cognito                           | User management and JWTs                                    |                                       0.00 |
| Amazon CloudFront                        | HTTPS content distribution                                  |                                       0.00 |
| AWS Lambda                               | API, Voice Broker, and Worker processing                    |                                       0.00 |
| Amazon SQS                               | Asynchronous analysis queue and DLQ                         |                                       0.00 |
| Amazon SNS                               | Email alerts to administrators                              |                                       0.00 |
| **Estimated total**                      |                                                             | **USD 76.50/month (USD 918.00/12 months)** |

View the estimate in [AWS Pricing Calculator](https://calculator.aws/#/estimate?id=77dce1f3537fc0b300520069348b2ce48b5f00ff).

_Note:_ Services with a cost of USD 0.00 are within the AWS Free Tier or have negligible cost at this scale. AWS Budgets, IAM, and STS do not incur significant costs.

Some reference metrics from the estimate:

- The average cost is about USD 0.77 per user per month, USD 0.096 per voice session, and USD 0.019 per conversation minute.
- Amazon Bedrock accounts for approximately 77.4% of total cost. AWS WAF accounts for approximately 20.9% (USD 16.02, the fixed cost of two Web ACLs). The remaining services account for approximately 1.6%.
- Each additional user (40 minutes of speaking practice per month) increases Bedrock cost by approximately USD 0.59/month. Most fixed costs come from AWS WAF.

**Amazon Bedrock estimation method**

AWS Pricing Calculator does not currently list Nova 2.5 Sonic. Therefore, the estimate uses the available Nova Lite model in the calculator (USD 0.072/1M input tokens and USD 0.288/1M output tokens) as the pricing unit. Speech and Text are entered as separate Amazon Bedrock items, and token volumes are converted using the following formula:

> Converted tokens = Actual tokens × Actual price ÷ Nova Lite price

Nova 2.5 Sonic has separate pricing tiers for speech and text tokens. Tokyo Region pricing and the converted estimate are shown in Table 5.3.

**Table 5.3. Amazon Bedrock Token Conversion in AWS Pricing Calculator**

| Item                    | Actual price (input / output, USD/1M tokens) | Actual tokens/month (input / output) | Converted tokens (input / output) | Cost (USD/month) |
| ----------------------- | -------------------------------------------: | -----------------------------------: | --------------------------------: | ---------------: |
| Nova 2.5 Sonic (Speech) |                             3.7411 / 14.9643 |                        ~3.0M / ~3.0M |                 155.88M / 155.88M |            56.12 |
| Nova 2.5 Sonic (Text)   |                                0.396 / 3.311 |                        ~1.2M / ~0.8M |                     6.60M / 9.19M |             3.12 |

**Cost optimization strategies**

To control operating costs, the system applies and proposes the following measures:

- Limit each session with `maxSeconds` and enforce a daily usage-duration quota per user, since voice conversation is the largest cost item.
- Use the `voice_enabled` switch and a system-wide concurrent-session limit to proactively stop or reduce load when costs rise unexpectedly.
- Use a single model for both conversation and mistake analysis to simplify configuration, permissions, and cost tracking. Mistake analysis runs asynchronously through SQS, so its rate and number of invocations can be controlled.
- Keep analysis concise (limit transcript length and use a compact, fixed JSON output schema) to reduce text tokens.
- The two AWS WAF Web ACLs account for approximately 21% of total cost. Enable only necessary managed rule groups (each group costs about USD 1/month in this estimate) and consider using a single Web ACL if another mechanism can prevent direct calls to API Gateway.
- Store audio recordings only when needed and apply an S3 Lifecycle policy to transition them to a lower-cost storage class or delete them after a period, preventing storage costs from accumulating month over month.
- AWS WAF can be temporarily disabled in development and test environments to save fixed costs.
- Configure AWS Budgets with multiple alert thresholds and send notifications through Amazon SNS.
- Use the Free Tier and pay-per-use pricing of serverless services, and delete resources that are no longer needed after the workshop.

### PART 6. EVALUATION AND FUTURE DEVELOPMENT

#### 6.1 Evaluation Against the AWS Well-Architected Framework

The system is evaluated against the six pillars of the AWS Well-Architected Framework to assess operational excellence, security, reliability, performance efficiency, cost optimization, and sustainability.

**Table 6.1. System Evaluation Against the AWS Well-Architected Framework**

| Pillar                 | Implementation                                                                                                                                                                                                                                                                                                       |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Operational Excellence | The serverless architecture requires no server management. Component logs are collected centrally in Amazon CloudWatch, and alerts are sent to administrators through Amazon SNS. A single model simplifies configuration and operations. CI/CD is out of scope for this version.                                    |
| Security               | Amazon Cognito and Cognito Authorizer authenticate every request. Two AWS WAF Web ACLs protect CloudFront and API Gateway. S3 is private with OAC. Audio files use short-lived presigned URLs. Voice sessions use temporary credentials with a narrow session policy; Lambda (Worker) has a separate execution role. |
| Reliability            | Amazon SQS and DLQ decouple and preserve mistake-analysis requests. Retries with backoff and limited Worker concurrency help handle throttling. Managed services (Lambda, DynamoDB, S3, SQS) provide high fault tolerance. The `voice_enabled` switch and usage quotas protect the system during overload.           |
| Performance Efficiency | The browser streams audio directly to Amazon Bedrock to reduce latency. Amazon CloudFront distributes the UI. Asynchronous mistake analysis does not slow down conversations. Serverless services scale with demand.                                                                                                 |
| Cost Optimization      | Pay-per-use pricing and the Free Tier. Duration limits and `maxSeconds` control the main Bedrock cost. AWS Budgets alerts on threshold breaches.                                                                                                                                                                     |
| Sustainability         | Serverless resources run only when requested, avoiding idle servers. S3 Lifecycle can reduce redundant audio storage.                                                                                                                                                                                                |

The evaluation indicates that the architecture meets the core AWS Well-Architected principles for a workshop-scale serverless Generative AI system. Areas for further improvement include deployment automation (CI/CD), measuring actual token usage to refine estimates, controlling Nova 2.5 Sonic concurrency shared by conversation and analysis, and adding a lifecycle policy for audio recordings.

#### 6.2 Future Development

The system can be expanded and improved in the following ways:

- Measure actual Nova 2.5 Sonic tokens (for both voice conversations and mistake analysis) in test sessions to refine cost estimates and usage limits.
- Evaluate moving mistake analysis to a dedicated text model if cost or Nova 2.5 Sonic concurrent-session capacity becomes a bottleneck.
- Build a CI/CD pipeline and manage infrastructure as code to make deployments reliable and repeatable.
- Add phoneme-level pronunciation scoring and support languages other than English.
- Apply S3 Lifecycle to audio recordings and add an option for users to consent to storage.
- Request an increase to the Nova 2.5 Sonic concurrent-session quota from the AWS account team as the user base grows.
- Refine AWS WAF managed rule groups and add an Amazon CloudWatch Dashboard for stronger protection and centralized monitoring.
- Develop mistake-review features based on saved mistake history and display learner progress statistics.

### PART 7. CONCLUSION

#### 7.1 Achievements

The project designed a serverless architecture for an AI-powered English speaking practice application on Amazon Web Services (AWS). When a learner makes a mistake, the AI responds to the actual incorrect utterance to help the learner remember it; every mistake is also saved in a history for review.

The main objectives achieved are:

- Designed and implemented a six-layer serverless architecture: Edge and Frontend, Authentication and API, Conversational Voice AI, Business Logic and Asynchronous Analysis, Data and Storage, and Monitoring and Cost.
- Integrated real-time voice conversation with Amazon Bedrock Nova 2.5 Sonic, with the browser connecting directly using narrow, short-lived credentials issued by the Voice Broker.
- Used a single model, Nova 2.5 Sonic, for both voice conversation and mistake analysis. Lambda (Worker) sends transcripts through a bidirectional stream with text input and receives JSON results that follow a fixed schema.
- Built an asynchronous mistake-analysis flow with Amazon SQS and AWS Lambda, including a DLQ to retain failed requests.
- Implemented usage controls with DynamoDB, including one session per user, daily duration limits, a system-wide concurrent-session limit, and the `voice_enabled` switch.
- Applied security measures with Amazon Cognito, two AWS WAF Web ACLs, Origin Access Control, presigned URLs, and least-privilege session policies.
- Set up monitoring with Amazon CloudWatch, Amazon SNS, and AWS Budgets.
- Estimated operating costs for 100 MAU at approximately USD 76.50/month.

#### 7.2 Limitations

Although the project meets its objectives, the system still has several limitations:

- Amazon Bedrock accounts for approximately 77.4% of total cost, and the estimate depends on assumptions that have not yet been measured in practice (voice token rate, the proportion of time spoken by the user and AI, and input-token calculation).
- Mistake analysis reuses Nova 2.5 Sonic through bidirectional streaming with text input. Its cost is estimated using text-token pricing. If the model also generates audio output, that output may be charged at the voice-token rate, increasing costs substantially; this must be verified through testing.
- Lambda (Worker) analysis sessions share the default limit of 20 concurrent streaming sessions per Region with voice conversations. Worker concurrency must be limited and throttling handled to avoid affecting users.
- Calling the model through `InvokeModelWithBidirectionalStream` requires the Worker to initialize and close sessions in the correct event order, which is more complex than calling a conventional text model.
- AWS Pricing Calculator does not list Nova 2.5 Sonic, so the estimate uses Nova Lite pricing and converted token volumes.
- Nova 2.5 Sonic supports only In-Region routing, so voice conversations depend on a single Region.
- STS credentials have a minimum lifetime longer than a five-minute voice session; practical access control therefore relies on session policies, quotas, and heartbeats.
- AWS WAF with two Web ACLs accounts for approximately 20.9% of the total cost at this small scale because it is a fixed cost.
- Audio recordings do not yet have a lifecycle policy, so S3 costs will grow over time.
- Mistake-analysis quality depends on transcript quality and Nova 2.5 Sonic's text-processing capabilities.
- There is no CI/CD pipeline, phoneme-level pronunciation scoring, or support for languages other than English.

#### 7.3 Conclusion

AI SpeakApp is an AI-powered English speaking practice solution built on a serverless architecture on Amazon Web Services (AWS). Using Amazon Bedrock Nova 2.5 Sonic for real-time voice conversation and reusing the same model for asynchronous mistake analysis helps learners receive feedback while speaking and review saved mistakes later, while keeping the architecture to a single model.

The architecture combines AWS Lambda, Amazon API Gateway, Amazon Cognito, Amazon DynamoDB, Amazon SQS, Amazon S3, Amazon CloudFront, AWS WAF, Amazon CloudWatch, and AWS Budgets. It operates without server management, scales automatically with demand, and provides controls for security and cost. Operating costs for 100 monthly active users are estimated at approximately USD 76.50, with voice conversation as the primary cost driver; actual usage still needs to be measured to refine the estimate.

The project not only meets its goal of building an AI-powered English speaking practice application, but also gives the team practical experience in designing, securing, estimating costs for, and operating a serverless Generative AI application on AWS. It provides a foundation for developing future AI-powered education systems.
