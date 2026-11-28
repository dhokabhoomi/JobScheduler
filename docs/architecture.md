# Architecture

```mermaid
flowchart TD
    subgraph Future_State ["2. Future State UI & Reporting"]
        direction TB
        E[Fiori Elements UI] -->|Queries Data| F[CAP OData Service]
        F -->|Fetches Entities| G[(SAP HANA Cloud)]
    end
    
    subgraph Automated_Job ["1. Automated Background Job"]
        direction TB
        A[SAP Job Scheduler] -->|Triggers HTTP POST| B[CAP Action]
        B -->|Invokes Logic| C["RunInactiveEmployeeCheck()"]
        C -->|Reads & Updates Records| D[(SAP HANA Cloud)]
    end

    
```