---
title : "Amazon Bedrock (Nova 2.5 Sonic)"
date : 2026-12-14
weight : 6
chapter : false
pre : " <b> 5.1.6. </b> "
---

**Purpose:** Nova 2.5 Sonic is used for real-time voice conversations and transcript mistake analysis.

##### Step 1: Verify the model in Tokyo

(1) Open **CloudShell**.  
(2) Run the command:

```bash
aws bedrock get-foundation-model \
  --model-identifier amazon.nova-2-5-sonic \
  --region ap-northeast-1
```

![Evidence: Nova 2.5 Sonic model is ACTIVE](/images/5-Workshop/5.1-AI-Backend/5.1.6-bedrock/01-model-active.png)

The response shows "status": "ACTIVE", "responseStreamingSupported": true, and inputModalities / outputModalities including SPEECH and TEXT, confirming that the model is ready in the ap-northeast-1 Region.
