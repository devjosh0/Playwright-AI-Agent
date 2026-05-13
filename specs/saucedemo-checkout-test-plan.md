# SauceDemo Checkout Flow Test Plan

## Overview
Test the e-commerce checkout flow on https://www.saucedemo.com for the `standard_user` account. Cover cart review, checkout information entry, order overview, order completion, navigational behavior, validation, and edge cases.

## Test Data Requirements
- Login credentials:
  - Username: `standard_user`
  - Password: `secret_sauce`
- Products to add to cart:
  - `Sauce Labs Backpack`
  - `Sauce Labs Bike Light`
- Checkout form data:
  - Valid: First Name `John`, Last Name `Doe`, Zip/Postal Code `90210`
  - Missing values: omit First Name / Last Name / Zip Code individually
  - Invalid values:
    - First Name `!@#` or `John123`
    - Last Name `*()` or `Doe456`
    - Zip Code `abcde`, `12`, `!@#`
- Expected price values:
  - Use product prices shown on the item detail cards to calculate cart total and order summary.

## Pre-Conditions
- User can reach https://www.saucedemo.com
- User is logged in as `standard_user`
- Cart state should be reset before each scenario

---

## Test Case 1: Happy Path Checkout Flow
### Title
Complete checkout successfully using the standard checkout flow.

### Steps
1. Navigate to `https://www.saucedemo.com`
2. Enter Username `standard_user` and Password `secret_sauce`
3. Click `LOGIN`
4. Add `Sauce Labs Backpack` and `Sauce Labs Bike Light` to the cart
5. Click the shopping cart icon
6. Verify the Cart page loads
7. Verify both selected items appear with name, description, price, and quantity
8. Verify the total price calculation is displayed correctly
9. Click `CHECKOUT`
10. Verify the Checkout: Your Information page loads
11. Enter First Name `John`, Last Name `Doe`, Zip/Postal Code `90210`
12. Click `CONTINUE`
13. Verify the Checkout: Overview page loads
14. Verify item summary contains both products with correct names and prices
15. Verify payment information indicates payment method and shipping information appears
16. Verify subtotal, tax, and total amount values are visible and reasonable
17. Click `FINISH`
18. Verify the Checkout: Complete! page loads
19. Verify success message `THANK YOU FOR YOUR ORDER` or equivalent appears
20. Click `BACK HOME`
21. Verify user is returned to Products page and cart is empty

### Expected Results
- Login succeeds and user sees the products page
- Cart page shows both items with correct details
- Total price displayed equals sum of item prices
- Checkout information page shows mandatory fields
- Overview page displays items, payment/shipping summary, and pricing breakdown
- Order completion page shows confirmation and back home navigation
- Returning home clears the cart

---

## Test Case 2: Cart Review Validation
### Title
Verify cart review displays correct item details and checkout/navigation options.

### Steps
1. Login as `standard_user`
2. Add `Sauce Labs Backpack` to cart only
3. Navigate to the cart page
4. Verify the cart contains the product name, description, price, and quantity
5. Verify the `CONTINUE SHOPPING` button is present
6. Verify the `CHECKOUT` button is present
7. Click `CONTINUE SHOPPING`
8. Verify the user returns to the product listing page
9. Navigate back to cart and click `CHECKOUT`

### Expected Results
- Cart page lists the item details correctly
- Continue Shopping button returns user to products page
- Checkout button navigates to the checkout information page

---

## Test Case 3: Checkout Information Required Field Validation
### Title
Validate mandatory checkout form fields and error display for missing values.

### Steps
1. Login and add at least one item to the cart
2. Navigate to cart and click `CHECKOUT`
3. Leave First Name empty, enter Last Name `Doe`, Zip Code `90210`
4. Click `CONTINUE`
5. Observe error message
6. Refresh or return to checkout information page
7. Enter First Name `John`, leave Last Name empty, Zip Code `90210`
8. Click `CONTINUE`
9. Observe error message
10. Enter First Name `John`, Last Name `Doe`, leave Zip Code empty
11. Click `CONTINUE`
12. Observe error message

