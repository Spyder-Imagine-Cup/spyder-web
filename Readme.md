# Spyder 🕷️

> **Advanced AI-Powered Security Operations Platform built on Microsoft Azure**

Spyder is a next-generation security platform that leverages Agnetic AI to proactively hunt threats, analyze vulnerabilities, automates incident response, and secure your code and infrastructure. It transforms security from a reactive burden into a proactive advantage.

<br />

<div align="center">
  <img src="image-1.png" width="800" alt="Spyder Dashboard Overview" />
</div>

<br />

---

## 🏗️ High-Level Architecture

Spyder connects a robust Next.js frontend with powerful Azure backend services. The system utilizes specialized AI Agents orchestrating various Microsoft services to deliver comprehensive security coverage.

```mermaid
graph TD
    User[User / dashboard] -->|Next.js Frontend| API[API Layer]
    
    subgraph "Core Intelligence"
        API -->|Queries| CosmosDB[Azure Cosmos DB]
        API -->|Triggers| LA[Logic Apps]
    end
    
    subgraph "AI Agent Layer"
        TH[Threat Hunter Agent]
        VA[Vulnerability Analyst]
        IR[Incident Responder]
        CS[Code Security Agent]
        PF[Pentest Framework]
    end
    
    subgraph "Microsoft Services Ecosystem"
        Bing[Bing Search MCP]
        MDC[Microsoft Defender for Cloud]
        AOAI[Azure OpenAI Service]
        AIS[Azure AI Search]
        Mon[Azure Monitor]
        WAF[Azure WAF]
    end
    
    API <--> TH & VA & IR & CS & PF
    
    TH --> Bing & MDC & CosmosDB
    VA --> AIS & AOAI
    IR --> Mon & AOAI
    CS --> AOAI & CosmosDB
    PF --> AOAI & API
    
    style User fill:#f9f,stroke:#333
    style CosmosDB fill:#0078d4,color:white
    style AOAI fill:#0078d4,color:white
```

---

## 🛡️ Features & Capabilities

### 1. Threat Hunter Agent 🕵️‍♂️

The **Threat Hunter** proactively maps your organization's attack surface. It doesn't just scan known assets; it discovers "shadow IT," forgotten subdomains, and exposed endpoints using advanced search and reconnaissance techniques.

**How it works:**
1.  **Discovery**: Inputs an organization domain (e.g., `example.com`).
2.  **Recon**: Uses Bing Search MCP to find subdomains and related assets.
3.  **Verification**: Cross-references with Microsoft Defender for Cloud to identify real exposure.
4.  **Cataloging**: Stores verified assets in Azure Cosmos DB for continuous monitoring.

<br />

```mermaid
graph LR
    Input[Target Domain] -->|Trigger| Agent[Threat Hunter Agent]
    
    subgraph "Reconnaissance Phase"
        Agent -->|Search Query| Bing[Bing Search MCP]
        Bing -->|Results| Subdomains[Discovered Subdomains]
        Subdomains -->|Archive Check| WayBack[Web Archive]
    end
    
    subgraph "Verification Phase"
        Subdomains -->|Verify Assets| Defender[Microsoft Defender for Cloud API]
        Defender -->|Confirmed Assets| AssetDB[(Azure Cosmos DB)]
    end
    
    style Agent fill:#e81123,color:white
    style Bing fill:#0078d4,color:white
    style Defender fill:#0078d4,color:white
```

---

### 2. Vulnerability Intelligence (CVEs) 🌪️

Stay ahead of zero-day threats. This module tracks known vulnerabilities (CVEs) relevant to your stack and predicts their exploitability before they hit your systems. It acts as a "weather forecast" for cyber storms.

<div align="center">
  <img src="image-2.png" width="800" alt="Vulnerability Dashboard" />
</div>

<br />

**Vulnerability Scoring:**
We go beyond basic CVSS scores by integrating AI analysis of:
-   **Social Chatter**: Twitter/Reddit discussions.
-   **Dark Web Signals**: Hacking forum activity.
-   **Exploit Availability**: Ease of exploitation.

