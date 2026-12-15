// @ts-check
// ---------------------------------------------------------------------------
// MANUAL TEST GUIDE — Login and Forgot Password
// File: login.spec.js   |   Page: /login and /forgot-password
// Run:  npx.cmd playwright test 01-SubAccount/tests/login.spec.js --project=subaccount --workers=1
//
// What this test does (repeat these steps by hand in UAT):
// Login page
//   1. Open /login and check the email box, Proceed, Google and Microsoft buttons.
//   2. Click Proceed with no email -> "Email is required".
//   3. Enter a bad email -> "Enter a valid email address".
//   4. Check "Click here" goes to /forgot-password.
//   5. With a real test account: password step, empty password error, then a
//      successful sign in that survives a page refresh.
//   6. Check the browser tab title and the FranMantra logo.
//   7. Type an email and confirm the typed value stays in the box.
//   8. Type an email with spaces around it; the box trims the spaces.
//   9. Try "abc.example.com" (no @) and "abc@" -> format error.
//  10. Try a 300+ character email -> format error, page still usable.
//  11. Try SQL text and script text -> format error, no alert box appears.
//  12. Press Enter in the email box instead of clicking Proceed. UAT does
//      nothing for a filled email (known defect, marked as expected failure).
//  13. After the format error, type a valid email -> error clears.
//  14. Proceed with an unregistered email -> "No User Found".
//  15. Proceed with an UPPERCASE registered email. UAT says "No User Found"
//      (known defect, marked as expected failure).
//  16. Use the theme (sun) button. UAT removes the form instead of switching
//      to dark mode (known defect, marked as expected failure).
//  17. Footer: Documentation, Privacy and Terms open the right URLs, and the
//      footer shows v1.1.1 and © 2026 Franmantra.
//  18. Tab key order after the email box: Proceed, Click here, Google,
//      Microsoft.
//  19. Left slider arrows move the module carousel.
//  20. Check the layout at 375px (mobile) and 768px (tablet) - no sideways
//      scrolling and Proceed stays visible.
//  21. Open /login while already signed in -> redirected to the home page.
//  22. Open /accounts while signed out -> redirected to /login.
//  23. Sign out from the account menu, then press Back -> /login only, no
//      private page.
//  24. Wrong password -> "Invalid credentials. Please check the value and try
//      again." (one wrong attempt only - do not lock the UAT account).
//
// Forgot password page
//  25. Open the page: logo, "Forgot your Password?", email box and
//      Send reset link are visible.
//  26. Submit an empty email -> "Enter a valid email address" (UAT uses the
//      format message here, not "Email is required").
//  27. Submit a badly formatted email -> "Enter a valid email address".
//  28. Submit a valid email -> "Check your inbox" confirmation. The automated
//      run fakes the 201 response so no real mail is sent.
//  29. Submit an unregistered email -> "User was not found..." toast and no
//      inbox confirmation (UAT reveals the account does not exist; a generic
//      message would be safer).
//  30. Press Enter to submit -> validation still runs.
//  31. Click Send reset link while the request is pending -> UAT keeps the
//      button enabled (known defect, expected failure), so a double click can
//      send two requests.
//  32. While the request is pending the page shows "Email Sending...", then
//      the inbox confirmation.
//  33. "Sign in here" goes back to /login.
//  34. An email with spaces is trimmed before sending.
//  35. SQL text and script text in the email are rejected safely.
//  36. The request goes to POST /public/forgot-password with {"email": "..."}.
//  37. A mocked 500 response shows "Server error. Please try again later."
//  38. Mobile layout at 375px has no sideways scrolling.
//  39. Footer links and the v1.1.1 version text are correct.
//
// Notes:
//   - Needs FRANMANTRA_EMAIL and FRANMANTRA_PASSWORD in .env for the
//     registered-account checks; those tests skip when the values are missing.
//   - Login traces, videos and screenshots stay off to protect credentials.
//   - Reset-link screens (expired token, new password) and OTP code entry need
//     the mailbox, so they are manual-only. The OTP entry screen is still
//     covered by the shared helper below, as are the Google and Microsoft
//     handoffs. The login theme button is covered above; the forgot-password
//     page uses the same broken button, so it is not repeated there.
// ---------------------------------------------------------------------------
import { test, expect } from '@playwright/test'; // Playwright runner + assertions (test, expect)
import loginData from '../TestData/login.data.js'; // Bad/valid email samples used below
import { addRecoveryAndAlternateSignInTests, signInWithPassword } from '../../test-support/authentication'; // Shared recovery, provider and OTP checks + sign-in helper

