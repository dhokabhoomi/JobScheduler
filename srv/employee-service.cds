using demo from '../db/schema';

service EmployeeService {

    @cds.redirection.target
    entity Employees              as projection on demo.Employees;

    // @(requires: 'Admin')
    entity AuditLogs              as projection on demo.AuditLogs;

    entity InactiveEmployees      as projection on demo.InactiveEmployees;

    entity InactiveEmployeeReport as projection on demo.InactiveEmployeeReport;

    // entity EmployeeStats     as projection on demo.EmployeeStats;

    // entity EmployeeSummary   as projection on demo.EmployeeSummary;

    @(requires: 'Admin')
    action RunInactiveEmployeeCheck() returns String;

}