<div align="center">
  <img src="image-3.png" width="800" alt="AI Risk Analysis" />
</div>

**Architecture Flow:**

```mermaid
graph TD
    Sources[CVE Feeds: NVD, GitHub, Vendor Advisories] -->|Ingest| VectorDB[Azure AI Search (Vector DB)]
    
    subgraph "AI Processing"
        VectorDB -->|Context context| AOAI[Azure OpenAI]
        UserStack[User Tech Stack] -->|Filter| AOAI
        AOAI -->|Predict & Reason| Insight[AI Prediction & Context]
    end
    
    Insight -->|Match Found| Alert[Generation Alert]
    
    style AOAI fill:#0078d4,color:white
    style VectorDB fill:#5c2d91,color:white
```

---

### 3. Incident Response & Forensics 🚨

When an attack happens, speed is everything. The Incident Response module visualizes the attack chain, blast radius, and provides AI-driven monitoring and root cause analysis (RCA).

<div align="center">
  <img src="image-5.png" width="800" alt="Incident Dashboard" />
</div>

**Key Capabilities:**
-   **Blast Radius**: See exactly which systems and users are impacted.
-   **Source Mapping**: Pinpoints the exact line of code responsible for the breach.
-   **Timeline**: Step-by-step playback of the attack evolution.

<div align="center">
  <img src="image-6.png" width="400" alt="Blast Radius" />
  <img src="image-7.png" width="400" alt="Code Trace" />
</div>

**Architecture Flow:**

```mermaid
graph LR
    Logs[Azure Monitor / App Insights] -->|Stream Logs| IR_Agent[Incident Response Agent]
    
    subgraph "Investigation"
        IR_Agent -->|Request Context| GitHub[GitHub MCP]
        GitHub -->|PR/Commit Data| Context[Code Context]
        Context & Logs -->|Analyze| AOAI[Azure OpenAI]
    end
    
    AOAI -->|Generate Report| RCA[Root Cause Analysis]
    AOAI -->|Suggest Fix| Remediation[Fix Recommendation]
    
    style Logs fill:#0078d4,color:white
    style GitHub fill:#181717,color:white
    style AOAI fill:#0078d4,color:white
```

---

### 4. Code Security (PR Sentinel) 🛡️ 💻

The **Code Security** module acts as an automated senior security engineer. It reviews every Pull Request (PR) before merge, scanning for OWASP vulnerabilities, hardcoded secrets, and logic flaws.

<div align="center">
  <img src="image-8.png" width="800" alt="Code Security Overview" />
</div>

**Features:**
-   **Issue Cards**: Clear breakdown of found risks with severity.
-   **Context Panel**: Explains *why* code is dangerous and *how* to fix it.
-   **Confidence Score**: AI-generated confidence metrics to reduce false positives.

<div align="center">
  <img src="image-9.png" width="400" alt="Issue Card" />
  <img src="image-10.png" width="400" alt="Fix Recommendation" />
</div>

**Architecture Flow:**

```mermaid
graph TD
    Dev[Developer] -->|Opens PR| GitHub_Repo[GitHub Repository]
    
    subgraph "Analysis Pipeline"
        GitHub_Repo -->|Trigger| GHMCP[GitHub MCP]
        GHMCP -->|Fetch Diffs| Auditor[Code Auditor Agent (Azure OpenAI)]
        Auditor -->|Scan (OWASP Top 10)| Findings[Vulnerabilities Found]
    end
    
    Findings -->|Store| DB[(Azure Cosmos DB)]
    Findings -->|Comment| GitHub_PR[PR Comments]
    
    style Auditor fill:#0078d4,color:white
    style GHMCP fill:#181717,color:white
```

---

### 5. Security Audits (CORS & SSRF) 📋

Automated auditing for common web configuration errors. Focuses on **CORS** (Cross-Origin Resource Sharing) and **CSP** (Content Security Policy) to prevent data leaks and XSS, and **SSRF** (Server-Side Request Forgery) protection.

