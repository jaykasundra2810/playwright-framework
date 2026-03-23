import type { Candidate } from '../dataObjects/candidate';
import { getRandomString } from '../utils/randomDataUtil';

export class CandidateData {
    static getData(): Candidate {
        const firstName = getRandomString(6);
        const lastName = getRandomString(6);
        return {
            firstName,
            middleName: getRandomString(4),
            lastName,
            email: `${firstName}.${lastName}@test${getRandomString(4)}.com`,
            contactNumber: `+1${Math.floor(1000000000 + Math.random() * 9000000000)}`,
        };
    }
}
