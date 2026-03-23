import { EmployeeStatus } from "../enums/employeeStatus";
import { UserRole } from "../enums/userRole";

export interface SystemUser {
    userRole: UserRole;
    username: string;
    status: EmployeeStatus;
    employeeName?: string; 
    password: string;
}