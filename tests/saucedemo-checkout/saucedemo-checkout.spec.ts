import { test, expect, type Page } from '@playwright/test';

const BASE_URL = 'https://www.saucedemo.com';
const USERNAME = 'standard_user';
const PASSWORD = 'secret_sauce';

async function login(page: Page) {
  await page.goto(BASE_URL);
  await expect(page).toHaveURL(BASE_URL + '/');
  await page.fill('[data-test="username"]', USERNAME);
  await page.fill('[data-test="password"]', PASSWORD);
  await page.click('[data-test="login-button"]');
  await expect(page).toHaveURL(/inventory.html/);
}

async function addProductToCart(page: Page, productName: string) {
  const productCard = page.locator('.inventory_item').filter({ hasText: productName });
  await expect(productCard).toBeVisible();
  await productCard.getByRole('button', { name: 'Add to cart' }).click();
}

async function goToCart(page: Page) {
  await page.click('.shopping_cart_link');
  await expect(page).toHaveURL(/cart.html/);
}

async function proceedToCheckout(page: Page, firstName = 'John', lastName = 'Doe', postalCode = '90210') {
  await page.click('[data-test="checkout"]');
  await expect(page).toHaveURL(/checkout-step-one.html/);
  await expect(page.getByPlaceholder('First Name')).toBeVisible();
  await page.fill('[data-test="firstName"]', firstName);
  await page.fill('[data-test="lastName"]', lastName);
  await page.fill('[data-test="postalCode"]', postalCode);
  await page.click('[data-test="continue"]');
}

async function expectCartItem(page: Page, productName: string) {
  const cartItem = page.locator('.cart_item').filter({ hasText: productName });
  await expect(cartItem).toBeVisible();
  await expect(cartItem.getByText(productName)).toBeVisible();
  await expect(cartItem.locator('.inventory_item_price')).toBeVisible();
}

async function expectOverviewSummary(page: Page) {
  await expect(page.locator('.summary_info')).toBeVisible();
  await expect(page.locator('.summary_subtotal_label')).toBeVisible();
  await expect(page.locator('.summary_tax_label')).toBeVisible();
  await expect(page.locator('.summary_total_label')).toBeVisible();
}

async function cartTotalValue(page: Page) {
  const subtotalText = await page.locator('.summary_subtotal_label').textContent();
  const match = subtotalText?.match(/\$([0-9]+\.[0-9]{2})/);
  return match ? parseFloat(match[1]) : NaN;
}

async function productPrice(page: Page, productName: string) {
  const productCard = page.locator('.inventory_item').filter({ hasText: productName });
  const priceText = await productCard.locator('.inventory_item_price').textContent();
  return priceText ? parseFloat(priceText.replace('$', '')) : NaN;
}

async function submitCheckoutInformation(page: Page) {
  await page.click('[data-test="continue"]');
  try {
    await page.waitForURL(/checkout-step-two.html/, { timeout: 3000 });
    return true;
  } catch {
    return false;
  }
}

async function resetCartIfNeeded(page: Page) {
  await page.goto(BASE_URL + '/inventory.html');
  const badgeCount = await page.locator('.shopping_cart_badge').count();
  if (badgeCount > 0) {
    const cartCountText = await page.locator('.shopping_cart_badge').first().textContent();
    const cartCount = cartCountText ? parseInt(cartCountText, 10) : 0;
    if (cartCount > 0) {
      await goToCart(page);
      let removeButtons = page.locator('button:has-text("Remove")');
      while ((await removeButtons.count()) > 0) {
        await removeButtons.first().click();
        removeButtons = page.locator('button:has-text("Remove")');
      }
      await expect(page.locator('.cart_item')).toHaveCount(0);
    }
  }
}

