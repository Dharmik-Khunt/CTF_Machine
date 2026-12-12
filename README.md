# 🛡️ DEFENSIVE CTF MACHINE — SOC ANALYST INCIDENT RESPONSE LAB

An interactive, browser-based Blue Team cybersecurity and Security Operations Center (SOC) incident response training platform. Trainees operate as Tier 1 / Tier 2 SOC Analysts to triage realistic alerts, query simulated telemetry across multiple data sources using a safe KQL query engine, reconstruct attack timelines, map observed adversary activity to MITRE ATT&CK techniques, execute defensive containment playbooks, and earn server-validated CTF completion flags.

---

## 📑 Table of Contents

1. [Project Overview](#-project-overview)
2. [Key Features](#-key-features)
3. [Architecture Overview](#-architecture-overview)
4. [Technology Stack](#-technology-stack)
5. [Case Studies (Playable Scenarios)](#-case-studies-playable-scenarios)
6. [Scoring & Flag System](#-scoring--flag-system)
7. [Safe KQL Query Engine](#-safe-kql-query-engine)
8. [Installation & Setup (PowerShell)](#-installation--setup-windows-powershell)
9. [Running the Application](#-running-the-application)
10. [REST API Documentation](#-rest-api-documentation)
11. [Instructor & Evaluator Mode](#-instructor--evaluator-mode)
12. [Known Limitations & Future Improvements](#-known-limitations--future-improvements)

---

## 🌟 Project Overview

Unlike traditional offensive CTF challenges, this platform is **exclusively defensive (Blue Team)**. It tests and reinforces real-world SOC capabilities:
- **Alert Triage & Correlation:** Distinguish false positives from high-fidelity security incidents across Windows Security Event logs, Microsoft Entra ID sign-in telemetry, email gateways, perimeter firewalls, and EDR sensors.
- **Hypothesis-Driven Hunting:** Search and filter event datasets using simulated Kusto Query Language (KQL) syntax (`where`, `==`, `!=`, `contains`, `>`, `<`, `and`, `or`).
- **Tactical Containment:** Make incident response containment and mitigation decisions (host isolation, account disabling, border IP blocking, email purging, evidence preservation) while avoiding disruptive premature actions.
- **MITRE ATT&CK Integration:** Map observed indicators to standardized tactics and techniques (e.g., T1110, T1566, T1567, T1486).
- **Formal Reporting:** Generate exportable and printable Incident Response Assessment Reports summarizing root cause, evidence chain of custody, and lessons learned.

---

## 🎯 Key Features

- **Realistic SOC Dashboard:** SIEM overview inspired by Microsoft Sentinel and Splunk, featuring Recharts visualizations for alert severity distribution, event velocity over time, case progress tracking, and analyst ranking tiers.
- **4 Fully Playable Incident Scenarios:**
  1. *Brute-Force Attack & Account Compromise* (Identity & Access Security)
  2. *Phishing Email & Malicious Attachment* (Email Security & EDR)
  3. *Data Exfiltration & Suspicious Outbound Traffic* (Network Security & DLP)
  4. *Ransomware-like Activity & Incident Response* (Endpoint Security & IR)
- **Specialized Forensic Panels:**
  - **Email Header Analysis Panel:** SPF, DKIM, and DMARC alignment validation + SHA-256 attachment hash inspection.
  - **Process Lineage Tree Viewer:** Interactive visualization of parent-child process anomalies (`WINWORD.EXE` $\rightarrow$ `powershell.exe` $\rightarrow$ `rundll32.exe`).
  - **Network Egress Baselining Chart:** Visualizes out-of-hours bandwidth spikes (>4.2 GB) against established baseline traffic.
  - **Host Infection Relationship Graph:** Scopes lateral SMB propagation from Patient Zero to critical file servers and immutable backup repositories.
  - **Backup Immutability Validator:** Verifies Write-Once-Read-Many (WORM) repository protection.
- **Safe, Deterministic Query Parser:** Tokenizer-based AST parser supporting a structured subset of KQL without `eval`, `Function()`, or code injection risks.
- **Server-Side Flag Protection:** Flags (`CTF{SOC_CASE_0X_SUCCESS}`) are strictly hidden on the backend and only unlocked when all objectives and containment actions are verified.
- **Defensive Playbook Action Center:** Interactive simulated actions with confirmation dialogs, operational justifications, and permanent audit logging.
- **Progressive Hint Engine:** Reveals stepped hints while deducting small point penalties.
- **Cybersecurity Terminology Glossary:** Quick-reference Blue Team glossary covering SOC, SIEM, EDR, IOC, TTP, MITRE ATT&CK, Containment, Eradication, Recovery, RCA, and False Positives.
- **Local Persistence & Instructor Mode:** Zero external cloud dependencies. Progress persists in local JSON storage (`server/data/storage.json`). Instructors can review answer keys and execute clean environment resets.

---

## 🏗️ Architecture Overview

```
defensive-ctf/
├── client/                     # Vite + React Frontend
│   ├── src/
│   │   ├── components/         # Reusable SIEM components
│   │   │   ├── panels/         # Specialized forensic viewers (Email, Process, Network, Graph)
│   │   │   ├── Navbar.jsx      # Top SIEM command bar & status
│   │   │   ├── KqlQueryEditor  # KQL query editor with syntax helper
│   │   │   ├── LogTable.jsx    # Virtualized telemetry table with row expander
│   │   │   ├── TimelineViewer  # Chronological incident timeline
│   │   │   ├── AlertPanel.jsx  # Active SIEM detection alerts
│   │   │   ├── MitreAttack.jsx # ATT&CK mapping cards
│   │   │   └── ...
│   │   ├── pages/              # Main view routes
│   │   │   ├── DashboardPage   # Metrics, charts, and recent activity
│   │   │   ├── ChallengesPage  # Case study cards & scenario briefings
│   │   │   ├── InvestigationPage # Unified SOC Analyst Workstation
│   │   │   ├── IncidentResponse # Containment playbooks
│   │   │   ├── FlagVaultPage   # Earned CTF completion flags
│   │   │   ├── FinalReportPage # Formal IR assessment report & PDF/TXT export
│   │   │   ├── InstructorPage  # Administrative oversight & reset controls
│   │   │   └── LoginPage       # Player callsign entry
│   │   ├── context/            # React Context for lab session & score
│   │   └── services/api.js     # REST client for backend endpoints
│   └── vite.config.js          # Vite config with proxy & Tailwind v4
├── server/                     # Node.js + Express Backend
│   ├── controllers/            # Cases, queries, scoring, and report controllers
│   ├── routes/                 # Express REST endpoints
│   ├── services/
│   │   ├── kqlQueryEngine.js   # Safe deterministic KQL parser
│   │   ├── scoringEngine.js    # Scoring, hints, and server-side flag engine
│   │   ├── storageService.js   # Local atomic JSON state persistence
│   │   └── caseLoader.js       # Case definitions & event dataset loader
│   ├── data/
│   │   ├── cases/              # Scenario definitions (case1 to case4)
│   │   ├── events/             # Telemetry datasets (30 to 55+ events per case)
│   │   └── glossary.json       # Blue Team cybersecurity terminology
│   ├── test/                   # Automated API and End-to-End test suites
│   ├── app.js                  # Express middleware & static asset hosting
│   └── server.js               # Entry point (Port 5000)
├── package.json                # Root scripts for easy startup
└── README.md                   # Full documentation
```

---

## 💻 Technology Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router v7, Recharts, Lucide React icons.
- **Backend:** Node.js (v20+), Express.js 4, CORS, Dotenv.
- **Storage:** Local atomic JSON persistence (`server/data/storage.json`). Zero external databases or API keys required.
- **Testing:** Node.js native assert test suites with automated E2E challenge verification.

---

## 🔍 Case Studies (Playable Scenarios)

### Case 1: Brute-Force Attack and Account Compromise
- **Category:** Identity & Access Security | **Difficulty:** Beginner | **Points:** 100
- **Scenario:** Rapid failed logon alerts against employee `j.doe` from a Russian Tor exit node (`185.220.101.5`), followed by a successful Remote Desktop logon (LogonType 10, Event 4624) and discovery commands (`whoami`, `net user /domain`).
- **Telemetry:** Windows Event 4625/4624, Microsoft Entra ID SigninLogs, VPN authentication, Firewall connection logs, IP threat intelligence.
- **Core Objectives:** Identify affected account, external attacker IP, failed attempt count (14), successful breach timestamp, and execute account containment & IP drop rules.
- **Flag:** `CTF{SOC_CASE_01_SUCCESS}`

### Case 2: Phishing Email and Malicious Attachment
- **Category:** Email Security & EDR | **Difficulty:** Intermediate | **Points:** 150
- **Scenario:** Finance employee `m.ross` opens an overdue invoice document (`Invoice_Sept2026_Q3.docm`). The macro executes encoded PowerShell to retrieve a second-stage payload from `cdn-update-check.org` and injects a Cobalt Strike beacon into `rundll32.exe`.
- **Telemetry:** Email gateway logs, email headers (SPF softfail, DKIM none, DMARC fail), Sysmon process execution, DNS resolution, EDR memory injection alerts.
- **Special Panels:** Email Gateway Header Inspector + Process Execution Lineage Tree (`WINWORD.EXE` $\rightarrow$ `powershell.exe` $\rightarrow$ `rundll32.exe`).
- **Core Objectives:** Correlate email authentication failures, trace parent-child process relationships, identify C2 domains/IPs, isolate host `WKST-FIN-03`, and purge the malicious email.
- **Flag:** `CTF{SOC_CASE_02_SUCCESS}`

### Case 3: Data Exfiltration and Suspicious Outbound Traffic
- **Category:** Network Security & DLP | **Difficulty:** Advanced | **Points:** 200
- **Scenario:** Out-of-hours access to confidential merger files (`Project_Titan_Valuation.zip`) on an internal file share (`\\CORP-FILE01\Confidential_Mergers`) by user `r.vance` from workstation `WKST-FIN-09` (`10.0.4.15`), followed by 4.28 GB egress over TLS port 443 to `mega-cloud-storage-sync.net` (`198.51.100.99`).
- **Telemetry:** CommonSecurityLog, NetFlow records, Windows File Access Auditing (Event 4663), DLP alerts, external threat intel.
- **Special Panels:** Recharts Network Egress Volume vs Baseline Chart.
- **Core Objectives:** Identify exfiltrating workstation, correlate file access audit events with egress spikes, compute total transferred bytes (4.28 GB), isolate host, and preserve network flow evidence.
- **Flag:** `CTF{SOC_CASE_03_SUCCESS}`

### Case 4: Ransomware-like Activity and Incident Response
- **Category:** Endpoint Security & IR | **Difficulty:** Expert | **Points:** 250
- **Scenario:** Developer executes Trojan fake update `update_patch.exe` on `WKST-DEV-04`. The malware executes `vssadmin.exe delete shadows /all /quiet` to inhibit recovery, appends `.locked` to documents, drops ransom notes, and abuses compromised service account `svc_backup` to spread laterally over SMB (port 445) to `FILESRV02`. Tampering attempts against `BACKUP-SRV` are stopped by hardware WORM immutability.
- **Telemetry:** Sysmon 1/11, Windows 4688/4672/5140/5145, EDR mass-renaming alarms, backup repository logs.
- **Special Panels:** Host Infection Topology Graph + Backup Immutability Validator.
- **Core Objectives:** Identify Patient Zero, detect recovery inhibition commands, scope lateral SMB spread, disable `svc_backup`, verify backup integrity, and sequence the NIST IR recovery lifecycle.
- **Flag:** `CTF{SOC_CASE_04_SUCCESS}`

---

## 🏆 Scoring & Flag System

- **Maximum Lab Score:** 700 Points (Case 1: 100, Case 2: 150, Case 3: 200, Case 4: 250).
- **Point Awards:** Correct answers earn full objective points on first attempt.
- **Penalties & Hints:**
  - Requesting hints costs 5 to 10 points.
  - Incorrect answer submissions incur small penalty deductions (-3 pts).
  - Executing inappropriate response actions (e.g. paying ransom or isolating the domain controller) incurs substantial score penalties (-15 to -40 pts).
- **Analyst Ranking Tiers:**
  - `0 - 99 pts`: Junior SOC Apprentice
  - `100 - 249 pts`: Tier 1 Triage Analyst
  - `250 - 449 pts`: SOC Security Analyst II
  - `450 - 649 pts`: Senior Incident Handler (Tier 2)
  - `650 - 700 pts`: Principal Incident Commander (Tier 3)
- **Flag Security:** The server validates that all tasks and required containment actions are satisfied before returning the completion flag.

---

## ⚡ Safe KQL Query Engine

The simulated SIEM features an interactive query editor supporting a deterministic subset of KQL:

```kql
// Table filter
SecurityEvent

// Equality comparison
SecurityEvent | where EventID == 4625

// Inequality filter
CommonSecurityLog | where DeviceAction != "Deny"

// Substring matching
DeviceProcessEvents | where FileName contains "powershell"

// Numeric comparisons
NetFlow | where BytesSent > 1000000

// Multi-condition chaining
SecurityEvent | where EventID == 4624 and LogonType == 10

// Ordering and limiting
SecurityEvent | where EventID == 4625 | order by TimeGenerated desc | take 10
```

---

## 🛠️ Installation & Setup (Windows PowerShell)

### Prerequisites
- Node.js (v18, v20, v22, or v24)
- npm (v9+)
- Windows PowerShell 5.1 or PowerShell 7+

### Step 1: Clone or Navigate to the Workspace
```powershell
cd "d:\CTF Machine"
```

### Step 2: Install All Dependencies
```powershell
npm run install:all
```
*(This installs root, backend, and frontend packages concurrently.)*

---

## 🚀 Running the Application

### Option A: Development Mode (Concurrent)

In PowerShell Terminal 1 (Start the Backend API Server on Port 5000):
```powershell
npm run dev:server
```

In PowerShell Terminal 2 (Start the Vite React Frontend on Port 5173):
```powershell
npm run dev:client
```

Open your browser to:
👉 **`http://localhost:5173`**

*(Requests to `/api/*` are automatically proxied from Vite to the Express backend.)*

---

### Option B: Production Integrated Mode (Single Port)

Build the frontend bundle:
```powershell
cd client
npm run build
cd ..
```

Start the integrated Express server:
```powershell
npm start
```

Open your browser to:
👉 **`http://localhost:5000`**

*(The Express server serves both the REST API and the compiled React frontend.)*

---

## 🧪 Automated Testing & Verification

Run the automated backend test suite:
```powershell
npm run test:server
```

Run the full end-to-end multi-case verification test:
```powershell
node server/test/e2e_cases.test.js
```
*(Tests full multi-case question validation, point deductions, containment playbooks, flag unlocking, final report generation, and lab resets.)*

---

## 📡 REST API Documentation

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check endpoint |
| `GET` | `/api/auth/profile` | Retrieve active analyst profile, score, and rank |
| `POST` | `/api/auth/login` | Set analyst callsign and display name |
| `GET` | `/api/dashboard/stats` | Aggregated SIEM statistics, severity charts, and timeline |
| `GET` | `/api/cases` | List all 4 case studies with sanitized progress |
| `GET` | `/api/cases/:caseId` | Retrieve full case study details and objectives |
| `GET` | `/api/cases/:caseId/events` | Retrieve raw simulated telemetry events |
| `POST` | `/api/cases/:caseId/query` | Execute safe KQL query against case dataset |
| `POST` | `/api/cases/:caseId/answer` | Submit objective answer for validation & scoring |
| `POST` | `/api/cases/:caseId/hint` | Request progressive hint (deducts points) |
| `POST` | `/api/cases/:caseId/action` | Execute simulated incident response action |
| `POST` | `/api/cases/:caseId/evidence` | Save event to forensic evidence bag |
| `DELETE`| `/api/cases/:caseId/evidence` | Remove event from forensic evidence bag |
| `POST` | `/api/cases/:caseId/notes` | Save analyst investigation notes |
| `GET` | `/api/flags` | Retrieve earned completion flags from the vault |
| `GET` | `/api/report` | Generate comprehensive Incident Response Report |
| `GET` | `/api/glossary` | Retrieve Blue Team cybersecurity glossary definitions |
| `GET` | `/api/instructor/overview` | Instructor oversight, master answer keys, and progress |
| `POST` | `/api/instructor/reset-case/:id` | Reset a single case study to clean initial state |
| `POST` | `/api/instructor/reset-all` | Reset entire lab, scores, and flags |

---

## 🎓 Instructor & Evaluator Mode

Instructors can access administrative tools via the **Instructor Mode** tab or `http://localhost:5173/instructor`:
- **Answer Key Inspection:** View expected answers, acceptable string patterns, tolerance values, and rationale for all 4 cases.
- **Trainee Progress Tracking:** Inspect live scores, attempts, hint usage, and executed actions.
- **Targeted Case Reset:** Reset an individual case if a student wants to retry.
- **Full Lab Reset:** Instantly wipes progress, audit logs, and flags to reset the environment for the next cohort.

---

## 📌 Known Limitations & Future Improvements

- **Offline Telemetry Datasets:** All logs are synthetic and local to eliminate reliance on external SIEM infrastructure or paid cloud tenants.
- **Query Parser Scope:** The KQL engine implements core filtering (`where`, `==`, `!=`, `contains`, `>`, `<`, `and`, `or`, `order by`, `take`, `count`). Advanced joins (`join kind=inner`) and tabular aggregation (`summarize count() by Bin`) can be added in future iterations.
- **Multi-Tenant Classroom Integration:** Current state is designed for single-player analyst workstations; multi-seat classroom leaderboards with centralized authentication can be integrated via PostgreSQL/Redis.

---

## 📄 License

MIT License. Designed for cybersecurity education, blue team training, and SOC analyst competency assessments.
