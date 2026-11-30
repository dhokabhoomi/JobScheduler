using EmployeeService from './employee-service';

annotate EmployeeService.Employees with @(UI: {
    LineItem       : [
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
            $Type: 'UI.DataField',
            Value: isActive,
            Label: 'Active?'
        },
    ],
    SelectionFields: [
        firstName,
        email,
        isActive,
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
    ],
    HeaderInfo     : {
        $Type         : 'UI.HeaderInfoType',
        TypeName      : 'Employee',
        TypeNamePlural: 'Employees',
        Title         : {Value: firstName},
        Description   : {Value: email}
    },
}) {
    firstName @Common.Label: 'First Name';
    lastName  @Common.Label: 'Last Name';
    email     @Common.Label: 'Email';
};
