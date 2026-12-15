// @ts-check
// ---------------------------------------------------------------------------
// MANUAL TEST GUIDE — Dashboard (home / KPI overview)
// File: dashboard.spec.js   |   Page: /
// Run:  npm.cmd run test:dashboard -- --headed
//
// This file is fully commented as a teaching example: every line is explained
// so you can copy the pattern when you add your own tests.
//
// What this test does (repeat by hand):
//  1. Log in and check the signed-in user, organization and navigation links.
//  2. Check the KPI region and the three insight sections.
//  3. Switch the opportunity status chart between Donut and Bar.
//  4. Cancel a date-range edit, then apply a new range.
//  5. Open Manage cards and close without saving.
//  6. Open Contacts and return to the Dashboard.
//  7. Refresh and confirm you stay signed in.
//  8. Check "Performance briefing", the subtitle, "Reporting window" and
//     "9 insights shown", and confirm both date texts match.
//  9. Check the default range text and that it follows the date pattern.
// 10. Scroll down: the sticky header shows Dashboard, the dates, the date
//     picker and the settings icon. Both open their dialogs.
// 11. KPI cards: each has a subtitle, "vs Last Period", whole numbers for
//     leads/deals, "$" for open value and "%" for win rate. No NaN or
//     undefined. Values stay valid after a date change.
// 12. Section 1: five cards, Bar Chart selected by default, "No value trend",
//     "No monthly activity", "No category activity", "Previous: 0.00%".
// 13. Section 2: Funnel, Stage Distribution and Assigned User cards; Funnel
//     and Bar tabs on Stage Distribution; four tabs on Assigned User; two
//     Pipeline dropdowns; four "No data available" empty states.
// 14. Section 3: Opportunity Source Report, its hint and empty state.
// 15. Card actions: pin (toggle and unpin), drag handle, resize handle.
//     UAT has no collapse chevron, so that check is skipped.
// 16. Manage cards: 11 switches (9 on, 2 locked), turn Category Performance
//     off, save, "8 insights shown", card gone, refresh keeps it, then turn it
//     back on so the dashboard returns to 9. Esc closes the dialog.
// 17. Date range: nine quick options; Last 7 days updates the button and the
//     Reporting window box. UAT resets the range after navigation and refresh.
// 18. Top bar: plus menu, task badge, calendar dialog, notifications, phone,
//     media, theme. The theme button is broken on UAT (expected failure).
// 19. Sidebar: collapse and expand, quick actions, remaining nav links, org
//     switcher, account menu and Logout.
// 20. Security banner: visible, "Set up" opens Profile > Security, the X hides
//     it and it stays hidden after a refresh in the same session.
// 21. Logout then Back shows /login; a signed-out browser goes to /login;
//     footer links, version and copyright.
// 22. Mobile 375px and tablet 768px have no sideways scrolling.
// 23. A mocked 500 from POST /dashboards shows "Dashboard data could not be
//     loaded" with a Try again button instead of a blank page.
// 24. A normal load has no uncaught console errors and finishes under 10s.
//
// Notes:
//   - Needs FRANMANTRA_EMAIL and FRANMANTRA_PASSWORD in .env.
//   - The SubAccount test data has no opportunities yet, so the checks use the
//     empty states ("No data available", "No value trend for this period").
//   - UAT does not persist the date range; applying one is reverted by the next
//     navigation or refresh, so the date tests clean themselves up.
//   - The dashboard's theme button unmounts the page (same defect as the login
//     page), so it is marked as an expected failure.
// ---------------------------------------------------------------------------
import { test, expect } from '@playwright/test'; // Playwright runner + assertions (test, expect)

const homeUrl = 'https://uat.franmantra.com/'; // The FranMantra UAT home URL (dashboard)
const email = process.env.FRANMANTRA_EMAIL || ''; // Login email from .env (empty if not set)
const password = process.env.FRANMANTRA_PASSWORD || ''; // Login password from .env (empty if not set)
const dashboardName = 'PAS Digital Technology dashboard'; // Exact dashboard heading for this workspace
const dateRangeName = /^[A-Z][a-z]{2} \d{1,2}, \d{4} - [A-Z][a-z]{2} \d{1,2}, \d{4}$/; // Pattern for the date-range button text, e.g. "Nov 1, 2026 - Nov 30, 2026"

// Helpers shared by the dashboard checks.
/** @param {import('@playwright/test').Page} page @param {string} name */
const cardFor = (page, name) => page.getByRole('heading', { name, exact: true }) // The card title
  .locator('xpath=ancestor::div[contains(@class,"react-grid-item")][1]'); // Its dashboard card container
/** @param {import('@playwright/test').Page} page @param {string} label */
const kpiCardFor = (page, label) => page.getByRole('region', { name: 'Key performance indicators', exact: true }) // The KPI region
  .locator(`p[title="${label}"]`) // The KPI label keeps its name in the title attribute
  .locator('xpath=ancestor::div[contains(@class,"rounded-xl")][1]'); // Its KPI card container
/** @param {string} text */
const normalizeRange = text => text.replace(/\u2013/g, '-').replace(/\s+/g, ' ').trim(); // Make the en dash and hyphen comparable

// Authentication runs in each isolated browser context.
test.use({ trace: 'off', video: 'off', screenshot: 'off' }); // Disable recording so credentials are never saved