<div align="center">
  <img src="image-11.png" width="800" alt="Audit Dashboard" />
</div>

**Architecture Flow:**

```mermaid
graph LR
    Input[Target URL] -->|Request| Fetcher[Azure Function (Custom MCP)]
    
    subgraph "Policy Analysis"
        Fetcher -->|Headers & Config| Analyzer[Policy Analyzer (Azure OpenAI)]
        Analyzer -->|Evaluate| Rules[Best Practices Database]
    end
    
    Analyzer -->|Report| Output[Security Score & Fixes]
    
    style Fetcher fill:#0078d4,color:white
    style Analyzer fill:#0078d4,color:white
```

---

### 6. Automated Pentester ⚔️

Simulate attacks against your own infrastructure to find holes before bad actors do. The tool runs controlled scenarios like Internal Network Access, Cloud Metadata Theft, and File System Access attempts.

<div align="center">
  <img src="image-12.png" width="800" alt="Pentest Execution" />
</div>

**Architecture Flow:**

```mermaid
graph TD
    UserSelect[Select Attack Scenario] -->|Initiate| Proxy[Azure Function (Proxy Scanner)]
    
    subgraph "Attack Simulation"
        Proxy -->|Send Payload| Target[Target Application]
        Target -->|Response| Proxy
    end
    
    Proxy -->|Result Data| AI_Expert[SSRF Expert (Azure OpenAI)]
    AI_Expert -->|Analyze| Finding[Vulnerability Confirmed?]
    AI_Expert -->|Suggest| NextStep[Next Move / Remediation]
    
    style Proxy fill:#0078d4,color:white
    style AI_Expert fill:#0078d4,color:white
```

---

### 7. Reinforcement Learning Firewall 🧠🔥

A dynamic WAF that learns. Unlike static rule-based firewalls, this RL-driven system observes traffic patterns, learns from attacks, and automatically updates its defense strategy in real-time.

<div align="center">
  <img src="image-13.png" width="800" alt="AI Firewall" />
</div>

**The Learning Brain:**
The "Learned Behaviors" panel displays exactly what the AI has deduced about current traffic, giving you explainable AI insights into why a request was blocked.

<div align="center">
  <img src="image-14.png" width="800" alt="AI Learned Behaviors" />
</div>

**Architecture Flow:**

```mermaid
graph LR
    Traffic[Incoming Web Traffic] -->|Inspect| WAF[Azure WAF]
    WAF -->|Logs & Patterns| RL_Model[Reinforcement Learning Model]
    
    subgraph "Adaptive Defense"
        RL_Model -->|Analyze| Brain[AI Decision Engine]
        Brain -->|Update| Rules[Dynamic Ruleset]
        Rules -->|Apply| WAF
    end
    
    style WAF fill:#0078d4,color:white
    style Brain fill:#5c2d91,color:white
```

---

### 8. Intelligent Notifications 🔔

Don't just get alerted—get informed. Spyder orchestrates alerts through a unified pipeline to ensure the right people are notified on the right channel with the right context.

<div align="center">
  <img src="image-15.png" width="800" alt="Notification Settings" />
  <img src="image-4.png" width="600" alt="Channels" />
</div>

**Architecture Flow:**

```mermaid
graph TD
    Sources[Alert Sources: WAF, Defender, Spyder Agents] -->|Publish| EventGrid[Azure Event Grid]
    
    subgraph "Routing Logic"
        EventGrid -->|Trigger| LogicApp[Azure Logic Apps]
        LogicApp -->|Enrich| Cosmos[Azure Cosmos DB (Context)]
    end
    
    subgraph "Channels"
        LogicApp -->|Send| Email[Email]
        LogicApp -->|Send| Teams[Microsoft Teams]
        LogicApp -->|Send| Slack[Slack]
        LogicApp -->|Post| Webhook[Custom Webhook]
    end
    
    style EventGrid fill:#0078d4,color:white
    style LogicApp fill:#0078d4,color:white
```

---

Built with ❤️ by the Spyder Team.