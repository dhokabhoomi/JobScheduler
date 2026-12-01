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
        status = 'INACTIVE'
