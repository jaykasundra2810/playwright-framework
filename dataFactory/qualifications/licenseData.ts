import { License } from "../../dataObjects/qualifications/license";
import { getRandomDateRangeWithSixMonthDifference, getRandomString } from "../../utils/randomDataUtil";

export class LicenseData {
    static getData(): License {
        const { fromDate, toDate } = getRandomDateRangeWithSixMonthDifference();
        return {
            licenseNumber: getRandomString(8),
            issuedDate: fromDate,
            expiryDate: toDate,
        };
    }
}