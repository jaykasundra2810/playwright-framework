import type { Employee } from '../dataObjects/addEmployee';
import { getRandomPassword, getRandomString, getUniqueId } from '../utils/randomDataUtil';

export class AddEmployeeData{
    static getData(): Employee{
        return {
            firstName: getRandomString(4),
            middleName: getRandomString(5),
            lastName: getRandomString(6),
            username: getRandomString(6),
            password: getRandomPassword(7),
            employeeId: getUniqueId()
        }
    }
}