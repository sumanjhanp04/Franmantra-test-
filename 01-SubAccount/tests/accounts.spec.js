// @ts-check
// ---------------------------------------------------------------------------
// MANUAL TEST GUIDE — Accounts
// File: accounts.spec.js   |   Page: /accounts
// Run:  npm.cmd run test:accounts -- --headed
//
// What this test does (repeat these steps by hand in UAT):
//   1. Open /accounts and check columns (Business Name, Email, Created By,
//      Created At, Status, Actions) and toolbar (Search, Add, Export, Rows).
//   2. Search an existing business name; search junk -> "No records found".
//   3. Add -> Create Account: business name required, email optional/invalid.
//   4. Fill a draft then Cancel -> reopening is empty.
//   5. Row menu View -> account details; Edit -> business name locked, unsaved
//      email edits are discarded on Cancel.
//   6. Pagination Next/First; refresh keeps you signed in on /accounts.
//   7. A1 Check the Home link + Accounts heading and a numeric Total badge.
//   8. A2 Refresh and confirm the Total number did not change.
//   9. A3 A row shows an avatar, email box, Created By, a date such as
//      "October 16, 2026", and an Active/Disabled badge.
//  10. A4 An account with no email shows "-" in the Email column.
//  11. A5 The header checkbox and one checkbox per row are visible.
//  12. B1 Search an email and note that this build does not match email text;
//      then search a business name and confirm only matching rows show.
//  13. B2 Search in UPPERCASE and lowercase; both return the same Total.
//  14. B3 Search with leading/trailing spaces; the total matches the trimmed
//      search.
//  15. B4 Search %, an apostrophe, <script> text, and 300+ characters; the
//      page must not crash or open an alert.
//  16. B5 Search, refresh, and note whether the query is kept in the box.
//  17. B6 Search, then change Rows per page; the filtered Total stays correct.
//  18. C1 Click Business Name, choose Asc then Desc; the first rows change.
//  19. C2 Sort by Email and confirm the visible order changes.
//  20. C3 Sort by Created At and confirm the visible dates change order.
//  21. C4 Sort by Created By and Status; note whether the visible order
//      changes (many rows share the same owner/status).
//  22. C5 Go to page 2 and sort by Business Name; the table still works.
//  23. D1 Tick one row -> "1 of 20 rows selected"; tick the header ->
//      "20 of 20"; untick the header -> "0 of 20".
//  24. D2 Select a row, go to page 2, and note that selection resets.
//  25. D3 Select a row, run a search, and note that selection resets.
//  26. E1 Click the small arrow beside Add; the Import menu opens.
//  27. E2 Create Account shows the title, the red * on Business Name, and
//      closes with the X button and with Esc.
//  28. E3 Spaces-only, 300+ character, and script-like names are handled
//      without a crash.
//  29. E4 Emails without @ or ending with @ show "Invalid email format";
//      note the app accepts a@b.
//  30. E5 Surround an email with spaces and note whether it is trimmed or
//      rejected.
//  31. E6 Do not press Enter in the form: it submits and creates a record.
//  32. E7 Duplicate name/email is checked by hand because submitting it
//      creates data.
//  33. E8 Create one unique PW account, confirm it appears and Total +1,
//      then clean it up.
//  34. F1 Export opens the "Select Fields to Export" dialog.
//  35. F2 "Choose which data fields to include (N records total)" matches the
//      Total badge.
//  36. F3 CSV/Excel start disabled and "Select at least one field" is shown.
//  37. F4 Tick one field -> buttons enabled, "1 of 19"; Select All -> "19 of 19";
//      untick -> "0 of 19".
//  38. F5 Scroll the field list to Shared With, Created At, Updated At.
//  39. F6 Current Page (20) is selected; All Records (43) changes the summary
//      to "43 rows (all records) will be exported".
//  40. F7 Selected (0) is disabled; ticking two rows makes Selected (2)
//      available.
//  41. F8 Export CSV downloads a file ending in .csv.
//  42. F9 Export Excel downloads a file ending in .xlsx.
//  43. F10 The X button and Esc close the Export dialog.
//  44. G1 View menu shows List/Card and the five column checkboxes.
//  45. G2 Card layout replaces the table and each card shows the name,
//      status, email, owner, "Updated ... ago", and Open.
//  46. G3 Click a card to open details, then switch back to List.
//  47. G4 Untick Email; the Email column disappears. Tick it to restore.
//  48. G5 Type in "Search fields..." to filter the column list.
//  49. G6 Column drag reordering is manual-only (no draggable handle).
//  50. G7 Refresh after changing layout/columns and note what persists.
//  51. H1 Open Rows per page and check the 20/30/40/50 options.
//  52. H2 Choose a bigger page size; more rows show and "Page 1 of N" changes.
//  53. H3 Use the last-page button; Next is disabled there.
//  54. H4 From the last page, Previous goes back one page.
//  55. H5 Count the rows on the last page; it is <= the page size.
//  56. H6 Total, page count and page size add up correctly.
//  57. I1 The row menu shows View, Edit and Delete.
//  58. I2 Esc and clicking outside close the row menu.
//  59. I3 Edit with an invalid email; the error shows and Update is disabled.
//  60. I4 Edit and save a new email; confirm it in the list, then restore the
//      old email.
//  61. I5 Edit and clear the email; note the Update state, then Cancel.
//  62. J1 Drawer header shows the name, status badge, email and owner.
//  63. J2 Drawer shows four summary boxes: Status, Created Via, Shared With,
//      Owner (displayed in uppercase by CSS).
//  64. J3 Scroll the drawer and check Account Information, Account Owner,
//      Contact Information, Address Information, Sharing, Status, Activity.
//  65. J4 The drawer business name and email match the list row.
//  66. J5 Created At and Last Updated show a date and time.
//  67. J6 The drawer closes with the X button and with Esc.
//  68. J7 Account Workspace opens /accounts/<id>.
//  69. K1 Workspace shows the title, status, profile, email and "0 contacts".
//  70. K2 Details tab shows Business Name, Email, Created By, Created At and
//      Last Updated with the same values as the list.
//  71. K3 The back arrow returns to /accounts.
//  72. K4 Contacts tab shows "No contacts linked yet".
//  73. K5 Assign contacts opens "Assign to Contacts" with a searchable combo.
//  74. K6 Close the Assign dialog without saving; contacts stay at 0.
//  75. K7 Communication, Appointments, Notes and Documents tabs are visible.
//  76. K8 Notes shows "No notes yet", Add New Note and Search notes.
//  77. K9 Documents shows All/Internal/Sent/Received, "No documents attached"
//      and Add Document.
//  78. K10 The bottom bar shows Email, SMS, WhatsApp and Call.
//  79. K11 Refresh the workspace and confirm the same account stays.
//  80. K12 Open a fake account id; a friendly disabled/unnamed account shows.
//  81. L1 Open /accounts without a session; it redirects to /login.
//  82. L2 Log out, press Back, and confirm accounts are not shown.
//  83. L3 The sidebar highlights Accounts; footer links and v1.1.1 are shown.
//  84. L4 Check 375px and 768px widths; the page does not overflow.
//  85. L5 Mock a 500 on the accounts API; a friendly empty state is shown.
//  86. L6 Reload the page and confirm there are no console/page errors.
// ---------------------------------------------------------------------------
import { test, expect } from '@playwright/test'; // Playwright runner + assertions (test, expect)
import { randomUUID } from 'node:crypto'; // randomUUID builds unique fake values
import accountsData from '../TestData/accounts.data.js'; // Shared fake account strings for forms/searches

const baseUrl = process.env.FRANMANTRA_URL || ''; // Base site URL from .env (empty if not set)
const loginUrl = `${baseUrl}/login`; // Login page URL
const accountsUrl = `${baseUrl}/accounts`; // Accounts page URL
const email = process.env.FRANMANTRA_EMAIL || ''; // Login email from .env
const password = process.env.FRANMANTRA_PASSWORD || ''; // Login password from .env

test.use({ trace: 'off', video: 'off', screenshot: 'off' }); // Disable recording of sensitive data

/** The data rows on the Accounts table (each row has an Open menu button). */
function dataRows(page) {
  return page.getByRole('row').filter({ has: page.getByRole('button', { name: 'Open menu', exact: true }) }); // One locator for all data rows
}

/** The Search records box. */
function searchBox(page) {
  return page.getByPlaceholder('Search records...'); // The global search input
}

/** The toolbar View button. */
function viewButton(page) {
  return page.getByRole('main').getByRole('button', { name: 'View', exact: true }).first(); // View opens layout/columns
}

/** Wait a short, deliberate moment for a debounced search or animation. */
async function settle(page) {
  await page.waitForTimeout(1_200); // Give the UAT UI time to finish filtering/animating
}

/** Read the Total badge as a number (the badge is hidden when there are no rows). */
async function readTotal(page) {
  let text = ''; // The last main-panel text we read
  await expect.poll(async () => { // Wait until the list has rendered a Total or its empty state
    text = await page.getByRole('main').innerText(); // Read the whole main panel
    return /Total\s+\d+/.test(text) || /No records found/.test(text); // A number or the empty state is visible
  }, { timeout: 15_000 }).toBe(true); // Give the UAT UI time to render the list
  return Number(text.match(/Total\s+(\d+)/)?.[1] ?? 0); // Return the number beside "Total" (or 0 when hidden)
}

/** Read "Page X of Y" as numbers. */
async function readPageInfo(page) {
  const text = await page.getByRole('main').innerText(); // Read the whole main panel
  const match = text.match(/Page (\d+) of (\d+)/); // Find the page indicator
  return { current: Number(match?.[1] ?? 0), total: Number(match?.[2] ?? 0) }; // Return both numbers
}

/** Read the visible business names in table order. */
async function readNames(page) {
  const names = await page.getByRole('table').locator('tbody tr td:nth-child(2)').allInnerTexts(); // Read column 2
  return names.map(value => value.trim()).filter(Boolean); // Clean the values
}

/** Read one table column in visible order (0 = checkbox, 1 = name, 2 = email...). */
async function readColumn(page, cellIndex) {
  const values = await page.getByRole('table').locator(`tbody tr td:nth-child(${cellIndex + 1})`).allInnerTexts(); // Read that cell from every row
  return values.map(value => value.trim()); // Clean the values
}

/** Search and wait for the debounce. */
async function searchFor(page, value) {
  await searchBox(page).fill(value); // Type the search text
  await settle(page); // Wait for the filtered result
}

/** Wait until at least one data row exists. */
async function waitForRows(page) {
  await expect.poll(async () => dataRows(page).count()).toBeGreaterThan(0); // Poll until the table has a row
}

/** Choose a Rows per page value. */
async function chooseRowsPerPage(page, value) {
  await page.getByRole('combobox', { name: 'Rows per page', exact: true }).click(); // Open the selector
  await page.getByRole('option', { name: String(value), exact: true }).click(); // Pick the requested value
  await settle(page); // Wait for the table to refresh
}

/** Open the View menu and return it. */
async function openViewMenu(page) {
  await viewButton(page).click(); // Click View
  const menu = page.getByRole('menu').first(); // The first menu is the View menu
  await expect(menu).toBeVisible(); // Wait for it to open
  return menu; // Give the caller the menu
}

