namespace demo;

using {demo.Employees} from './schema';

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
        sum(
            case
                when status = 'INACTIVE'
                then 1
                else 0
            end
        ) as inactiveEmployees
    };
