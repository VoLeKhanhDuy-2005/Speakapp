---
title : "AWS WAF"
date : 2026-12-10
weight : 8
chapter : false
pre : " <b> 5.2.8. </b> "
---

#### 5.2.8.1. CloudFront Web ACL: Add Rate Limiting

**Purpose:** Limit the number of voice-session requests from each IP address right at the CloudFront edge. Each voice session invokes Bedrock and incurs costs, so rate limiting helps prevent abuse. Requests exceeding the threshold are blocked and receive HTTP 429.

##### Step 1: Open WAF

(1) Search for “waf”.  
(2) Select WAF & Shield.

![Open AWS WAF](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/01-mo-aws-waf.png)

##### Step 2: Select the Web ACL

(1) Select CreatedByCloudFront-471dc2e1 (created in us-east-1).  
(2) Manage rules.

![CloudFront Web ACL](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/02-web-acl-cua-cloudfront.png)

##### Step 3: Add a Rule

The Web ACL already has three managed rules: Amazon IP reputation list, Common Rule Set, and Known Bad Inputs. Click Add rule.

![Evidence: Three existing managed rules](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/03-ba-managed-rule-co-san.png)

##### Step 4: Choose Custom Rule

(1) Custom rule.  
(2) Next.

![Rule type](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/04-loai-rule.png)

##### Step 5: Choose Rate-Based Rule

(1) Rate-based rule.  
(2) Next.

![Rate-based rule](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/05-rate-based-rule.png)

##### Step 6: Set Name and Threshold

Action: Block.  
(1) Rule name: rate-limit-voice-sessions.  
(2) Rate limit: 20 requests in 5 minutes, aggregated by Source IP.

![Rate threshold](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/06-nguong-gioi-han.png)

##### Step 7: Path Condition

(1) Only consider requests that match the criteria.  
(2) matches all the statements (AND).  
(3) Inspect: URI path.  
(4) Starts with string.  
(5) /api/voice-sessions.

![URI path condition](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/07-dieu-kien-uri-path.png)

##### Step 8: Method Condition

(1) Inspect: HTTP method.  
(2) Exactly matches string.  
(3) POST.

![HTTP method condition](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/08-dieu-kien-http-method.png)

##### Step 9: Custom Response

(1) Enable Custom response.  
(2) Response code: 429.  
(3) Response body: rate-limit-json.  
(4) JSON body notifying of too many requests.  
(5) Save rule.

![429 response](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/09-phan-hoi-429.png)

#### 5.2.8.2. Web ACL for API Gateway (Tokyo)

**Purpose:** Create a dedicated Web ACL for API Gateway in Tokyo to protect the API directly, including an IP reputation list and rate limiting for voice-session requests.

##### Step 1: Create a Regional Web ACL

(1) Tokyo Region.  
(2) Region scope: Regional.  
(3) Create protection pack (web ACL).

![Create Regional Web ACL](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/10-tao-web-acl-regional.png)

##### Step 2: Application Information

(1) App category: API & integration services.  
(2) App focus: API.  
(3) Add resources → Add regional resources.

![Specify application](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/11-khai-bao-ung-dung.png)

##### Step 3: Select Resource

(1) Select speakapp-api - prod.  
(2) Add.

![Attach prod stage](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/12-gan-stage-prod.png)

##### Step 4: Choose Protection Type

(1) Build your own pack.  
(2) AWS-managed rule group.  
(3) Next.

![Build your own pack](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/13-tu-chon-rule.png)

##### Step 5: Add Managed Rule

Select Amazon IP reputation list and click Add rule.

![Evidence: Amazon IP reputation list](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/14-amazon-ip-reputation-list.png)

![Evidence: Add rule group](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/15-them-rule-group.png)

##### Step 6: Name and Create

(1) Name: speakapp-api-waf.  
(2) Create protection pack (web ACL).

![Create speakapp-api-waf](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/16-tao-speakapp-api-waf.png)

![Evidence: Web ACL attached to API](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/17-da-gan-web-acl-vao-api.png)

##### Step 7: Add Rate-Limiting Rule

(1) Select rules.  
(2) Add rule.

![Manage rules](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/18-quan-ly-rule.png)

##### Step 8: Choose Custom Rule

(1) Custom rule.  
(2) Next.

![Rule type](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/19-loai-rule.png)

##### Step 9: Choose Rate-Based Rule

(1) Rate-based rule.  
(2) Next.

![Rate-based rule](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/20-rate-based-rule.png)

##### Step 10: Define Using JSON

(1) Select JSON.  
(2) Define the rate-limit-voice-sessions rule: URI path ends with /api/voice-sessions, method POST, block and return 429.  
(3) Add rule.

![JSON of rule on API Gateway](/images/5-Workshop/5.2-DevOps-Infrastructure/5.2.8-waf/21-json-cua-rule-tren-api-gateway.png)

```json
{
  "Name": "rate-limit-voice-sessions",
  "Priority": 10,
  "Statement": {
    "RateBasedStatement": {
      "Limit": 20, "EvaluationWindowSec": 300, "AggregateKeyType": "IP",
      "ScopeDownStatement": {
        "AndStatement": { "Statements": [
          { "ByteMatchStatement": {
              "SearchString": "/api/voice-sessions",
              "FieldToMatch": { "UriPath": {} },
              "TextTransformations": [{ "Priority": 0, "Type": "NONE" }],
              "PositionalConstraint": "ENDS_WITH" } },
          { "ByteMatchStatement": {
              "SearchString": "POST",
              "FieldToMatch": { "Method": {} },
              "TextTransformations": [{ "Priority": 0, "Type": "NONE" }],
              "PositionalConstraint": "EXACTLY" } }
        ] }
      }
    }
  },
  "Action": { "Block": { "CustomResponse": { "ResponseCode": 429 } } },
  "VisibilityConfig": {
    "SampledRequestsEnabled": true,
    "CloudWatchMetricsEnabled": true,
    "MetricName": "rate-limit-voice-sessions"
  }
}
```
