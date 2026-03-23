import { Skills } from "../../dataObjects/qualifications/skills";
import { getRandomString, getRandomYears } from "../../utils/randomDataUtil";

export class SkillsData {
    static getData(): Skills {
        return {
            yearsOfExperience: getRandomYears(),
            comments: getRandomString(15),
        };
    }
}