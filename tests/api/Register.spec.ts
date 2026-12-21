import {test, expect} from '@playwright/test';
import {RegisterAPI} from '../../src/api/RegisterAPI.ts';
import {uniqueEmail, deleteAccountViaApi} from '../../src/utils/testData.ts';

test.describe('Register Api', () => {
    const email = uniqueEmail('api.register');
    const password = 'test1234';

    test.afterAll(async ({request}) => {
        await deleteAccountViaApi(request, email, password);
    });

    test('Register with valid credentials', async ({request}) => {
        const registerAPI = new RegisterAPI(request);
        const response = await registerAPI.registerUser(
            email,
            password,
            'John Doe',
            'Mr.',
            'New York',
            'NY',
            '10001',
            '123-456-7890',
            '1',
            '1',
            '2000',
            'John',
            'Doe',
            'ABC Corp.',
            '123 Main St',
            'Apt 1',
            'USA'
        );
        expect(response.status()).toBe(200);
        const data = await response.json();
        expect(data.responseCode).toBe(201);
        expect(data.message).toBe('User created!');
    });
});
