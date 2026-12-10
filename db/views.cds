namespace demo;

using {demo.Employees} from './schema';
using {demo.AuditLogs} from './schema';

view InactiveEmployees as
    select from Employees {
        ID,
        firstName,
        lastName,
        email,
        status
    }
    where
        status = 'INACTIVE';

view EmployeeStats as
    select from Employees {
        count(ID) as totalEmployees,
        sum(case
                when status = 'INACTIVE'
                     then 1
                else 0
            end)  as inactiveEmployees
    };

view InactiveEmployeeReport as
    select from Employees as E
    left join AuditLogs as A
        on A.employee.ID = E.ID
    {
        key E.ID as employeeId,
            E.firstName,
            E.lastName,
            E.email,
            E.status,
            A.action,
            A.auditDate
    }
    where
        E.status = 'INACTIVE';

view AuditSummary as
    select from AuditLogs {
        key action,
            count(ID) as total : Integer
    }
    group by
        action;