/** Open a row's three-dot menu. */
async function openRowMenu(page, row) {
  await row.getByRole('button', { name: 'Open menu', exact: true }).click(); // Click the row menu button
  const menu = page.getByRole('menu').first(); // The row menu
  await expect(menu).toBeVisible(); // Wait for it to open
  return menu; // Give the caller the menu
}

/** Sort a column through its header menu. */
async function sortColumn(page, label, direction) {
  await page.getByRole('columnheader', { name: new RegExp(`^${label}`) }).getByRole('button').click(); // Open the column menu
  const menu = page.getByRole('menu').first(); // The column menu
  await expect(menu).toBeVisible(); // Wait for Asc/Desc/Hide
  await menu.getByRole('menuitem', { name: direction, exact: true }).click(); // Pick Asc or Desc
  await expect.poll(async () => dataRows(page).count()).toBeGreaterThan(0); // Wait for the sorted rows
  await page.waitForTimeout(800); // Let the animation finish
}

/** Open the Export dialog and return it. */
async function openExportDialog(page) {
  await page.getByRole('button', { name: 'Export', exact: true }).click(); // Click Export
  const dialog = page.getByRole('dialog', { name: 'Select Fields to Export', exact: true }); // The export dialog
  await expect(dialog).toBeVisible(); // Wait for it to open
  return dialog; // Give the caller the dialog
}

/** Open the first account's detail drawer and return useful values. */
async function openFirstAccountDrawer(page) {
  const row = dataRows(page).first(); // The first data row
  const name = (await row.getByRole('cell').nth(1).innerText()).trim(); // Its business name
  const emailText = (await row.getByRole('cell').nth(2).innerText()).trim(); // Its email (or "-")
  const owner = (await row.getByRole('cell').nth(3).innerText()).trim(); // Its Created By name
  await openRowMenu(page, row); // Open the row menu
  await page.getByRole('menuitem', { name: 'View', exact: true }).click(); // Click View
  const drawer = page.getByRole('dialog', { name: 'Account', exact: true }); // The details drawer
  await expect(drawer).toBeVisible(); // Wait for the drawer
  return { drawer, name, emailText, owner }; // Return the values for comparisons
}

/** Open the Account Workspace from the first row. */
async function openWorkspace(page) {
  const details = await openFirstAccountDrawer(page); // Open the drawer first
  await details.drawer.getByRole('button', { name: 'Account Workspace', exact: true }).click(); // Click Account Workspace
  await page.waitForURL(/\/accounts\/[a-f0-9]{24}$/, { timeout: 30_000 }); // Wait for /accounts/<id>
  await expect(page.getByText('Account details', { exact: true })).toBeVisible({ timeout: 20_000 }); // Wait for the page title
  return { ...details, url: page.url() }; // Return the details plus the URL
}

/** Open the account menu (the avatar in the top bar). */
async function openAccountMenu(page) {
  await page.getByRole('button', { name: 'Account menu', exact: true }).click(); // Click the avatar button
  const menu = page.getByRole('dialog').filter({ hasText: 'Logout' }).last(); // The account dialog contains Logout
  await expect(menu).toBeVisible(); // Wait for it to open
  return menu; // Give the caller the dialog
}

/** Watch the accounts API so a test can clean up only the record it created. */
function watchAccountsApi(page) {
  const state = { auth: '', origin: '' }; // Remember the session header and API origin
  page.on('request', request => { // Listen to outgoing requests
    if (state.auth) return; // Stop after the first authorised call
    if (!request.url().includes('/territory')) return; // Only the accounts API
    const header = request.headers()['authorization']; // Read the session header
    if (!header) return; // Ignore anonymous calls
    state.auth = header; // Remember the header
    state.origin = new URL(request.url()).origin; // Remember the API host
  });
  return state; // The caller can inspect auth/origin later
}

/** Delete a record that this suite created, by its unique name. */
async function deleteTestAccount(page, api, name) {
  if (!api.auth || !api.origin) return false; // Nothing to use, so leave the record for manual cleanup
  await searchFor(page, name); // Find the unique record
  if ((await dataRows(page).count()) !== 1) return false; // Only delete an exact single match
  const row = dataRows(page).first(); // The matching row
  const rowName = (await row.getByRole('cell').nth(1).innerText()).trim(); // Read its name
  if (rowName !== name) return false; // Extra safety: never delete another record
  await openRowMenu(page, row); // Open the row menu
  await page.getByRole('menuitem', { name: 'View', exact: true }).click({ timeout: 15_000 }); // Open View
  const drawer = page.getByRole('dialog', { name: 'Account', exact: true }); // The details drawer
  await drawer.getByRole('button', { name: 'Account Workspace', exact: true }).click({ timeout: 15_000 }); // Open the workspace
  await page.waitForURL(/\/accounts\/[a-f0-9]{24}$/, { timeout: 30_000 }); // Wait for the id URL
  const id = page.url().split('/').pop(); // Read the record id
  const status = await page.evaluate(async ({ origin, authorization, recordId }) => { // Call the same API the app uses
    const response = await fetch(`${origin}/territory/${recordId}`, { method: 'DELETE', headers: { Authorization: authorization } }); // Delete this exact id
    return response.status; // Return the status code
  }, { origin: api.origin, authorization: api.auth, recordId: id });
  return status >= 200 && status < 300; // True only on success
}

