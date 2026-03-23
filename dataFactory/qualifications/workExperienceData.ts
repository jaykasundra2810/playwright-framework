import { WorkExperience } from '../../dataObjects/qualifications/workExperience';
import { getRandomDateRangeWithSixMonthDifference, getRandomString } from '../../utils/randomDataUtil';

export class WorkExperienceData {
    static getData(): WorkExperience {
        const { fromDate, toDate } = getRandomDateRangeWithSixMonthDifference();
        return {
            company: getRandomString(6) + ' Corp',
            jobTitle: getRandomString(5) + ' Engineer',
            fromDate,
            toDate,
            comment: getRandomString(20),
        };
    }
}