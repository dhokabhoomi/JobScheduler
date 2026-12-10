import cds from '@sap/cds';

export default cds.service.impl(async function () {

    const { Employees, AuditLogs } = this.entities;
    const LOG = cds.log('employee-monitoring');

    this.on('RunInactiveEmployeeCheck', async req => {

        // Allow only administrators and authorized schedulers
        if (
            !req.user.is('Admin') &&
            !req.user.is('JobScheduler')
        ) {
            return req.reject(
                403,
                'Only administrators or authorized schedulers can run inactivity checks'
            );
        }

        // CAP-managed request transaction
        const tx = cds.tx(req);

        try {
            LOG.info('Employee inactivity check started');

            const employees = await tx.run(SELECT.from(Employees));

            // Calculate the cutoff using UTC calender dates
            const cutoffDate = new Date();
            cutoffDate.setUTCDate(cutoffDate.getUTCDate() - 90);

            const cutoff = cutoffDate.toISOString().slice(0, 10);

            let processedCount = 0;
            let auditCount = 0;

            for (const employee of employees) {

                // Skip employees without a last login date
                if (!employee.lastLoginDate) {
                    continue;
                }

                // Skip employees already marked inactive
                if (employee.status === 'INACTIVE') {
                    continue;
                }

                // Process employees inactive for more than 90 days 
                if (String(employee.lastLoginDate).slice(0, 10) < cutoff) {
                    
                    LOG.info(`Processing employee ID: ${employee.ID}`);

                    await tx.run(
                        UPDATE(Employees)
                            .set({
                                status: 'INACTIVE',
                                criticality: 1
                            })
                            .where({ ID: employee.ID })
                    );

                    // Check whether an audit entry already exists
                    const existingAudit = await tx.run(
                        SELECT.one.from(AuditLogs).where({
                            employee_ID: employee.ID,
                            action: 'INACTIVE'
                        })
                    );

                    // Create audit log only if one doesn't exist
                    if (!existingAudit) {
                        await tx.run(
                            INSERT.into(AuditLogs).entries({
                                employee_ID: employee.ID,
                                action: 'INACTIVE',
                                details: `${employee.firstName} ${employee.lastName} inactive for more than 90 days`
                            })
                        );
                        auditCount++;
                    }

                    processedCount++;
                }
            }

            LOG.info(`Inactivity check completed. Employees processed: ${processedCount}, Audit records created: ${auditCount}`);

            req.info(`${processedCount} inactive employees processed`);

            return `${processedCount} inactive employees processed`;

        } catch (error) {

            LOG.error('Employee inactivity check failed', error);

            return req.reject(
                500,
                `Failed to process inactive employees`
            );
        }

    });

});