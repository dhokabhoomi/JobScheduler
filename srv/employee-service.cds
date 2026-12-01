using demo from '../db/schema';

service EmployeeService {

    @cds.redirection.target
    entity Employees         as projection on demo.Employees;

    // @(requires: 'Admin')
    entity AuditLogs         as projection on demo.AuditLogs;

    entity InactiveEmployees as projection on demo.InactiveEmployees;

    action RunInactiveEmployeeCheck() returns String;

}
