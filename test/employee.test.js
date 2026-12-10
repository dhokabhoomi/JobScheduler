import cds from '@sap/cds';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

cds.env.requires.auth = {
    kind: 'mocked',
    users: {
        tester: {
            password: '',
            roles: ['admin', 'JobScheduler', 'authenticated-user']
        }
    }
};

describe('Employee Inactivity Monitoring Service', () => {
    const { POST, GET } = cds.test(path.join(__dirname, '..'));
    const auth = { auth: { username: 'tester', password: '' } };

    it('should detect employees inactive for more than 90 days and create an audit log', async () => {
        // 1. Create a draft employee with lastLoginDate older than 90 days
        const { data: draft } = await POST('/odata/v4/employee/Employees', {
            firstName: 'Jest',
            lastName: 'Tester',
            email: 'jest.tester@example.com',
            lastLoginDate: '2025-01-01',
            status: 'ACTIVE',
            criticality: 3
        }, auth);

        // 2. Activate the Fiori draft so it becomes an active entity
        await POST(`/odata/v4/employee/Employees(ID=${draft.ID},IsActiveEntity=false)/EmployeeService.draftActivate`, {}, auth);

        // 3. Trigger your CAP inactivity check action
        const { data: result } = await POST('/odata/v4/employee/RunInactiveEmployeeCheck', {}, auth);
        expect(result.value).toBeDefined();

        // 4. Verify an INACTIVE audit log entry was created for Jest
        const { data: logs } = await GET(`/odata/v4/employee/AuditLogs?$filter=contains(details,'Jest')`, auth);
        expect(logs.value.length).toBeGreaterThan(0);
        expect(logs.value[0].action).toBe('INACTIVE');
    });
});
