import test from "./fixtures";
import {LoginPage} from "../../src/pages/LoginPage";
import dotenv from 'dotenv';
import { uniqueEmail, createAccountViaApi } from "../../src/utils/testData";
dotenv.config();

test.describe("Login User", () => {
    test("Login User with correct email and password", async ({ page, request }) => {
        // This test deletes the account it logs in with, so it uses its own throwaway account
        // instead of the shared LOGIN_EMAIL one.
        const email = uniqueEmail("login");
        const password = "Pass1234!";
        await createAccountViaApi(request, email, password);
        const loginPage = new LoginPage(page);
        await loginPage.goto();
        await loginPage.ensureHomePage();
        await page.waitForTimeout(5000);
        await loginPage.loginBtn.click();
        await page.waitForTimeout(5000)
        await loginPage.loginUser(email, password);
        await loginPage.ensureUserLoggedIn();
        await loginPage.deleteUser();
        await loginPage.ensureAccountDeleted();
    });
    test('Login user with incorrect email and passwor',async ({page}) => {
        const loginPage = new LoginPage(page);
        await loginPage.goto();
        await loginPage.ensureHomePage();
        await page.waitForTimeout(5000);
        await loginPage.loginBtn.click();
        await page.waitForTimeout(5000)
        await loginPage.loginUser(process.env.WRONG_LOGIN_EMAIL!,process.env.WRONG_LOGIN_PASS!);
        await loginPage.ensureErrorMsg();
    });
    test('Logout user',async ({page}) => {
        const loginPage = new LoginPage(page);
        await loginPage.goto();
        await loginPage.ensureHomePage();
        await page.waitForTimeout(5000);
        await loginPage.loginBtn.click();
        await page.waitForTimeout(5000)
        await loginPage.loginUser(process.env.LOGIN_EMAIL!,process.env.LOGIN_PASS!);
        await loginPage.ensureUserLoggedIn();
        await loginPage.logoutuser();
    });

});