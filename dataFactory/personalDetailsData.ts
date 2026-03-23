import type { PersonalDetails } from '../dataObjects/personalDetails';
import { MaritalStatus } from '../enums/maritalStatus';
import { Nationality } from '../enums/nationality';
import { getRandomString } from '../utils/randomDataUtil';

export class PersonalDetailsData {
    static getData(): PersonalDetails {
        return {
            firstName: getRandomString(5),
            middleName: getRandomString(4),
            lastName: getRandomString(6),
            otherId: String(Math.floor(Math.random() * 900000) + 100000),
            nationality: Nationality.Indian,
            maritalStatus: MaritalStatus.Married,
        };
    }
}