### Expected Results
- Each missing field triggers a targeted validation error
- The user cannot proceed until all fields are completed
- Error messages clearly specify the missing field

---

## Test Case 4: Invalid Checkout Data Validation
### Title
Verify checkout form rejects invalid data and shows appropriate validation messaging.

### Steps
1. Login and add item(s) to cart
2. Navigate to checkout information page
3. Enter invalid First Name `!@#`, Last Name `Doe`, Zip Code `90210`
4. Click `CONTINUE`
5. Verify validation feedback appears if shown by the app
6. Enter First Name `John`, Last Name `*()`, Zip Code `90210`
7. Click `CONTINUE`
8. Verify validation feedback appears if shown by the app
9. Enter First Name `John`, Last Name `Doe`, Zip Code `abcde`
10. Click `CONTINUE`
11. Verify validation feedback appears if shown by the app

### Expected Results
- Invalid values are flagged by checkout validation
- User may not proceed when invalid data is entered
- Error messaging provides enough detail to correct the field

---

## Test Case 5: Checkout Cancellation Navigation
### Title
Verify user can cancel checkout and return to cart from checkout overview.

### Steps
1. Login and add items to cart
2. Proceed to Checkout Information page and enter valid data
3. Click `CONTINUE` to reach Checkout Overview
4. Click `CANCEL`
5. Verify the user returns to the cart page
6. Verify cart contents remain unchanged

### Expected Results
- Cancel returns the user to cart without clearing items
- Cart still contains previously added products

---

## Test Case 6: Back Button and Browser Navigation
### Title
Validate browser navigation behavior through checkout flow.

### Steps
1. Login and add item(s) to cart
2. Navigate to Checkout Information page
3. Enter valid data and continue to Overview
4. Use the browser back button once
5. Verify the user returns to Checkout Information page
6. Use the browser back button again
7. Verify the user returns to Cart page
8. Use the browser forward button to return to Checkout Information page

### Expected Results
- Browser back returns through checkout steps in reverse order
- Forward navigation restores the expected previous step
- No unexpected behavior or broken pages occur

---

## Test Case 7: Empty Cart Checkout Prevention
### Title
Verify checkout cannot start when the cart is empty.

### Steps
1. Login as `standard_user`
2. Ensure no items are in the cart
3. Click the cart icon
4. Verify the cart page is empty or shows no products
5. Attempt to click `CHECKOUT` if available

### Expected Results
- User cannot proceed to checkout with empty cart
- Checkout button is disabled or not available
- The cart page clearly indicates no items are present

---

## Test Case 8: Order Completion and Cart Clearance
### Title
Verify order confirmation clears the cart and returns to products page.

### Steps
1. Login and add items to cart
2. Complete checkout successfully with valid information
3. On the confirmation page, click `BACK HOME`
4. Verify the products page loads
5. Click the cart icon
6. Verify the cart is empty

### Expected Results
- Order confirmation page appears after clicking Finish
- Back Home returns to products page
- Cart is emptied after order completion

---

## Test Case 9: UI Element and Responsive Validation
### Title
Validate checkout page UI elements and mobile responsiveness.

### Steps
1. Login and start checkout flow on desktop viewport
2. Verify page titles, buttons, labels, and form fields are visible and readable on each step
3. Resize browser to mobile viewport (e.g., 375x812)
4. Repeat checkout information page validation
5. Verify buttons remain visible and form fields remain accessible
6. Verify cart and overview pages still display key details without horizontal scrolling

### Expected Results
- UI elements are visible and labeled correctly across screens
- Mobile viewport displays checkout form fields and buttons correctly
- No loss of checkout functionality when viewport is narrower

---

## Notes for Automation
- Use Playwright test fixtures for login and cart setup
- Capture pricing values dynamically from the page when verifying totals
- Validate error messages by exact text where possible
- Run across Chrome, Firefox, and Safari-equivalent browsers if configured
- Reset cart state between scenarios to avoid cross-test contamination
