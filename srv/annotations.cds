using EmployeeService from './employee-service';

@odata.draft.enabled
annotate EmployeeService.Employees with @(UI: {
    LineItem       : [
        {
            $Type : 'UI.DataFieldForAction',
            Action: 'EmployeeService.EntityContainer/RunInactiveEmployeeCheck',
            Label : 'Run Inactive Check'
        },
        {
            $Type: 'UI.DataField',
            Value: firstName,
            Label: 'First Name'
        },
        {
            $Type: 'UI.DataField',
            Value: lastName,
            Label: 'Last Name'
        },
        {
            $Type: 'UI.DataField',
            Value: email,
            Label: 'Email'
        },
        {
            $Type      : 'UI.DataField',
            Value      : status,
            Criticality: criticality,
            Label      : 'Status'
        },
        {
            $Type: 'UI.DataField',
            Value: lastLoginDate,
            Label: 'Last Login Date'
        },
    ],
    SelectionFields: [
        firstName,
        email,
    ],
    Identification : [
        {
            $Type: 'UI.DataField',
            Value: firstName,
        },
        {
            $Type: 'UI.DataField',
            Value: lastName,
        },
        {
            $Type: 'UI.DataField',
            Value: email,
        },
        {
            $Type: 'UI.DataField',
            Value: lastLoginDate,
            Label: 'Last Login Date'
        },
        {
            $Type: 'UI.DataField',
            Value: status,
            Label: 'Status'
        },
    ],
    HeaderInfo     : {
        $Type         : 'UI.HeaderInfoType',
        TypeName      : 'Employee',
        TypeNamePlural: 'Employees',
        Title         : {Value: firstName},
        Description   : {Value: email}
    },
    Facets         : [
        {
            $Type : 'UI.ReferenceFacet',
            Target: '@UI.Identification',
            Label : 'General Information'
        },
        {
            $Type : 'UI.ReferenceFacet',
            Target: 'auditLogs/@UI.LineItem',
            Label : 'Audit Logs'
        },
    ],
}) {
    firstName @Common.Label: 'First Name';
    lastName  @Common.Label: 'Last Name';
    email     @Common.Label: 'Email';
};


annotate EmployeeService.AuditLogs with @(UI: {LineItem: [
    {
        $Type: 'UI.DataField',
        Value: auditNumber,
        Label: 'Audit Number'
    },
    {
        $Type: 'UI.DataField',
        Value: action,
        Label: 'Action'
    },
    {
        $Type: 'UI.DataField',
        Value: details,
        Label: 'Details'
    },
    {
        $Type: 'UI.DataField',
        Value: auditDate,
        Label: 'Audit Date'
    },
], });


annotate EmployeeService.Employees with {
    status @UI.Criticality: (case
                                 when status = 'INACTIVE'
                                      then 1
                                 else 3
                             end);
};


annotate EmployeeService.InactiveEmployees with @(UI: {LineItem: [
    {
        $Type: 'UI.DataField',
        Value: firstName,
    },
    {
        $Type: 'UI.DataField',
        Value: lastName,
    },
    {
        $Type: 'UI.DataField',
        Value: email,
    },
    {
        $Type: 'UI.DataField',
        Value: status,
    },
], }) {
    firstName @title: 'First Name';
    lastName  @title: 'Last Name';
    email     @title: 'Email';
    status    @title: 'Status'
};


// annotate EmployeeService.EmployeeStats with @(
//     UI:{
//         LineItem  : [
//             {
//                 $Type : 'UI.DataField',
//                 Value : ,
//             },
//         ],
//     }
// ){};
