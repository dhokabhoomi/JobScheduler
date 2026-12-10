namespace demo;

using {cuid, managed} from '@sap/cds/common';

entity Employees : cuid, managed {
    firstName     : String(50);
    lastName      : String(50);
    email         : String(120);
    lastLoginDate : Date;
    isActive      : Boolean default true;
    auditLogs     : Composition of many AuditLogs
                        on auditLogs.employee = $self;
    status        : String(20) default 'ACTIVE';
    criticality   : Integer default 3;
}

entity AuditLogs : cuid, managed {
    auditNumber : String(20);
    employee    : Association to Employees;
    action      : String(30);
    details     : String(500);
    auditDate   : Timestamp;
}
