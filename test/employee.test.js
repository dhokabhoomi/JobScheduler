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

    const baseUrl = '/odata/v4/employee';

    // Create and activate an employee through Fiori draft handling
    async function createEmployee(firstName, lastLoginDate) {
        const { data: draft } = await POST(
            `${baseUrl}/Employees`,
            {
                firstName,
                lastName: 'Tester',
                email: `${firstName.toLowerCase()}@example.com`,
                lastLoginDate,
                status: 'ACTIVE',
                criticality: 3
            },
            auth
        );

        await POST(
            `${baseUrl}/Employees(ID=${draft.ID},IsActiveEntity=false)/EmployeeService.draftActivate`,
            {},
            auth
        );

        return draft.ID;
    }

    // Run the inactivity check
    async function runCheck() {
        const { data } = await POST(
            `${baseUrl}/RunInactiveEmployeeCheck`,
            {},
            auth
        );

        return data;
    }

    // Read an employee
    async function getEmployee(id) {
        const { data } = await GET(
            `${baseUrl}/Employees(ID=${id},IsActiveEntity=true)`,
            auth
        );

        return data;
    }

    // Read inactivity audit logs for an employee
    async function getAuditLogs(id) {
        const { data } = await GET(
            `${baseUrl}/AuditLogs?$filter=employee_ID eq '${id}' and action eq 'INACTIVE'`,
            auth
        );

        return data.value;
    }

    // Generate a date relative to today in UTC
    function daysAgo(days) {
        const date = new Date();

        date.setUTCHours(0, 0, 0, 0);
        date.setUTCDate(date.getUTCDate() - days);

        return date.toISOString().slice(0, 10);
    }

    // Test 1
    it('should detect employees inactive for more than 90 days', async () => {

        const id = await createEmployee(
            'InactiveTest',
            daysAgo(91)
        );

        await runCheck();

        const employee = await getEmployee(id);

        expect(employee.status).toBe('INACTIVE');
        expect(employee.criticality).toBe(1);

        const logs = await getAuditLogs(id);

        expect(logs).toHaveLength(1);
        expect(logs[0].action).toBe('INACTIVE');
    });

    // TEST 2
    it('should keep employees active at exactly 90 days', async () => {

        const id = await createEmployee(
            'BoundaryTest',
            daysAgo(90)
        );

        await runCheck();

        const employee = await getEmployee(id);

        expect(employee.status).toBe('ACTIVE');

        const logs = await getAuditLogs(id);

        expect(logs).toHaveLength(0);
    });

    // TEST 3
    it('should keep recently active employees unchanged', async () => {

        const id = await createEmployee(
            'RecentTest',
            daysAgo(10)
        );

        await runCheck();

        const employee = await getEmployee(id);

        expect(employee.status).toBe('ACTIVE');

        const logs = await getAuditLogs(id);

        expect(logs).toHaveLength(0);
    });

    // TEST 4
    it('should not create duplicate audit logs on repeated execution', async () => {

        const id = await createEmployee(
            'DuplicateTest',
            daysAgo(120)
        );

        await runCheck();
        await runCheck();

        const employee = await getEmployee(id);
        const logs = await getAuditLogs(id);

        expect(employee.status).toBe('INACTIVE');
        expect(logs).toHaveLength(1);
    });
});
