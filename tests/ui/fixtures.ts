import { test as base, expect } from '@playwright/test';

/**
 * Shared UI test fixture.
 * Blocks ad and tracking requests on every page. The demo site shows Google ads,
 * including full-screen "vignette" interstitials, which cover the page, hijack
 * navigation and make the tests flaky.
 */
const AD_HOSTS = /googlesyndication|doubleclick|googleadservices|adservice\.google|fundingchoicesmessages|google-analytics|googletagmanager|adtrafficquality/;

export const test = base.extend<{ blockAds: void }>({
    blockAds: [async ({ context }, use) => {
        await context.route(AD_HOSTS, (route) => route.abort());
        await use();
    }, { auto: true }],
});

export { expect };
export default test;
