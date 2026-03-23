import type { SystemUser } from '../dataObjects/systemUser';
import { getRandomPassword, getUniqueUsername } from '../utils/randomDataUtil';
import { UserRole } from '../enums/userRole';
import { EmployeeStatus } from '../enums/employeeStatus';

export class SystemUserData {
    static getData(): SystemUser {
        return {
            userRole: UserRole.Admin,
            username: getUniqueUsername(),
            status: EmployeeStatus.Enabled,
            password: getRandomPassword(8),
        };
    }
}