// Set FRANMANTRA_URL, FRANMANTRA_EMAIL and FRANMANTRA_PASSWORD in .env before running.
const baseUrl = process.env.FRANMANTRA_URL || 'https://uat.franmantra.com'; // Base site URL from .env
const loginUrl = new URL('/login', baseUrl).href; // Full login page URL
const homeUrl = new URL('/', baseUrl).href; // Full home page URL used after a successful sign in
const recoveryUrl = new URL('/forgot-password', baseUrl).href; // Full forgot-password page URL
const accountsUrl = new URL('/accounts', baseUrl).href; // A protected page used to test the signed-out redirect
const email = process.env.FRANMANTRA_EMAIL || ''; // Registered test email from .env
const password = process.env.FRANMANTRA_PASSWORD || ''; // Test password from .env

// Login traces and videos can contain credentials and session data.
test.use({ trace: 'off', video: 'off', screenshot: 'off' }); // Disable recording of sensitive data

test.describe('FranMantra login', () => { // Group all login checks
  test.setTimeout(90_000); // Allow up to 90 seconds per test

  test.beforeEach(async ({ page }) => { // Runs before every test: open the login page
    await page.goto(loginUrl, { waitUntil: 'domcontentloaded' }); // Open /login
    // UAT loads the login form after the initial application shell.
    await expect(page.getByRole('button', { name: 'Proceed', exact: true })).toBeVisible({ timeout: 30_000 }); // Wait for the Proceed button
  });

  test('shows email login and Google and Microsoft sign-in buttons', async ({ page }) => { // Test: first screen layout
    await expect(page.getByText('Welcome to Franmantra', { exact: true })).toBeVisible(); // Welcome text shows
    await expect(page.getByPlaceholder('eg. yourname@yourdomain.com')).toBeEditable(); // Email box is editable
    await expect(page.getByRole('button', { name: 'Proceed', exact: true })).toBeEnabled(); // Proceed is enabled
    await expect(page.getByRole('button', { name: 'Login with Google', exact: true })).toBeVisible(); // Google button visible
    await expect(page.getByRole('button', { name: 'Login with Google', exact: true })).toBeEnabled(); // Google button enabled
    await expect(page.getByRole('button', { name: 'Login with Microsoft Account', exact: true })).toBeVisible(); // Microsoft button visible
    await expect(page.getByRole('button', { name: 'Login with Microsoft Account', exact: true })).toBeEnabled(); // Microsoft button enabled
    await expect(page.locator('input[name="password"]')).toBeHidden(); // Password box is hidden until Proceed
  });

  test('requires an email before proceeding', async ({ page }) => { // Test: empty email validation
    await page.getByRole('button', { name: 'Proceed', exact: true }).click(); // Click Proceed with empty email
    await expect(page.getByText('Email is required', { exact: true })).toBeVisible(); // Validation message appears
    await expect(page).toHaveURL(loginUrl); // Still on the login page
    await expect(page.locator('input[name="password"]')).toBeHidden(); // Password box stays hidden
  });

  test('rejects an incorrectly formatted email', async ({ page }) => { // Test: bad email validation
    await page.getByPlaceholder('eg. yourname@yourdomain.com').fill(loginData.invalidEmail); // Type a badly formatted email
    await page.getByRole('button', { name: 'Proceed', exact: true }).click(); // Click Proceed
    await expect(page.getByText('Enter a valid email address', { exact: true })).toBeVisible(); // Format error appears
    await expect(page).toHaveURL(loginUrl); // Still on the login page
    await expect(page.locator('input[name="password"]')).toBeHidden(); // Password box stays hidden
  });

  test('links to password recovery', async ({ page }) => { // Test: forgot-password link
    await expect(page.getByRole('link', { name: 'Click here', exact: true })).toHaveAttribute( // The "Click here" link...
      'href', '/forgot-password', // ...points to the forgot-password page
    );
  });

  test('shows the page title and the FranMantra logo', async ({ page }) => { // Test: title + brand
    await expect(page).toHaveTitle('FranMantra CRM'); // Browser tab title is correct
    await expect(page.getByRole('heading', { name: 'Welcome to Franmantra', exact: true })).toBeVisible(); // Welcome heading shows
    await expect(page.locator('img[src*="logo"]')).toBeVisible(); // FranMantra logo image is visible
  });

  test('keeps the typed email in the box', async ({ page }) => { // Test: typed value stays
    const address = 'typed.email@example.com'; // A fake address used only for typing
    await page.getByPlaceholder('eg. yourname@yourdomain.com').fill(address); // Type the address
    await expect(page.locator('input[name="email"]')).toHaveValue(address); // The box keeps the exact value
  });

  test('trims spaces around the email', async ({ page }) => { // Test: leading/trailing spaces
    const address = 'pw-spaces@example.com'; // A fake address used only for trimming
    await page.getByPlaceholder('eg. yourname@yourdomain.com').fill('  ' + address + '  '); // Type with spaces on both sides
    await expect(page.locator('input[name="email"]')).toHaveValue(address); // The box stores the trimmed value
    await page.getByRole('button', { name: 'Proceed', exact: true }).click(); // Advance
    await expect(page.getByText('No User Found', { exact: true })).toBeVisible({ timeout: 20_000 }); // Unknown address -> not found
  });

  test('rejects an email without an at sign', async ({ page }) => { // Test: "abc.example.com"
    await page.getByPlaceholder('eg. yourname@yourdomain.com').fill('abc.example.com'); // Type an address with no @
    await page.getByRole('button', { name: 'Proceed', exact: true }).click(); // Click Proceed
    await expect(page.getByText('Enter a valid email address', { exact: true })).toBeVisible({ timeout: 20_000 }); // Format error appears
    await expect(page).toHaveURL(loginUrl); // Still on the login page
  });

  test('rejects an email with an empty domain', async ({ page }) => { // Test: "abc@"
    await page.getByPlaceholder('eg. yourname@yourdomain.com').fill('abc@'); // Type an address with no domain
    await page.getByRole('button', { name: 'Proceed', exact: true }).click(); // Click Proceed
    await expect(page.getByText('Enter a valid email address', { exact: true })).toBeVisible({ timeout: 20_000 }); // Format error appears
    await expect(page.locator('input[name="password"]')).toBeHidden(); // Password step never opens
  });

  test('handles a very long email without crashing', async ({ page }) => { // Test: 300+ characters
    const longEmail = 'a'.repeat(300) + '@example.com'; // An overlong but well-formed address
    await page.getByPlaceholder('eg. yourname@yourdomain.com').fill(longEmail); // Type the long address
    await page.getByRole('button', { name: 'Proceed', exact: true }).click(); // Click Proceed
    await expect(page.getByText('Enter a valid email address', { exact: true })).toBeVisible({ timeout: 20_000 }); // UAT rejects the length
    await expect(page.getByRole('button', { name: 'Proceed', exact: true })).toBeEnabled(); // The page is still usable
  });

  test('rejects SQL and script text in the email', async ({ page }) => { // Test: injection text is not executed
    let dialogAppeared = false; // Tracks any alert() raised by the page
    page.on('dialog', async dialog => { // Catch any browser dialog...
      dialogAppeared = true; // ...remember it happened...
      await dialog.dismiss(); // ...and close it so the test can continue
    });
    const box = page.getByPlaceholder('eg. yourname@yourdomain.com'); // The email box
    for (const value of ["' OR 1=1 --", '<script>alert(1)</script>']) { // SQL text, then script text
      await box.fill(value); // Type the injection text
      await page.getByRole('button', { name: 'Proceed', exact: true }).click(); // Try to proceed
      await expect(page.getByText('Enter a valid email address', { exact: true })).toBeVisible({ timeout: 20_000 }); // Format error appears
      await expect(page).toHaveURL(loginUrl); // Still on the login page
    }
    expect(dialogAppeared, 'Injection text must not run script').toBe(false); // No script/alert ran
  });

  test('submits the email step with the Enter key', async ({ page }) => { // Test: Enter works like Proceed
    test.fail(true, 'UAT does not submit the email step when Enter is pressed after filling an email.'); // Known UAT defect
    await page.getByPlaceholder('eg. yourname@yourdomain.com').fill('pw-enter-' + Date.now() + '@example.com'); // Type a unique fake email
    await page.getByPlaceholder('eg. yourname@yourdomain.com').press('Enter'); // Press Enter instead of clicking
    await expect(page.getByText('No User Found', { exact: true })).toBeVisible({ timeout: 8_000 }); // Enter should submit like Proceed
  });

  test('clears the email error after typing a valid email', async ({ page }) => { // Test: error clears
    await page.getByRole('button', { name: 'Proceed', exact: true }).click(); // Click Proceed with no email
    const error = page.getByText('Email is required', { exact: true }); // The validation message
    await expect(error).toBeVisible(); // Error is shown
    await page.getByPlaceholder('eg. yourname@yourdomain.com').fill('valid@example.com'); // Type a valid address
    await expect(error).toBeHidden(); // Error disappears while typing
  });

  test('reports an unregistered email', async ({ page }) => { // Test: unknown account
    await page.getByPlaceholder('eg. yourname@yourdomain.com').fill('pw-unknown-' + Date.now() + '@example.com'); // A unique unregistered address
    await page.getByRole('button', { name: 'Proceed', exact: true }).click(); // Click Proceed
    await expect(page.getByText('No User Found', { exact: true })).toBeVisible({ timeout: 20_000 }); // UAT reports the unknown account
    await expect(page.locator('input[name="password"]')).toBeHidden(); // Password step never opens
  });

  test('signs in with an uppercase registered email', async ({ page }) => { // Test: email case handling
    test.skip(!email, 'Set FRANMANTRA_EMAIL to run the uppercase email check.'); // Need a real account
    test.fail(true, 'UAT treats the email as case-sensitive and shows "No User Found" for an uppercase address.'); // Known UAT defect
    await page.getByPlaceholder('eg. yourname@yourdomain.com').fill(email.toUpperCase()); // Type the registered email in uppercase
    await page.getByRole('button', { name: 'Proceed', exact: true }).click(); // Advance
    await expect(page.locator('input[name="password"]')).toBeVisible({ timeout: 15_000 }); // Should still reach the password step
  });

  test('switches between light and dark theme', async ({ page }) => { // Test: theme (sun) button
    test.fail(true, 'UAT unmounts the login form when the theme button is clicked instead of switching to dark mode.'); // Known UAT defect
    const toggle = page.getByRole('button', { name: 'Toggle theme', exact: true }); // The sun/moon button
    const root = page.locator('html'); // The element that carries the theme class
    await expect(toggle).toBeVisible(); // Theme button is visible
    await expect(root).toHaveClass(/light/); // Starts in light mode
    await toggle.click(); // Switch theme
    await expect(root).toHaveClass(/dark/, { timeout: 10_000 }); // Should switch to dark mode
  });

  test('has the footer links and the version text', async ({ page }) => { // Test: footer
    await expect(page.getByRole('link', { name: 'Documentation', exact: true })).toHaveAttribute('href', 'https://docs.franmantra.com'); // Documentation link
    await expect(page.getByRole('link', { name: 'Privacy', exact: true })).toHaveAttribute('href', 'https://franmantra.com/privacy-policy/'); // Privacy link
    await expect(page.getByRole('link', { name: 'Terms', exact: true })).toHaveAttribute('href', 'https://franmantra.com/terms-conditions/'); // Terms link
    await expect(page.getByText(/© 2026 Franmantra/).first()).toBeVisible(); // Copyright year
    await expect(page.getByText('v1.1.1', { exact: true })).toBeVisible(); // App version
  });

  test('moves focus in a logical order', async ({ page }) => { // Test: Tab key order
    await page.locator('input[name="email"]').focus(); // Start on the email box
    const order = []; // Collected focus labels
    for (let step = 0; step < 4; step++) { // The four controls after the email box
      await page.keyboard.press('Tab'); // Move focus forward
      order.push(await page.evaluate(() => { // Read what now has focus
        const focused = /** @type {HTMLElement} */ (document.activeElement); // The active element
        return (focused.innerText || focused.getAttribute('placeholder') || '').trim(); // Its visible label
      }));
    }
    expect(order).toEqual(['Proceed', 'Click here', 'Login with Google', 'Login with Microsoft Account']); // Logical order
  });

  test('moves the module carousel with the slider arrows', async ({ page }) => { // Test: left slider arrows
    const slide = page.locator('img[src*="carousel"]').first(); // The first hero carousel image
    const before = await slide.boundingBox(); // Its position before clicking
    await page.getByRole('button', { name: 'Go to next slide' }).click(); // Click the right arrow
    await expect.poll(async () => (await slide.boundingBox())?.x, { timeout: 10_000 }).not.toBe(before?.x); // The slide moves
    await expect(page.getByRole('button', { name: 'Proceed', exact: true })).toBeVisible(); // The login form still works
  });

  test('keeps the layout usable on mobile and tablet', async ({ page }) => { // Test: responsive layout
    for (const viewport of [{ width: 375, height: 812 }, { width: 768, height: 1024 }]) { // Phone, then tablet
      await page.setViewportSize(viewport); // Resize the window
      await page.reload({ waitUntil: 'domcontentloaded' }); // Reload at the new size
      await expect(page.getByRole('button', { name: 'Proceed', exact: true })).toBeVisible({ timeout: 30_000 }); // Form is still usable
      const overflow = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]); // Page width vs window width
      expect(overflow[0], 'Layout should not scroll sideways at ' + viewport.width + 'px').toBeLessThanOrEqual(overflow[1]); // No sideways scrolling
    }
  });

  test('redirects a signed-in session away from the login page', async ({ page }) => { // Test: logged-in /login
    test.skip(!email || !password, 'Set FRANMANTRA_EMAIL and FRANMANTRA_PASSWORD to run this check.'); // Need a real account
    await signInWithPassword(page, email, password); // Sign in first
    await page.goto(loginUrl, { waitUntil: 'domcontentloaded' }); // Open the login page again
    await expect(page).toHaveURL(homeUrl, { timeout: 30_000 }); // Redirected to the home page
    await expect(page.getByRole('button', { name: 'Proceed', exact: true })).toBeHidden(); // The login form is not shown
  });

  test('redirects a signed-out visitor from a protected page', async ({ page }) => { // Test: protected page guard
    await page.goto(accountsUrl, { waitUntil: 'domcontentloaded' }); // Open a protected page without a session
    await expect(page).toHaveURL(loginUrl, { timeout: 30_000 }); // Redirected to /login
    await expect(page.getByRole('button', { name: 'Proceed', exact: true })).toBeVisible({ timeout: 30_000 }); // Login form is shown
  });

  addRecoveryAndAlternateSignInTests(email); // Shared recovery, provider and OTP checks

  test.describe('registered account', () => { // Sub-group: needs a real registered email
    test.beforeEach(async ({ page }) => { // Runs before each registered-account test
      test.skip(!email, 'Set FRANMANTRA_EMAIL to a registered UAT test account.'); // Skip if no email is configured
      await page.getByPlaceholder('eg. yourname@yourdomain.com').fill(email); // Type the registered email
      await page.getByRole('button', { name: 'Proceed', exact: true }).click(); // Advance
      await expect(page.locator('input[name="password"]')).toBeVisible({ timeout: 30_000 }); // Password box appears
    });

    test('opens the password step and offers OTP sign-in', async ({ page }) => { // Test: password step layout
      await expect(page.locator('input[name="email"]')).toHaveValue(email); // Email field keeps the typed email
      await expect(page.locator('input[name="password"]')).toHaveAttribute('type', 'password'); // Password input is masked
      await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeVisible(); // Sign in button visible
      await expect(page.getByRole('button', { name: 'Sign in with OTP', exact: true })).toBeVisible(); // OTP sign-in button visible
    });

    test('requires a password', async ({ page }) => { // Test: empty password validation
      await page.getByRole('button', { name: 'Sign in', exact: true }).click(); // Click Sign in with empty password
      await expect(page.getByText('Password is required', { exact: true })).toBeVisible(); // Validation message appears
      await expect(page).toHaveURL(loginUrl); // Still on the login page
    });

    test('rejects a wrong password', async ({ page }) => { // Test: invalid credentials
      await page.locator('input[name="password"]').fill('Definitely-Wrong-Pass-123!'); // Type a deliberately wrong password
      await page.getByRole('button', { name: 'Sign in', exact: true }).click(); // Click Sign in
      await expect(page.getByText('Invalid credentials. Please check the value and try again.', { exact: true })).toBeVisible({ timeout: 30_000 }); // Error message appears
      await expect(page).toHaveURL(loginUrl); // Stays on the login page
      await expect(page.locator('input[name="password"]')).toBeVisible(); // Password step stays open
    });

    test('signs in successfully and keeps the session after refresh', async ({ page }) => { // Test: real sign in + refresh
      test.skip(!password, 'Set FRANMANTRA_PASSWORD to run successful login.'); // Skip if no password is configured
      await page.locator('input[name="password"]').fill(password); // Type the password
      await page.getByRole('button', { name: 'Sign in', exact: true }).click(); // Click Sign in

      await expect(page).toHaveURL(homeUrl, { timeout: 30_000 }); // Land on the home page
      await expect(page.getByRole('button').filter({ hasText: email })).toBeVisible({ timeout: 30_000 }); // Your email button appears

      await page.reload(); // Refresh the page
      await expect(page.getByRole('button').filter({ hasText: email })).toBeVisible({ timeout: 30_000 }); // Still signed in after refresh
      await expect(page).toHaveURL(homeUrl); // Still on the home page
      await expect(page.getByRole('button', { name: 'Proceed', exact: true })).toBeHidden(); // Not sent back to login
    });

    test('signs out and cannot return to a private page with Back', async ({ page }) => { // Test: logout + browser Back
      test.skip(!password, 'Set FRANMANTRA_PASSWORD to run the logout check.'); // Skip if no password is configured
      await page.locator('input[name="password"]').fill(password); // Type the password
      await page.getByRole('button', { name: 'Sign in', exact: true }).click(); // Click Sign in
      await expect(page.getByRole('button', { name: 'Account menu', exact: true })).toBeVisible({ timeout: 30_000 }); // Signed in

      await page.getByRole('button', { name: 'Account menu', exact: true }).click(); // Open the account menu
      await page.getByRole('button', { name: 'Logout', exact: true }).click(); // Click Logout
      await expect(page).toHaveURL(loginUrl, { timeout: 30_000 }); // Back on /login
      await expect(page.getByRole('button', { name: 'Proceed', exact: true })).toBeVisible({ timeout: 30_000 }); // Login form shows

      await page.goBack(); // Press the browser Back button
      await expect(page).toHaveURL(loginUrl, { timeout: 30_000 }); // Still /login
      await expect(page.getByRole('button', { name: 'Account menu', exact: true })).toHaveCount(0); // No private account menu
    });
  });
});

