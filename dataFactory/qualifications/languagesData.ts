import { Languages } from "../../dataObjects/qualifications/languages";
import { getRandomString } from "../../utils/randomDataUtil";

export class LanguagesData {
    static getData(): Languages {
        return {
            comments: getRandomString(15),
        };
    }
}