test.describe('PAS Digital Technology dashboard', () => { // Group all dashboard checks
  test.setTimeout(90_000); // Allow up to 90 seconds per test on slow UAT

  test.beforeEach(async ({ page }) => { // Runs before every test: log in and open the dashboard
    if (!email || !password) { // If credentials are missing...
      throw new Error('Set FRANMANTRA_EMAIL and FRANMANTRA_PASSWORD in .env or the environment.'); // ...stop with a clear message
    }
    await page.goto(`${homeUrl}login`); // 1) Open the login page
    await page.getByPlaceholder('eg. yourname@yourdomain.com').fill(email); // 2) Type the email
    await page.getByRole('button', { name: 'Proceed', exact: true }).click(); // 3) Advance to password step
    await page.locator('input[name="password"]').fill(password); // 4) Type the password
    await page.getByRole('button', { name: 'Sign in', exact: true }).click(); // 5) Sign in
    await expect(page).toHaveURL(homeUrl, { timeout: 20_000 }); // 6) Wait until we are on the home URL
    await expect(page.getByRole('heading', { name: dashboardName, exact: true })).toBeVisible({ timeout: 30_000 }); // 7) Wait for the dashboard heading
  });

  test('loads the correct user, organization and module navigation', async ({ page }) => { // Test: user + org + nav
    await expect(page.getByRole('button', { name: 'Account menu', exact: true })).toContainText(email); // Account menu shows your email
    await expect(page.getByRole('button', { // The organization switcher...
      name: 'Switch organization, current organization: PAS Digital Technology', exact: true, // ...names the current org
    })).toBeVisible(); // ...and is visible

    const navigation = page.getByRole('navigation'); // The main navigation area
    for (const [name, href] of Object.entries({ // Loop over each module and its expected path
      Dashboard: '/', Accounts: '/accounts', Contacts: '/contacts', Workflow: '/workflow', // First row of modules
      Pipeline: '/pipeline', Tasks: '/tasks', Calendar: '/calendar', Reports: '/reports', // Second row of modules
    })) {
      const link = navigation.getByRole('link', { name, exact: true }); // Find the link by its name
      await expect(link).toBeVisible(); // The link is visible
      await expect(link).toHaveAttribute('href', href); // Its href matches the expected path
    }
  });

  test('displays KPI summaries and the three insight sections', async ({ page }) => { // Test: KPI + insights
    const indicators = page.getByRole('region', { name: 'Key performance indicators', exact: true }); // The KPI region
    for (const label of ['Total leads', 'Winning deals', 'Open sales value', 'Win rate']) { // Each KPI label
      await expect(indicators.getByText(label, { exact: true })).toBeVisible(); // Must be visible in the KPI region
    }
    for (const name of ['What is happening?', 'Where is the problem?', 'Why is it happening?']) { // The three insight sections
      await expect(page.getByRole('region', { name, exact: true })).toBeVisible(); // Each section is visible
    }
    await expect(page.getByRole('heading', { name: 'New Opportunity Status', exact: true })).toBeVisible(); // Chart heading 1
    await expect(page.getByRole('heading', { name: 'Opportunity Source Report', exact: true })).toBeVisible(); // Chart heading 2
  });

  test('switches opportunity status between donut and bar charts', async ({ page }) => { // Test: chart tabs
    const section = page.getByRole('region', { name: 'What is happening?', exact: true }); // The section holding the chart
    await section.getByRole('tab', { name: 'Donut', exact: true }).click(); // Click the Donut tab
    await expect(section.getByRole('tab', { name: 'Donut', exact: true })).toHaveAttribute('aria-selected', 'true'); // Donut is selected
    await expect(section.getByRole('tabpanel', { name: 'Donut', exact: true })).toBeVisible(); // Donut panel is shown
    await section.getByRole('tab', { name: 'Bar Chart', exact: true }).click(); // Click the Bar Chart tab
    await expect(section.getByRole('tab', { name: 'Bar Chart', exact: true })).toHaveAttribute('aria-selected', 'true'); // Bar Chart is selected
    await expect(section.getByRole('tabpanel', { name: 'Bar Chart', exact: true })).toBeVisible(); // Bar Chart panel is shown
  });

  test('cancels a date range edit and preserves the displayed range', async ({ page }) => { // Test: cancel date range
    const rangeButton = page.getByRole('main').getByRole('button', { name: dateRangeName }); // The date-range button inside main
    const originalRange = await rangeButton.innerText(); // Remember the current range text
    await rangeButton.click(); // Open the range dialog
    const dialog = page.getByRole('dialog'); // The range dialog
    await dialog.getByRole('button', { name: 'Yesterday', exact: true }).click(); // Choose Yesterday (do not apply yet)
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Click Cancel
    await expect(dialog).toBeHidden(); // Dialog closes
    await expect(rangeButton).toHaveText(originalRange); // Original range is unchanged
  });

  test('applies a different reporting window', async ({ page }) => { // Test: apply date range
    const rangeButton = page.getByRole('main').getByRole('button', { name: dateRangeName }); // The date-range button
    const originalRange = await rangeButton.innerText(); // Remember the current range
    await rangeButton.click(); // Open the range dialog
    const dialog = page.getByRole('dialog'); // The range dialog
    await dialog.getByRole('button', { name: 'Yesterday', exact: true }).click(); // Choose Yesterday
    await dialog.getByRole('button', { name: 'Update', exact: true }).click(); // Click Update to apply
    await expect(dialog).toBeHidden(); // Dialog closes
    await expect(rangeButton).not.toHaveText(originalRange); // The range text changed
    await expect(page.getByRole('region', { name: 'Key performance indicators', exact: true })).toBeVisible(); // KPIs still load
  });

  test('opens card settings and closes them without saving', async ({ page }) => { // Test: Manage cards
    await page.getByRole('button', { name: 'Manage cards', exact: true }).click(); // Click Manage cards
    const dialog = page.getByRole('dialog', { name: 'Manage dashboard cards', exact: true }); // The card settings dialog
    await expect(dialog).toBeVisible(); // Dialog is open
    await expect(dialog.getByRole('heading', { name: 'Available cards', exact: true })).toBeVisible(); // Available cards heading
    await expect(dialog.getByRole('heading', { name: 'New Opportunity Status', exact: true })).toBeVisible(); // A sample card heading
    await expect(dialog.getByRole('button', { name: 'Save changes', exact: true })).toBeDisabled(); // Save disabled until changes
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close without saving
    await expect(dialog).toBeHidden(); // Dialog closes
    await expect(page.getByRole('heading', { name: dashboardName, exact: true })).toBeVisible(); // Dashboard still shown
  });

  test('opens Contacts and returns to the dashboard', async ({ page }) => { // Test: nav away and back
    const navigation = page.getByRole('navigation'); // The main navigation
    await navigation.getByRole('link', { name: 'Contacts', exact: true }).click(); // Go to Contacts
    await expect(page).toHaveURL(`${homeUrl}contacts`); // URL is /contacts
    await navigation.getByRole('link', { name: 'Dashboard', exact: true }).click(); // Go back to Dashboard
    await expect(page).toHaveURL(homeUrl); // URL is home again
    await expect(page.getByRole('heading', { name: dashboardName, exact: true })).toBeVisible({ timeout: 20_000 }); // Dashboard heading is back
  });

  test('keeps the signed-in dashboard available after refresh', async ({ page }) => { // Test: refresh persistence
    await page.reload(); // Refresh the page
    await expect(page.getByRole('heading', { name: dashboardName, exact: true })).toBeVisible({ timeout: 30_000 }); // Dashboard heading returns
    await expect(page.getByRole('button', { name: 'Account menu', exact: true })).toContainText(email); // Still signed in as you
    await expect(page).toHaveURL(homeUrl); // Still on the home URL
  });

  // -------------------------------------------------------------------------
  // A. Page header and layout
  // -------------------------------------------------------------------------

  test('shows the performance briefing label and subtitle', async ({ page }) => { // Test: header labels
    await expect(page.getByText('Performance briefing', { exact: true })).toBeVisible(); // Small uppercase label (CSS uppercases it)
    await expect(page.getByText('Review opportunities created in the selected window, using their current status and value.', { exact: true })).toBeVisible(); // Subtitle
    await expect(page.getByRole('heading', { name: dashboardName, exact: true })).toBeVisible(); // Dashboard heading
  });

  test('matches the reporting window dates with the date button', async ({ page }) => { // Test: dates match
    const rangeButton = page.getByRole('main').getByRole('button', { name: dateRangeName }).first(); // The date-range button
    const windowBox = page.getByText('Reporting window', { exact: true }).locator('xpath=..'); // The reporting-window box
    const buttonText = normalizeRange(await rangeButton.innerText()); // Button text, en dash normalized
    await expect(windowBox).toContainText('Reporting window'); // Box label is present
    expect(normalizeRange(await windowBox.innerText())).toContain(buttonText); // Box shows the same dates
  });

  test('shows nine insights in the dashboard cards box', async ({ page }) => { // Test: insights count
    await expect(page.getByText('Dashboard cards', { exact: true })).toBeVisible(); // The box label
    await expect(page.getByText('9 insights shown', { exact: true })).toBeVisible(); // The count text
  });

  test('shows a default reporting range', async ({ page }) => { // Test: default range
    const rangeButton = page.getByRole('main').getByRole('button', { name: dateRangeName }).first(); // The date-range button
    await expect(rangeButton).toBeVisible(); // Default range is shown
    const text = await rangeButton.innerText(); // Read the default range
    expect(text).toMatch(dateRangeName); // It follows the "Mon 1, 2026 - Mon 2, 2026" pattern
    await expect(page.getByRole('button', { name: 'Manage cards', exact: true })).toBeVisible(); // Manage cards is beside it
  });

  test('shows a sticky header with working dates and settings after scrolling', async ({ page }) => { // Test: sticky header
    await page.evaluate(() => window.scrollTo(0, 1_500)); // Scroll down the dashboard
    const manage = page.getByRole('button', { name: 'Manage dashboard cards' }); // Sticky settings icon
    await expect(manage).toBeVisible({ timeout: 10_000 }); // Sticky header appears
    await expect(manage).toBeEnabled(); // It becomes active after scrolling
    await manage.click({ force: true }); // Wrapper ignores pointer events, so force the click
    const cardDialog = page.getByRole('dialog', { name: 'Manage dashboard cards', exact: true }); // Manage cards dialog
    await expect(cardDialog).toBeVisible(); // It opens from the sticky header
    await page.keyboard.press('Escape'); // Close it
    await expect(cardDialog).toBeHidden(); // Dialog closes

    const sticky = manage.locator('xpath=ancestor::div[contains(@class,"sticky")][1]'); // The sticky header container
    await sticky.getByRole('button', { name: dateRangeName }).click({ force: true }); // Open the sticky date picker
    await expect(page.getByRole('dialog')).toBeVisible(); // Date dialog opens
    await page.keyboard.press('Escape'); // Close it
    await expect(page.getByRole('dialog')).toBeHidden(); // Dialog closes
  });

  // -------------------------------------------------------------------------
  // B. KPI cards
  // -------------------------------------------------------------------------

  test('shows a subtitle and comparison text on every KPI card', async ({ page }) => { // Test: KPI subtitles
    const indicators = page.getByRole('region', { name: 'Key performance indicators', exact: true }); // The KPI region
    for (const subtitle of [ // Each KPI subtitle
      'Opportunities created in this period', // Total leads
      'Won opportunities in this period', // Winning deals
      'Open opportunity value created', // Open sales value
      'Won share of resolved opportunities', // Win rate
    ]) {
      await expect(indicators.getByText(subtitle, { exact: true })).toBeVisible(); // Subtitle is visible
    }
    await expect(indicators.getByText(/vs Last Period/)).toHaveCount(4); // All four cards compare with the previous period
  });

  test('formats KPI values as numbers, dollars and percentages', async ({ page }) => { // Test: KPI formats
    await expect(kpiCardFor(page, 'Total leads').locator('p[title="0"]')).toBeVisible(); // Total leads is a whole number
    await expect(kpiCardFor(page, 'Winning deals').locator('p[title="0"]')).toBeVisible(); // Winning deals is a whole number
    await expect(kpiCardFor(page, 'Open sales value').locator('p[title="$0"]')).toBeVisible(); // Open value starts with $
    await expect(kpiCardFor(page, 'Win rate').locator('p[title="0.00%"]')).toBeVisible(); // Win rate ends with %
    const text = await page.getByRole('region', { name: 'Key performance indicators', exact: true }).innerText(); // Full KPI text
    expect(text).not.toMatch(/NaN|undefined|null/); // No broken values with empty data
  });

  test('keeps KPI values valid after changing the date range', async ({ page }) => { // Test: KPI reload
    const rangeButton = page.getByRole('main').getByRole('button', { name: dateRangeName }).first(); // The date-range button
    const originalRange = await rangeButton.innerText(); // Remember the default range
    await rangeButton.click(); // Open the range dialog
    const dialog = page.getByRole('dialog'); // The range dialog
    await dialog.getByRole('button', { name: 'Last 7 days', exact: true }).click(); // Choose Last 7 days
    await dialog.getByRole('button', { name: 'Update', exact: true }).click(); // Apply it
    await expect(dialog).toBeHidden(); // Dialog closes
    await expect(rangeButton).not.toHaveText(originalRange); // Range changed
    const indicators = page.getByRole('region', { name: 'Key performance indicators', exact: true }); // The KPI region
    await expect(indicators).toBeVisible(); // KPIs reload
    const text = await indicators.innerText(); // Read the values
    expect(text).toMatch(/Total leads/i); // Labels are intact
    expect(text).not.toMatch(/NaN|undefined|null/); // Values are still valid
    await page.reload(); // UAT resets the range on refresh anyway
    await expect(page.getByRole('heading', { name: dashboardName, exact: true })).toBeVisible({ timeout: 30_000 }); // Dashboard is back
  });

  // -------------------------------------------------------------------------
  // C. Section 1: What is happening?
  // -------------------------------------------------------------------------

  test('shows all five cards in the first section', async ({ page }) => { // Test: section 1 cards
    for (const name of [ // Every card in "What is happening?"
      'New Opportunity Status', // Status chart
      'New Open Opportunity Value', // Value trend
      'Opportunity Win Rate', // Win rate
      'Monthly Opportunity Value', // Monthly value
      'Category Performance', // Category breakdown
    ]) {
      await expect(page.getByRole('heading', { name, exact: true })).toBeVisible(); // Card title is visible
    }
  });

  test('selects the Bar Chart tab by default', async ({ page }) => { // Test: default tab
    const card = cardFor(page, 'New Opportunity Status'); // The status card
    await expect(card.getByRole('tab', { name: 'Bar Chart', exact: true })).toHaveAttribute('aria-selected', 'true'); // Bar Chart is the default
    await expect(card.getByRole('tab', { name: 'Donut', exact: true })).toHaveAttribute('aria-selected', 'false'); // Donut is not selected
  });

  test('shows the friendly empty-state texts in section one', async ({ page }) => { // Test: empty states
    await expect(page.getByText('No value trend for this period', { exact: true })).toBeVisible(); // Value chart empty text
    await expect(page.getByText('No monthly activity for this period', { exact: true })).toBeVisible(); // Monthly card empty text
    await expect(page.getByText('No category activity for this period', { exact: true })).toBeVisible(); // Category card empty text
    await expect(page.getByText('Previous: 0.00%', { exact: true })).toBeVisible(); // Win rate previous value
    const winRate = cardFor(page, 'Opportunity Win Rate'); // The win-rate card
    await expect(winRate.getByText('Win Rate', { exact: true })).toBeVisible(); // The legend label
  });

  test('gives every section one card a title and a subtitle', async ({ page }) => { // Test: title + subtitle
    const subtitles = { // Card title -> expected subtitle
      'New Opportunity Status': 'Current status of opportunities created in this period across all pipelines', // Status card
      'New Open Opportunity Value': 'Open value created in this period across all pipelines', // Value card
      'Opportunity Win Rate': 'Won share of resolved opportunities created in this period', // Win rate card
      'Monthly Opportunity Value': 'Open opportunity value created in this period, grouped by month', // Monthly card
      'Category Performance': 'Compare opportunities created in this period across categories', // Category card
    };
    for (const [title, subtitle] of Object.entries(subtitles)) { // Loop over each card
      const card = cardFor(page, title); // Find its card
      await expect(card.getByText(subtitle, { exact: true })).toBeVisible(); // Subtitle is visible inside the card
    }
  });

  // -------------------------------------------------------------------------
  // D. Section 2: Where is the problem?
  // -------------------------------------------------------------------------

  test('shows the pipeline, stage and owner cards in section two', async ({ page }) => { // Test: section 2 cards
    for (const name of ['New Opportunity Funnel', 'New Opportunity Stage Distribution', 'Opportunity by Assigned User']) { // Section 2 cards
      await expect(page.getByRole('heading', { name, exact: true })).toBeVisible(); // Card title is visible
    }
  });

  test('switches the stage distribution between funnel and bar', async ({ page }) => { // Test: stage tabs
    const card = cardFor(page, 'New Opportunity Stage Distribution'); // The stage distribution card
    await expect(card.getByRole('tab', { name: 'Funnel', exact: true })).toHaveAttribute('aria-selected', 'true'); // Funnel is the default
    await card.getByRole('tab', { name: 'Bar Chart', exact: true }).click(); // Switch to Bar Chart
    await expect(card.getByRole('tab', { name: 'Bar Chart', exact: true })).toHaveAttribute('aria-selected', 'true'); // Bar is selected
    await card.getByRole('tab', { name: 'Funnel', exact: true }).click(); // Switch back to Funnel
    await expect(card.getByRole('tab', { name: 'Funnel', exact: true })).toHaveAttribute('aria-selected', 'true'); // Funnel is selected again
  });

  test('shows a Pipeline dropdown on the funnel and stage cards', async ({ page }) => { // Test: pipeline dropdowns
    await expect(cardFor(page, 'New Opportunity Funnel').getByRole('combobox')).toBeVisible(); // Funnel pipeline picker
    await expect(cardFor(page, 'New Opportunity Stage Distribution').getByRole('combobox')).toBeVisible(); // Stage pipeline picker
    await expect(page.getByRole('combobox')).toHaveCount(2); // Two pickers on the dashboard
  });

  test('switches every tab on the assigned user card', async ({ page }) => { // Test: four tabs
    const card = cardFor(page, 'Opportunity by Assigned User'); // The assigned-user card
    for (const name of ['Bar Chart', 'Pie Chart', 'Status', 'Table']) { // All four layouts
      const tab = card.getByRole('tab', { name, exact: true }); // The tab
      await tab.click(); // Select it
      await expect(tab).toHaveAttribute('aria-selected', 'true'); // It becomes selected
    }
  });

  test('shows four empty states in sections two and three', async ({ page }) => { // Test: empty states
    for (const name of [ // Cards that have no data in this account
      'New Opportunity Funnel', // Funnel
      'New Opportunity Stage Distribution', // Stage distribution
      'Opportunity by Assigned User', // Assigned user
      'Opportunity Source Report', // Source report
    ]) {
      await expect(cardFor(page, name).getByText('No data available', { exact: true })).toBeVisible(); // Each card shows its empty state
    }
    await expect(page.getByText('No data available', { exact: true })).toHaveCount(4); // Four empty states in total
  });

  // -------------------------------------------------------------------------
  // E. Section 3: Why is it happening?
  // -------------------------------------------------------------------------

  test('shows the opportunity source report and its hint', async ({ page }) => { // Test: section 3
    await expect(page.getByRole('heading', { name: 'Opportunity Source Report', exact: true })).toBeVisible(); // Card title
    await expect(page.getByText('Analyze opportunities created in this period by source across all pipelines', { exact: true })).toBeVisible(); // Subtitle
    await expect(page.getByText('No data available', { exact: true }).last()).toBeVisible(); // Empty state
    await expect(page.getByText('Click a bar or row to filter the other visuals by source.', { exact: true })).toBeVisible(); // Hint text
  });

  // -------------------------------------------------------------------------
  // F. Card actions (pin, drag, resize, collapse)
  // -------------------------------------------------------------------------

  test('shows a pin button on every card', async ({ page }) => { // Test: pin icons
    const pins = page.getByRole('button', { name: /^Pin / }); // Every "Pin <card>" button
    await expect(pins).toHaveCount(9); // Nine cards, nine pins
    for (const pin of await pins.all()) { // Check each pin
      await expect(pin).toBeVisible(); // The pin is visible
    }
  });

  test('pins and unpins a card', async ({ page }) => { // Test: pin toggle
    const card = cardFor(page, 'New Opportunity Status'); // The status card
    const pin = card.getByRole('button', { name: 'Pin New Opportunity Status', exact: true }); // Its pin button
    await expect(pin).toHaveAttribute('aria-pressed', 'false'); // Not pinned yet
    await pin.click(); // Pin the card
    const unpin = card.getByRole('button', { name: 'Unpin New Opportunity Status', exact: true }); // It becomes an unpin button
    await expect(unpin).toHaveAttribute('aria-pressed', 'true'); // Pinned state is on
    await expect(unpin).toHaveAttribute('title', 'Unpin card'); // Tooltip changed
    await unpin.click(); // Put it back
    await expect(card.getByRole('button', { name: 'Pin New Opportunity Status', exact: true })).toHaveAttribute('aria-pressed', 'false'); // Restored
  });

  test('shows a drag handle on every card', async ({ page }) => { // Test: drag handles
    await expect(page.locator('svg[aria-label="Drag to move card"]')).toHaveCount(9); // One drag handle per card
    await expect(page.locator('svg[aria-label="Drag to move card"]').first()).toBeVisible(); // The first one is visible
  });

  test('shows a resize handle on every card', async ({ page }) => { // Test: resize handles
    await expect(page.locator('.react-resizable-handle-se')).toHaveCount(9); // The bottom-right resize handle
    await expect(page.locator('.react-resizable-handle-se').first()).toBeAttached(); // Attached to the grid item
  });

  test.skip('collapses a card with the chevron', async () => { // Test: collapse arrow
    test.skip(true, 'UAT dashboard cards have no collapse chevron; only pin, drag and resize handles exist.'); // Not implemented in UAT
  });

  // -------------------------------------------------------------------------
  // G. Manage cards dialog
  // -------------------------------------------------------------------------

  test('lists all eleven cards with nine active', async ({ page }) => { // Test: dialog inventory
    await page.getByRole('button', { name: 'Manage cards', exact: true }).click(); // Open Manage cards
    const dialog = page.getByRole('dialog', { name: 'Manage dashboard cards', exact: true }); // The dialog
    await expect(dialog.getByText(/Active cards/)).toBeVisible(); // Active cards section
    await expect(dialog.getByText(/9\s*\/\s*11/)).toBeVisible(); // Nine of eleven cards are on (no exact: the number and caption are separate elements)
    await expect(dialog.getByText(/cards shown on the dashboard/)).toBeVisible(); // The count caption, checked on its own
    await expect(dialog.getByRole('switch')).toHaveCount(11); // Eleven switches in total
    await expect(dialog.getByRole('switch', { checked: true })).toHaveCount(9); // Nine switches are on
    await expect(dialog.getByRole('heading', { name: 'AI Calls Analytics', exact: true })).toBeVisible(); // The first extra card is listed
    await expect(dialog.getByRole('heading', { name: 'Opportunity Source Report', exact: true })).toBeVisible(); // A normal card is listed
  });

  test('enables Save changes after turning a card off', async ({ page }) => { // Test: save becomes enabled
    await page.getByRole('button', { name: 'Manage cards', exact: true }).click(); // Open Manage cards
    const dialog = page.getByRole('dialog', { name: 'Manage dashboard cards', exact: true }); // The dialog
    const save = dialog.getByRole('button', { name: 'Save changes', exact: true }); // The save button
    await expect(save).toBeDisabled(); // Disabled before any change
    const row = dialog.getByRole('heading', { name: 'Category Performance', exact: true }).locator('xpath=../..'); // The card row
    await row.getByRole('switch').click(); // Turn the card off
    await expect(save).toBeEnabled(); // Save becomes enabled
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close without saving
    await expect(dialog).toBeHidden(); // Dialog closes
    await expect(page.getByText('9 insights shown', { exact: true })).toBeVisible(); // Nothing was saved
  });

  test('hides a card after saving and restores it afterwards', async ({ page }) => { // Test: save + persist + cleanup
    await page.getByRole('button', { name: 'Manage cards', exact: true }).click(); // Open Manage cards
    const dialog = page.getByRole('dialog', { name: 'Manage dashboard cards', exact: true }); // The dialog
    const row = dialog.getByRole('heading', { name: 'Category Performance', exact: true }).locator('xpath=../..'); // The card row
    await row.getByRole('switch').click(); // Turn Category Performance off
    await dialog.getByRole('button', { name: 'Save changes', exact: true }).click(); // Save the change
    await expect(dialog).toBeHidden({ timeout: 20_000 }); // Dialog closes after saving
    await expect(page.getByRole('heading', { name: 'Category Performance', exact: true })).toHaveCount(0); // Card leaves the dashboard
    await expect(page.getByText('8 insights shown', { exact: true })).toBeVisible(); // Count drops to eight

    await page.reload(); // Refresh the dashboard
    await expect(page.getByRole('heading', { name: dashboardName, exact: true })).toBeVisible({ timeout: 30_000 }); // Dashboard reloads
    await expect(page.getByRole('heading', { name: 'Category Performance', exact: true })).toHaveCount(0); // Card stays hidden
    await expect(page.getByText('8 insights shown', { exact: true })).toBeVisible(); // Count stays at eight

    await page.getByRole('button', { name: 'Manage cards', exact: true }).click(); // Reopen Manage cards for cleanup
    const reopen = page.getByRole('dialog', { name: 'Manage dashboard cards', exact: true }); // The dialog again
    const restoreRow = reopen.getByRole('heading', { name: 'Category Performance', exact: true }).locator('xpath=../..'); // The same row
    await expect(restoreRow.getByRole('switch')).toHaveAttribute('aria-checked', 'false'); // It is still off
    await restoreRow.getByRole('switch').click(); // Turn it back on
    await reopen.getByRole('button', { name: 'Save changes', exact: true }).click(); // Save the cleanup
    await expect(reopen).toBeHidden({ timeout: 20_000 }); // Dialog closes
    await expect(page.getByRole('heading', { name: 'Category Performance', exact: true })).toBeVisible(); // Card is back
    await expect(page.getByText('9 insights shown', { exact: true })).toBeVisible(); // Back to nine
  });

  test('closes Manage cards with Escape', async ({ page }) => { // Test: Esc key
    await page.getByRole('button', { name: 'Manage cards', exact: true }).click(); // Open Manage cards
    const dialog = page.getByRole('dialog', { name: 'Manage dashboard cards', exact: true }); // The dialog
    await expect(dialog).toBeVisible(); // Dialog is open
    await page.keyboard.press('Escape'); // Press Escape
    await expect(dialog).toBeHidden(); // Dialog closes
    await expect(page.getByText('9 insights shown', { exact: true })).toBeVisible(); // Nothing changed
  });

  // -------------------------------------------------------------------------
  // H. Date range
  // -------------------------------------------------------------------------

  test('shows the quick date range options', async ({ page }) => { // Test: range options
    await page.getByRole('main').getByRole('button', { name: dateRangeName }).first().click(); // Open the range dialog
    const dialog = page.getByRole('dialog'); // The dialog
    for (const option of ['Today', 'Yesterday', 'Last 7 days', 'Last 14 days', 'Last 30 days', 'This Week', 'Last Week', 'This Month', 'Last Month']) { // Every shortcut
      await expect(dialog.getByRole('button', { name: option, exact: true })).toBeVisible(); // Shortcut is visible
    }
    await expect(dialog.getByRole('button', { name: 'Cancel', exact: true })).toBeVisible(); // Cancel is visible
    await expect(dialog.getByRole('button', { name: 'Update', exact: true })).toBeVisible(); // Update is visible
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Close without changing
  });

  test('applies Last 7 days to the button and the reporting window', async ({ page }) => { // Test: last 7 days
    const rangeButton = page.getByRole('main').getByRole('button', { name: dateRangeName }).first(); // The date-range button
    const originalRange = await rangeButton.innerText(); // Remember the default
    await rangeButton.click(); // Open the dialog
    const dialog = page.getByRole('dialog'); // The dialog
    await dialog.getByRole('button', { name: 'Last 7 days', exact: true }).click(); // Choose Last 7 days
    await dialog.getByRole('button', { name: 'Update', exact: true }).click(); // Apply it
    await expect(dialog).toBeHidden(); // Dialog closes
    await expect(rangeButton).not.toHaveText(originalRange); // Button text changed
    const windowBox = page.getByText('Reporting window', { exact: true }).locator('xpath=..'); // The reporting-window box
    const buttonText = normalizeRange(await rangeButton.innerText()); // The new range
    expect(normalizeRange(await windowBox.innerText())).toContain(buttonText); // Box matches the button
    await page.reload(); // Reset the range (UAT does not persist it)
    await expect(page.getByRole('heading', { name: dashboardName, exact: true })).toBeVisible({ timeout: 30_000 }); // Dashboard is back
  });

  test('resets the date range after navigating away and back', async ({ page }) => { // Test: no persistence on navigation
    const rangeButton = page.getByRole('main').getByRole('button', { name: dateRangeName }).first(); // The date-range button
    const originalRange = await rangeButton.innerText(); // Remember the default
    await rangeButton.click(); // Open the dialog
    const dialog = page.getByRole('dialog'); // The dialog
    await dialog.getByRole('button', { name: 'Last 7 days', exact: true }).click(); // Choose Last 7 days
    await dialog.getByRole('button', { name: 'Update', exact: true }).click(); // Apply it
    await expect(dialog).toBeHidden(); // Dialog closes
    await expect(rangeButton).not.toHaveText(originalRange); // Range changed

    const navigation = page.getByRole('navigation'); // The main navigation
    await navigation.getByRole('link', { name: 'Contacts', exact: true }).click(); // Go to Contacts
    await expect(page).toHaveURL(`${homeUrl}contacts`); // URL is /contacts
    await navigation.getByRole('link', { name: 'Dashboard', exact: true }).click(); // Return to the dashboard
    await expect(page.getByRole('heading', { name: dashboardName, exact: true })).toBeVisible({ timeout: 30_000 }); // Dashboard is back
    await expect(page.getByRole('main').getByRole('button', { name: dateRangeName }).first()).toHaveText(originalRange); // UAT resets the range
  });

  test('resets the date range after refresh', async ({ page }) => { // Test: no persistence on refresh
    const rangeButton = page.getByRole('main').getByRole('button', { name: dateRangeName }).first(); // The date-range button
    const originalRange = await rangeButton.innerText(); // Remember the default
    await rangeButton.click(); // Open the dialog
    const dialog = page.getByRole('dialog'); // The dialog
    await dialog.getByRole('button', { name: 'Last 7 days', exact: true }).click(); // Choose Last 7 days
    await dialog.getByRole('button', { name: 'Update', exact: true }).click(); // Apply it
    await expect(dialog).toBeHidden(); // Dialog closes
    await expect(rangeButton).not.toHaveText(originalRange); // Range changed
    await page.reload(); // Refresh the dashboard
    await expect(page.getByRole('heading', { name: dashboardName, exact: true })).toBeVisible({ timeout: 30_000 }); // Dashboard is back
    await expect(page.getByRole('main').getByRole('button', { name: dateRangeName }).first()).toHaveText(originalRange); // UAT resets the range
  });

  // -------------------------------------------------------------------------
  // I. Top bar and sidebar
  // -------------------------------------------------------------------------

  test('shows the top bar icons', async ({ page }) => { // Test: top bar icons
    await expect(page.locator('button:has(svg.lucide-plus)').first()).toBeVisible(); // Plus
    await expect(page.locator('button:has(svg.lucide-calendar)').first()).toBeVisible(); // Calendar
    await expect(page.locator('button:has(svg.lucide-bell)').first()).toBeVisible(); // Notifications
    await expect(page.locator('button:has(svg.lucide-phone-call)').first()).toBeVisible(); // Phone
    await expect(page.locator('a[aria-label="Media"]')).toBeVisible(); // Media link
    await expect(page.getByRole('button', { name: 'Toggle theme', exact: true }).first()).toBeVisible(); // Theme
    await expect(page.locator('button:has(svg.lucide-circle-check-big)').first()).toBeVisible(); // Tasks
  });

  test('shows a number on the tasks badge', async ({ page }) => { // Test: tasks badge
    const tasks = page.locator('button:has(svg.lucide-circle-check-big)').first(); // The tasks icon
    await expect(tasks).toBeVisible(); // Icon is visible
    await expect(tasks).toHaveText(/^\d+$/); // Its badge is a number
  });

  test('opens the plus menu', async ({ page }) => { // Test: plus menu
    await page.locator('button:has(svg.lucide-plus)').first().click(); // Click plus
    const menu = page.getByRole('menu'); // The quick-create menu
    await expect(menu).toBeVisible(); // Menu opens
    for (const item of ['Create Contact', 'Create Task', 'Create Appointment', 'Create Custom Field', 'Create Opportunity']) { // Every shortcut
      await expect(menu.getByText(item, { exact: true })).toBeVisible(); // Shortcut is listed
    }
    await page.keyboard.press('Escape'); // Close the menu
    await expect(menu).toBeHidden(); // Menu closes
  });

  test('opens the calendar popover from the top bar', async ({ page }) => { // Test: calendar icon
    await page.locator('button:has(svg.lucide-calendar)').first().click(); // Click the calendar icon
    const dialog = page.getByRole('dialog'); // UAT opens a popover, not /calendar
    await expect(dialog).toBeVisible(); // Popover opens
    await expect(dialog.getByText('Su', { exact: true }).first()).toBeVisible(); // It renders a week header
    await expect(page).toHaveURL(homeUrl); // It does not navigate away
    await page.keyboard.press('Escape'); // Close it
    await expect(dialog).toBeHidden(); // Popover closes
  });

  test('opens the notifications panel', async ({ page }) => { // Test: bell icon
    await page.locator('button:has(svg.lucide-bell)').first().click(); // Click the bell
    await expect(page.getByText('Notifications', { exact: true }).first()).toBeVisible(); // Notifications heading shows
    await expect(page.getByText('Bulk Contact Deletion Completed', { exact: true }).first()).toBeVisible(); // A notification item shows
    await page.keyboard.press('Escape'); // Close the panel
  });

  test('collapses and expands the sidebar', async ({ page }) => { // Test: sidebar collapse
    await page.getByRole('button', { name: 'Minimize sidebar', exact: true }).click(); // Collapse the sidebar
    const expand = page.getByRole('button', { name: 'Expand sidebar', exact: true }); // The expand button
    await expect(expand).toBeVisible(); // Sidebar is collapsed
    await expand.click(); // Expand it again
    await expect(page.getByRole('button', { name: 'Minimize sidebar', exact: true })).toBeVisible(); // Sidebar is open again
  });

  test('shows the quick actions and remaining navigation links', async ({ page }) => { // Test: quick actions + nav
    for (const [name, href] of Object.entries({ Business: '/setting?tab=business', Profile: '/setting?tab=profile', 'All Connections': '/setting?tab=services' })) { // Quick actions
      const link = page.getByRole('link', { name, exact: true }).first(); // The shortcut
      await expect(link).toBeVisible(); // It is visible
      await expect(link).toHaveAttribute('href', href); // It points to the right page
    }
    const navigation = page.getByRole('navigation'); // The sidebar navigation
    for (const [name, href] of Object.entries({ Social: '/social', LMS: '/lms' })) { // Remaining module links
      const link = navigation.getByRole('link', { name, exact: true }); // The link
      await expect(link).toBeVisible(); // It is visible
      await expect(link).toHaveAttribute('href', href); // It points to the right page
    }
  });

  test('opens the organization switcher', async ({ page }) => { // Test: organization switcher
    await page.getByRole('button', { name: /Switch organization/ }).click(); // Open the switcher
    await expect(page.getByText('Current Organization', { exact: true }).first()).toBeVisible(); // Menu heading
    await expect(page.getByText('PAS Digital Technology', { exact: true }).last()).toBeVisible(); // Current organization
    await expect(page.getByText('No other organizations available.', { exact: true }).first()).toBeVisible(); // No alternatives
    await page.keyboard.press('Escape'); // Close the menu
  });

  test('shows the user details and Logout in the account menu', async ({ page }) => { // Test: account menu
    await page.getByRole('button', { name: 'Account menu', exact: true }).click(); // Open the account menu
    await expect(page.getByText(email, { exact: true }).first()).toBeVisible(); // Your email is shown
    await expect(page.getByRole('button', { name: 'Logout', exact: true })).toBeVisible(); // Logout is offered
    await page.keyboard.press('Escape'); // Close the menu
  });

  // -------------------------------------------------------------------------
  // J. Security banner
  // -------------------------------------------------------------------------

  test('shows the two-factor security banner', async ({ page }) => { // Test: banner text
    await expect(page.getByText('Protect your account with a second factor', { exact: true })).toBeVisible(); // Banner title
    await expect(page.getByText('Add an authenticator app or email code to every sign-in.', { exact: true })).toBeVisible(); // Banner description
    await expect(page.getByRole('button', { name: 'Set up', exact: true })).toBeVisible(); // Setup button
    await expect(page.getByRole('button', { name: 'Dismiss two-factor prompt', exact: true })).toBeVisible(); // Close button
  });

  test('opens the security settings from the banner', async ({ page }) => { // Test: banner Set up
    await page.getByRole('button', { name: 'Set up', exact: true }).click(); // Click Set up
    await expect(page).toHaveURL(/\/setting\?tab=profile&sub-tab=security$/, { timeout: 30_000 }); // Profile > Security opens
  });

  test('hides the security banner after closing it', async ({ page }) => { // Test: dismiss banner
    const banner = page.getByText('Protect your account with a second factor', { exact: true }); // Banner title
    await expect(banner).toBeVisible(); // Banner is shown
    await page.getByRole('button', { name: 'Dismiss two-factor prompt', exact: true }).click(); // Close it
    await expect(banner).toHaveCount(0); // Banner is removed
    await page.reload(); // Refresh the dashboard
    await expect(page.getByRole('heading', { name: dashboardName, exact: true })).toBeVisible({ timeout: 30_000 }); // Dashboard reloads
    await expect(page.getByText('Protect your account with a second factor', { exact: true })).toHaveCount(0); // Stays hidden in this session
  });

  // -------------------------------------------------------------------------
  // K. Session, security and quality
  // -------------------------------------------------------------------------

  test('signs out so the Back button cannot show the dashboard', async ({ page }) => { // Test: logout + Back
    await page.getByRole('button', { name: 'Account menu', exact: true }).click(); // Open the account menu
    await page.getByRole('button', { name: 'Logout', exact: true }).click(); // Sign out
    await expect(page).toHaveURL(`${homeUrl}login`, { timeout: 30_000 }); // Back on /login
    await page.goBack(); // Press the browser Back button
    await expect(page).toHaveURL(`${homeUrl}login`, { timeout: 30_000 }); // Still /login
    await expect(page.getByRole('heading', { name: dashboardName, exact: true })).toHaveCount(0); // Dashboard is not shown
  });

  test('redirects a signed-out browser from the dashboard', async ({ browser }) => { // Test: no session
    const context = await browser.newContext(); // A fresh browser without the saved session
    const page = await context.newPage(); // A new page in that context
    await page.goto(homeUrl, { waitUntil: 'domcontentloaded' }); // Open the dashboard URL
    await expect(page).toHaveURL(`${homeUrl}login`, { timeout: 30_000 }); // Redirected to /login
    await expect(page.getByRole('button', { name: 'Proceed', exact: true })).toBeVisible({ timeout: 30_000 }); // Login form is shown
    await context.close(); // Clean up the extra context
  });

  test('shows the footer links and version text', async ({ page }) => { // Test: footer
    for (const [name, href] of Object.entries({ Documentation: 'https://docs.franmantra.com', Privacy: 'https://franmantra.com/privacy-policy/', Terms: 'https://franmantra.com/terms-conditions/' })) { // Footer links
      const link = page.getByRole('link', { name, exact: true }).first(); // The link
      await expect(link).toBeVisible(); // It is visible
      await expect(link).toHaveAttribute('href', href); // It points to the right page
    }
    await expect(page.getByText(/© 2026 Franmantra/).first()).toBeVisible(); // Copyright year
    await expect(page.getByText('v1.1.1', { exact: true })).toBeVisible(); // App version
  });

  test('keeps the layout usable on mobile and tablet', async ({ page }) => { // Test: responsive layout
    for (const viewport of [{ width: 375, height: 812 }, { width: 768, height: 1024 }]) { // Phone, then tablet
      await page.setViewportSize(viewport); // Resize the browser
      await page.reload(); // Reload at the new size
      await expect(page.getByRole('heading', { name: dashboardName, exact: true })).toBeVisible({ timeout: 30_000 }); // Dashboard still renders
      await expect(page.getByRole('region', { name: 'Key performance indicators', exact: true })).toBeVisible(); // KPIs are visible
      const widths = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]); // Page width vs real window width
      // Desktop scrollbar takes about 6px. If this fails by more than 8px, report it to the developer.
      expect(widths[0], 'Dashboard should not scroll sideways at ' + viewport.width + 'px').toBeLessThanOrEqual(widths[1] + 8); // Allow the scrollbar's 6px gap
    }
  });

  test('shows a friendly error when the dashboard API fails', async ({ page }) => { // Test: mocked 500
    await page.route('**/dashboards', route => route.request().method() === 'POST' // Intercept the dashboard request
      ? route.fulfill({ status: 500, contentType: 'application/json', body: '{}' }) // Fake a server error
      : route.continue()); // Leave other requests alone
    await page.reload(); // Load the dashboard with the failing API
    await expect(page.getByText('Dashboard data could not be loaded', { exact: true })).toBeVisible({ timeout: 30_000 }); // Friendly error
    await expect(page.getByText('Keep your current reporting window and try loading the dashboard again.', { exact: true })).toBeVisible(); // Guidance text
    await expect(page.getByRole('button', { name: 'Try again', exact: true })).toBeVisible(); // Retry button
    await expect(page.getByRole('region', { name: 'Key performance indicators', exact: true })).toHaveCount(0); // No broken KPIs
    await page.unroute('**/dashboards'); // Remove the mock
  });

  test('loads without uncaught console errors', async ({ page }) => { // Test: console errors
    /** @type {string[]} */
    const errors = []; // Collected problems
    page.on('console', message => { // Watch browser console output...
      if (message.type() === 'error') errors.push(message.text()); // ...keep errors
    });
    page.on('pageerror', error => errors.push(error.message)); // Keep uncaught exceptions too
    await page.reload(); // Reload the dashboard
    await expect(page.getByRole('heading', { name: dashboardName, exact: true })).toBeVisible({ timeout: 30_000 }); // Dashboard renders
    await page.waitForTimeout(2_000); // Give late errors time to surface
    expect(errors, 'Console errors: ' + errors.join(' | ')).toEqual([]); // No console errors
  });

  test('loads the dashboard in under ten seconds', async ({ page }) => { // Test: load time
    const started = Date.now(); // Start the timer
    await page.reload({ waitUntil: 'domcontentloaded' }); // Reload the dashboard
    await expect(page.getByRole('heading', { name: dashboardName, exact: true })).toBeVisible({ timeout: 30_000 }); // Wait until it renders
    const elapsed = Date.now() - started; // Stop the timer
    expect(elapsed, `Dashboard took ${elapsed}ms`).toBeLessThan(10_000); // Under ten seconds
  });

  test('switches the dashboard between light and dark theme', async ({ page }) => { // Test: theme toggle
    test.fail(true, 'UAT unmounts the dashboard when the theme button is clicked instead of switching to dark mode.'); // Known UAT defect
    await expect(page.locator('html')).toHaveClass(/light/); // Starts in light mode
    await page.getByRole('button', { name: 'Toggle theme', exact: true }).first().click(); // Switch theme
    await expect(page.locator('html')).toHaveClass(/dark/, { timeout: 10_000 }); // Should switch to dark mode
  });
});