test.describe('FranMantra Accounts', () => { // Group all Accounts checks
  test.setTimeout(90_000); // Allow up to 90 seconds per test

  test.beforeEach(async ({ page }) => { // Runs before every test: log in and open Accounts
    if (!email || !password) { // If credentials are missing...
      throw new Error('Set FRANMANTRA_EMAIL and FRANMANTRA_PASSWORD in .env or the environment.'); // ...stop with a clear message
    }
    await page.goto(loginUrl, { waitUntil: 'domcontentloaded' }); // 1) Open the login page once the DOM is ready
    const onLoginPage = new URL(page.url()).pathname === '/login'; // 2) Is the login form showing (no existing session)?
    if (onLoginPage) { // 3) Only run the login steps when we are really on /login
      await expect(page.getByRole('button', { name: 'Proceed', exact: true })).toBeVisible({ timeout: 30_000 }); // 4) Wait for the form to render (same pattern as login.spec.js)
      await page.getByPlaceholder('eg. yourname@yourdomain.com').fill(email, { timeout: 30_000 }); // 5) Type the email
      await page.getByRole('button', { name: 'Proceed', exact: true }).click({ timeout: 30_000 }); // 6) Advance to the password step
      await page.locator('input[name="password"]').fill(password); // 7) Type the password
      await page.getByRole('button', { name: 'Sign in', exact: true }).click(); // 8) Sign in
    }
    await page.getByRole('navigation').getByRole('link', { name: 'Accounts', exact: true }).click(); // 9) Open Accounts from the nav
    await expect(page).toHaveURL(accountsUrl); // 10) Confirm the URL
    await expect(page.getByRole('table')).toBeVisible({ timeout: 20_000 }); // 11) The accounts table is visible
    await expect(page.getByRole('button', { name: 'Open menu', exact: true }).first()).toBeVisible({ timeout: 20_000 }); // 12) The first row menu loads
  });

  test('shows the account list, columns and toolbar', async ({ page }) => { // Test: list + toolbar
    await expect(page.getByRole('tab', { name: 'Accounts', exact: true })).toHaveAttribute('aria-selected', 'true'); // Accounts tab is selected
    for (const name of ['Business Name', 'Email', 'Created By', 'Created At', 'Status', 'Actions']) { // Expected columns
      await expect(page.getByRole('columnheader', { name, exact: true })).toBeVisible(); // Each column header is visible
    }
    await expect(page.getByPlaceholder('Search records...')).toBeEditable(); // Search box is editable
    await expect(page.getByRole('button', { name: 'Add', exact: true })).toBeEnabled(); // Add button is enabled
    await expect(page.getByRole('button', { name: 'Export', exact: true })).toBeVisible(); // Export button is visible
    await expect(page.getByRole('combobox', { name: 'Rows per page', exact: true })).toBeVisible(); // Rows-per-page selector is visible
  });

  test('finds an existing account by business name', async ({ page }) => { // Test: search finds a known row
    const firstRow = page.getByRole('row').filter({ has: page.getByRole('button', { name: 'Open menu', exact: true }) }).first(); // The first data row (has a row menu)
    const businessName = (await firstRow.getByRole('cell').nth(1).innerText()).trim(); // Read the business name from column 2
    await page.getByPlaceholder('Search records...').fill(businessName); // Search for that exact business name
    await expect(page.getByRole('cell', { name: businessName, exact: true }).first()).toBeVisible(); // The matching row is shown
    // Wait for the debounced search to finish filtering all displayed rows.
    await expect.poll(async () => { // Keep checking until...
      const names = await page.getByRole('table').locator('tbody tr td:nth-child(2)').allTextContents(); // ...read all names in column 2
      return names.length > 0 && names.every(name => name.toLowerCase().includes(businessName.toLowerCase())); // ...every row contains the search text
    }).toBe(true); // Pass once the condition is true
  });

  test('shows no matches for an unknown account and restores the list when cleared', async ({ page }) => { // Test: no-match + clear
    const search = page.getByPlaceholder('Search records...'); // Search box
    await search.fill(`${accountsData.noMatchPrefix}${randomUUID()}`); // Type a unique value that cannot exist
    await expect(page.getByRole('main').getByText('No records found', { exact: true })).toBeVisible({ timeout: 10_000 }); // Empty state appears
    await expect(page.getByRole('button', { name: 'Open menu', exact: true })).toHaveCount(0); // No data rows remain
    await search.clear(); // Clear the search
    await expect(page.getByRole('button', { name: 'Open menu', exact: true }).first()).toBeVisible({ timeout: 10_000 }); // Rows come back
  });

  test('requires a business name and allows an optional email', async ({ page }) => { // Test: create form validation
    await page.getByRole('button', { name: 'Add', exact: true }).click(); // Open the create form
    const dialog = page.getByRole('dialog', { name: 'Create Account', exact: true }); // The Create Account dialog
    await expect(dialog.getByRole('button', { name: 'Add Account', exact: true })).toBeDisabled(); // Submit disabled with empty name
    await dialog.getByPlaceholder('eg. franmantra').fill(accountsData.formValidationName); // Type a business name
    await expect(dialog.getByPlaceholder('eg. info@franmantra.com')).toHaveValue(''); // Email stays optional/empty
    await expect(dialog.getByRole('button', { name: 'Add Account', exact: true })).toBeEnabled(); // Submit is enabled with a name
    await dialog.getByPlaceholder('eg. franmantra').clear(); // Clear the business name
    await expect(dialog.getByRole('button', { name: 'Add Account', exact: true })).toBeDisabled(); // Submit disabled again
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel the form
    await expect(dialog).toBeHidden(); // Dialog is closed
  });

  test('rejects an invalid email in the create form', async ({ page }) => { // Test: invalid email handling
    await page.getByRole('button', { name: 'Add', exact: true }).click(); // Open the create form
    const dialog = page.getByRole('dialog', { name: 'Create Account', exact: true }); // The dialog
    await dialog.getByPlaceholder('eg. franmantra').fill(accountsData.emailValidationName); // Type a business name
    await dialog.getByPlaceholder('eg. info@franmantra.com').fill(accountsData.invalidEmail); // Type an invalid email
    await dialog.getByPlaceholder('eg. franmantra').click(); // Move focus so validation runs
    await expect(dialog.getByText('Invalid email format', { exact: true })).toBeVisible(); // Error message appears
    await expect(dialog.getByRole('button', { name: 'Add Account', exact: true })).toBeDisabled(); // Submit is blocked
    await dialog.getByPlaceholder('eg. info@franmantra.com').fill(accountsData.validEmail); // Replace with a valid email
    await dialog.getByPlaceholder('eg. franmantra').click(); // Move focus again
    await expect(dialog.getByText('Invalid email format', { exact: true })).toBeHidden(); // Error clears
    await expect(dialog.getByRole('button', { name: 'Add Account', exact: true })).toBeEnabled(); // Submit is enabled
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel the form
  });

  test('discards a completed create form when cancelled', async ({ page }) => { // Test: draft discard on cancel
    const businessName = `${accountsData.cancelledNamePrefix} ${randomUUID()}`; // Unique draft business name
    await page.getByRole('button', { name: 'Add', exact: true }).click(); // Open the create form
    const dialog = page.getByRole('dialog', { name: 'Create Account', exact: true }); // The dialog
    await dialog.getByPlaceholder('eg. franmantra').fill(businessName); // Type the draft name
    await dialog.getByPlaceholder('eg. info@franmantra.com').fill(accountsData.validEmail); // Type a valid email
    await expect(dialog.getByRole('button', { name: 'Add Account', exact: true })).toBeEnabled(); // Submit would be allowed
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel instead of saving
    await expect(dialog).toBeHidden(); // Dialog closes
    await page.getByPlaceholder('Search records...').fill(businessName); // Search for the draft name
    await expect(page.getByRole('main').getByText('No records found', { exact: true })).toBeVisible({ timeout: 10_000 }); // It was never saved
    await page.getByRole('button', { name: 'Add', exact: true }).click(); // Reopen the form
    await expect(dialog.getByPlaceholder('eg. franmantra')).toHaveValue(''); // Name field is empty
    await expect(dialog.getByPlaceholder('eg. info@franmantra.com')).toHaveValue(''); // Email field is empty
  });

  test('opens the selected account details', async ({ page }) => { // Test: View details
    const row = page.getByRole('row').filter({ has: page.getByRole('button', { name: 'Open menu', exact: true }) }).first(); // First data row
    const businessName = (await row.getByRole('cell').nth(1).innerText()).trim(); // Read its business name
    await row.getByRole('button', { name: 'Open menu', exact: true }).click(); // Open the row menu
    await page.getByRole('menuitem', { name: 'View', exact: true }).click(); // Click View
    const dialog = page.getByRole('dialog', { name: 'Account', exact: true }); // The account details dialog
    await expect(dialog.getByRole('heading', { name: businessName, exact: true })).toBeVisible(); // Heading shows the business name
    await expect(dialog.getByRole('heading', { name: 'Account Information', exact: true })).toBeVisible(); // Account Information section
    await expect(dialog.getByRole('heading', { name: 'Contact Information', exact: true })).toBeVisible(); // Contact Information section
    await expect(dialog.getByRole('button', { name: 'Account Workspace', exact: true })).toBeVisible(); // Account Workspace button
    await dialog.getByRole('button', { name: 'Close', exact: true }).first().click(); // Close the dialog
    await expect(dialog).toBeHidden(); // Dialog is gone
  });

  test('locks the business name and discards unsaved email edits', async ({ page }) => { // Test: Edit rules + discard
    await page.getByRole('button', { name: 'Open menu', exact: true }).first().click(); // Open the first row menu
    await page.getByRole('menuitem', { name: 'Edit', exact: true }).click(); // Click Edit
    const dialog = page.getByRole('dialog', { name: 'Update Account', exact: true }); // Update Account dialog
    const emailInput = dialog.getByPlaceholder('eg. info@franmantra.com'); // The email field
    const originalEmail = await emailInput.inputValue(); // Remember the current email
    await expect(dialog.getByPlaceholder('eg. franmantra')).toBeDisabled(); // Business name is locked
    await expect(dialog.getByText('Business Name cannot be edited', { exact: true })).toBeVisible(); // Explanation is shown
    await expect(dialog.getByRole('button', { name: 'Update Account', exact: true })).toBeDisabled(); // Update disabled until changed
    await emailInput.fill(`${accountsData.editedEmailPrefix}${randomUUID()}${accountsData.editedEmailDomain}`); // Type a new email
    await expect(dialog.getByRole('button', { name: 'Update Account', exact: true })).toBeEnabled(); // Update is now enabled
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel without saving
    await expect(dialog).toBeHidden(); // Dialog closes
    await page.getByRole('button', { name: 'Open menu', exact: true }).first().click(); // Reopen the row menu
    await page.getByRole('menuitem', { name: 'Edit', exact: true }).click(); // Click Edit again
    await expect(emailInput).toHaveValue(originalEmail); // Old email is still there (edit was discarded)
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Close the dialog
  });

  test('moves to the next page and returns to the first page', async ({ page }) => { // Test: pagination
    const next = page.getByRole('button', { name: 'Go to next page', exact: true }); // Next page button
    test.skip(await next.isDisabled(), 'Pagination requires more than one page of accounts.'); // Skip if there is only one page
    await expect(page.getByRole('button', { name: 'Go to previous page', exact: true })).toBeDisabled(); // Previous disabled on page 1
    await next.click(); // Go to page 2
    await expect(page.getByRole('main')).toContainText(/Page 2 of \d+/); // Page 2 is shown
    await page.getByRole('button', { name: 'Go to first page', exact: true }).click(); // Jump back to page 1
    await expect(page.getByRole('main')).toContainText(/Page 1 of \d+/); // Page 1 is shown
    await expect(page.getByRole('button', { name: 'Go to previous page', exact: true })).toBeDisabled(); // Previous disabled again
  });

  test('keeps Accounts accessible after refresh', async ({ page }) => { // Test: refresh persistence
    await page.reload(); // Refresh the page
    await expect(page).toHaveURL(accountsUrl); // Still on /accounts
    await expect(page.getByRole('button', { name: 'Open menu', exact: true }).first()).toBeVisible({ timeout: 20_000 }); // Rows load again
    await expect(page.getByRole('button', { name: 'Account menu', exact: true })).toContainText(email); // Still signed in as your email
    await expect(page.getByRole('tab', { name: 'Accounts', exact: true })).toHaveAttribute('aria-selected', 'true'); // Accounts tab still selected
  });

  // -------------------------------------------------------------------------
  // A. List page layout
  // -------------------------------------------------------------------------

  test('A1 - shows the Home > Accounts breadcrumb and a numeric Total badge', async ({ page }) => { // Test: breadcrumb + total
    await expect(page.getByRole('link', { name: 'Home', exact: true })).toBeVisible(); // The Home crumb is a link
    await expect(page.getByText('Accounts', { exact: true }).first()).toBeVisible(); // The Accounts crumb/heading is shown
    const total = await readTotal(page); // Read the Total badge
    expect(total).toBeGreaterThan(0); // A real list has at least one account
  });

  test('A2 - keeps the same Total number after a refresh', async ({ page }) => { // Test: total stability
    const before = await readTotal(page); // Read Total before refresh
    await page.reload({ waitUntil: 'domcontentloaded' }); // Refresh the page
    await waitForRows(page); // Wait for rows again
    const after = await readTotal(page); // Read Total after refresh
    expect(after).toBe(before); // The number must not change
  });

  test('A3 - each row shows an avatar, email, owner, date and status badge', async ({ page }) => { // Test: row content
    const row = dataRows(page).first(); // The first data row
    await expect(row.locator('img[alt="Initials Avatar"]').first()).toBeVisible(); // The Created By avatar
    const emailText = (await row.getByRole('cell').nth(2).innerText()).trim(); // Read the Email cell
    expect(emailText === '-' || emailText.includes('@')).toBe(true); // It is an email or a dash
    expect((await row.getByRole('cell').nth(3).innerText()).trim().length).toBeGreaterThan(0); // Created By is not empty
    await expect(row.getByRole('cell').nth(4)).toContainText(/(January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, \d{4}/); // Date format
    await expect(row.getByRole('cell').nth(5)).toContainText(/Active|Disabled|Inactive/); // A status badge
  });

  test('A4 - shows a dash for an account with no email', async ({ page }) => { // Test: empty email
    const rows = dataRows(page); // All data rows
    const count = await rows.count(); // How many rows
    let found = false; // Did we see a dash?
    for (let index = 0; index < count; index += 1) { // Check each row
      const value = (await rows.nth(index).getByRole('cell').nth(2).innerText()).trim(); // Read the email cell
      if (value === '-') { found = true; break; } // Stop at the first dash
    }
    test.skip(!found, 'No account without an email is on this page; the dash case needs data.'); // Skip when there is no example
    expect(found).toBe(true); // The dash is visible
  });

  test('A5 - shows the header checkbox and a checkbox on every row', async ({ page }) => { // Test: checkboxes
    await expect(page.getByRole('checkbox', { name: 'Select all', exact: true })).toBeVisible(); // The header checkbox
    const rowBoxes = page.getByRole('checkbox', { name: 'Select row', exact: true }); // The row checkboxes
    expect(await rowBoxes.count()).toBe(await dataRows(page).count()); // One per data row
  });

  // -------------------------------------------------------------------------
  // B. Search
  // -------------------------------------------------------------------------

  test('B1 - notes the search matches business names, not email text', async ({ page }) => { // Test: search target
    const rows = dataRows(page); // All data rows
    const name = (await rows.first().getByRole('cell').nth(1).innerText()).trim(); // The first business name
    let targetEmail = ''; // An email on this page
    const count = await rows.count(); // How many rows
    for (let index = 0; index < count; index += 1) { // Find a row with an email
      const value = (await rows.nth(index).getByRole('cell').nth(2).innerText()).trim(); // Read the email cell
      if (value.includes('@')) { targetEmail = value; break; } // Use the first real email
    }
    const before = await readTotal(page); // Total before searching (read only while the full list is shown)
    if (targetEmail) { // Only when the page has an email to try
      await searchFor(page, targetEmail); // Search the exact email
      const emailHits = await dataRows(page).count(); // How many rows matched
      test.info().annotations.push({ type: 'observed', description: `Searching the email "${targetEmail}" returned ${emailHits} row(s); this build searches business names only.` }); // Record the real behaviour
      expect(emailHits).toBe(0); // The app does not match email text
      await searchBox(page).clear(); // Clear the search
      await settle(page); // Wait for the full list
    }
    await searchFor(page, name); // Search the business name instead
    const names = await readNames(page); // Visible names
    expect(names.length).toBeGreaterThan(0); // Something matched
    expect(names.every(value => value.toLowerCase().includes(name.toLowerCase()))).toBe(true); // Every row matches the name
    await searchBox(page).clear(); // Clear the search
    await settle(page); // Wait for the full list
    expect(await readTotal(page)).toBe(before); // The full list came back unchanged
  });

  test('B2 - returns the same result in UPPERCASE and lowercase', async ({ page }) => { // Test: case-insensitive search
    const rows = dataRows(page); // All data rows
    const name = (await rows.first().getByRole('cell').nth(1).innerText()).trim(); // Use the first business name
    await searchFor(page, name.toUpperCase()); // Search in uppercase
    const upperTotal = await readTotal(page); // Uppercase total
    await searchFor(page, name.toLowerCase()); // Search in lowercase
    const lowerTotal = await readTotal(page); // Lowercase total
    expect(upperTotal).toBe(lowerTotal); // Same number of matches
    await searchBox(page).clear(); // Clear the search
    await settle(page); // Wait for the full list
  });

  test('B3 - trims spaces around the search text', async ({ page }) => { // Test: whitespace search
    const rows = dataRows(page); // All data rows
    const name = (await rows.first().getByRole('cell').nth(1).innerText()).trim(); // Use the first business name
    await searchFor(page, name); // Search the plain name
    const plainTotal = await readTotal(page); // Total without spaces
    await searchFor(page, `  ${name}  `); // Search with spaces around it
    const spacedTotal = await readTotal(page); // Total with spaces
    expect(spacedTotal).toBe(plainTotal); // The app trims the query
    await searchBox(page).clear(); // Clear the search
    await settle(page); // Wait for the full list
  });

  test('B4 - survives special, script and very long search text', async ({ page }) => { // Test: hostile search
    let alertFired = false; // Track alerts
    page.on('dialog', async dialog => { alertFired = true; await dialog.dismiss(); }); // Dismiss any alert
    for (const value of ['%', "'", '<script>alert(1)</script>', 'x'.repeat(320)]) { // Try each hostile value
      await searchFor(page, value); // Type it
      await expect(page.getByRole('main')).toBeVisible(); // The page is still there
      expect(alertFired).toBe(false); // No alert was opened
    }
    await searchBox(page).clear(); // Clear the search
    await settle(page); // Wait for the list
    await waitForRows(page); // Rows are back
  });

  test('B5 - notes whether a search survives a refresh', async ({ page }) => { // Test: search + refresh
    const rows = dataRows(page); // All data rows
    const name = (await rows.first().getByRole('cell').nth(1).innerText()).trim(); // Use the first business name
    await searchFor(page, name); // Search it
    await page.reload({ waitUntil: 'domcontentloaded' }); // Refresh
    await page.getByRole('table').waitFor(); // Wait for the table
    await settle(page); // Wait for the filtered result
    const value = await searchBox(page).inputValue(); // Read the search box
    expect([name, '']).toContain(value); // It is either kept or cleared, not corrupted
    test.info().annotations.push({ type: 'observed', description: `After refresh the search box was "${value || '(empty)'}".` }); // Record the behaviour
  });

  test('B6 - keeps the filtered Total after changing Rows per page', async ({ page }) => { // Test: search + page size
    const rows = dataRows(page); // All data rows
    const name = (await rows.first().getByRole('cell').nth(1).innerText()).trim(); // Use the first business name
    await searchFor(page, name); // Search it
    const total = await readTotal(page); // Total for the search
    await chooseRowsPerPage(page, 50); // Show more rows per page
    expect(await readTotal(page)).toBe(total); // The filter total is unchanged
    const visible = await dataRows(page).count(); // Visible rows
    expect(visible).toBeLessThanOrEqual(total); // Never more than the total
  });

  // -------------------------------------------------------------------------
  // C. Sorting
  // -------------------------------------------------------------------------

  test('C1 - sorts Business Name from Asc to Desc', async ({ page }) => { // Test: business name order
    const before = await readNames(page); // Names before sorting
    await sortColumn(page, 'Business Name', 'Asc'); // Sort ascending
    const asc = await readNames(page); // Names ascending
    await sortColumn(page, 'Business Name', 'Desc'); // Sort descending
    const desc = await readNames(page); // Names descending
    expect(asc.length).toBeGreaterThan(0); // The table still has rows
    expect(desc).not.toEqual(asc); // The two directions differ
    test.info().annotations.push({ type: 'observed', description: `Business Name order changed from "${before[0]}" to "${asc[0]}" then "${desc[0]}".` }); // Record the first values
  });

  test('C2 - sorts Email and changes the visible order', async ({ page }) => { // Test: email order
    const before = await readColumn(page, 2); // Emails before sorting
    await sortColumn(page, 'Email', 'Asc'); // Sort ascending
    const asc = await readColumn(page, 2); // Emails ascending
    await sortColumn(page, 'Email', 'Desc'); // Sort descending
    const desc = await readColumn(page, 2); // Emails descending
    expect(asc.length).toBeGreaterThan(0); // Rows are present
    expect(desc).not.toEqual(asc); // The direction changes the order
    test.info().annotations.push({ type: 'observed', description: `Email order changed from "${before[0] || ''}" to "${asc[0] || ''}" then "${desc[0] || ''}".` }); // Record the first values
  });

  test('C3 - sorts Created At and changes the visible dates', async ({ page }) => { // Test: date order
    const before = await readColumn(page, 4); // Dates before sorting
    await sortColumn(page, 'Created At', 'Asc'); // Oldest first
    const asc = await readColumn(page, 4); // Dates ascending
    await sortColumn(page, 'Created At', 'Desc'); // Newest first
    const desc = await readColumn(page, 4); // Dates descending
    expect(asc.length).toBeGreaterThan(0); // Rows are present
    expect(desc).not.toEqual(asc); // The direction changes the order
    test.info().annotations.push({ type: 'observed', description: `Created At changed from "${before[0] || ''}" to "${asc[0] || ''}" then "${desc[0] || ''}".` }); // Record the first values
  });

  test('C4 - sorts Created By and Status without breaking the table', async ({ page }) => { // Test: other sort columns
    const beforeOwners = await readColumn(page, 3); // Owners before sorting
    await sortColumn(page, 'Created By', 'Asc'); // Sort by owner
    const afterOwners = await readColumn(page, 3); // Owners after sorting
    expect(afterOwners.length).toBeGreaterThan(0); // Rows are present
    await sortColumn(page, 'Status', 'Asc'); // Sort by status
    expect(await dataRows(page).count()).toBeGreaterThan(0); // Rows are present
    test.info().annotations.push({ type: 'observed', description: `Created By order changed: ${JSON.stringify(beforeOwners) !== JSON.stringify(afterOwners)}.` }); // Note whether it was visible
  });

  test('C5 - keeps sorting working on page 2', async ({ page }) => { // Test: sort a later page
    const next = page.getByRole('button', { name: 'Go to next page', exact: true }); // Next button
    test.skip(await next.isDisabled(), 'Sorting on page 2 needs more than one page.'); // Skip for a single page
    await next.click(); // Go to page 2
    await settle(page); // Wait for the rows
    await sortColumn(page, 'Business Name', 'Asc'); // Sort while on page 2
    const info = await readPageInfo(page); // Read the page number
    expect(info.total).toBeGreaterThan(1); // There are still multiple pages
    expect(await dataRows(page).count()).toBeGreaterThan(0); // Rows are shown
    test.info().annotations.push({ type: 'observed', description: `After sorting, the table shows page ${info.current} of ${info.total}.` }); // Note the page
  });

  // -------------------------------------------------------------------------
  // D. Row selection
  // -------------------------------------------------------------------------

  test('D1 - counts one row, all rows, and zero rows selected', async ({ page }) => { // Test: selection counter
    const rowBoxes = page.getByRole('checkbox', { name: 'Select row', exact: true }); // Row checkboxes
    const pageSize = await rowBoxes.count(); // Rows on this page
    const header = page.getByRole('checkbox', { name: 'Select all', exact: true }); // Header checkbox
    await rowBoxes.first().check(); // Tick one row
    await expect(page.getByRole('main')).toContainText(new RegExp(`1 of ${pageSize} rows? selected`)); // "1 of N"
    await header.check(); // Tick the header
    await expect(page.getByRole('main')).toContainText(new RegExp(`${pageSize} of ${pageSize} rows? selected`)); // "N of N"
    await header.uncheck(); // Untick the header
    await expect(page.getByRole('main')).toContainText(new RegExp(`0 of ${pageSize} rows? selected`)); // "0 of N"
  });

  test('D2 - notes that selection resets on page 2', async ({ page }) => { // Test: selection across pages
    const next = page.getByRole('button', { name: 'Go to next page', exact: true }); // Next button
    test.skip(await next.isDisabled(), 'Selection across pages needs more than one page.'); // Skip for a single page
    await page.getByRole('checkbox', { name: 'Select row', exact: true }).first().check(); // Select on page 1
    await next.click(); // Go to page 2
    await settle(page); // Wait for the rows
    const counter = (await page.getByRole('main').innerText()).match(/\d+ of \d+ rows? selected/)?.[0] ?? ''; // Read the counter
    expect(counter).toMatch(/^0 of \d+/); // Page 2 starts unselected
    test.info().annotations.push({ type: 'observed', description: `Page 2 counter: ${counter}.` }); // Record the behaviour
  });

  test('D3 - notes that selection resets after a search', async ({ page }) => { // Test: selection across search
    const rows = dataRows(page); // All data rows
    const name = (await rows.first().getByRole('cell').nth(1).innerText()).trim(); // Use the first business name
    await page.getByRole('checkbox', { name: 'Select row', exact: true }).first().check(); // Select a row
    await searchFor(page, name); // Search
    const counter = (await page.getByRole('main').innerText()).match(/\d+ of \d+ rows? selected/)?.[0] ?? ''; // Read the counter
    expect(counter).toMatch(/^0 of \d+/); // The filtered list starts unselected
    test.info().annotations.push({ type: 'observed', description: `After search the counter was: ${counter}.` }); // Record the behaviour
  });

  // -------------------------------------------------------------------------
  // E. Add button and create form
  // -------------------------------------------------------------------------

  test('E1 - opens the Import menu from the arrow beside Add', async ({ page }) => { // Test: Add dropdown
    const add = page.getByRole('button', { name: 'Add', exact: true }); // The Add button
    await add.locator('xpath=following-sibling::button[1]').click(); // Click the small arrow beside it
    const menu = page.getByRole('menu').first(); // The dropdown
    await expect(menu).toBeVisible(); // It opens
    await expect(menu).toContainText(/import/i); // It offers Import
    await page.keyboard.press('Escape'); // Close it
    await expect(menu).toBeHidden(); // It is hidden
  });

  test('E2 - shows the create title and required star, and closes with X and Esc', async ({ page }) => { // Test: dialog chrome
    await page.getByRole('button', { name: 'Add', exact: true }).click(); // Open the form
    const dialog = page.getByRole('dialog', { name: 'Create Account', exact: true }); // The dialog
    await expect(dialog).toBeVisible(); // It is open
    await expect(dialog.getByRole('heading', { name: 'Create Account', exact: true })).toBeVisible(); // The title
    const label = dialog.locator('label').filter({ hasText: 'Enter Business Name' }); // The Business Name label
    await expect(label).toContainText('*'); // It has the required star
    await dialog.getByRole('button', { name: 'Close', exact: true }).first().click(); // Click the X/Close button
    await expect(dialog).toBeHidden(); // It closes
    await page.getByRole('button', { name: 'Add', exact: true }).click(); // Reopen
    await page.keyboard.press('Escape'); // Press Esc
    await expect(dialog).toBeHidden(); // It closes
  });

  test('E3 - handles spaces-only, very long and script-like business names', async ({ page }) => { // Test: name edge cases
    let alertFired = false; // Track alerts
    page.on('dialog', async dialog => { alertFired = true; await dialog.dismiss(); }); // Dismiss any alert
    await page.getByRole('button', { name: 'Add', exact: true }).click(); // Open the form
    const dialog = page.getByRole('dialog', { name: 'Create Account', exact: true }); // The dialog
    const name = dialog.getByPlaceholder('eg. franmantra'); // The Business Name field
    const addAccount = dialog.getByRole('button', { name: 'Add Account', exact: true }); // The submit button
    await name.fill('   '); // Spaces only
    await dialog.getByPlaceholder('eg. info@franmantra.com').fill(accountsData.validEmail); // Add a valid email
    await name.click(); // Trigger validation
    await settle(page); // Wait for it
    expect(await addAccount.isDisabled()).toBe(true); // Spaces-only names are rejected
    await name.fill(accountsData.longBusinessName); // A 300+ character name
    await name.click(); // Trigger validation
    await settle(page); // Wait for it
    expect(await addAccount.isDisabled() || await dialog.getByText(/too long|maximum|characters/i).count() > 0).toBe(true); // Handled safely
    await name.fill(accountsData.scriptBusinessName); // Script-like text
    await name.click(); // Trigger validation
    await settle(page); // Wait for it
    expect(alertFired).toBe(false); // Nothing executed
    expect(await name.inputValue()).toContain('<script>'); // The text is still plain text
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel
  });

  test('E4 - rejects emails without @ and ending with @', async ({ page }) => { // Test: email rules
    await page.getByRole('button', { name: 'Add', exact: true }).click(); // Open the form
    const dialog = page.getByRole('dialog', { name: 'Create Account', exact: true }); // The dialog
    const name = dialog.getByPlaceholder('eg. franmantra'); // The name field
    const mail = dialog.getByPlaceholder('eg. info@franmantra.com'); // The email field
    const addAccount = dialog.getByRole('button', { name: 'Add Account', exact: true }); // The submit button
    await name.fill(accountsData.emailValidationName); // A valid name
    for (const value of ['no-at-sign', 'abc@', 'a b@example.com']) { // Clearly invalid addresses
      await mail.fill(value); // Type it
      await name.click(); // Trigger validation
      await settle(page); // Wait for it
      await expect(dialog.getByText('Invalid email format', { exact: true })).toBeVisible(); // The error shows
      await expect(addAccount).toBeDisabled(); // Submit is blocked
    }
    await mail.fill(accountsData.shortDomainEmail); // a@b (the app may accept it)
    await name.click(); // Trigger validation
    await settle(page); // Wait for it
    const shortDomainError = await dialog.getByText('Invalid email format', { exact: true }).count(); // Did it complain?
    test.info().annotations.push({ type: 'observed', description: `Email "${accountsData.shortDomainEmail}" shows an error: ${shortDomainError > 0}.` }); // Record the app's real rule
    await mail.fill(accountsData.validEmail); // A valid email
    await name.click(); // Trigger validation
    await expect(dialog.getByText('Invalid email format', { exact: true })).toBeHidden(); // The error clears
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel
  });

  test('E5 - notes how spaces around the email are handled', async ({ page }) => { // Test: email whitespace
    await page.getByRole('button', { name: 'Add', exact: true }).click(); // Open the form
    const dialog = page.getByRole('dialog', { name: 'Create Account', exact: true }); // The dialog
    const name = dialog.getByPlaceholder('eg. franmantra'); // The name field
    const mail = dialog.getByPlaceholder('eg. info@franmantra.com'); // The email field
    await name.fill(accountsData.emailValidationName); // A valid name
    await mail.fill(accountsData.spacedEmail); // Spaces around the address
    await name.click(); // Trigger validation
    await settle(page); // Wait for it
    const error = await dialog.getByText('Invalid email format', { exact: true }).count(); // Was it rejected?
    test.info().annotations.push({ type: 'observed', description: `Email with spaces shows an error: ${error > 0}; field value: "${await mail.inputValue()}".` }); // Record trim behaviour
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel
  });

  test('E6 - does not press Enter in the create form', async () => { // Test: Enter is destructive
    test.skip(true, 'Pressing Enter submits the form and creates a record, so it is verified by hand only.'); // Never submit by accident
  });

  test('E7 - checks duplicate name and email by hand only', async () => { // Test: duplicate data
    test.skip(true, 'Submitting a duplicate creates data; verify the duplicate warning by hand.'); // Avoid creating duplicates
  });

  test('E8 - creates one unique account and removes it again', async ({ page }) => { // Test: real create
    const api = watchAccountsApi(page); // Watch the accounts API for cleanup
    await page.reload({ waitUntil: 'domcontentloaded' }); // Reload so the API header is captured
    await waitForRows(page); // Wait for rows
    const before = await readTotal(page); // Total before creating
    const businessName = `${accountsData.createNamePrefix} ${randomUUID()}`; // Unique fake business name
    const accountEmail = `${accountsData.createdEmailPrefix}${randomUUID()}${accountsData.createdEmailDomain}`; // Unique fake email
    let created = false; // Did we create anything?
    try {
      await page.getByRole('button', { name: 'Add', exact: true }).click({ timeout: 15_000 }); // Open the form
      const dialog = page.getByRole('dialog', { name: 'Create Account', exact: true }); // The dialog
      await dialog.getByPlaceholder('eg. franmantra').fill(businessName); // Fill the unique name
      await dialog.getByPlaceholder('eg. info@franmantra.com').fill(accountEmail); // Fill the unique email
      await dialog.getByRole('button', { name: 'Add Account', exact: true }).click({ timeout: 15_000 }); // Create the test account
      created = true; // Mark that a record now exists
      await expect(dialog).toBeHidden({ timeout: 20_000 }); // Wait for the form to close
      await searchFor(page, businessName); // Search for the new account
      await expect(page.getByRole('cell', { name: businessName, exact: true }).first()).toBeVisible({ timeout: 20_000 }); // It appears
      await expect(page.getByRole('cell', { name: accountEmail, exact: true }).first()).toBeVisible(); // The email is shown
      await searchBox(page).clear(); // Clear the search
      await settle(page); // Wait for the full list
      expect(await readTotal(page)).toBe(before + 1); // The unfiltered Total went up by one
    } finally {
      if (created) { // Only clean up after a real create
        const deleted = await deleteTestAccount(page, api, businessName); // Delete only the unique test record
        expect(deleted, `The unique test account "${businessName}" was created but could not be cleaned up.`).toBe(true); // Fail loudly if cleanup fails
      }
    }
  });

  // -------------------------------------------------------------------------
  // F. Export dialog
  // -------------------------------------------------------------------------

  test('F1 - opens the Select Fields to Export dialog', async ({ page }) => { // Test: export opens
    const dialog = await openExportDialog(page); // Open it
    await expect(dialog.getByRole('heading', { name: 'Select Fields to Export', exact: true })).toBeVisible(); // The title
    await expect(dialog.getByText(/Choose which data fields to include/)).toBeVisible(); // The description
  });

  test('F2 - shows a record total that matches the Total badge', async ({ page }) => { // Test: export total
    const total = await readTotal(page); // Read the Total badge
    const dialog = await openExportDialog(page); // Open the dialog
    await expect(dialog.getByText(new RegExp(`\\(${total} records total\\)`))).toBeVisible(); // The same number
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close
  });

  test('F3 - starts with disabled export buttons and a field warning', async ({ page }) => { // Test: export disabled
    const dialog = await openExportDialog(page); // Open the dialog
    await expect(dialog.getByRole('button', { name: 'Export CSV', exact: true })).toBeDisabled(); // CSV disabled
    await expect(dialog.getByRole('button', { name: 'Export Excel', exact: true })).toBeDisabled(); // Excel disabled
    await expect(dialog.getByText('Select at least one field.', { exact: true })).toBeVisible(); // The warning
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close
  });

  test('F4 - enables one field, selects all fields, and clears the list', async ({ page }) => { // Test: field selection
    const dialog = await openExportDialog(page); // Open the dialog
    const fieldCount = await dialog.locator('[id^="field-"]').count(); // How many fields exist
    await dialog.locator('#field-email').check(); // Tick Email
    await expect(dialog.getByText(new RegExp(`1 of ${fieldCount} fields selected`))).toBeVisible(); // "1 of N"
    await expect(dialog.getByRole('button', { name: 'Export CSV', exact: true })).toBeEnabled(); // CSV enabled
    await expect(dialog.getByText('Select at least one field.', { exact: true })).toBeHidden(); // Warning gone
    await dialog.locator('#select-all-fields').check(); // Select all
    await expect(dialog.getByText(new RegExp(`${fieldCount} of ${fieldCount} fields selected`))).toBeVisible(); // "N of N"
    await dialog.locator('#select-all-fields').uncheck(); // Clear all
    await expect(dialog.getByText(new RegExp(`0 of ${fieldCount} fields selected`))).toBeVisible(); // "0 of N"
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close
  });

  test('F5 - scrolls to Shared With, Created At and Updated At', async ({ page }) => { // Test: export field list
    const dialog = await openExportDialog(page); // Open the dialog
    await dialog.getByText('Updated At', { exact: true }).scrollIntoViewIfNeeded(); // Scroll to the last field
    for (const field of ['Shared With', 'Created At', 'Updated At']) { // The fields at the bottom
      await expect(dialog.getByText(field, { exact: true })).toBeVisible(); // Each is visible
    }
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close
  });

  test('F6 - switches from Current Page to All Records', async ({ page }) => { // Test: export scope
    const total = await readTotal(page); // Total records
    const dialog = await openExportDialog(page); // Open the dialog
    await expect(dialog.getByRole('radio', { name: /Current Page/ })).toHaveAttribute('aria-checked', 'true'); // Current Page default
    await dialog.getByRole('radio', { name: /All Records/ }).click({ timeout: 15_000 }); // Choose All Records
    await expect(dialog.getByText(new RegExp(`${total} rows .*will be exported`))).toBeVisible(); // Summary uses the total
    await dialog.getByRole('button', { name: 'Close', exact: true }).click({ timeout: 15_000 }); // Close
  });

  test('F7 - keeps Selected disabled until two rows are ticked', async ({ page }) => { // Test: export selection
    let dialog = await openExportDialog(page); // Open the dialog
    await expect(dialog.getByRole('radio', { name: /Selected \(0\)/ })).toBeDisabled(); // Selected (0) disabled
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close
    const boxes = page.getByRole('checkbox', { name: 'Select row', exact: true }); // Row checkboxes
    await boxes.nth(0).check(); // Tick one
    await boxes.nth(1).check(); // Tick two
    dialog = await openExportDialog(page); // Reopen
    await expect(dialog.getByRole('radio', { name: /Selected \(2\)/ })).toBeEnabled(); // Selected (2) is available
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close
    await boxes.nth(0).uncheck(); // Clear selection
    await boxes.nth(1).uncheck(); // Clear selection
  });

  test('F8 - downloads a CSV file', async ({ page }) => { // Test: CSV download
    const dialog = await openExportDialog(page); // Open the dialog
    await dialog.locator('#field-email').check(); // Choose a field
    const downloadPromise = page.waitForEvent('download'); // Start waiting for the file
    await dialog.getByRole('button', { name: 'Export CSV', exact: true }).click(); // Export
    const download = await downloadPromise; // The downloaded file
    expect(download.suggestedFilename()).toMatch(/\.csv$/i); // It ends in .csv
    await download.delete(); // Do not leave the file behind
  });

  test('F9 - downloads an Excel file', async ({ page }) => { // Test: Excel download
    const dialog = await openExportDialog(page); // Open the dialog
    await dialog.locator('#field-email').check(); // Choose a field
    const downloadPromise = page.waitForEvent('download'); // Start waiting for the file
    await dialog.getByRole('button', { name: 'Export Excel', exact: true }).click(); // Export
    const download = await downloadPromise; // The downloaded file
    expect(download.suggestedFilename()).toMatch(/\.xlsx$/i); // It ends in .xlsx
    await download.delete(); // Do not leave the file behind
  });

  test('F10 - closes the Export dialog with X and Esc', async ({ page }) => { // Test: close export
    let dialog = await openExportDialog(page); // Open the dialog
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Click Close
    await expect(dialog).toBeHidden(); // It closes
    dialog = await openExportDialog(page); // Reopen
    await page.keyboard.press('Escape'); // Press Esc
    await expect(dialog).toBeHidden(); // It closes
  });

  // -------------------------------------------------------------------------
  // G. View menu, layout and columns
  // -------------------------------------------------------------------------

  test('G1 - opens View with List/Card and five columns', async ({ page }) => { // Test: View menu
    const menu = await openViewMenu(page); // Open the menu
    await expect(menu.getByText('Change layout', { exact: true })).toBeVisible(); // The layout heading
    await expect(menu.getByRole('menuitemradio', { name: 'List', exact: true })).toHaveAttribute('aria-checked', 'true'); // List selected
    await expect(menu.getByRole('menuitemradio', { name: 'Card', exact: true })).toHaveAttribute('aria-checked', 'false'); // Card not selected
    for (const name of ['Business Name', 'Email', 'Created By', 'Created At', 'Is Active']) { // The five column toggles
      await expect(menu.getByRole('checkbox', { name, exact: true })).toBeChecked(); // Each is checked
    }
    await page.keyboard.press('Escape'); // Close the menu
  });

  test('G2 - switches to Card layout and shows card content', async ({ page }) => { // Test: Card layout
    const owner = (await dataRows(page).first().getByRole('cell').nth(3).innerText()).trim(); // The owner shown on the first list row
    const menu = await openViewMenu(page); // Open View
    await menu.getByRole('menuitemradio', { name: 'Card', exact: true }).click({ timeout: 15_000 }); // Choose Card
    await expect(page.getByRole('table')).toHaveCount(0); // The table is gone
    const card = page.getByRole('article').filter({ has: page.getByRole('button', { name: /^View / }) }).first(); // The first account card (its overlay button has no text)
    await expect(card).toContainText(/account/i, { timeout: 20_000 }); // Wait until the card content renders
    const text = await card.innerText(); // Read the whole card
    expect(text).toMatch(/Active|Disabled|Inactive/); // Status badge
    expect(text).toMatch(/email/i); // Email label (rendered uppercase by CSS)
    expect(text).toContain(owner); // The owner name from the list row
    expect(text).toMatch(/Updated .* ago/); // Relative update time
    expect(text).toMatch(/Open/); // Open action
    await openViewMenu(page); // Reopen View
    await page.getByRole('menuitemradio', { name: 'List', exact: true }).click({ timeout: 15_000 }); // Return to List
    await expect(page.getByRole('table')).toBeVisible({ timeout: 20_000 }); // The table returns
  });

  test('G3 - opens details from a card and returns to the list', async ({ page }) => { // Test: card Open
    const menu = await openViewMenu(page); // Open View
    await menu.getByRole('menuitemradio', { name: 'Card', exact: true }).click(); // Choose Card
    const card = page.getByRole('main').getByRole('button', { name: /^View / }).first(); // First card
    await expect(card).toBeVisible({ timeout: 20_000 }); // Wait for it
    await card.click(); // Open the card
    const drawer = page.getByRole('dialog', { name: 'Account', exact: true }); // The details drawer
    await expect(drawer).toBeVisible(); // It opens
    await page.keyboard.press('Escape'); // Close it
    await expect(drawer).toBeHidden(); // It closes
    await openViewMenu(page); // Reopen View
    await page.getByRole('menuitemradio', { name: 'List', exact: true }).click(); // Return to List
    await expect(page.getByRole('table')).toBeVisible({ timeout: 20_000 }); // The table returns
  });

  test('G4 - hides and restores the Email column', async ({ page }) => { // Test: column toggle
    let menu = await openViewMenu(page); // Open View
    await menu.getByRole('checkbox', { name: 'Email', exact: true }).uncheck(); // Hide Email
    await page.keyboard.press('Escape'); // Close the menu so role queries see the table
    await settle(page); // Wait for the table
    await expect(page.getByRole('columnheader', { name: 'Email', exact: true })).toHaveCount(0); // The column is gone
    menu = await openViewMenu(page); // Reopen View
    await menu.getByRole('checkbox', { name: 'Email', exact: true }).check(); // Show Email
    await page.keyboard.press('Escape'); // Close the menu
    await expect(page.getByRole('columnheader', { name: 'Email', exact: true })).toBeVisible(); // The column returns
  });

  test('G5 - filters the column list with Search fields', async ({ page }) => { // Test: field search
    const menu = await openViewMenu(page); // Open View
    const fields = menu.getByPlaceholder('Search fields...'); // The field search box
    await fields.fill('created'); // Type a filter
    await expect(menu.getByRole('checkbox', { name: 'Created By', exact: true })).toBeVisible(); // Created By remains
    await expect(menu.getByRole('checkbox', { name: 'Created At', exact: true })).toBeVisible(); // Created At remains
    await expect(menu.getByRole('checkbox', { name: 'Business Name', exact: true })).toHaveCount(0); // Business Name is filtered out
    await fields.fill('zzzz'); // A filter with no matches
    await expect(menu.getByText('No fields found', { exact: true })).toBeVisible(); // The empty message
    await page.keyboard.press('Escape'); // Close
  });

  test('G6 - checks whether columns can be reordered by dragging', async ({ page }) => { // Test: drag reorder
    const menu = await openViewMenu(page); // Open View
    const handles = menu.locator('[draggable="true"], [data-rfd-drag-handle], [aria-label*="drag" i], [title*="drag" i]'); // Look for a drag handle
    const count = await handles.count(); // How many handles exist
    test.info().annotations.push({ type: 'observed', description: `Draggable column handles found: ${count}.` }); // Record the finding
    await page.keyboard.press('Escape'); // Close the menu
    test.skip(count === 0, 'No draggable column handle is exposed; reorder columns by hand.'); // Skip when the UI has no handle
    await handles.first().dragTo(handles.nth(1)); // Drag the first handle onto the second
    await settle(page); // Wait for the reorder
    expect(await page.getByRole('columnheader').count()).toBeGreaterThan(0); // The table is still usable
  });

  test('G7 - notes which layout and columns survive a refresh', async ({ page }) => { // Test: layout persistence
    const menu = await openViewMenu(page); // Open View
    await menu.getByRole('menuitemradio', { name: 'Card', exact: true }).click(); // Switch to Card
    await expect(page.getByRole('table')).toHaveCount(0); // Confirm Card
    await page.reload({ waitUntil: 'domcontentloaded' }); // Refresh
    await settle(page); // Wait for the page
    const tableCount = await page.getByRole('table').count(); // Is the table back?
    const cardCount = await page.getByRole('main').getByRole('button', { name: /^View / }).count(); // Are cards shown?
    expect(tableCount + cardCount).toBeGreaterThan(0); // One layout is present
    test.info().annotations.push({ type: 'observed', description: `After refresh: tables=${tableCount}, cards=${cardCount}.` }); // Record what persisted
    if (cardCount > 0) { // If cards persisted...
      await openViewMenu(page); // ...switch back to List
      await page.getByRole('menuitemradio', { name: 'List', exact: true }).click(); // Choose List
    }
  });

  // -------------------------------------------------------------------------
  // H. Rows per page and pagination
  // -------------------------------------------------------------------------

  test('H1 - shows the Rows per page options', async ({ page }) => { // Test: page size options
    await page.getByRole('combobox', { name: 'Rows per page', exact: true }).click(); // Open the selector
    for (const value of ['20', '30', '40', '50']) { // The options in this build
      await expect(page.getByRole('option', { name: value, exact: true })).toBeVisible(); // Each is visible
    }
    await page.keyboard.press('Escape'); // Close it
  });

  test('H2 - shows more rows when a bigger page size is chosen', async ({ page }) => { // Test: bigger page
    const total = await readTotal(page); // Total records
    test.skip(total <= 20, 'This check needs more than 20 records.'); // Skip when everything fits on one page
    const before = await readPageInfo(page); // Page count before
    await chooseRowsPerPage(page, 50); // Choose 50
    const rows = await dataRows(page).count(); // Visible rows
    const after = await readPageInfo(page); // Page count after
    expect(rows).toBeGreaterThan(20); // More than the old page size
    expect(after.total).toBeLessThanOrEqual(before.total); // Fewer (or equal) pages
    await chooseRowsPerPage(page, 20); // Restore the default
  });

  test('H3 - goes to the last page and disables Next there', async ({ page }) => { // Test: last page
    await page.getByRole('button', { name: 'Go to last page', exact: true }).click(); // Jump to the last page
    await settle(page); // Wait for it
    const info = await readPageInfo(page); // Read the page numbers
    expect(info.current).toBe(info.total); // We are on the last page
    await expect(page.getByRole('button', { name: 'Go to next page', exact: true })).toBeDisabled(); // Next is disabled
  });

  test('H4 - Previous goes back one page from the last page', async ({ page }) => { // Test: previous
    await page.getByRole('button', { name: 'Go to last page', exact: true }).click(); // Go to the last page
    await settle(page); // Wait
    const last = await readPageInfo(page); // Read the last page number
    test.skip(last.total <= 1, 'This check needs more than one page.'); // Skip for one page
    await page.getByRole('button', { name: 'Go to previous page', exact: true }).click(); // Go back
    await settle(page); // Wait
    const info = await readPageInfo(page); // Read the page
    expect(info.current).toBe(last.current - 1); // Exactly one page back
  });

  test('H5 - the last page has no more rows than the page size', async ({ page }) => { // Test: last page rows
    const pageSize = Number((await page.getByRole('combobox', { name: 'Rows per page', exact: true }).innerText()).match(/\d+/)?.[0] ?? 20); // Read the page size
    await page.getByRole('button', { name: 'Go to last page', exact: true }).click(); // Go to the last page
    await settle(page); // Wait
    const rows = await dataRows(page).count(); // Count the rows
    expect(rows).toBeGreaterThan(0); // The page is not empty
    expect(rows).toBeLessThanOrEqual(pageSize); // It never exceeds the page size
  });

  test('H6 - Total, page count and page size add up', async ({ page }) => { // Test: pagination math
    const total = await readTotal(page); // Total records
    const info = await readPageInfo(page); // Pages
    const pageSize = Number((await page.getByRole('combobox', { name: 'Rows per page', exact: true }).innerText()).match(/\d+/)?.[0] ?? 20); // Page size
    expect(total).toBeLessThanOrEqual(info.total * pageSize); // Not more than all pages can hold
    expect(total).toBeGreaterThan((info.total - 1) * pageSize); // Not so few that a page is unused
  });

  // -------------------------------------------------------------------------
  // I. Row menu
  // -------------------------------------------------------------------------

  test('I1 - shows View, Edit and Delete in the row menu', async ({ page }) => { // Test: row menu items
    const menu = await openRowMenu(page, dataRows(page).first()); // Open the first row menu
    await expect(menu.getByRole('menuitem', { name: 'View', exact: true })).toBeEnabled(); // View is available
    await expect(menu.getByRole('menuitem', { name: 'Edit', exact: true })).toBeEnabled(); // Edit is available
    const deleteItem = menu.getByRole('menuitem', { name: 'Delete', exact: true }); // Delete exists
    await expect(deleteItem).toBeVisible(); // It is shown
    test.info().annotations.push({ type: 'observed', description: `Delete is enabled: ${await deleteItem.isEnabled()}.` }); // Note its state
    await page.keyboard.press('Escape'); // Close
  });

  test('I2 - closes the row menu with Esc and with an outside click', async ({ page }) => { // Test: close row menu
    let menu = await openRowMenu(page, dataRows(page).first()); // Open it
    await page.keyboard.press('Escape'); // Press Esc
    await expect(menu).toBeHidden(); // It closes
    menu = await openRowMenu(page, dataRows(page).first()); // Reopen
    await page.mouse.click(8, 420); // Click a blank area outside the menu
    await expect(menu).toBeHidden(); // It closes
  });

  test('I3 - rejects an invalid email in the edit form', async ({ page }) => { // Test: edit validation
    await openRowMenu(page, dataRows(page).first()); // Open the row menu
    await page.getByRole('menuitem', { name: 'Edit', exact: true }).click({ timeout: 15_000 }); // Click Edit
    const dialog = page.getByRole('dialog', { name: 'Update Account', exact: true }); // The edit form
    const mail = dialog.getByPlaceholder('eg. info@franmantra.com'); // The email field
    await mail.fill('invalid-email'); // Type an invalid email
    await mail.blur(); // Blur the field to trigger validation (the business name is disabled)
    await expect(dialog.getByText('Invalid email format', { exact: true })).toBeVisible({ timeout: 15_000 }); // The error
    await expect(dialog.getByRole('button', { name: 'Update Account', exact: true })).toBeDisabled(); // Update blocked
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click({ timeout: 15_000 }); // Cancel
  });

  test('I4 - edits and saves an email, then restores the old one', async ({ page }) => { // Test: edit + restore
    const row = dataRows(page).filter({ hasText: '@' }).first(); // A row with a real email
    const name = (await row.getByRole('cell').nth(1).innerText()).trim(); // Its name
    const original = (await row.getByRole('cell').nth(2).innerText()).trim(); // Its old email
    const fresh = `${accountsData.editedEmailPrefix}${randomUUID()}${accountsData.editedEmailDomain}`; // A unique new email
    let changed = false; // Track whether we need to restore
    try {
      await openRowMenu(page, row); // Open the row menu
      await page.getByRole('menuitem', { name: 'Edit', exact: true }).click(); // Click Edit
      let dialog = page.getByRole('dialog', { name: 'Update Account', exact: true }); // The edit form
      await dialog.getByPlaceholder('eg. info@franmantra.com').fill(fresh); // Type the new email
      await dialog.getByRole('button', { name: 'Update Account', exact: true }).click(); // Save
      await expect(dialog).toBeHidden({ timeout: 20_000 }); // Wait for it to close
      changed = true; // We must restore
      await settle(page); // Let the table refresh
      await expect(page.getByRole('cell', { name: fresh, exact: true }).first()).toBeVisible({ timeout: 20_000 }); // The new email is shown
    } finally {
      if (changed) { // Restore only if the edit succeeded
        await settle(page); // Let the table settle
        const current = dataRows(page).filter({ has: page.getByRole('cell', { name, exact: true }) }).first(); // Find the same account
        await openRowMenu(page, current); // Open its menu
        await page.getByRole('menuitem', { name: 'Edit', exact: true }).click(); // Edit
        const dialog = page.getByRole('dialog', { name: 'Update Account', exact: true }); // The form
        await dialog.getByPlaceholder('eg. info@franmantra.com').fill(original); // Put the old email back
        await dialog.getByRole('button', { name: 'Update Account', exact: true }).click(); // Save
        await expect(dialog).toBeHidden({ timeout: 20_000 }); // Wait
        await settle(page); // Wait for the table
        await expect(page.getByRole('cell', { name: original, exact: true }).first()).toBeVisible({ timeout: 20_000 }); // The old email is back
      }
    }
  });

  test('I5 - notes what happens when the email is cleared', async ({ page }) => { // Test: clear email
    const row = dataRows(page).filter({ hasText: '@' }).first(); // A row with an email
    await openRowMenu(page, row); // Open the row menu
    await page.getByRole('menuitem', { name: 'Edit', exact: true }).click({ timeout: 15_000 }); // Click Edit
    const dialog = page.getByRole('dialog', { name: 'Update Account', exact: true }); // The edit form
    const mail = dialog.getByPlaceholder('eg. info@franmantra.com'); // The email field
    await mail.clear(); // Clear it
    await mail.blur(); // Blur the field to trigger validation (the business name is disabled)
    await settle(page); // Wait
    const enabled = await dialog.getByRole('button', { name: 'Update Account', exact: true }).isEnabled(); // Can it be saved?
    const error = await dialog.getByText('Invalid email format', { exact: true }).count(); // Is there an error?
    test.info().annotations.push({ type: 'observed', description: `Cleared email: Update enabled=${enabled}, error shown=${error > 0}.` }); // Record the behaviour
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click({ timeout: 15_000 }); // Cancel without saving
  });

  // -------------------------------------------------------------------------
  // J. View drawer (account details)
  // -------------------------------------------------------------------------

  test('J1 - shows the drawer header with name, status, email and owner', async ({ page }) => { // Test: drawer header
    const { drawer, name, emailText, owner } = await openFirstAccountDrawer(page); // Open the drawer
    await expect(drawer.getByRole('heading', { name, exact: true })).toBeVisible(); // The business name
    await expect(drawer.getByText(/Active|Disabled|Inactive/).first()).toBeVisible(); // The status badge
    if (emailText.includes('@')) { // When the row has an email...
      await expect(drawer).toContainText(emailText); // ...the drawer shows it
    } else { // Otherwise...
      await expect(drawer).toContainText(/N\/A|-/); // ...it shows a placeholder
    }
    await expect(drawer).toContainText(owner); // The owner name
    await drawer.getByRole('button', { name: 'Close', exact: true }).first().click(); // Close
  });

  test('J2 - shows the four summary boxes', async ({ page }) => { // Test: drawer summaries
    const { drawer } = await openFirstAccountDrawer(page); // Open the drawer
    for (const label of [/^status$/i, /^created via$/i, /^shared with$/i, /^owner$/i]) { // The four boxes (uppercase is CSS only)
      await expect(drawer.getByText(label).first()).toBeVisible(); // Each label is visible
    }
    await drawer.getByRole('button', { name: 'Close', exact: true }).first().click({ timeout: 15_000 }); // Close
  });

  test('J3 - shows all seven sections after scrolling', async ({ page }) => { // Test: drawer sections
    const { drawer } = await openFirstAccountDrawer(page); // Open the drawer
    for (const heading of [/^account information$/i, /^account owner$/i, /^contact information$/i, /^address information$/i, /^sharing$/i, /^status$/i, /^activity$/i]) { // The seven sections (uppercase is CSS only)
      await expect(drawer.getByRole('heading', { name: heading })).toBeVisible(); // Each is present
    }
    await drawer.getByRole('heading', { name: /^activity$/i }).scrollIntoViewIfNeeded(); // Scroll to the last one
    await expect(drawer.getByRole('heading', { name: /^activity$/i })).toBeVisible(); // It is visible
    await drawer.getByRole('button', { name: 'Close', exact: true }).first().click({ timeout: 15_000 }); // Close
  });

  test('J4 - the drawer name and email match the list row', async ({ page }) => { // Test: drawer values
    const { drawer, name, emailText } = await openFirstAccountDrawer(page); // Open the drawer
    await expect(drawer.getByRole('heading', { name, exact: true })).toBeVisible(); // The same name
    if (emailText.includes('@')) { // When the row has an email...
      await expect(drawer).toContainText(emailText); // ...the drawer matches
    } else { // Otherwise...
      await expect(drawer).toContainText(/N\/A|-/); // ...it shows a placeholder
    }
    await drawer.getByRole('button', { name: 'Close', exact: true }).first().click(); // Close
  });

  test('J5 - shows Created At and Last Updated with dates', async ({ page }) => { // Test: drawer dates
    const { drawer } = await openFirstAccountDrawer(page); // Open the drawer
    await drawer.getByText('Created At', { exact: true }).scrollIntoViewIfNeeded(); // Scroll to the dates
    await expect(drawer.getByText('Created At', { exact: true })).toBeVisible(); // The label
    await expect(drawer.getByText('Last Updated', { exact: true })).toBeVisible(); // The label
    await expect(drawer.getByText(/[A-Z][a-z]{2} \d{1,2}, \d{4}, \d{1,2}:\d{2}/).first()).toBeVisible(); // A date and time
    await drawer.getByRole('button', { name: 'Close', exact: true }).first().click(); // Close
  });

  test('J6 - closes the drawer with X and Esc', async ({ page }) => { // Test: close drawer
    let { drawer } = await openFirstAccountDrawer(page); // Open the drawer
    await drawer.getByRole('button', { name: 'Close', exact: true }).first().click(); // Click Close
    await expect(drawer).toBeHidden(); // It closes
    ({ drawer } = await openFirstAccountDrawer(page)); // Reopen
    await page.keyboard.press('Escape'); // Press Esc
    await expect(drawer).toBeHidden(); // It closes
  });

  test('J7 - opens Account Workspace from the drawer', async ({ page }) => { // Test: drawer workspace
    const { drawer } = await openFirstAccountDrawer(page); // Open the drawer
    await drawer.getByRole('button', { name: 'Account Workspace', exact: true }).click(); // Click the button
    await expect(page).toHaveURL(/\/accounts\/[a-f0-9]{24}$/, { timeout: 30_000 }); // The workspace URL
    await expect(page.getByText('Account details', { exact: true })).toBeVisible({ timeout: 20_000 }); // The page loaded
  });

  // -------------------------------------------------------------------------
  // K. Account Workspace page
  // -------------------------------------------------------------------------

  test('K1 - shows the workspace title, status, profile and 0 contacts', async ({ page }) => { // Test: workspace header
    const { name, emailText } = await openWorkspace(page); // Open it
    const main = page.getByRole('main'); // The page body
    await expect(page.getByText('Account details', { exact: true })).toBeVisible(); // The title
    await expect(main).toContainText(/Active|Disabled|Inactive/); // The status badge
    await expect(main).toContainText(name); // The account name
    await expect(main).toContainText('0 contacts'); // The contact count
    if (emailText.includes('@')) { // When there is an email...
      await expect(main).toContainText(emailText); // ...it is shown
    } else { // Otherwise...
      await expect(main).toContainText(/No account email on file|-/); // ...a placeholder is shown
    }
  });

  test('K2 - shows details that match the list values', async ({ page }) => { // Test: workspace details
    const { name, emailText } = await openWorkspace(page); // Open it
    const main = page.getByRole('main'); // The page body
    for (const label of ['Business Name', 'Email', 'Created By', 'Created At', 'Last Updated']) { // The details labels
      await expect(main.getByText(label, { exact: true }).first()).toBeVisible(); // Each is visible
    }
    await expect(main).toContainText(name); // The business name matches
    if (emailText.includes('@')) await expect(main).toContainText(emailText); // The email matches when present
  });

  test('K3 - returns to /accounts with the back arrow', async ({ page }) => { // Test: workspace back
    await openWorkspace(page); // Open it
    await page.getByRole('button', { name: 'Back to accounts', exact: true }).click(); // Click the back arrow
    await expect(page).toHaveURL(accountsUrl); // Back on the list
    await expect(page.getByRole('table')).toBeVisible({ timeout: 20_000 }); // The table loads
  });

  test('K4 - shows the Contacts empty state', async ({ page }) => { // Test: contacts tab
    await openWorkspace(page); // Open it
    await page.getByRole('tab', { name: /^Contacts/ }).click(); // Open Contacts
    await expect(page.getByRole('main')).toContainText('No contacts linked yet'); // The empty state
    await expect(page.getByRole('main').getByRole('button', { name: 'Assign contacts', exact: true }).last()).toBeVisible(); // The action
  });

  test('K5 - opens Assign to Contacts with a searchable combo', async ({ page }) => { // Test: assign dialog
    await openWorkspace(page); // Open it
    await page.getByRole('tab', { name: /^Contacts/ }).click(); // Open Contacts
    await page.getByRole('main').getByRole('button', { name: 'Assign contacts', exact: true }).last().click(); // Click Assign
    const dialog = page.getByRole('dialog', { name: 'Assign to Contacts', exact: true }); // The dialog
    await expect(dialog).toBeVisible(); // It opens
    const combo = dialog.getByRole('combobox'); // The contact picker
    await expect(combo).toContainText('Select an option'); // Its placeholder
    await combo.click(); // Open it
    const listbox = page.getByRole('listbox').last(); // The options
    await expect(listbox).toBeVisible(); // It opens
    await expect(listbox).toContainText(/All contacts/); // The All contacts option
    await expect(page.getByPlaceholder('Search...')).toBeVisible(); // The search box
    await page.keyboard.press('Escape'); // Close the list
    await page.keyboard.press('Escape'); // Close the dialog
  });

  test('K6 - closing Assign without saving keeps 0 contacts', async ({ page }) => { // Test: assign cancel
    await openWorkspace(page); // Open it
    await page.getByRole('tab', { name: /^Contacts/ }).click(); // Open Contacts
    await page.getByRole('main').getByRole('button', { name: 'Assign contacts', exact: true }).last().click(); // Open Assign
    const dialog = page.getByRole('dialog', { name: 'Assign to Contacts', exact: true }); // The dialog
    await expect(dialog).toBeVisible(); // It opens
    await page.keyboard.press('Escape'); // Close without saving
    await expect(dialog).toBeHidden(); // It closes
    await expect(page.getByRole('main')).toContainText('0 contacts'); // The count is still 0
    await expect(page.getByRole('main')).toContainText('No contacts linked yet'); // The empty state remains
  });

  test('K7 - shows the four activity tabs', async ({ page }) => { // Test: activity tabs
    await openWorkspace(page); // Open it
    for (const name of ['Communication', 'Appointments', 'Notes', 'Documents']) { // The tabs
      await expect(page.getByRole('tab', { name, exact: true })).toBeVisible(); // Each is visible
    }
  });

  test('K8 - shows the Notes empty state and actions', async ({ page }) => { // Test: notes tab
    await openWorkspace(page); // Open it
    await page.getByRole('tab', { name: 'Notes', exact: true }).click(); // Open Notes
    const main = page.getByRole('main'); // The page body
    await expect(main).toContainText('No notes yet'); // The empty state
    await expect(main.getByRole('button', { name: 'Add New Note', exact: true })).toBeVisible(); // The add button
    await expect(main.getByPlaceholder('Search notes...')).toBeVisible(); // The search box
  });

  test('K9 - shows the Documents filters and empty state', async ({ page }) => { // Test: documents tab
    await openWorkspace(page); // Open it
    await page.getByRole('tab', { name: 'Documents', exact: true }).click(); // Open Documents
    const main = page.getByRole('main'); // The page body
    for (const name of ['All', 'Internal', 'Sent', 'Received']) { // The filter buttons
      await expect(main.getByRole('button', { name, exact: true })).toBeVisible(); // Each is visible
    }
    await expect(main).toContainText('No documents attached'); // The empty state
    await expect(main.getByRole('button', { name: 'Add Document', exact: true })).toBeEnabled(); // Add Document is enabled
  });

  test('K10 - shows the Email, SMS, WhatsApp and Call bar', async ({ page }) => { // Test: contact bar
    await openWorkspace(page); // Open it
    const main = page.getByRole('main'); // The page body
    for (const label of ['Email', 'SMS', 'WhatsApp', 'Call']) { // The four actions
      await expect(main.getByText(label, { exact: true }).first()).toBeVisible(); // Each is visible
    }
  });

  test('K11 - keeps the same workspace after a refresh', async ({ page }) => { // Test: workspace refresh
    const { name } = await openWorkspace(page); // Open it
    const url = page.url(); // Remember the URL
    await page.reload({ waitUntil: 'domcontentloaded' }); // Refresh
    await expect(page).toHaveURL(url); // Same URL
    await expect(page.getByText('Account details', { exact: true })).toBeVisible({ timeout: 20_000 }); // The page loads
    await expect(page.getByRole('main')).toContainText(name); // The same account
  });

  test('K12 - shows a friendly account for a fake id', async ({ page }) => { // Test: fake id
    await page.goto(`${accountsUrl}/${accountsData.fakeAccountId}`, { waitUntil: 'domcontentloaded' }); // Open a fake workspace
    await expect(page.getByRole('main')).toBeVisible({ timeout: 20_000 }); // The page is not blank
    await expect(page.getByText('Account details', { exact: true })).toBeVisible(); // The title still renders
    await expect(page.getByRole('main')).toContainText('Unnamed account'); // A friendly fallback
    await expect(page.getByRole('main')).toContainText('Disabled'); // The safe status
  });

  // -------------------------------------------------------------------------
  // L. Session, security and quality
  // -------------------------------------------------------------------------

  test('L1 - redirects /accounts to /login without a session', async ({ browser }) => { // Test: unauthenticated
    const context = await browser.newContext(); // A fresh, signed-out context
    const page = await context.newPage(); // A new tab
    await page.goto(accountsUrl, { waitUntil: 'domcontentloaded' }); // Try to open Accounts
    await expect(page).toHaveURL(/\/login/, { timeout: 20_000 }); // It redirects to login
    await expect(page.getByText('Accounts', { exact: true })).toHaveCount(0); // No accounts content
    await context.close(); // Clean up
  });

  test('L2 - logout then Back never shows accounts', async ({ page }) => { // Test: logout + back
    const menu = await openAccountMenu(page); // Open the account menu
    await menu.getByRole('button', { name: 'Logout', exact: true }).click(); // Log out
    await expect(page).toHaveURL(/\/login/, { timeout: 20_000 }); // Back on login
    await page.goBack(); // Press the browser Back button
    await settle(page); // Wait
    expect(page.url()).not.toBe(accountsUrl); // Not on Accounts
    await expect(page.getByRole('columnheader', { name: 'Business Name', exact: true })).toHaveCount(0); // No table data
  });

  test('L3 - highlights Accounts and shows the footer links/version', async ({ page }) => { // Test: nav + footer
    const aside = page.locator('aside').first(); // The sidebar
    const accountsLink = aside.getByRole('link', { name: 'Accounts', exact: true }); // The active link
    const contactsLink = aside.getByRole('link', { name: 'Contacts', exact: true }); // An inactive link
    await expect(accountsLink).toHaveClass(/text-primary/); // Active styling
    await expect(contactsLink).toHaveClass(/text-muted-foreground/); // Inactive styling
    for (const link of ['Documentation', 'Privacy', 'Terms']) { // Footer links
      await expect(page.getByRole('link', { name: link, exact: true })).toBeVisible(); // Each is visible
    }
    await expect(page.getByText(/v\d+\.\d+\.\d+/).first()).toBeVisible(); // The version
  });

  test('L4 - does not break at 375px and 768px widths', async ({ page }) => { // Test: responsive
    for (const width of [375, 768]) { // Phone and tablet
      await page.setViewportSize({ width, height: 900 }); // Resize
      await settle(page); // Let the layout settle
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); // Measure horizontal overflow
      expect(overflow).toBeLessThanOrEqual(1); // No horizontal page overflow
      await expect(page.getByRole('main')).toBeVisible(); // The content is visible
      const tableOrCards = (await page.getByRole('table').count()) + (await page.getByRole('main').getByRole('button', { name: /^View / }).count()); // A list layout exists
      expect(tableOrCards).toBeGreaterThan(0); // The page is not blank
    }
  });

  test('L5 - shows a friendly empty state when the accounts API fails', async ({ page }) => { // Test: 500 error
    await page.route('**/territory?*', route => route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ statusCode: 500, message: 'Internal server error' }) })); // Mock a 500
    await page.reload({ waitUntil: 'domcontentloaded' }); // Reload with the mock
    await settle(page); // Wait for the error handling
    const text = await page.getByRole('main').innerText(); // Read the page
    expect(text).toMatch(/No records found|something went wrong|error|try again/i); // A friendly state, not a blank page
    await expect(page.getByRole('columnheader', { name: 'Business Name', exact: true })).toBeVisible(); // The list shell is intact
    await page.unroute('**/territory?*'); // Remove the mock
  });

  test('L6 - has no console or page errors on load', async ({ page }) => { // Test: console health
    const errors = []; // Console errors
    const pageErrors = []; // Uncaught page errors
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); }); // Collect console errors
    page.on('pageerror', error => pageErrors.push(error.message)); // Collect page errors
    await page.reload({ waitUntil: 'domcontentloaded' }); // Reload
    await waitForRows(page); // Wait for the data
    await settle(page); // Wait for late errors
    expect(pageErrors).toEqual([]); // No uncaught errors
    expect(errors).toEqual([]); // No console errors
  });
});
