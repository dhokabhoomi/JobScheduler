# Employee Job Scheduler - SAP CAP + SAP BTP

**Author:** Bhoomi  
**Repository:** [https://github.com/dhokabhoomi/JobScheduler](https://github.com)  
**Release:** `v1.0.0`

## Overview

Employee Job Scheduler is an SAP CAP application deployed on SAP BTP Cloud Foundry that automatically identifies inactive employees and generates tamper-evident audit records in SAP HANA Cloud using SAP Job Scheduling Service, native HANA sequences, and database triggers.

The application demonstrates:

- SAP CAP Development
- SAP HANA Cloud Integration (HDI Sequences & Triggers)
- SAP Fiori Elements UI
- Cloud Foundry Deployment
- Multi-Target Application (MTA) Deployment
- SAP Job Scheduling Service
- Automated Background Processing & Audit Logging
- Automated Integration Testing (Jest + CAP)

---

## Architecture

```text
SAP Job Scheduler
        ↓
HTTP POST Job (/odata/v4/employee/RunInactiveEmployeeCheck)
        ↓
CAP Action: RunInactiveEmployeeCheck()
        ↓
SAP HANA Cloud (AuditLogs)
        ↓
AUDIT_TRIGGER + AUDIT_SEQ (Auto-populates auditNumber & auditDate)
```

---

## Business Use Case

Organizations often need automated monitoring processes to maintain security and compliance.

This application:

1. Checks employee activity periodically.
2. Identifies employees inactive for more than 90 days without creating duplicate audit entries.
3. Generates audit records automatically with database-enforced sequence numbers and timestamps.
4. Runs without manual user intervention.

---

## Technologies Used

- SAP CAP (Cloud Application Programming Model)
- SAP HANA Cloud (HDI Artifacts: `.hdbsequence`, `.hdbtrigger`, `.hdbsynonym`)
- SAP Fiori Elements
- SAP BTP Cloud Foundry
- SAP Job Scheduling Service
- Node.js & Jest (`cds.test`)
- OData V4
- MTA (Multi-Target Application)

---

## Project Structure

```text
employee-job-scheduler
│
├── app
│   └── ...                         # SAP Fiori Elements UI configuration
├── db
│   ├── schema.cds                  # Core CDS data model (Employees, AuditLogs)
│   ├── data                        # Initial CSV seed data
│   └── src
│       ├── .hdiconfig              # HDI artifact mappings
│       ├── AUDIT_SEQ.hdbsequence   # Native HANA sequence for auditNumber
│       ├── AUDIT_TRIGGER.hdbtrigger # Native HANA trigger for ID & timestamp
│       └── DUMMY.hdbsynonym        # HANA synonym definitions
├── srv
│   ├── employee-service.cds        # OData V4 service & action definitions
│   ├── employee-service.js         # Custom handlers & inactivity logic
│   └── annotations.cds             # Fiori Elements UI LineItem annotations
├── test
│   └── employee.test.js            # Automated Jest integration tests
├── mta.yaml
├── package.json
└── README.md
```

---

## Data Model

### Employees

Stores employee details.

| Field | Description |
|---------|---------|
| ID | Employee Identifier |
| firstName | First Name |
| lastName | Last Name |
| email | Employee Email |
| lastLoginDate | Last Login Date |
| isActive | Employee Status |

### AuditLogs

Stores audit trail information populated by the background job and native HANA trigger.

| Field | Description |
|---------|---------|
| ID | Audit UUID |
| auditNumber | Auto-incremented unique sequence number (`AUDIT_SEQ`) |
| entityName | Entity Name |
| entityId | Entity Identifier |
| action | Performed Action (`INACTIVE`) |
| auditDate | Auto-populated timestamp (`AUDIT_TRIGGER`) |
| details | Audit Details |

---

## Service Definition

### Action

```cds
action RunInactiveEmployeeCheck() returns String;
```

The action:

- Reads all employees
- Calculates inactivity period against `lastLoginDate`
- Identifies employees inactive for 90+ days
- Creates audit records (avoiding duplicate `INACTIVE` logs)
- Triggers `AUDIT_TRIGGER` in HANA to assign `auditNumber` and `auditDate`
- Returns an execution summary

---

## Scheduler & Database Logic

```text
Read Employees
      ↓
Compare Last Login Date
      ↓
Older Than 90 Days? ──▶ Yes ──▶ Insert into AuditLogs
                                        ↓
                                 AUDIT_TRIGGER fires
                                        ↓
                          Assigns AUDIT_SEQ & auditDate
```

---

## Local Setup & Automated Testing

1. **Clone the repository and install dependencies:**
   ```bash
   git clone https://github.com/dhokabhoomi/JobScheduler.git
   cd employee-job-scheduler
   npm install
   ```

2. **Run automated integration tests:**
   ```bash
   npm test
   ```

3. **Start local development server:**
   ```bash
   cds watch
   ```

---

## Deployment Steps

### Enable HANA & MTA

```bash
cds add hana
cds add mta
```

### Build MTAR

```bash
npm run build
```

### Deploy to Cloud Foundry

```bash
npm run deploy
```

---

## SAP Job Scheduling Service

### Job Configuration

**Job Name**

```text
InactiveEmployeeCheck
```

**HTTP Method**

```text
POST
```

**Endpoint**

```text
/odata/v4/employee/RunInactiveEmployeeCheck
```

*(Note: Because `RunInactiveEmployeeCheck` is an OData V4 `action`, it must be invoked via HTTP `POST` rather than a browser `GET` request).*

### Schedule

Configured to execute automatically at fixed intervals.

---

## Validation

Verified successful end-to-end execution through:

### Cloud Foundry Logs

```text
=== JOB EXECUTED ===
```

### Scheduler Headers

```text
x_sap_job_id
x_sap_job_run_id
x_sap_job_schedule_id
```

### Fiori Elements Audit Logs Verification

- **Audit Number:** `1000` or higher (generated by `AUDIT_SEQ`)
- **Action:** `INACTIVE`
- **Audit Date:** Automatically populated by `AUDIT_TRIGGER`
- **Details:** `Employee inactive for more than 90 days`

---

## Learning Outcomes

Through this project I learned:

- SAP CAP Service Development & CDS Modeling
- OData V4 Actions & Fiori Elements UI Annotations
- Native SAP HANA Cloud HDI Artifacts (Sequences & Triggers)
- MTA & Cloud Foundry Deployment
- SAP Job Scheduling Service & Background Job Automation
- Automated Testing with Jest & `cds.test`
- Production Troubleshooting & Service Binding
