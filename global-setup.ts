import { request } from "@playwright/test";
import dotenv from "dotenv";
import { createAccountViaApi } from "./src/utils/testData.ts";
dotenv.config();

/**
 * Runs once before the suite.
 * - Fails fast with a clear message if required env vars are missing.
 * - Makes sure the shared LOGIN_EMAIL account exists (creates it if not),
 *   so the suite can run against a fresh environment or CI.
 */
export default async function globalSetup() {
    const required = ["WEBSITE_URL", "LOGIN_EMAIL", "LOGIN_PASS", "WRONG_LOGIN_EMAIL", "WRONG_LOGIN_PASS"];
    const missing = required.filter((name) => !process.env[name]);
    if (missing.length) {
        throw new Error(`Missing environment variables: ${missing.join(", ")}. Copy .env.example to .env and fill it in.`);
    }
    if (!process.env.WEBSITE_URL!.endsWith("/")) {
        throw new Error("WEBSITE_URL must end with a trailing slash, e.g. https://automationexercise.com/");
    }

    const context = await request.newContext();
    const response = await context.post(`${process.env.WEBSITE_URL}api/verifyLogin`, {
        form: { email: process.env.LOGIN_EMAIL!, password: process.env.LOGIN_PASS! },
    });
    const data = await response.json();
    if (data.responseCode === 404) {
        await createAccountViaApi(context, process.env.LOGIN_EMAIL!, process.env.LOGIN_PASS!);
        console.log(`[global-setup] Created test account ${process.env.LOGIN_EMAIL}`);
    }
    await context.dispose();
}
