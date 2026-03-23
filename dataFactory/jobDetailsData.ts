import { JobDetails } from '../dataObjects/jobDetails';
import { getRandomDate } from '../utils/randomDataUtil';

export class JobDetailsData {
    static getData(): JobDetails {
        return {
            joinDate: getRandomDate(),
        };
    }
}