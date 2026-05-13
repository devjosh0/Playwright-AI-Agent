const { chromium } = require('@playwright/test');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('https://www.saucedemo.com');
  await page.fill('[data-test="username"]', 'standard_user');
  await page.fill('[data-test="password"]', 'secret_sauce');
  await page.click('[data-test="login-button"]');
  await page.waitForURL(/inventory.html/);
  await page.locator('.inventory_item').filter({ hasText: 'Sauce Labs Backpack' }).getByRole('button', { name: 'Add to cart' }).click();
  await page.click('.shopping_cart_link');
  await page.waitForURL(/cart.html/);
  const checkoutExists = (await page.$('[data-test="checkout"]')) !== null;
  const checkoutVisible = await page.isVisible('[data-test="checkout"]');
  console.log('checkout exists', checkoutExists, 'visible', checkoutVisible);
  console.log('cart page url', page.url());
  await browser.close();
})();
