# AutomationExercise QA Suite

End-to-end UI and API test automation for [automationexercise.com](https://automationexercise.com), built with [Playwright](https://playwright.dev) and TypeScript using the Page Object Model.

The suite has **40 tests in 23 spec files**: UI scenarios from the site's own *Test Cases* page, plus checks for the endpoints on its *API list*.

## Tech stack

- **Playwright Test** `^1.61` (Chromium project)
- **TypeScript**
- **dotenv** for environment configuration
- **GitHub Actions** for CI

## Project structure

```
.
├── .github/workflows/playwright.yml   # CI pipeline
├── playwright.config.ts               # Playwright configuration
├── src/
│   ├── utils/testData.ts              # Unique emails + create/delete accounts via API
│   ├── api/                           # API client classes (one per resource)
│   │   ├── BrandsAPI.ts
│   │   ├── LoginAPI.ts
│   │   ├── ProductListApi.ts
│   │   ├── RegisterAPI.ts
│   │   ├── SearchAPI.ts
│   │   └── UserAccountAPI.ts
│   └── pages/                         # Page Objects (locators + actions + assertions)
│       ├── LoginPage.ts, RegisterPage.ts, AddToCartPage.ts, PlaceOrderPage.ts, ...
├── global-setup.ts                    # Checks env vars, creates the shared login account if missing
├── .env.example                       # Template for .env
├── tests/
│   ├── api/                           # API specs
│   ├── ui/                            # UI specs
│   │   └── fixtures.ts                # Shared `test` that blocks ads on every page
│   └── fixtures/upload.txt            # File attached in the Contact Us test
└── downloads/                         # Invoices saved by the Download Invoice test
```

### Design

- **Page objects** (`src/pages`) take a Playwright `Page`, define locators in the constructor and expose `goto()`, actions such as `loginUser()` and `addToCart()`, and assertion helpers named `ensure*` / `verify*`.
- **API clients** (`src/api`) take an `APIRequestContext` and wrap one endpoint method each, returning the raw `APIResponse` so the spec makes the assertions.
- Specs build these objects and chain the steps. They read the base URL and credentials from environment variables.
- UI specs import `test` from `tests/ui/fixtures.ts` instead of `@playwright/test`. The fixture blocks Google ad requests, because the site's full-screen ads hijack navigation and make tests flaky.
- Tests that create or delete accounts use `uniqueEmail()` and the API helpers in `src/utils/testData.ts`, so they don't collide when run in parallel.

## Test coverage

### UI tests (`tests/ui`)

| Spec | Scenarios |
|---|---|
| `RegisterUser.spec.ts` | Register with a new email (then delete the account); register with an existing email |
| `LoginUser.spec.ts` | Login with valid credentials; login with invalid credentials; logout |
| `ContactUs.spec.ts` | Submit the Contact Us form with a file upload |
| `TestCases.spec.ts` | Go to the Test Cases page |
| `Products.spec.ts` | Product detail page; product search |
| `SearchProducts.spec.ts` | Search a product, add it to the cart, and check the cart after login |
| `Subscription.spec.ts` | Subscribe from the home page footer; subscribe from the cart page |
| `AddToCart.spec.ts` | Add products to the cart; check the product quantity in the cart |
| `RemoveFromCart.spec.ts` | Remove a product from the cart |
| `Category.spec.ts` | Browse Women and Men categories from the sidebar |
| `Brands.spec.ts` | View brand product pages |
| `PlaceOrder.spec.ts` | Register while checking out; register before checkout; login before checkout |
| `AddressDetails.spec.ts` | Check that the delivery and billing addresses match the registration data |
| `DownlaodInvoice.spec.ts` | Place an order and download the invoice |
| `ReviewProduct.spec.ts` | Submit a product review |
| `RecommendedItems.spec.ts` | Add a recommended item to the cart |
| `ScrollUpDown.spec.ts` | Scroll up with the arrow button; scroll up without it |

### API tests (`tests/api`)

| # | Endpoint | Method | Expected |
|---|---|---|---|
| 1 | `/api/productsList` | GET | 200, list of products |
| 2 | `/api/productsList` | POST | 405, method not supported |
| 3 | `/api/brandsList` | GET | 200, list of brands |
| 4 | `/api/brandsList` | PUT | 405, method not supported |
| 5 | `/api/searchProduct` | POST `search_product` | 200, matching products |
| 6 | `/api/searchProduct` | POST (no param) | 400, missing parameter |
| 7 | `/api/verifyLogin` | POST valid credentials | 200, `User exists!` |
| 8 | `/api/verifyLogin` | POST (no email) | 400, missing parameter |
| 9 | `/api/verifyLogin` | DELETE | 405, method not supported |
| 10 | `/api/verifyLogin` | POST invalid credentials | 404, `User not found!` |
| 11 | `/api/createAccount` | POST | 201, `User created!` |
| 12 | `/api/deleteAccount` | DELETE | 200, `Account deleted!` |
| 13 | `/api/updateAccount` | PUT | 200, `User updated!` |
| 14 | `/api/getUserDetailByEmail` | GET | 200, user details |

> The site always returns HTTP `200`. The real status is in the `responseCode` field of the JSON body, so the tests check both.

## Getting started

### Prerequisites

- Node.js (LTS)
- npm

### Install

```bash
npm ci
npx playwright install --with-deps chromium
```

### Configure environment

```bash
cp .env.example .env
```

Then edit `.env`. It is git-ignored.

```dotenv
# Base URL. Keep the trailing slash.
WEBSITE_URL=https://automationexercise.com/

# Shared test account. Created automatically if it does not exist.
LOGIN_EMAIL=your.test.account@example.com
LOGIN_PASS=change-me

# Credentials that must fail to log in
WRONG_LOGIN_EMAIL=nobody@example.com
WRONG_LOGIN_PASS=wrongpass123

# Optional: file attached in the Contact Us form (defaults to tests/fixtures/upload.txt)
# FilePath=/absolute/path/to/file.txt
```

Before the tests run, `global-setup.ts`:
- stops with a clear error if a required variable is missing or `WEBSITE_URL` has no trailing slash
- creates the `LOGIN_EMAIL` account (named "John Doe") through the API if it doesn't exist yet. Any email and password you pick will work.

## Running tests

```bash
# npm scripts
npm test                 # everything
npm run test:ui          # UI only
npm run test:api         # API only
npm run report           # open the last HTML report
npm run install:browsers # install Chromium

# Run everything
npx playwright test

# Only UI or only API tests
npx playwright test tests/ui
npx playwright test tests/api

# A single file or a single test by title
npx playwright test tests/ui/LoginUser.spec.ts
npx playwright test -g "Login with valid credentials"

# Headed / debug / UI mode
npx playwright test --headed
npx playwright test --debug
npx playwright test --ui

# Open the last HTML report
npx playwright show-report
```

### Configuration highlights (`playwright.config.ts`)

- Test timeout: **90 s**
- **2 workers** and **1 retry** locally; **1 worker** and **2 retries** on CI. The site rate-limits heavy traffic with a "heavy load (queue full)" page, so keep concurrency low.
- `.env` is loaded in the config; `global-setup.ts` runs once before the suite
- Reporter: **HTML** (`playwright-report/`)
- Trace: collected **on first retry**
- Browser: **Chromium** (Desktop Chrome). Firefox, WebKit and mobile projects are present but commented out.

## Continuous integration

`.github/workflows/playwright.yml` runs on every push and pull request to `main` or `master`. It:

1. Installs dependencies with `npm ci`
2. Installs the Playwright browsers
3. Runs `npx playwright test`
4. Uploads `playwright-report/` as a build artifact, kept for 30 days

The workflow sets `WEBSITE_URL` and the wrong-login values itself. Add two **repository secrets**, `LOGIN_EMAIL` and `LOGIN_PASS`. The account is created on the first run if it doesn't exist.

## Test data notes

- The shared `LOGIN_EMAIL` account is only used to log in, update and read. No test deletes it.
- Every test that registers or deletes a user makes its own account with a unique email, either through the UI or with `createAccountViaApi()`, and deletes it at the end. You don't need to create any accounts by hand.
- The User Account API tests run in serial mode, because Get User Details checks the name that Update User sets.
- Some UI tests still use fixed `waitForTimeout` pauses because the site loads slowly.
