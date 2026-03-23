import { getRandomString } from '../../utils/randomDataUtil';
import { Attachment } from '../../dataObjects/qualifications/attachment';
import { ATTACHMENT_FILE_PATH } from '../../config/testDataPaths';

export class AttachmentData {
    static getData(): Attachment {
        return {
            filePath: ATTACHMENT_FILE_PATH,
            comment: getRandomString(15),
        };
    }
}