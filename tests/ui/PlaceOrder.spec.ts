import test from './fixtures';
import { AddToCartPage, } from '../../src/pages/AddToCartPage';
import {PlaceOrderPage} from '../../src/pages/PlaceOrderPage';
import {LoginPage} from '../../src/pages/LoginPage'
import { uniqueEmail, createAccountViaApi } from '../../src/utils/testData';
test.describe('Place Order Functionality', () => {
    test('Register While Checkout', async ({ page }) => {
        const addToCartPage = new AddToCartPage(page);
        const placeOrder = new PlaceOrderPage(page);
        await addToCartPage.goto();
        await addToCartPage.ensureHomePage();
        // await addToCartPage.addToCart();
        await placeOrder.addProductToCart();
        await placeOrder.ProceedToCheckout();
        await placeOrder.clickRegisterLoginFromCheckout();
        await placeOrder.register();
        await placeOrder.placeOrder();
        await placeOrder.deleteAccount();
    });
    test('Register before checkout', async ({page}) => {
        const addToCartPage = new AddToCartPage(page);
        const placeOrder = new PlaceOrderPage(page);
        await addToCartPage.goto();
        await addToCartPage.ensureHomePage();
        await placeOrder.clickLogin();
        await placeOrder.register();
        await placeOrder.addProductToCart();
        await placeOrder.placeOrder();
        await placeOrder.deleteAccount();
    });
    test('Login before checkout',async ({page, request})=>{
        const email = uniqueEmail('checkout');
        const password = 'Pass1234!';
        await createAccountViaApi(request, email, password);
        const addToCartPage = new AddToCartPage(page);
        const placeOrder = new PlaceOrderPage(page);
        const loginPage=new LoginPage(page);
        await addToCartPage.goto();
        await addToCartPage.ensureHomePage();
        await placeOrder.clickLogin();
        await loginPage.loginUser(email, password);
        await loginPage.ensureUserLoggedIn();
        await placeOrder.addProductToCart();
        await placeOrder.placeOrder();
        await placeOrder.deleteAccount();

    })

});

