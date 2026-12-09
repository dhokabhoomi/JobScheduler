import cds from '@sap/cds';

export default cds.service.impl(async function () {

    const { Employees, AuditLogs } = this.entities;
    this.on('RunInactiveEmployeeCheck', async req => {

        if (
            !req.user.is('Admin') &&
            !req.user.is('JobScheduler')
        ) {
            return req.reject(
                403,
                'Only administrators or authorized schedulers can run inactivity checks'
            );
        }

        const tx = cds.tx(req);

        console.log('=== JOB EXECUTED ===', new Date().toISOString());

        try {
            const employees = await tx.read(Employees);

            const cutoffDate = new Date();
            cutoffDate.setDate(cutoffDate.getDate() - 90);

            let count = 0;

            for (const employee of employees) {
                if (
                    employee.lastLoginDate &&
                    new Date(employee.lastLoginDate) < cutoffDate
                ) {

                    console.log("Processing:", employee.firstName);
                    await tx.update(Employees).set({
                        status: 'INACTIVE',
                        criticality: 1
                    }).where({
                        ID: employee.ID
                    });
                    console.log("Updated:", employee.firstName);

                    const existingAudit = await tx.read(AuditLogs).where({
                        employee_ID: employee.ID,
                        action: 'INACTIVE'
                    });

                    if (existingAudit.length > 0) {
                        continue
                    }

                    await tx.create(AuditLogs).entries({
                        employee_ID: employee.ID,
                        action: 'INACTIVE',
                        details: `${employee.firstName} ${employee.lastName} inactive for more than 90 days`,
                        auditDate: new Date()
                    })

                    count++;
                }
            }
            await tx.commit();
            // return `${count} inactive employees processed`;
            req.info(`${count} inactive employees processed`);
            return `${count} inactive employees processed`;
        } catch (error) {
            await tx.rollback();
            req.error(500, `Failed to process inactive employees: ${error.message}`);
        }
    })
})