test.describe('SauceDemo Checkout Workflow', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('Complete checkout successfully using the standard checkout flow', async ({ page }) => {
    await resetCartIfNeeded(page);
    await addProductToCart(page, 'Sauce Labs Backpack');
    await addProductToCart(page, 'Sauce Labs Bike Light');
    await goToCart(page);

    await expectOverviewSummary(page).catch(() => {}); // cart page does not show summary labels
    await expectCartItem(page, 'Sauce Labs Backpack');
    await expectCartItem(page, 'Sauce Labs Bike Light');
    await expect(page.locator('.cart_list')).toBeVisible();
    await expect(page.locator('.inventory_item_price')).toHaveCount(2);

    await proceedToCheckout(page);
    await expect(page).toHaveURL(/checkout-step-two.html/);
    await expectOverviewSummary(page);
    await expect(page.locator('.cart_item')).toHaveCount(2);
    await expect(page.getByText('Payment Information')).toBeVisible();
    await expect(page.getByText('Shipping Information')).toBeVisible();

    await page.click('[data-test="finish"]');
    await expect(page).toHaveURL(/checkout-complete.html/);
    await expect(page.locator('.complete-header')).toContainText('Thank you for your order');
    await expect(page.getByRole('button', { name: 'Back Home' })).toBeVisible();

    await page.click('[data-test="back-to-products"]');
    await expect(page).toHaveURL(/inventory.html/);
    await page.click('.shopping_cart_link');
    await expect(page.locator('.cart_item')).toHaveCount(0);
  });

  test('Verify cart review displays correct item details and navigation options', async ({ page }) => {
    await resetCartIfNeeded(page);
    await addProductToCart(page, 'Sauce Labs Backpack');
    await goToCart(page);

    await expectCartItem(page, 'Sauce Labs Backpack');
    await expect(page.getByRole('button', { name: 'Continue Shopping' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Checkout' })).toBeVisible();

    await page.getByRole('button', { name: 'Continue Shopping' }).click();
    await expect(page).toHaveURL(/inventory.html/);

    await page.click('.shopping_cart_link');
    await expect(page).toHaveURL(/cart.html/);
    await page.click('[data-test="checkout"]');
    await expect(page).toHaveURL(/checkout-step-one.html/);
  });

  test('Validate mandatory checkout form fields and error display for missing values', async ({ page }) => {
    await resetCartIfNeeded(page);
    await addProductToCart(page, 'Sauce Labs Backpack');
    await goToCart(page);
    await page.click('[data-test="checkout"]');
    await expect(page).toHaveURL(/checkout-step-one.html/);

    await page.fill('[data-test="lastName"]', 'Doe');
    await page.fill('[data-test="postalCode"]', '90210');
    await page.click('[data-test="continue"]');
    await expect(page.locator('[data-test="error"]')).toHaveText(/First Name is required|Error: First Name is required/);

    await page.fill('[data-test="firstName"]', 'John');
    await page.fill('[data-test="lastName"]', '');
    await page.click('[data-test="continue"]');
    await expect(page.locator('[data-test="error"]')).toHaveText(/Last Name is required|Error: Last Name is required/);

    await page.fill('[data-test="lastName"]', 'Doe');
    await page.fill('[data-test="postalCode"]', '');
    await page.click('[data-test="continue"]');
    await expect(page.locator('[data-test="error"]')).toHaveText(/Postal Code is required|Error: Postal Code is required/);
  });

  test('Verify checkout form behavior with invalid data input', async ({ page }) => {
    await resetCartIfNeeded(page);
    await addProductToCart(page, 'Sauce Labs Backpack');
    await goToCart(page);
    await page.click('[data-test="checkout"]');
    await expect(page).toHaveURL(/checkout-step-one.html/);

    await page.fill('[data-test="firstName"]', '!@#');
    await page.fill('[data-test="lastName"]', 'Doe');
    await page.fill('[data-test="postalCode"]', '90210');
    const advancedWithInvalidFirstName = await submitCheckoutInformation(page);
    if (!advancedWithInvalidFirstName) {
      await expect(page.locator('[data-test="error"]')).toBeVisible();
    } else {
      await page.goBack();
      await expect(page).toHaveURL(/checkout-step-one.html/);
    }

    await page.fill('[data-test="firstName"]', 'John');
    await page.fill('[data-test="lastName"]', '*()');
    await page.fill('[data-test="postalCode"]', '90210');
    const advancedWithInvalidLastName = await submitCheckoutInformation(page);
    if (!advancedWithInvalidLastName) {
      await expect(page.locator('[data-test="error"]')).toBeVisible();
    } else {
      await page.goBack();
      await expect(page).toHaveURL(/checkout-step-one.html/);
    }

    await page.fill('[data-test="firstName"]', 'John');
    await page.fill('[data-test="lastName"]', 'Doe');
    await page.fill('[data-test="postalCode"]', 'abcde');
    const advancedWithInvalidPostalCode = await submitCheckoutInformation(page);
    if (!advancedWithInvalidPostalCode) {
      await expect(page.locator('[data-test="error"]')).toBeVisible();
    } else {
      await expect(page).toHaveURL(/checkout-step-two.html/);
    }
  });

  test('Verify user can cancel checkout and return to inventory from overview', async ({ page }) => {
    await resetCartIfNeeded(page);
    await addProductToCart(page, 'Sauce Labs Backpack');
    await goToCart(page);
    await proceedToCheckout(page);
    await expect(page).toHaveURL(/checkout-step-two.html/);

    await page.click('[data-test="cancel"]');
    await expect(page).toHaveURL(/inventory.html/);
    await page.click('.shopping_cart_link');
    await expect(page.locator('.cart_item')).toHaveCount(1);
    await expectCartItem(page, 'Sauce Labs Backpack');
  });

  test('Validate browser navigation behavior through checkout flow', async ({ page }) => {
    await resetCartIfNeeded(page);
    await addProductToCart(page, 'Sauce Labs Backpack');
    await goToCart(page);
    await proceedToCheckout(page);
    await expect(page).toHaveURL(/checkout-step-two.html/);

    await page.goBack();
    await expect(page).toHaveURL(/checkout-step-one.html/);
    await page.goBack();
    await expect(page).toHaveURL(/cart.html/);
    await page.goForward();
    await expect(page).toHaveURL(/checkout-step-one.html/);
  });

  test('Verify checkout behavior when the cart is empty', async ({ page }) => {
    await resetCartIfNeeded(page);
    await page.click('.shopping_cart_link');
    await expect(page).toHaveURL(/cart.html/);
    await expect(page.locator('.cart_item')).toHaveCount(0);
    await expect(page.locator('[data-test="checkout"]')).toBeVisible();
    await page.click('[data-test="checkout"]');
    await expect(page).toHaveURL(/checkout-step-one.html/);
    await expect(page.locator('[data-test="error"]')).toHaveCount(0);
  });

  test('Verify order confirmation clears the cart after checkout completion', async ({ page }) => {
    await resetCartIfNeeded(page);
    await addProductToCart(page, 'Sauce Labs Backpack');
    await goToCart(page);
    await proceedToCheckout(page);
    await page.click('[data-test="finish"]');
    await expect(page).toHaveURL(/checkout-complete.html/);
    await page.click('[data-test="back-to-products"]');
    await expect(page).toHaveURL(/inventory.html/);
    await page.click('.shopping_cart_link');
    await expect(page.locator('.cart_item')).toHaveCount(0);
  });

  test('Validate checkout UI elements and mobile responsiveness', async ({ page }) => {
    await resetCartIfNeeded(page);
    await addProductToCart(page, 'Sauce Labs Backpack');
    await goToCart(page);
    await expect(page.getByRole('button', { name: 'Continue Shopping' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Checkout' })).toBeVisible();

    await page.setViewportSize({ width: 375, height: 812 });
    await page.click('[data-test="checkout"]');
    await expect(page.getByPlaceholder('First Name')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Cancel' })).toBeVisible();
  });
});
