import type { LoginCredentials } from '../dataObjects/login';
import { JsonHelper } from '../utils/jsonHelper';
import { UserType } from '../enums/userType';

export class LoginData{
    static getData(userType: UserType): LoginCredentials{
        const userCredentials = JsonHelper.getUserDetails(userType);
        return{
            username: userCredentials!.username,
            password: userCredentials!.password
        };
    }
}


