import { Education } from "../../dataObjects/qualifications/education";
import { getRandomDateRangeWithSixMonthDifference, getRandomString, getRandomYear } from "../../utils/randomDataUtil";

export class EducationData {
    static getData(): Education {
        const { fromDate, toDate } = getRandomDateRangeWithSixMonthDifference();
        return {
            institute: getRandomString(8) + ' University',
            year: getRandomYear(),
            startDate: fromDate,
            endDate: toDate,
        };
    }
}