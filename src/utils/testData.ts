import { APIRequestContext, expect } from "@playwright/test";
import { RegisterAPI } from "../api/RegisterAPI.ts";
import { UserAccountAPI } from "../api/UserAccountAPI.ts";

/** A unique email per call, so parallel tests never collide on the shared public site. */
export function uniqueEmail(prefix = "qa"): string {
    return `${prefix}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}@example.com`;
}

/** Create an account through the API (name "John Doe"). */
export async function createAccountViaApi(request: APIRequestContext, email: string, password: string) {
    const response = await new RegisterAPI(request).registerUser(
        email, password, "John Doe", "Mr", "New York", "NY", "10001", "1234567890",
        "1", "1", "2000", "John", "Doe", "ABC Corp.", "123 Main St", "Apt 1", "United States"
    );
    const data = await response.json();
    expect(data.responseCode, `createAccount failed: ${JSON.stringify(data)}`).toBe(201);
}

/** Delete an account through the API. Ignores "not found" so it is safe to use in cleanup. */
export async function deleteAccountViaApi(request: APIRequestContext, email: string, password: string) {
    await new UserAccountAPI(request).deleteUser(email, password);
}
