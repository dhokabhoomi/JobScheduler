# Employee Inactivity Monitoring System

**SAP CAP · SAP BTP · SAP HANA Cloud · Fiori Elements**

A cloud-based employee inactivity monitoring application that checks stored last-login dates, marks employees inactive after more than 90 days, and records an audit trail automatically.

Built with SAP Cloud Application Programming Model (CAP), deployed to SAP BTP Cloud Foundry, and integrated with SAP Job Scheduling Service, SAP HANA Cloud, and XSUAA authentication.

## Business problem

Manual reviews of employee inactivity are repetitive and difficult to audit. This project automates a scheduled check and makes the resulting status and audit records visible in a Fiori Elements application.

## Features

- **Scheduled monitoring:** SAP Job Scheduling Service invokes the CAP action at a configured interval.
- **90-day rule:** Employees with a stored `lastLoginDate` older than 90 UTC calendar days are marked `INACTIVE`.
- **Status visualization:** Fiori Elements shows employee details, last-login dates, and status criticality.
- **Audit history:** An `INACTIVE` audit entry is created when an eligible employee is processed; repeat sequential runs skip employees already inactive.
- **HANA-native artifacts:** A sequence and trigger generate audit numbers and populate missing audit timestamps; a stored procedure counts inactive employees.
- **Secure access:** XSUAA protects the application, with `Admin` access for manual checks and a dedicated `JobScheduler` permission for scheduled calls.
- **Automated testing:** Jest and CAP test utilities cover the inactivity boundary, recent activity, and repeat execution.

## Technology stack

| Layer | Technology |
|---|---|
| Backend | SAP CAP, Node.js, OData V4 |
| Database | SAP HANA Cloud, HDI, CDS |
| UI | SAP Fiori Elements / SAPUI5 |
| Scheduling | SAP Job Scheduling Service |
| Security | SAP XSUAA |
| Hosting | SAP BTP Cloud Foundry, MTA |
| Testing | Jest, `@cap-js/cds-test`, SQLite (local tests) |

## Application workflow

1. Job Scheduling Service sends an authenticated `POST` request to `/odata/v4/employee/RunInactiveEmployeeCheck`.
2. CAP validates the caller's authorization.
3. The service reads employee records and compares `lastLoginDate` with the 90-day cutoff.
4. Eligible employees are updated to `status = 'INACTIVE'` and `criticality = 1`.
5. CAP creates an audit record; SAP HANA's sequence and trigger populate the audit number and timestamp as applicable.
6. Fiori Elements displays the updated employee and related audit logs.

## Application screenshots

### Employee overview

![Fiori Elements employee list](docs/images/employee-list.png)

### Employee details and Audit trail

![Employee details](docs/images/employee-and-audit-details.png)

### Scheduled job configuration

![SAP Job Scheduling Service job](docs/images/job-scheduler.png)

### Successful scheduled execution

![Successful scheduler execution](docs/images/job-scheduler-run-log.png)

### Automated test results

![Jest test results](docs/images/jest-tests.png)

## Project structure

```text
app/employeemonitorui/       Fiori Elements application
db/schema.cds                Employee and audit entities
db/views.cds                 Reporting views
db/src/                      HANA sequence, trigger, procedure, synonym
srv/employee-service.cds     CAP service and action
srv/employee-service.js      Inactivity processing logic
srv/annotations.cds          Fiori UI annotations
test/employee.test.js        Automated integration tests
docs/images/                 Project screenshots
xs-security.json             XSUAA scopes and roles
mta.yaml                     MTA deployment configuration
package.json                 Dependencies and scripts
```

## Data model and database artifacts

**Employees** stores employee identity, contact information, `lastLoginDate`, `status`, and `criticality`. 
**AuditLogs** stores the related employee, action, details, `auditNumber`, and `auditDate`. Both use CAP-managed UUID and audit metadata.

| Artifact | Purpose |
|---|---|
| `AUDIT_SEQ.hdbsequence` | Generates sequential audit numbers |
| `AUDIT_TRIGGER.hdbtrigger` | Assigns an audit number and timestamp on insert when needed |
| `DUMMY.hdbsynonym` | Resolves the HANA system `DUMMY` dependency |
| `PRC_COUNT_INACTIVE_EMPLOYEES.hdbprocedure` | Counts employees already marked inactive |
| `db/views.cds` | Inactive employees, reporting, statistics, and audit summary views |

## Run locally

**Prerequisites:** A compatible Node.js/npm installation and project dependencies.

```bash
npm ci
npx cds watch
```

Local development uses SQLite and mocked authentication. HANA-native database objects are validated in the deployed HANA environment, not by SQLite tests.

## Build and deploy to SAP BTP

**Prerequisites:** Cloud Foundry CLI, MultiApps plugin, MTA build tooling, access to a target Cloud Foundry space, and provisioned services referenced in `mta.yaml` (HANA HDI, XSUAA, destination, HTML5 repository, and Job Scheduling Service).

```bash
npm ci
npm run build
npm run deploy
```

Verify the deployed applications and service bindings:

```bash
cf apps
cf services
```

Configure the Job Scheduling Service HTTP action to use `POST` against the deployed CAP backend's `/odata/v4/employee/RunInactiveEmployeeCheck` endpoint. The job must be authorized using the XSUAA `JobScheduler` scope granted to the scheduler service instance. The development setup used a recurring five-minute schedule; choose an appropriate schedule for each environment.

## Testing

Run the local automated suite:

```bash
npm test
```

**Test results: 4 passing integration tests** covering:

1. More than 90 days since last login: employee becomes inactive and receives an audit entry.
2. Exactly 90 days: employee remains active.
3. Recent last login: employee remains active.
4. Repeated sequential checks: no duplicate inactivity audit entry.

The deployed Job Scheduler was also verified returning **HTTP 200 SUCCESS**, and a test employee's status and audit log were verified through Fiori Elements. The HANA audit number was verified after deploying the trigger and sequence.

## Boundaries and future enhancements

This uses the `lastLoginDate` stored in the application database; it does not automatically collect login events from an external identity system or disable real user accounts. The current duplicate-prevention approach covers sequential runs, not simultaneous executions.

Possible Improvements:

- Integrate an authoritative login activity source.
- Add employee reactivation and recurring inactivity-cycle history.
- Strengthen concurrency controls and failure-path tests.
- Add CI checks and environment-specific deployment automation.

## Project milestone

**Functional implementation and integration testing.** This repository documents the implementation and its verified behavior; it is a project milestone rather than a production-certified release.

For review, use the project source and the setup instructions above. The source archive does not include live BTP service instances, deployed database contents, or scheduler jobs configured in a particular environment.
