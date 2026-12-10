sap.ui.define([
    "sap/fe/test/JourneyRunner",
	"demo/ui/employeemonitorui/test/integration/pages/EmployeesList.gen",
	"demo/ui/employeemonitorui/test/integration/pages/EmployeesObjectPage.gen"
], function (JourneyRunner, EmployeesListGenerated, EmployeesObjectPageGenerated) {
    'use strict';

    const runner = new JourneyRunner({
        launchUrl: sap.ui.require.toUrl('demo/ui/employeemonitorui') + '/test/flp.html#app-preview',
        pages: {
			onTheEmployeesListGenerated: EmployeesListGenerated,
			onTheEmployeesObjectPageGenerated: EmployeesObjectPageGenerated
        },
        async: true
    });

    return runner;
});

