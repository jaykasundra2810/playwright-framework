import * as fs from 'fs';
import type { UserType } from '../enums/userType';
import { USERS_JSON_PATH } from '../config/testDataPaths';

export class JsonHelper {

    private static filePath = USERS_JSON_PATH;

    static getUserDetails(userType: UserType): { username: string; password: string } | undefined {
      const usersData = JSON.parse(fs.readFileSync(this.filePath, 'utf-8'));
      const user = usersData[userType];  // e.g. usersData['validUser'] or usersData['invalidUser']
      return user ? { username: user.username, password: user.password } : undefined;
    }
}