test.describe('FranMantra forgot password', () => { // Group all forgot-password checks
  test.setTimeout(90_000); // Allow up to 90 seconds per test

  test.beforeEach(async ({ page }) => { // Runs before every test: open the recovery page
    await page.goto(recoveryUrl, { waitUntil: 'domcontentloaded' }); // Open /forgot-password
    await expect(page.getByRole('heading', { name: 'Forgot your Password?', exact: true })).toBeVisible({ timeout: 30_000 }); // Wait for the form
  });

  test('shows the recovery layout', async ({ page }) => { // Test: page layout
    await expect(page.getByText(/Enter your email address and we'll send you a link/)).toBeVisible(); // Helper description
    await expect(page.getByPlaceholder('eg. abcd@gmail.com', { exact: true })).toBeEditable(); // Email box is editable
    await expect(page.getByRole('button', { name: 'Send reset link', exact: true })).toBeEnabled(); // Submit button is enabled
    await expect(page.getByRole('link', { name: 'Sign in here', exact: true })).toHaveAttribute('href', '/login'); // Back link
    await expect(page.getByText('v1.1.1', { exact: true })).toBeVisible(); // App version
  });

  test('requires an email before sending a reset link', async ({ page }) => { // Test: empty email
    await page.getByRole('button', { name: 'Send reset link', exact: true }).click(); // Submit with no email
    await expect(page.getByText('Enter a valid email address', { exact: true })).toBeVisible(); // UAT shows the format message
    await expect(page).toHaveURL(recoveryUrl); // Still on the recovery page
  });

  test('rejects an incorrectly formatted email', async ({ page }) => { // Test: bad email
    await page.getByPlaceholder('eg. abcd@gmail.com', { exact: true }).fill(loginData.invalidEmail); // Type a badly formatted email
    await page.getByRole('button', { name: 'Send reset link', exact: true }).click(); // Submit
    await expect(page.getByText('Enter a valid email address', { exact: true })).toBeVisible(); // Format error appears
    await expect(page).toHaveURL(recoveryUrl); // Still on the recovery page
  });

  test('shows the inbox confirmation for a valid email', async ({ page, context }) => { // Test: success screen (mocked)
    const address = 'playwright-recovery@example.com'; // Fake address - no real mail is sent
    await context.route('**/public/forgot-password', async route => { // Intercept the reset request
      if (route.request().method() === 'OPTIONS') return route.continue(); // Let the CORS preflight through
      await route.fulfill({ // Fake a successful 201 response
        status: 201, // Created
        contentType: 'application/json', // JSON body
        headers: { 'access-control-allow-origin': '*', 'access-control-allow-credentials': 'true' }, // Allow the browser to read it
        body: JSON.stringify({ success: true, data: { success: true, message: 'Reset message is sended successfully' }, totalRecords: null, metadata: null, statusCode: 201, message: 'Reset message is sended successfully' }), // Same shape as UAT
      });
    });
    await page.getByPlaceholder('eg. abcd@gmail.com', { exact: true }).fill(address); // Type the address
    await page.getByRole('button', { name: 'Send reset link', exact: true }).click(); // Submit
    await expect(page.getByText('Check your inbox', { exact: true })).toBeVisible({ timeout: 30_000 }); // Success screen appears
    await expect(page.getByText(address, { exact: true })).toBeVisible(); // The address is echoed back
    await expect(page.getByText("What's next?", { exact: true })).toBeVisible(); // Next-step guidance is shown
  });

  test('shows the unregistered account error', async ({ page }) => { // Test: unknown email
    const address = 'pw-unknown-' + Date.now() + '@example.com'; // A unique unregistered address
    await page.getByPlaceholder('eg. abcd@gmail.com', { exact: true }).fill(address); // Type the address
    await page.getByRole('button', { name: 'Send reset link', exact: true }).click(); // Submit
    // UAT currently says "User was not found", which reveals that the account does
    // not exist. The safer behavior is one generic message for every address.
    await expect(page.getByText('User was not found. Please check the selected record and try again.', { exact: true })).toBeVisible({ timeout: 30_000 }); // Error toast
    await expect(page.getByText('Check your inbox', { exact: true })).toHaveCount(0); // No inbox confirmation
  });

  test('submits with the Enter key', async ({ page }) => { // Test: Enter key
    await page.getByPlaceholder('eg. abcd@gmail.com', { exact: true }).press('Enter'); // Press Enter with an empty box
    await expect(page.getByText('Enter a valid email address', { exact: true })).toBeVisible(); // Validation still runs
  });

  test('disables Send reset link while the request is pending', async ({ page, context }) => { // Test: double click guard
    test.fail(true, 'UAT leaves the button enabled while the request is pending, so a double click can send two requests.'); // Known UAT defect
    await context.route('**/public/forgot-password', async route => { // Intercept the request
      if (route.request().method() === 'OPTIONS') return route.continue(); // Let the preflight through
      await new Promise(resolve => setTimeout(resolve, 2_000)); // Hold the response so the pending state is visible
      await route.fulfill({ status: 500, contentType: 'application/json', body: '{}' }); // Finish with an error
    });
    await page.getByPlaceholder('eg. abcd@gmail.com', { exact: true }).fill('playwright-recovery@example.com'); // Type an address
    const send = page.getByRole('button', { name: 'Send reset link', exact: true }); // The submit button
    await send.click(); // Submit once
    await expect(send).toBeDisabled({ timeout: 5_000 }); // Button should lock while the request runs
  });

  test('shows a loading state, then the confirmation', async ({ page, context }) => { // Test: loading state
    await context.route('**/public/forgot-password', async route => { // Intercept the request
      if (route.request().method() === 'OPTIONS') return route.continue(); // Let the preflight through
      await new Promise(resolve => setTimeout(resolve, 2_000)); // Hold the response so the loading state is visible
      await route.fulfill({ // Then fake a success
        status: 201, // Created
        contentType: 'application/json', // JSON body
        headers: { 'access-control-allow-origin': '*', 'access-control-allow-credentials': 'true' }, // Allow the browser to read it
        body: JSON.stringify({ success: true, data: { success: true, message: 'Reset message is sended successfully' }, totalRecords: null, metadata: null, statusCode: 201, message: 'Reset message is sended successfully' }), // Same shape as UAT
      });
    });
    await page.getByPlaceholder('eg. abcd@gmail.com', { exact: true }).fill('playwright-recovery@example.com'); // Type an address
    await page.getByRole('button', { name: 'Send reset link', exact: true }).click(); // Submit
    await expect(page.getByText('Email Sending...', { exact: true })).toBeVisible({ timeout: 10_000 }); // Loading feedback shows
    await expect(page.getByText('Check your inbox', { exact: true })).toBeVisible({ timeout: 30_000 }); // Then the confirmation
  });

  test('links back to the login page', async ({ page }) => { // Test: "Sign in here"
    await page.getByRole('link', { name: 'Sign in here', exact: true }).click(); // Click the return link
    await expect(page).toHaveURL(loginUrl); // Back on /login
    await expect(page.getByRole('button', { name: 'Proceed', exact: true })).toBeVisible({ timeout: 30_000 }); // Login form shows
  });

  test('trims spaces around the email', async ({ page }) => { // Test: spaces
    await page.getByPlaceholder('eg. abcd@gmail.com', { exact: true }).fill('  test@mail.com  '); // Type with spaces
    await expect(page.locator('input[name="email"]')).toHaveValue('test@mail.com'); // Stored value is trimmed
  });

  test('rejects SQL and script text in the email', async ({ page }) => { // Test: injection text
    let dialogAppeared = false; // Tracks any alert() raised by the page
    page.on('dialog', async dialog => { // Catch any browser dialog...
      dialogAppeared = true; // ...remember it happened...
      await dialog.dismiss(); // ...and close it so the test can continue
    });
    const box = page.getByPlaceholder('eg. abcd@gmail.com', { exact: true }); // The email box
    for (const value of ["' OR 1=1 --", '<script>alert(1)</script>']) { // SQL text, then script text
      await box.fill(value); // Type the injection text
      await page.getByRole('button', { name: 'Send reset link', exact: true }).click(); // Submit
      await expect(page.getByText('Enter a valid email address', { exact: true })).toBeVisible(); // Rejected safely
      await expect(page).toHaveURL(recoveryUrl); // Still on the recovery page
    }
    expect(dialogAppeared, 'Injection text must not run script').toBe(false); // No script/alert ran
  });

  test('sends the reset request to the right endpoint with the email', async ({ page, context }) => { // Test: API request
    const address = 'playwright-recovery@example.com'; // The address that should be posted
    /** @param {import('@playwright/test').Request} request */
    const isResetRequest = request =>
      request.method() === 'POST' && new URL(request.url()).pathname === '/public/forgot-password'; // Match the reset endpoint
    await context.route('**/public/forgot-password', route =>
      isResetRequest(route.request()) ? route.abort() : route.continue()); // Stop delivery
    await page.getByPlaceholder('eg. abcd@gmail.com', { exact: true }).fill(address); // Type the address
    const [request] = await Promise.all([
      context.waitForEvent('request', { predicate: isResetRequest, timeout: 30_000 }), // Wait for the POST
      page.getByRole('button', { name: 'Send reset link', exact: true }).click(), // Submit
    ]);
    expect(new URL(request.url()).pathname).toBe('/public/forgot-password'); // Correct reset endpoint
    expect(request.postDataJSON()).toMatchObject({ email: address }); // Body carries the email
  });

  test('shows a friendly message when the server fails', async ({ page, context }) => { // Test: mocked 500
    await context.route('**/public/forgot-password', route => // Intercept the request
      route.request().method() === 'OPTIONS' ? route.continue() : route.fulfill({ // Let the preflight through, fake the failure
        status: 500, // Server error
        contentType: 'application/json', // JSON body
        headers: { 'access-control-allow-origin': '*', 'access-control-allow-credentials': 'true' }, // Allow the browser to read it
        body: '{}', // Empty error body
      }));
    await page.getByPlaceholder('eg. abcd@gmail.com', { exact: true }).fill('playwright-recovery@example.com'); // Type an address
    await page.getByRole('button', { name: 'Send reset link', exact: true }).click(); // Submit
    await expect(page.getByText('Server error. Please try again later.', { exact: true })).toBeVisible({ timeout: 30_000 }); // Friendly error
    await expect(page.getByText('Check your inbox', { exact: true })).toHaveCount(0); // No success screen
  });

  test('keeps the mobile layout usable', async ({ page }) => { // Test: mobile
    await page.setViewportSize({ width: 375, height: 812 }); // Phone width
    await page.reload({ waitUntil: 'domcontentloaded' }); // Reload at the new size
    await expect(page.getByRole('heading', { name: 'Forgot your Password?', exact: true })).toBeVisible({ timeout: 30_000 }); // Form is still usable
    const overflow = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]); // Page width vs window width
    expect(overflow[0], 'Layout should not scroll sideways at 375px').toBeLessThanOrEqual(overflow[1]); // No sideways scrolling
    await expect(page.getByRole('button', { name: 'Send reset link', exact: true })).toBeVisible(); // Submit stays visible
  });

  test('has the footer links and the version text', async ({ page }) => { // Test: footer
    await expect(page.getByRole('link', { name: 'Documentation', exact: true })).toHaveAttribute('href', 'https://docs.franmantra.com'); // Documentation link
    await expect(page.getByRole('link', { name: 'Privacy', exact: true })).toHaveAttribute('href', 'https://franmantra.com/privacy-policy/'); // Privacy link
    await expect(page.getByRole('link', { name: 'Terms', exact: true })).toHaveAttribute('href', 'https://franmantra.com/terms-conditions/'); // Terms link
    await expect(page.getByText(/© 2026 Franmantra/).first()).toBeVisible(); // Copyright year
    await expect(page.getByText('v1.1.1', { exact: true })).toBeVisible(); // App version
  });
});
