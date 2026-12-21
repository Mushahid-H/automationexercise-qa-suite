import {test,expect} from '@playwright/test';
import {UserAccountAPI} from '../../src/api/UserAccountAPI.ts';
import dotenv from 'dotenv';
import {uniqueEmail, createAccountViaApi} from '../../src/utils/testData.ts';
dotenv.config();

test.describe('User Account APIs', () => {
    // Update must run before Get User Details, which checks the name Update sets.
    test.describe.configure({ mode: 'serial' });

    test('Delete User account',async ({request}) => {
        // Creates its own account so it doesn't depend on the Register test running first.
        const email = uniqueEmail('api.delete');
        await createAccountViaApi(request, email, 'test1234');
        const deleteUserAPI = new UserAccountAPI(request);
        const response = await deleteUserAPI.deleteUser(email,'test1234');
        expect(response.status()).toBe(200);
        const data=await response.json();
        expect(data.responseCode).toBe(200);
        expect(data.message).toBe('Account deleted!');
    });
    test('Update User account',async ({request}) => {
        const updateUserAPI = new UserAccountAPI(request);
        const response = await updateUserAPI.updateUser(process.env.LOGIN_EMAIL!,process.env.LOGIN_PASS!,'John Doe','Mr.','New York','NY','10001','123-456-7890','1','1','2000','John','Doe','ABC Corp.','123 Main St','Apt 1','England');
        expect(response.status()).toBe(200);
        const data=await response.json();
        expect(data.responseCode).toBe(200);
        expect(data.message).toBe('User updated!');

    });
    test('Get User Details',async ({request}) => {
        const getUserDetailsAPI = new UserAccountAPI(request);
        const response = await getUserDetailsAPI.getUserDetails(process.env.LOGIN_EMAIL!);
        expect(response.status()).toBe(200);
        const data=await response.json();
        expect(data.responseCode).toBe(200);
        expect(data.user.email).toBe(process.env.LOGIN_EMAIL!);
        expect(data.user.name).toBe('John Doe');
    });
})