// @ts-check
// ---------------------------------------------------------------------------
// MANUAL TEST GUIDE — Workflow
// File: workflow.spec.js   |   Page: /workflow
// Run:  npm.cmd run test:workflow -- --headed
//
// What this test does (repeat these steps by hand in UAT):
//   1. Tabs All Workflows / Workflow Settings / Trash; list columns and toolbar.
//   2. Search by name; search junk -> "No records found".
//   3. View menu List/Card; Add menu From Scratch / Using Template.
//   4. Create/Edit drafts are discarded on Cancel/Close.
//   5. Row View is read-only; Delete requires typing DELETE; Duplicate suggests
//      "Copy - <name>".
//   6. Edit Stages opens the editor; leaving asks "Leave without saving?".
//   7. Refresh keeps Workflow open.
//   8. Read the Total badge and compare it with the real row count; select one
//      row and all rows, watch the "N of M rows selected" footer, untick, then
//      check the pagination buttons (disabled on a single page). Sort by Name
//      Asc then Desc and confirm the order reverses.
//   9. Open View: Change layout (List/Card), Show and reorder columns, the
//      "Search fields..." filter, and all five column checkboxes. Untick
//      Description -> its column disappears; tick it -> it returns. Filter to
//      "Status" -> only that checkbox remains; clear -> all five return.
//  10. Switch to Card: each card shows WORKFLOW, the name, the real status
//      badge, "Open workflow" and "Updated ... ago"; card count equals the list
//      row count. Switch back to List.
//  11. Open Export (do not download): dialog title, intro, Select All Fields
//      count, the Selected / Current Page / All Records radios, the
//      "Select at least one field." hint and the disabled Export buttons. Tick
//      Name -> 1 of N fields and buttons enabled; Select All -> N/N; untick ->
//      0/N; close.
//  12. Add > Using Template: library heading, intro, All tags filter, card
//      badges/Steps/Version, every Template Details label, click another card
//      to change the details title, junk search empties the cards, clearing
//      restores them; close without clicking Use template.
//  13. Workflow Settings: pause description, "When to pause?", the 15-day note,
//      Save disabled, Add Dates adds one row with "Select date range" and
//      "Select the Workflow(s)", then its trash icon removes it; never Save.
//  14. Trash: View button and search box; when empty, "No records found",
//      "There is nothing to display here yet." and "0 of 0 row selected.".
//  15. Breadcrumb shows "Workflows" plus the current tab on every tab and the
//      path stays /workflow.
//  16. Row actions menu shows Actions, View, Edit Stages, Edit Workflow,
//      Duplicate Workflow, Delete; Escape closes it.
//  17. Row View panel: title/subtitle, status badge, version badge, name,
//      description (or the fallback), all six sections, all card labels, the
//      footer buttons and a Status value that matches the table row. Close with
//      the footer Close, reopen and close with the X.
//  18. Editor Builder tab: URL, Back button, workflow name, Builder/Settings/
//      Execution Logs tabs, Draft toggle, history icon, Test workflow, Save,
//      Trigger and End nodes, zoom controls and Auto Layout. Leave without
//      saving. (No changes means no "Unsaved builder changes" notice.)
//  19. Editor Settings tab: CONTACTS and COMMUNICATION sections, the two
//      switches (read only), Timezone / From Name / From Email / From Number
//      fields and a disabled Save; leave without saving.
//  20. Editor Execution Logs tab: heading, description, "Search executions...",
//      All Status filter, refresh button and the empty-state messages when no
//      runs exist; leave without saving.
//  21. Details panel Settings opens the editor Settings tab (?tab=settings) and
//      Execution Logs opens its Execution Logs tab (?tab=logs); leave both
//      without saving.
//  22. Builder: use the plus on the trigger path to inspect the Contacts and
//      Core picker lists, descriptions and Contacts search.
//  23. Inspect action defaults and dropdown choices. Cancel each draft, check
//      the panel X, then leave the editor and discard any builder changes.
//  24. In draft panels only, inspect Remove All Tags, Delay's advanced window,
//      error handling, and a temporary Webhook header row. Restore draft
//      switches and remove any empty rows before canceling.
//  25. Inspect Opportunity picker spelling and each draft action. Check
//      Update Opportunity error handling and the Opportunity Details section
//      after selecting a pipeline in a draft. Cancel and leave without saving.
//  26. Open Communication from the trigger-path plus. Inspect Send Email,
//      Send SMS, and Internal Notification defaults and dropdowns. Browse
//      merge fields and attachment controls without choosing files or values.
//  27. Read empty email counters and SMS estimates. Inspect notification Type
//      and User Type changes and error handling in drafts only, then restore
//      the settings, Cancel, and leave without saving.
//  28. Open Workflow AI from the trigger-path plus and inspect Translate
//      Content and Summarize Text, their placeholders, and merge-field menus.
//  29. Inspect translation validation using fake values only. Read the AI
//      error-handling hints before and after toggling each draft switch.
//      Restore both switches, Cancel, and leave without saving.
//  32. Add an unsaved action, discard it, and reopen the same workflow to
//      verify that the draft node is gone. Close the picker without selecting
//      an action and confirm that the builder stays saved.
//  33. Filter and search Execution Logs, restore both defaults, and verify
//      Settings values survive switching away and back without editing.
//  30. Open WhatsApp from the trigger-path plus. Inspect the single template
//      action, default fields, number and template choices, and merge fields.
//  31. In the draft only, inspect dependencies after selecting an available
//      template. Try zzz as the language code and inspect error-handling hints.
//      Restore both switches, Cancel, and leave without saving.
//  32. Add an unsaved action, discard it, and reopen the same workflow to
//      verify that the draft node is gone. Close the picker without selecting
//      an action and confirm that the builder stays saved.
//  33. Filter and search Execution Logs, restore both defaults, and verify
//      Settings values survive switching away and back without editing.
// ---------------------------------------------------------------------------
import { test, expect } from '@playwright/test'; // Playwright runner + assertions (test, expect)
import { randomUUID } from 'node:crypto'; // randomUUID builds unique fake values

const loginUrl = 'https://uat.franmantra.com/login'; // Login page URL
const homeUrl = 'https://uat.franmantra.com/'; // Home page URL
const workflowUrl = `${homeUrl}workflow`; // Workflow page URL
const email = process.env.FRANMANTRA_EMAIL || ''; // Login email from .env
const password = process.env.FRANMANTRA_PASSWORD || ''; // Login password from .env

// Workflow traces and videos can contain credentials and workspace data.
test.use({ trace: 'off', video: 'off', screenshot: 'off' }); // Disable recording of sensitive data

function dataRows(page) { // Helper: the table data rows (rows that have an Open menu button)
  return page.getByRole('row').filter({ has: page.getByRole('button', { name: 'Open menu', exact: true }) }); // Filter rows by the menu button
}

async function openFirstRowMenu(page) { // Helper: open the first row's actions menu
  await page.getByRole('button', { name: 'Open menu', exact: true }).first().click(); // Click the first Open menu button
  await expect(page.getByRole('menu')).toBeVisible(); // Wait for the menu to appear
}

async function leaveEditor(page) { // Helper: leave the workflow editor without saving
  await page.getByRole('button', { name: 'Back to workflows', exact: true }).click(); // Click Back to workflows
  const leave = page.getByRole('alertdialog', { name: 'Leave without saving?', exact: true }); // Unsaved-changes dialog
  await expect.poll(async () => page.url() === workflowUrl || await leave.isVisible().catch(() => false), { timeout: 20_000 }).toBe(true); // Wait for the list or the dialog
  if (await leave.isVisible().catch(() => false)) { // Dialog appeared
    await leave.getByRole('button', { name: 'Leave Without Saving', exact: true }).click(); // Discard unsaved changes
  }
  await expect(page).toHaveURL(workflowUrl); // Back on the Workflow list
  await expect(page.getByRole('tab', { name: 'All Workflows', exact: true })).toHaveAttribute('aria-selected', 'true'); // Default tab restored
}

test.describe('FranMantra Workflow', () => { // Group all Workflow checks
  test.setTimeout(90_000); // Allow up to 90 seconds per test

  test.beforeEach(async ({ page }) => { // Runs before every test: log in and open Workflow
    if (!email || !password) { // If credentials are missing...
      throw new Error('Set FRANMANTRA_EMAIL and FRANMANTRA_PASSWORD in .env or the environment.'); // ...stop with a clear message
    }
    await page.goto(loginUrl); // 1) Open the login page
    await page.getByPlaceholder('eg. yourname@yourdomain.com').fill(email); // 2) Type the email
    await page.getByRole('button', { name: 'Proceed', exact: true }).click(); // 3) Advance to password step
    await page.locator('input[name="password"]').fill(password); // 4) Type the password
    await page.getByRole('button', { name: 'Sign in', exact: true }).click(); // 5) Sign in
    await expect(page).toHaveURL(homeUrl, { timeout: 20_000 }); // 6) Land on home
    await page.getByRole('navigation').getByRole('link', { name: 'Workflow', exact: true }).click(); // 7) Open Workflow from the nav
    await expect(page).toHaveURL(workflowUrl); // 8) Confirm the URL
    await expect(page.getByRole('tab', { name: 'All Workflows', exact: true })).toHaveAttribute('aria-selected', 'true'); // 9) All Workflows tab selected
    await expect(page.getByRole('table')).toBeVisible({ timeout: 20_000 }); // 10) Table visible
    await expect(page.getByRole('button', { name: 'Add', exact: true })).toBeVisible({ timeout: 20_000 }); // 11) Add button visible
  });

  test('shows the workflow tabs, toolbar and list columns', async ({ page }) => { // Test: list + toolbar
    for (const name of ['All Workflows', 'Workflow Settings', 'Trash']) { // Expected tabs
      await expect(page.getByRole('tab', { name, exact: true })).toBeVisible(); // Each tab is visible
    }
    await expect(page.getByRole('tab', { name: 'All Workflows', exact: true })).toHaveAttribute('aria-selected', 'true'); // All Workflows selected
    await expect(page.getByPlaceholder('Search records...')).toBeEditable(); // Search box editable
    await expect(page.getByRole('button', { name: 'Add', exact: true })).toBeEnabled(); // Add enabled
    await expect(page.getByRole('button', { name: 'Export', exact: true })).toBeVisible(); // Export visible
    await expect(page.getByRole('button', { name: 'View', exact: true })).toBeVisible(); // View visible
    for (const name of ['Name', 'Status', 'Description', 'Created At', 'Updated At']) { // Expected columns
      await expect(page.getByRole('columnheader', { name, exact: true })).toBeVisible(); // Each column header visible
    }
    await expect(page.getByRole('combobox', { name: 'Rows per page', exact: true })).toBeVisible(); // Rows-per-page visible
    await expect(page.getByRole('main')).toContainText(/Page 1 of \d+/); // Page indicator shows page 1
  });

  test('finds an existing workflow by name', async ({ page }) => { // Test: search by name
    const workflowName = (await dataRows(page).first().getByRole('cell').nth(1).innerText()).trim(); // Read a name from the first row
    await page.getByPlaceholder('Search records...').fill(workflowName); // Search for it
    await expect(page.getByRole('cell', { name: workflowName, exact: true }).first()).toBeVisible(); // Matching row appears
    await expect.poll(async () => { // Keep checking until...
      const names = await page.getByRole('table').locator('tbody tr td:nth-child(2)').allTextContents(); // ...read all names
      return names.length > 0 && names.every(name => name.toLowerCase().includes(workflowName.toLowerCase())); // ...all contain the text
    }).toBe(true); // Pass once true
  });

  test('shows no matches for an unknown workflow and restores the list when cleared', async ({ page }) => { // Test: no-match + clear
    const search = page.getByPlaceholder('Search records...'); // Search box
    await search.fill(`pw-no-match-${randomUUID()}`); // Type a unique value that cannot exist
    await expect(page.getByRole('main').getByText('No records found', { exact: true })).toBeVisible({ timeout: 10_000 }); // Empty state appears
    await expect(page.getByRole('button', { name: 'Open menu', exact: true })).toHaveCount(0); // No data rows remain
    await search.clear(); // Clear the search
    await expect(page.getByRole('button', { name: 'Open menu', exact: true }).first()).toBeVisible({ timeout: 10_000 }); // Rows come back
  });

  test('switches between list and card layouts', async ({ page }) => { // Test: list/card view
    await page.getByRole('button', { name: 'View', exact: true }).click(); // Open the View menu
    await expect(page.getByRole('menuitemradio', { name: 'List', exact: true })).toHaveAttribute('aria-checked', 'true'); // List is checked
    await page.getByRole('menuitemradio', { name: 'Card', exact: true }).click(); // Switch to Card
    await page.getByRole('button', { name: 'View', exact: true }).click(); // Open View menu again
    await expect(page.getByRole('menuitemradio', { name: 'Card', exact: true })).toHaveAttribute('aria-checked', 'true'); // Card is checked
    // Restore the list layout so later runs start from the default view.
    await page.getByRole('menuitemradio', { name: 'List', exact: true }).click(); // Switch back to List
    await page.getByRole('button', { name: 'View', exact: true }).click(); // Open View menu again
    await expect(page.getByRole('menuitemradio', { name: 'List', exact: true })).toHaveAttribute('aria-checked', 'true'); // List is checked
  });

  test('opens the Add menu with create and template options', async ({ page }) => { // Test: Add dropdown
    await page.getByRole('button', { name: 'Add', exact: true }).click(); // Click Add
    await expect(page.getByRole('menu')).toBeVisible(); // The menu opens
    await expect(page.getByRole('menuitem', { name: 'From Scratch', exact: true })).toBeVisible(); // From Scratch option
    await expect(page.getByRole('menuitem', { name: 'Using Template', exact: true })).toBeVisible(); // Using Template option
    await page.keyboard.press('Escape'); // Close the menu with Escape
    await expect(page.getByRole('menu')).toBeHidden(); // Menu is hidden
  });

  test('opens the Create Workflow form and discards a draft on close', async ({ page }) => { // Test: create draft discard
    await page.getByRole('button', { name: 'Add', exact: true }).click(); // Click Add
    await page.getByRole('menuitem', { name: 'From Scratch', exact: true }).click(); // Choose From Scratch
    const dialog = page.getByRole('dialog', { name: 'Create Workflow', exact: true }); // The Create Workflow dialog
    await expect(dialog).toBeVisible(); // Dialog is open
    const nameInput = dialog.getByPlaceholder('eg. New Lead Welcome Series'); // Name field
    const descriptionInput = dialog.getByPlaceholder('eg. Sends a 3-email sequence to new leads over 5 days.'); // Description field
    await expect(nameInput).toBeEditable(); // Name is editable
    await expect(descriptionInput).toBeEditable(); // Description is editable
    await expect(dialog.getByRole('button', { name: 'Create', exact: true })).toBeEnabled(); // Create is enabled
    await nameInput.fill('PW draft only'); // Type a draft name
    await descriptionInput.fill('Created by Playwright, discarded without saving.'); // Type a draft description
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close without saving
    await expect(dialog).toBeHidden(); // Dialog closes

    await page.getByRole('button', { name: 'Add', exact: true }).click(); // Reopen Add
    await page.getByRole('menuitem', { name: 'From Scratch', exact: true }).click(); // Choose From Scratch again
    await expect(nameInput).toHaveValue(''); // Draft name was discarded
    await expect(descriptionInput).toHaveValue(''); // Draft description was discarded
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close the dialog
  });

  test('browses the workflow template library', async ({ page }) => { // Test: template library
    await page.getByRole('button', { name: 'Add', exact: true }).click(); // Click Add
    await page.getByRole('menuitem', { name: 'Using Template', exact: true }).click(); // Choose Using Template
    const dialog = page.getByRole('dialog', { name: 'Workflow Templates', exact: true }); // Template library dialog
    await expect(dialog).toBeVisible(); // Dialog is open
    await expect(dialog.getByRole('textbox', { name: 'Search by name, keyword, or tag', exact: true })).toBeEditable(); // Template search box
    await expect(dialog.getByRole('combobox').first()).toBeVisible(); // A filter dropdown is visible
    await expect(dialog.getByRole('button', { name: 'Use template', exact: true }).first()).toBeVisible(); // A Use template button exists
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close the library
    await expect(dialog).toBeHidden(); // Dialog closes
  });

  test('opens a read-only workflow details view', async ({ page }) => { // Test: View details
    const workflowName = (await dataRows(page).first().getByRole('cell').nth(1).innerText()).trim(); // Read a workflow name
    await openFirstRowMenu(page); // Open the first row menu
    await page.getByRole('menuitem', { name: 'View', exact: true }).click(); // Click View
    const dialog = page.getByRole('dialog', { name: 'Workflow', exact: true }); // Details dialog
    await expect(dialog).toBeVisible(); // Dialog is open
    await expect(dialog.getByRole('heading', { name: workflowName, exact: true })).toBeVisible(); // Heading shows the name
    for (const heading of ['Configuration & State', 'Workflow Behavior', 'Workflow Structure']) { // Expected sections
      await expect(dialog.getByText(heading, { exact: true })).toBeVisible(); // Each section is visible
    }
    await expect(dialog.getByRole('button', { name: 'Execution Logs', exact: true })).toBeVisible(); // Execution Logs button
    await expect(dialog.getByRole('button', { name: 'Open Editor', exact: true })).toBeVisible(); // Open Editor button
    await dialog.getByRole('button', { name: 'Close', exact: true }).first().click(); // Close the dialog
    await expect(dialog).toBeHidden(); // Dialog closes
  });

  test('opens Edit Workflow with the current name and discards unsaved edits', async ({ page }) => { // Test: edit discard
    const workflowName = (await dataRows(page).first().getByRole('cell').nth(1).innerText()).trim(); // Read a workflow name
    await openFirstRowMenu(page); // Open the row menu
    await page.getByRole('menuitem', { name: 'Edit Workflow', exact: true }).click(); // Click Edit Workflow
    const dialog = page.getByRole('dialog', { name: 'Edit Workflow', exact: true }); // Edit dialog
    const nameInput = dialog.getByPlaceholder('eg. New Lead Welcome Series'); // Name field
    await expect(nameInput).toHaveValue(workflowName); // Name is pre-filled with the current value
    await expect(dialog.getByRole('button', { name: 'Update', exact: true })).toBeVisible(); // Update button visible
    await nameInput.fill(`${workflowName} pw edit`); // Change the name (do not save)
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close without saving
    await expect(dialog).toBeHidden(); // Dialog closes

    await openFirstRowMenu(page); // Reopen the row menu
    await page.getByRole('menuitem', { name: 'Edit Workflow', exact: true }).click(); // Click Edit Workflow again
    await expect(nameInput).toHaveValue(workflowName); // Original name is back (edit discarded)
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close the dialog
  });

  test('suggests a copy name in the Duplicate Workflow dialog', async ({ page }) => { // Test: duplicate name
    const workflowName = (await dataRows(page).first().getByRole('cell').nth(1).innerText()).trim(); // Read a workflow name
    await openFirstRowMenu(page); // Open the row menu
    await page.getByRole('menuitem', { name: 'Duplicate Workflow', exact: true }).click(); // Click Duplicate Workflow
    const dialog = page.getByRole('dialog', { name: 'What should be the name of the copied workflow?', exact: true }); // Duplicate dialog
    await expect(dialog).toBeVisible(); // Dialog is open
    await expect(dialog.getByRole('textbox')).toHaveValue(`Copy - ${workflowName}`); // Name is suggested as "Copy - <name>"
    await expect(dialog.getByRole('button', { name: 'Duplicate', exact: true })).toBeVisible(); // Duplicate button visible
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close without duplicating
    await expect(dialog).toBeHidden(); // Dialog closes
  });

  test('requires typing DELETE before moving a workflow to trash', async ({ page }) => { // Test: delete confirmation
    await openFirstRowMenu(page); // Open the row menu
    await page.getByRole('menuitem', { name: 'Delete', exact: true }).click(); // Click Delete
    const dialog = page.getByRole('alertdialog', { name: 'Move Workflow to Trash', exact: true }); // Confirmation dialog
    await expect(dialog).toBeVisible(); // Dialog is open
    await expect(dialog.getByRole('textbox')).toBeEditable(); // The type-to-confirm box is editable
    await expect(dialog.getByRole('button', { name: 'Move to Trash', exact: true })).toBeDisabled(); // Move to Trash disabled
    await dialog.getByRole('textbox').fill('DELETE'); // Type DELETE
    await expect(dialog.getByRole('button', { name: 'Move to Trash', exact: true })).toBeEnabled(); // Move to Trash enabled
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel, do not delete
    await expect(dialog).toBeHidden(); // Dialog closes
  });

  test('opens the Workflow Settings tab with pause controls', async ({ page }) => { // Test: settings tab
    await page.getByRole('tab', { name: 'Workflow Settings', exact: true }).click(); // Open Workflow Settings tab
    const panel = page.getByRole('tabpanel', { name: 'Workflow Settings', exact: true }); // The settings panel
    await expect(panel).toBeVisible(); // Panel is visible
    await expect(panel.getByRole('heading', { name: 'Pause Workflow', exact: true })).toBeVisible(); // Pause Workflow heading
    await expect(panel.getByRole('button', { name: 'Add Dates', exact: true })).toBeVisible(); // Add Dates button
    await expect(panel.getByRole('button', { name: 'Save', exact: true })).toBeVisible(); // Save button
  });

  test('opens the Trash tab with its own columns', async ({ page }) => { // Test: Trash tab
    await page.getByRole('tab', { name: 'Trash', exact: true }).click(); // Open Trash tab
    const panel = page.getByRole('tabpanel', { name: 'Trash', exact: true }); // The Trash panel
    await expect(panel).toBeVisible(); // Panel is visible
    for (const name of ['Name', 'Description', 'Deleted At', 'Actions']) { // Expected Trash columns
      await expect(panel.getByRole('columnheader', { name, exact: true })).toBeVisible(); // Each column visible
    }
    await expect(panel.getByPlaceholder('Search records...')).toBeEditable(); // Trash search box editable
  });

  test('opens the workflow editor and leaves without saving', async ({ page }) => { // Verify the discard guard and its effect
    const accountMenu = page.getByRole('button', { name: 'Account menu', exact: true }); // Check the direct SubAccount session
    await expect.poll(async () => (await accountMenu.innerText()).includes(email)).toBe(true); // Verify configured sign-in without logging the email
    const firstRow = dataRows(page).first(); // Choose the workflow from this SubAccount's list
    const workflowName = (await firstRow.getByRole('cell').nth(1).innerText()).trim(); // Read the selected workflow title
    await openWorkflowEditor(page); // Open that row's editor
    const editorUrl = page.url(); // Remember the workflow ID
    const header = page.getByRole('banner'); // Scope builder controls to the editor header
    const heading = header.getByRole('heading', { level: 1 }); // Workflow title in the editor
    await expect(heading).toContainText(workflowName); // Verify the editor belongs to the selected row
    const saved = header.getByRole('button', { name: 'Saved', exact: true }); // Clean-state accessible name
    const saveChanges = header.getByRole('button', { name: 'Save changes', exact: true }); // Dirty-state accessible name
    await expect(page.getByRole('tabpanel', { name: 'Builder', exact: true }).getByRole('button', { name: 'End', exact: true })).toBeVisible(); // Wait for the canvas to load
    await expect(saved).toBeVisible(); // The loaded workflow starts clean
    await expect(saved).toBeDisabled(); // No changes can be saved yet
    const [name, description] = contactActions[0]; // Use the existing Contact action fixture
    const picker = await openBuilderActionPicker(page); // Open the picker on the verified canvas
    const panel = await selectActionPanel(page, picker, 'Contacts', name, description); // Add an action only to the draft canvas
    await panel.getByRole('button', { name: 'Cancel', exact: true }).click(); // Close the panel without saving
    await expect(panel).toBeHidden(); // Panel closed while the draft remains on the canvas
    await expect(page.getByRole('status', { name: 'Unsaved builder changes', exact: true })).toBeVisible(); // Confirm there is something to discard
    await expect(saveChanges).toBeVisible(); // Verify the accessible name after the builder becomes dirty
    await expect(saved).toHaveCount(0); // The clean-state control is no longer shown
    const actionNodes = page.getByRole('heading', { name, level: 3, exact: true }); // Count canvas nodes with this title
    await expect(actionNodes.last()).toBeVisible(); // A draft action is on the canvas
    const draftCount = await actionNodes.count(); // Include existing saved nodes with the same name
    await page.getByRole('button', { name: 'Back to workflows', exact: true }).click(); // Request exit
    const dialog = page.getByRole('alertdialog', { name: 'Leave without saving?', exact: true }); // Discard guard
    await expect(dialog).toBeVisible(); // Confirm the draft is protected
    await dialog.getByRole('button', { name: 'Leave Without Saving', exact: true }).click(); // Discard without saving
    await expect(page).toHaveURL(workflowUrl); // Return to the list
    await expect(page.getByRole('tab', { name: 'All Workflows', exact: true })).toHaveAttribute('aria-selected', 'true'); // Confirm the default list tab
    const originalRow = dataRows(page).filter({ has: page.getByRole('cell', { name: workflowName, exact: true }) }).first(); // Find the original workflow by title
    await openWorkflowEditor(page, originalRow); // Return to the original row's editor
    await expect(page).toHaveURL(editorUrl); // Verify this is the same workflow
    const builder = page.getByRole('tabpanel', { name: 'Builder', exact: true }); // The clean builder is active
    await expect(builder.getByRole('button', { name: 'End', exact: true })).toBeVisible(); // Wait for the canvas to load
    await expect(heading).toContainText(workflowName); // Confirm the original title after reopening
    await expect(saved).toBeVisible(); // Discard restored the clean-state accessible name
    await expect(saved).toBeDisabled(); // No unsaved change remains
    await expect(actionNodes).toHaveCount(draftCount - 1); // Only the temporary draft node disappeared
    await leaveEditor(page); // Finish back on the workflow list
  });


  test('keeps Workflow accessible after refresh', async ({ page }) => { // Test: refresh persistence
    await page.reload(); // Refresh the page
    await expect(page).toHaveURL(workflowUrl); // Still on /workflow
    await expect(page.getByRole('tab', { name: 'All Workflows', exact: true })).toHaveAttribute('aria-selected', 'true'); // All Workflows still selected
    await expect(page.getByRole('button', { name: 'Open menu', exact: true }).first()).toBeVisible({ timeout: 20_000 }); // Rows load again
    await expect(page.getByRole('button', { name: 'Account menu', exact: true })).toContainText(email); // Still signed in
  });

  test('UI - reads the Total badge, selection footer, pagination state and sorts by Name', async ({ page }) => { // Test: summary + selection + sort
    const rows = dataRows(page); // Data rows
    await expect(rows.first()).toBeVisible({ timeout: 20_000 }); // Wait for the rows to load
    const rowCount = await rows.count(); // Real row count
    const totalBadge = page.getByText('Total', { exact: true }).locator('..'); // Total badge wrapper
    await expect(totalBadge).toBeVisible(); // Badge is visible
    const pageInfo = await page.getByText(/^Page \d+ of \d+$/).innerText(); // Read "Page 1 of N"
    const totalPages = Number(pageInfo.match(/of (\d+)/)?.[1] ?? 0); // Parse the total pages
    if (totalPages === 1) { // Only compare on a single page
      await expect(totalBadge).toHaveText(new RegExp(`^Total\\s*${rowCount}$`)); // Total equals rows
    }
    const footer = page.getByText(/^\d+ of \d+ rows? selected\.$/); // Selection footer
    const selectionText = count => `${count} of ${rowCount} ${rowCount === 1 ? 'row' : 'rows'} selected.`; // Match singular and plural footers
    await expect(footer).toHaveText(selectionText(0)); // Nothing selected
    await rows.first().getByRole('checkbox').check(); // Select the first row
    await expect(footer).toHaveText(selectionText(1)); // One row selected
    const selectAll = page.getByRole('checkbox', { name: 'Select all', exact: true }); // Header select-all
    await selectAll.check(); // Select every row
    await expect(footer).toHaveText(selectionText(rowCount)); // All rows selected
    for (let index = 0; index < rowCount; index += 1) { // Walk every row
      await expect(rows.nth(index).getByRole('checkbox')).toBeChecked(); // Row checkbox is checked
    }
    await selectAll.uncheck(); // Clear the selection
    await expect(footer).toHaveText(selectionText(0)); // Back to nothing selected
    for (const name of ['Go to first page', 'Go to previous page', 'Go to next page', 'Go to last page']) { // Pagination buttons
      const button = page.getByRole('button', { name, exact: true }); // Button
      await expect(button).toBeVisible(); // Visible
      if (totalPages === 1) { // Single page
        await expect(button).toBeDisabled(); // Disabled with one page
      }
    }
    const names = async () => page.getByRole('table').locator('tbody tr').evaluateAll(trs => trs.map(tr => tr.querySelectorAll('td')[1]?.innerText.trim() ?? '')); // Read the Name column
    const before = await names(); // Default order
    const nameHeader = page.getByRole('columnheader', { name: 'Name', exact: true }).getByRole('button', { name: 'Name', exact: true }); // Name header button
    await nameHeader.click(); // Open the Name sort menu
    await page.getByRole('menuitem', { name: 'Asc', exact: true }).click(); // Sort ascending
    await expect.poll(names).toEqual([...before].sort()); // Ascending order applied
    const ascending = await names(); // Store the ascending order
    await nameHeader.click(); // Reopen the Name sort menu
    await page.getByRole('menuitem', { name: 'Desc', exact: true }).click(); // Sort descending
    await expect.poll(names).toEqual([...ascending].reverse()); // Descending order applied
    await page.reload(); // Reset the sort to the default order
    await expect(page.getByRole('button', { name: 'Open menu', exact: true }).first()).toBeVisible({ timeout: 20_000 }); // Rows reload
    await expect(page.getByRole('tab', { name: 'All Workflows', exact: true })).toHaveAttribute('aria-selected', 'true'); // Default tab restored
  });

  test('UI - opens the View column chooser and hides, shows and filters columns', async ({ page }) => { // Test: View menu
    await page.getByRole('button', { name: 'View', exact: true }).click(); // Open View
    const menu = page.getByRole('menu', { name: 'View', exact: true }); // The View menu
    await expect(menu).toBeVisible(); // Menu is open
    await expect(menu.getByText('Change layout', { exact: true })).toBeVisible(); // Layout heading
    await expect(menu.getByRole('menuitemradio', { name: 'List', exact: true })).toHaveAttribute('aria-checked', 'true'); // List selected
    await expect(menu.getByRole('menuitemradio', { name: 'Card', exact: true })).toBeVisible(); // Card option
    await expect(menu.getByText('Show and reorder columns', { exact: true })).toBeVisible(); // Columns heading
    const searchFields = menu.getByRole('textbox', { name: 'Search fields...', exact: true }); // Field search box
    await expect(searchFields).toBeVisible(); // Search box visible
    for (const name of ['Name', 'Status', 'Description', 'Created At', 'Updated At']) { // Column checkboxes
      await expect(menu.getByRole('checkbox', { name, exact: true })).toBeChecked(); // Ticked by default
    }
    await menu.getByRole('checkbox', { name: 'Description', exact: true }).uncheck(); // Hide Description
    await page.keyboard.press('Escape'); // Close the menu
    await expect(page.getByRole('columnheader', { name: 'Description', exact: true })).toHaveCount(0); // Column disappears
    await page.getByRole('button', { name: 'View', exact: true }).click(); // Reopen View
    await page.getByRole('menu').getByRole('checkbox', { name: 'Description', exact: true }).check(); // Show Description again
    await page.keyboard.press('Escape'); // Close the menu
    await expect(page.getByRole('columnheader', { name: 'Description', exact: true })).toBeVisible(); // Column returns
    await page.getByRole('button', { name: 'View', exact: true }).click(); // Reopen View
    const filter = page.getByRole('menu').getByRole('textbox', { name: 'Search fields...', exact: true }); // Field search box
    await filter.fill('Status'); // Filter the field list
    await expect(page.getByRole('menu').getByRole('checkbox')).toHaveCount(1); // Only one match remains
    await expect(page.getByRole('menu').getByRole('checkbox', { name: 'Status', exact: true })).toBeVisible(); // Status is the match
    await filter.fill(''); // Clear the filter
    await expect(page.getByRole('menu').getByRole('checkbox')).toHaveCount(5); // All five fields are back
    await page.keyboard.press('Escape'); // Close the menu
    await expect(page.getByRole('button', { name: 'View', exact: true })).toBeVisible(); // Toolbar is usable again
  });

  test('UI - shows card content that matches the list rows', async ({ page }) => { // Test: card layout
    const rows = dataRows(page); // List rows
    await expect(rows.first()).toBeVisible({ timeout: 20_000 });
    const rowCount = await rows.count(); // Real row count
    const list = []; // Row snapshot
    for (let index = 0; index < rowCount; index += 1) { // Walk the list
      const cells = rows.nth(index).getByRole('cell'); // Row cells
      list.push({ name: (await cells.nth(1).innerText()).trim(), status: (await cells.nth(2).innerText()).trim() }); // Name + status
    }
    await page.getByRole('button', { name: 'View', exact: true }).click(); // Open View
    await page.getByRole('menuitemradio', { name: 'Card', exact: true }).click(); // Switch to Card
    const cards = page.locator('article[data-record-card="true"]'); // Card containers
    await expect(cards).toHaveCount(rowCount); // Card count equals rows
    for (let index = 0; index < rowCount; index += 1) { // Check each card
      const card = cards.nth(index); // Card
      await expect(card.getByText('Workflow', { exact: true })).toBeVisible(); // WORKFLOW label (rendered uppercase)
      await expect(card.getByRole('heading', { level: 3 })).toHaveText(list[index].name); // Name matches the row
      await expect(card.getByText(new RegExp(`^${list[index].status}$`, 'i'))).toBeVisible(); // Status badge matches the row
      await expect(card.getByText(/^Updated .* ago$/)).toBeVisible(); // Updated time
      await expect(card.getByText('Open workflow', { exact: true })).toBeVisible(); // Open workflow link
    }
    await page.getByRole('button', { name: 'View', exact: true }).click(); // Open View
    await page.getByRole('menuitemradio', { name: 'List', exact: true }).click(); // Back to List
    await expect(dataRows(page)).toHaveCount(rowCount); // List rows restored
  });

  test('UI - inspects the Export dialog selection without exporting', async ({ page }) => { // Test: export dialog
    await expect(dataRows(page).first()).toBeVisible({ timeout: 20_000 }); // Wait for the rows to load
    const rowCount = await dataRows(page).count(); // Real row count (before the dialog hides the table)
    await page.getByRole('button', { name: 'Export', exact: true }).click(); // Open Export
    const dialog = page.getByRole('dialog', { name: 'Select Fields to Export', exact: true }); // Export dialog
    await expect(dialog).toBeVisible(); // Dialog visible
    await expect(dialog).toContainText('Choose which data fields to include'); // Intro text
    const selectAll = dialog.getByRole('checkbox').first(); // Select-all checkbox
    await expect(selectAll).not.toBeChecked(); // Nothing selected yet
    const label = dialog.getByText(/^Select All Fields \(/); // Select-all label
    const labelText = await label.innerText(); // Read the label
    const totalFields = Number(labelText.match(/\(0\/(\d+) selected\)/)?.[1] ?? 0); // Parse the real field count
    expect(totalFields).toBeGreaterThan(0); // A real field count exists
    await expect(label).toHaveText(`Select All Fields (0/${totalFields} selected)`); // Zero selected
    await expect(dialog.getByRole('radio', { name: 'Selected (0)', exact: true })).toBeVisible(); // Selected tab (radio in the UI)
    await expect(dialog.getByRole('radio', { name: `Current Page (${rowCount})`, exact: true })).toBeVisible(); // Current Page tab
    await expect(dialog.getByRole('radio', { name: /^All Records \(\d+\)$/ })).toBeVisible(); // All Records tab
    await expect(dialog.getByText('Select at least one field.', { exact: true })).toBeVisible(); // Validation hint
    const csv = dialog.getByRole('button', { name: 'Export CSV', exact: true }); // CSV button
    const excel = dialog.getByRole('button', { name: 'Export Excel', exact: true }); // Excel button
    await expect(csv).toBeDisabled(); // CSV disabled initially
    await expect(excel).toBeDisabled(); // Excel disabled initially
    await dialog.locator('div.flex.items-center.gap-2').filter({ hasText: /^Name$/ }).getByRole('checkbox').click(); // Tick the Name field
    await expect(dialog.getByText(new RegExp(`^1 of ${totalFields} fields selected`))).toBeVisible(); // One field selected
    await expect(csv).toBeEnabled(); // CSV enabled now
    await expect(excel).toBeEnabled(); // Excel enabled now
    await selectAll.click(); // Select all fields
    await expect(label).toHaveText(`Select All Fields (${totalFields}/${totalFields} selected)`); // All fields selected
    await selectAll.click(); // Untick all fields
    await expect(label).toHaveText(`Select All Fields (0/${totalFields} selected)`); // Back to zero
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close without exporting
    await expect(dialog).toBeHidden(); // Dialog closed
  });

  test('UI - explores the template library details and search', async ({ page }) => { // Test: template content
    await page.getByRole('button', { name: 'Add', exact: true }).click(); // Open Add
    await page.getByRole('menuitem', { name: 'Using Template', exact: true }).click(); // Choose Using Template
    const dialog = page.getByRole('dialog', { name: 'Workflow Templates', exact: true }); // Library dialog
    await expect(dialog).toBeVisible(); // Dialog visible
    await expect(dialog.getByRole('heading', { name: 'Workflow Templates', exact: true })).toBeVisible(); // Heading
    await expect(dialog.getByText('Browse ready-made workflow templates for your workspace.', { exact: true })).toBeVisible(); // Intro text
    await expect(dialog.getByRole('combobox')).toContainText('All tags'); // Tag filter
    const cards = dialog.getByRole('main').locator('button:has(h3)'); // Template cards
    await expect(cards.first()).toBeVisible(); // At least one card
    await expect(cards.first()).toContainText('Global'); // Global badge on the card
    await expect(cards.first()).toContainText('Steps'); // Steps on the card
    await expect(cards.first()).toContainText('Version'); // Version on the card
    const details = dialog.getByRole('complementary'); // Template details panel
    const detailsTitle = details.getByRole('heading', { level: 3 }); // Details title
    const firstTitle = await detailsTitle.innerText(); // Current template name
    await expect(detailsTitle).toBeVisible(); // Title visible
    await expect(details.getByText('Global', { exact: true }).first()).toBeVisible(); // Global badge in details
    for (const field of ['Template name', 'Description', 'Library', 'Last updated', 'Workflow', 'Version', 'Published', 'Steps', 'Connections', 'Configured Steps', 'Main steps']) { // Details labels (rendered uppercase)
      await expect(details.getByText(field, { exact: true })).toBeVisible(); // Each label visible
    }
    const names = await cards.locator('h3').allInnerTexts(); // All template names
    const other = names.find(name => name !== firstTitle) || ''; // Pick a different template
    expect(other).not.toBe(''); // A second template exists
    await cards.getByRole('heading', { name: other, exact: true }).click(); // Click the second template
    await expect(detailsTitle).toHaveText(other); // Details title changed
    const search = dialog.getByRole('textbox', { name: 'Search by name, keyword, or tag', exact: true }); // Template search
    await search.fill('pw-no-template-match'); // Junk search
    await expect(cards).toHaveCount(0); // No cards remain
    await expect(dialog.getByText('No templates found', { exact: true })).toBeVisible(); // Empty message
    await search.fill(''); // Clear the search
    await expect(cards).toHaveCount(names.length); // Cards return
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close without using a template
    await expect(dialog).toBeHidden(); // Dialog closed
  });

  test('UI - adds and removes an empty pause row without saving', async ({ page }) => { // Test: settings rows
    await page.getByRole('tab', { name: 'Workflow Settings', exact: true }).click(); // Open Workflow Settings
    const panel = page.getByRole('tabpanel', { name: 'Workflow Settings', exact: true }); // Settings panel
    await expect(panel).toContainText('Hold steps in selected workflows during a specified period'); // Description
    await expect(panel.getByText('When to pause?', { exact: true })).toBeVisible(); // Heading
    await expect(panel).toContainText('The maximum allowed difference between the start and end dates is 15 days.'); // Note
    const save = panel.getByRole('button', { name: 'Save', exact: true }); // Save button
    await expect(save).toBeDisabled(); // Disabled before changes
    const pauseRows = panel.getByText('Pause date range *', { exact: true }); // Row labels
    await expect(pauseRows.first()).toBeVisible({ timeout: 20_000 }); // Wait for the pause rows to load
    const before = await pauseRows.count(); // Real row count
    await panel.getByRole('button', { name: 'Add Dates', exact: true }).click(); // Add a row
    await expect(pauseRows).toHaveCount(before + 1); // One more row
    await expect(panel.getByRole('button', { name: 'Select date range', exact: true })).toBeVisible(); // Empty range placeholder
    await expect(panel.getByText('Select the Workflow(s)', { exact: true })).toBeVisible(); // Empty workflow placeholder
    const trashButtons = panel.getByRole('button').filter({ hasNotText: /\S/ }); // Icon-only trash buttons
    await trashButtons.last().click(); // Remove the new empty row
    await expect(pauseRows).toHaveCount(before); // Back to the original count
    await expect(save).toBeDisabled(); // Still nothing to save
    await page.getByRole('tab', { name: 'All Workflows', exact: true }).click(); // Return to All Workflows
    await expect(page.getByRole('tab', { name: 'All Workflows', exact: true })).toHaveAttribute('aria-selected', 'true'); // Default tab
  });

  test('UI - opens Trash and checks its toolbar and empty state', async ({ page }) => { // Test: Trash details
    await page.getByRole('tab', { name: 'Trash', exact: true }).click(); // Open Trash
    const panel = page.getByRole('tabpanel', { name: 'Trash', exact: true }); // Trash panel
    await expect(panel.getByRole('button', { name: 'View', exact: true })).toBeVisible(); // View button visible
    await expect(panel.getByPlaceholder('Search records...')).toBeEditable(); // Search box editable
    const empty = panel.getByText('No records found', { exact: true }); // Empty title
    await expect.poll(async () => (await empty.count()) > 0 || (await panel.getByRole('button', { name: 'Open menu', exact: true }).count()) > 0, { timeout: 10_000 }).toBe(true); // Wait for rows or the empty state
    if (await empty.isVisible()) { // Trash is empty
      await expect(panel.getByText('There is nothing to display here yet.', { exact: true })).toBeVisible(); // Empty hint
      await expect(panel.getByText(/^0 of 0 rows? selected\.$/)).toBeVisible(); // Zero-row footer
    }
    await page.getByRole('tab', { name: 'All Workflows', exact: true }).click(); // Return to All Workflows
    await expect(page.getByRole('tab', { name: 'All Workflows', exact: true })).toHaveAttribute('aria-selected', 'true'); // Default tab
  });

  test('UI - keeps the breadcrumb and path in sync with each tab', async ({ page }) => { // Test: breadcrumb
    const breadcrumb = page.locator('nav[aria-label="breadcrumb"]').last(); // Content breadcrumb (the layout has two)
    for (const tab of ['All Workflows', 'Workflow Settings', 'Trash']) { // Each tab
      await page.getByRole('tab', { name: tab, exact: true }).click(); // Open the tab
      await expect(breadcrumb).toContainText('Workflows'); // Root crumb
      await expect(breadcrumb).toContainText(tab); // Current tab crumb
      expect(new URL(page.url()).pathname).toBe('/workflow'); // Path stays /workflow
    }
    await page.getByRole('tab', { name: 'All Workflows', exact: true }).click(); // Restore the default tab
    await expect(page.getByRole('tab', { name: 'All Workflows', exact: true })).toHaveAttribute('aria-selected', 'true'); // Default tab selected
  });

  test('UI - shows the row actions menu and closes it with Escape', async ({ page }) => { // Test: actions menu
    await openFirstRowMenu(page); // Open the first row menu
    const menu = page.getByRole('menu'); // The menu
    await expect(menu.getByText('Actions', { exact: true })).toBeVisible(); // Actions label
    for (const item of ['View', 'Edit Stages', 'Edit Workflow', 'Duplicate Workflow', 'Delete']) { // Menu items
      await expect(menu.getByRole('menuitem', { name: item, exact: true })).toBeVisible(); // Item visible
    }
    await page.keyboard.press('Escape'); // Press Escape
    await expect(page.getByRole('menu')).toBeHidden(); // Menu closed
  });

  test('UI - reads the full workflow details panel and closes it two ways', async ({ page }) => { // Test: details content
    const row = dataRows(page).first(); // First row
    const name = (await row.getByRole('cell').nth(1).innerText()).trim(); // Row name
    const status = (await row.getByRole('cell').nth(2).innerText()).trim(); // Row status
    const description = (await row.getByRole('cell').nth(3).innerText()).trim(); // Row description
    await openFirstRowMenu(page); // Open the row menu
    await page.getByRole('menuitem', { name: 'View', exact: true }).click(); // Open View
    const dialog = page.getByRole('dialog', { name: 'Workflow', exact: true }); // Details panel
    await expect(dialog).toBeVisible(); // Panel visible
    await expect(dialog.getByRole('heading', { name: 'Workflow', exact: true })).toBeVisible(); // Panel title
    await expect(dialog.getByText('View workflow details, steps, and configuration', { exact: true })).toBeVisible(); // Subtitle
    await expect(dialog.getByText(new RegExp(`^${status}$`, 'i')).first()).toBeVisible(); // Status badge
    await expect(dialog.getByText(/^v\d+$/i).first()).toBeVisible(); // Version badge
    await expect(dialog.getByRole('heading', { name, exact: true })).toBeVisible(); // Workflow name
    if (!description || description === '-') { // No description in the row
      await expect(dialog.getByText('No description provided for this workflow.', { exact: true })).toBeVisible(); // Fallback text
    } else { // Description exists
      await expect(dialog.getByText(description, { exact: true })).toBeVisible(); // Description text
    }
    for (const section of ['Configuration & State', 'Workflow Behavior', 'Workflow Structure', 'Communication Settings', 'Access & Privacy', 'Audit & Timestamps']) { // Sections (rendered uppercase)
      await expect(dialog.getByText(section, { exact: true })).toBeVisible(); // Section visible
    }
    for (const field of ['Status', 'Workflow Type', 'Version', 'Created By', 'Updated By', 'Version Updated', 'Allow Re-entry', 'Stop on Response', 'Steps', 'Connections', 'Metadata Count', 'From Name', 'From Email', 'From Number', 'Created At', 'Last Updated']) { // Card labels
      await expect(dialog.getByText(field, { exact: true })).toBeVisible(); // Label visible
    }
    await expect(dialog.getByText('Status', { exact: true }).locator('../..')).toContainText(status, { ignoreCase: true }); // Status value matches the row
    for (const button of ['Settings', 'Execution Logs', 'Open Editor']) { // Footer buttons
      await expect(dialog.getByRole('button', { name: button, exact: true })).toBeVisible(); // Button visible
    }
    await expect(dialog.getByRole('button', { name: 'Close', exact: true })).toHaveCount(2); // X and footer Close
    await dialog.getByRole('button', { name: 'Close', exact: true }).last().click(); // Close with the footer button
    await expect(dialog).toBeHidden(); // Panel closed
    await openFirstRowMenu(page); // Reopen the row menu
    await page.getByRole('menuitem', { name: 'View', exact: true }).click(); // Open View again
    await expect(dialog).toBeVisible(); // Panel visible again
    await dialog.getByRole('button', { name: 'Close', exact: true }).first().click(); // Close with the X
    await expect(dialog).toBeHidden(); // Panel closed
  });

  test('UI - opens the editor Builder tab and leaves without saving', async ({ page }) => { // Test: editor builder
    const row = dataRows(page).first(); // First row
    const name = (await row.getByRole('cell').nth(1).innerText()).trim(); // Row name
    await openFirstRowMenu(page); // Open the row menu
    await page.getByRole('menuitem', { name: 'Edit Stages', exact: true }).click(); // Open the editor
    await expect(page).toHaveURL(/\/workflow\/editor\/.+/); // Editor URL
    await expect(page.getByRole('button', { name: 'Back to workflows', exact: true })).toBeVisible(); // Back button
    await expect(page.getByRole('heading', { level: 1 })).toContainText(name); // Header shows the workflow name
    for (const tab of ['Builder', 'Settings', 'Execution Logs']) { // Editor tabs
      await expect(page.getByRole('tab', { name: tab, exact: true })).toBeVisible(); // Tab visible
    }
    await expect(page.getByRole('switch', { name: 'Publish workflow', exact: true })).toBeVisible(); // Draft toggle (not clicked)
    await expect(page.getByText('Draft', { exact: true })).toBeVisible(); // Draft label
    await expect(page.getByRole('button', { name: 'Version history', exact: true })).toBeVisible(); // History icon button
    await expect(page.getByRole('button', { name: 'Test workflow', exact: true })).toBeVisible(); // Test workflow (not clicked)
    await expect(page.getByRole('button', { name: /^(Save changes|Saved)$/ })).toBeVisible(); // Save button (not clicked)
    await expect(page.getByRole('button', { name: /Trigger/ }).first()).toBeVisible(); // Trigger node
    await expect(page.getByRole('button', { name: 'End', exact: true })).toBeVisible(); // End node
    for (const zoom of ['zoom in', 'zoom out', 'fit view', 'toggle interactivity']) { // Zoom controls
      await expect(page.getByRole('button', { name: zoom, exact: true })).toBeVisible(); // Control visible
    }
    await expect(page.getByRole('button', { name: 'Auto Layout', exact: true })).toBeVisible(); // Auto Layout visible
    // This workflow already has a trigger, so the "Click to configure this trigger"
    // placeholder is not shown (the add-trigger node says "Click to add trigger").
    // Nothing was changed, so no "Unsaved builder changes" notice appears.
    await leaveEditor(page); // Leave without saving
  });

  test('UI - reads the editor Settings tab without changing anything', async ({ page }) => { // Test: editor settings
    await openFirstRowMenu(page); // Open the row menu
    await page.getByRole('menuitem', { name: 'Edit Stages', exact: true }).click(); // Open the editor
    await expect(page).toHaveURL(/\/workflow\/editor\/.+/); // Editor URL
    await page.getByRole('tab', { name: 'Settings', exact: true }).click(); // Open Settings tab
    const panel = page.getByRole('tabpanel', { name: 'Settings', exact: true }); // Settings panel
    await expect(panel).toBeVisible(); // Panel visible
    await expect(panel.getByText('Contacts', { exact: true })).toBeVisible(); // CONTACTS section (rendered uppercase)
    await expect(panel.getByText('Control how contacts move through this workflow.', { exact: true })).toBeVisible(); // Section text
    await expect(panel.getByRole('switch', { name: 'Allow re-entry', exact: true })).toBeVisible(); // Switch exists (not clicked)
    await expect(panel.getByRole('switch', { name: 'Stop on Response', exact: true })).toBeVisible(); // Switch exists (not clicked)
    await expect(panel.getByText('Communication', { exact: true })).toBeVisible(); // COMMUNICATION section (rendered uppercase)
    await expect(panel.getByText('Set the timing and sender details used by message steps.', { exact: true })).toBeVisible(); // Section text
    await expect(panel.getByRole('combobox', { name: 'Timezone', exact: true })).toBeVisible(); // Timezone field
    await expect(panel.getByRole('textbox', { name: 'From Name', exact: true })).toHaveAttribute('placeholder', 'eg. John Doe'); // From Name field
    await expect(panel.getByRole('textbox', { name: 'From Email', exact: true })).toHaveAttribute('placeholder', 'eg. John@example.com'); // From Email field
    await expect(panel.getByRole('combobox', { name: 'From Number', exact: true })).toContainText('Select the Number'); // From Number field
    await expect(page.getByRole('button', { name: 'Save', exact: true })).toBeDisabled(); // Save disabled before changes
    await leaveEditor(page); // Leave without saving
  });

  test('UI - reads the editor Execution Logs tab without changing anything', async ({ page }) => { // Test: editor logs
    await openFirstRowMenu(page); // Open the row menu
    await page.getByRole('menuitem', { name: 'Edit Stages', exact: true }).click(); // Open the editor
    await expect(page).toHaveURL(/\/workflow\/editor\/.+/); // Editor URL
    await page.getByRole('tab', { name: 'Execution Logs', exact: true }).click(); // Open Execution Logs tab
    const panel = page.getByRole('tabpanel', { name: 'Execution Logs', exact: true }); // Logs panel
    await expect(panel.getByRole('heading', { name: 'Workflow executions', exact: true })).toBeVisible(); // Heading
    await expect(panel.getByText('Monitor each run, spot failures, and retry jobs safely.', { exact: true })).toBeVisible(); // Description
    await expect(panel.getByRole('textbox', { name: 'Search executions...', exact: true })).toBeVisible(); // Search box
    await expect(panel.getByRole('combobox')).toContainText('All Status'); // Status filter
    await expect(panel.getByRole('button', { name: 'Refresh executions', exact: true })).toBeVisible(); // Refresh button
    const empty = panel.getByText('No workflow executions found.', { exact: true }); // Empty state
    await expect.poll(async () => (await empty.count()) > 0 || (await panel.getByRole('row').count()) > 0, { timeout: 10_000 }).toBe(true); // Wait for data or empty state
    if (await empty.isVisible()) { // No runs exist
      await expect(panel.getByText('Runs will appear here when this workflow starts processing contacts.', { exact: true })).toBeVisible(); // Empty hint
    }
    await leaveEditor(page); // Leave without saving
  });

  test('UI - opens the editor Settings and Execution Logs tabs from the details panel', async ({ page }) => { // Test: details shortcuts
    // Verified behavior: Settings opens /workflow/editor/<id>?tab=settings and
    // Execution Logs opens /workflow/editor/<id>?tab=logs.
    for (const entry of [{ button: 'Settings', tab: 'Settings', query: '?tab=settings' }, { button: 'Execution Logs', tab: 'Execution Logs', query: '?tab=logs' }]) { // Both shortcuts
      await openFirstRowMenu(page); // Open the row menu
      await page.getByRole('menuitem', { name: 'View', exact: true }).click(); // Open the details panel
      const dialog = page.getByRole('dialog', { name: 'Workflow', exact: true }); // Details panel
      await expect(dialog).toBeVisible(); // Panel visible
      await dialog.getByRole('button', { name: entry.button, exact: true }).click(); // Click the footer button
      await expect(page).toHaveURL(/\/workflow\/editor\/.+/); // Editor URL
      await expect(page).toHaveURL(new RegExp(`${entry.query.replace('?', '\\?')}$`)); // Expected tab query
      await expect(page.getByRole('tab', { name: entry.tab, exact: true })).toHaveAttribute('aria-selected', 'true'); // Expected tab selected
      await leaveEditor(page); // Leave without saving
    }
  });

  const contactActions = [ // Contacts picker order and descriptions
    ['Create or Update Contact', 'Automatically creates a new contact or updates an existing contact in the crm.'],
    ['Assign User', 'Assigns the contact to a user. Specify the user or add multiple for round-robin assignment.'],
    ['Add Contact Tag', 'Add tags to a contact'],
    ['Remove Contact Tag', 'Removes tags from a contact. You can choose to remove all tags or select specific tags to remove.'],
    ['Remove Assigned User', 'Removes any assigned users leaving the contact unassigned'],
    ['Assign DND', 'Assign DND to a contact'],
    ['Add Task', 'Add a task to a contact'],
    ['Territory Check', 'Start a territory check'],
    ['Update Contact', 'Automatically updates an existing contact'],
  ];
  const coreActions = [ // Core picker order and descriptions
    ['Conditional Branching', 'Conditionally branch the flow based on conditions'],
    ['Add to Workflow', 'Adds the contact to another workflow'],
    ['Remove from Workflow', 'Removes the contact from the workflow or workflows defined by the selected scope'],
    ['Delay', 'Wait for a duration, email event, or contact reply'],
    ['Webhook', 'Sends contact data to a webhook'],
  ];

  async function openWorkflowEditor(page, row = dataRows(page).first()) { // Open the chosen workflow row
    await row.getByRole('button', { name: 'Open menu', exact: true }).click(); // Open that row's menu
    await page.getByRole('menuitem', { name: 'Edit Stages', exact: true }).click(); // Enter Builder
    await expect(page).toHaveURL(/\/workflow\/editor\/.+/); // Confirm editor navigation
  }

  async function openActionPicker(page) { // Enter the editor and use the trigger-path plus
    await openWorkflowEditor(page); // Open the default workflow
    return openBuilderActionPicker(page); // Use the existing canvas entry point
  }

  async function openBuilderActionPicker(page) { // Open the picker on the current builder
    await page.getByRole('button', { name: 'Add step on this trigger path', exact: true }).first().click(); // Open the picker
    const picker = page.getByRole('dialog', { name: 'Select action', exact: true }); // Scope to the picker
    await expect(picker).toBeVisible(); // Wait for the picker
    return picker; // Use the same entry point for both categories
  }

  async function checkPicker(picker, category, actions) { // Read the category list in display order
    await picker.getByRole('button', { name: category, exact: true }).click(); // Open the category
    const buttons = picker.getByRole('list').nth(1).getByRole('button'); // Action list beside the category list
    await expect(buttons).toHaveCount(actions.length); // Check the exact number of actions
    for (const [index, [name, description]] of actions.entries()) { // Walk the displayed order
      await expect(buttons.nth(index)).toHaveAccessibleName(name); // Check the action name
      await expect(buttons.nth(index)).toContainText(description); // Check its description
    }
    return buttons; // Reuse the list for the search check
  }

  async function openActionPanel(page, category, name, description) { // Open a draft action
    const picker = await openActionPicker(page); // Open the picker
    return selectActionPanel(page, picker, category, name, description); // Use the common panel assertions
  }

  async function selectActionPanel(page, picker, category, name, description) { // Open an action from the visible picker
    await picker.getByRole('button', { name: category, exact: true }).click(); // Choose the category
    await picker.getByRole('button', { name, exact: true }).click(); // Open the action
    const heading = page.getByRole('heading', { name, level: 2, exact: true }); // Identify the side panel by its title
    const panel = heading.locator('xpath=ancestor::div[.//button[normalize-space()="Cancel"]][1]'); // Nearest container with the panel footer
    await expect(heading).toBeVisible({ timeout: 20_000 }); // Wait for lazy-loaded action configuration
    await expect(panel.locator('p').and(panel.getByText(description, { exact: true })).first()).toBeVisible(); // Header description appears before field hints
    await expect(panel.getByRole('textbox', { name: 'Action name', exact: true })).toHaveValue(name); // Default name
    await expect(panel.getByRole('textbox', { name: 'Action description', exact: true })).toHaveValue(description); // Default description
    await expect(panel.getByRole('button', { name: 'Cancel', exact: true })).toBeVisible(); // Cancel is available
    await expect(panel.getByRole('button', { name: 'Save', exact: true })).toBeVisible(); // Inspect Save without clicking
    return panel; // Use the panel for action-specific checks
  }

  async function cancelAction(page, panel) { // Discard the draft action and leave
    await panel.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel the action
    await expect(panel).toBeHidden(); // Confirm the side panel closed
    await leaveEditor(page); // Discard builder changes if prompted
  }

  async function openErrorHandling(panel) { // Open the section with no state changes
    await panel.getByRole('button', { name: 'Error handling', exact: true }).click(); // Expand the section
    const retry = panel.getByRole('switch', { name: 'Retry on failure', exact: true }); // Retry switch
    const customize = panel.getByRole('switch', { name: 'Customize failure handling', exact: true }); // Custom behavior switch
    await expect(retry).toBeVisible(); // Retry control shown
    await expect(customize).toBeVisible(); // Custom behavior control shown
    return { retry, customize }; // Reuse the switches in Core checks
  }

  async function inspectOptions(page, select, names) { // Open a dropdown without selecting
    await select.click(); // Show the dropdown
    const choices = page.getByRole('listbox'); // Scope to the open list
    await expect(choices).toBeVisible(); // Confirm it opened
    if (names) { // Options with stable labels
      await expect(choices.getByRole('option')).toHaveCount(names.length); // Check the exact number of choices
      for (const name of names) { // Walk the known choices
        await expect(choices.getByRole('option', { name, exact: true })).toBeVisible(); // Check each option
      }
    }
    await page.keyboard.press('Escape'); // Close without choosing
    await expect(choices).toBeHidden({ timeout: 15_000 }); // Wait for the dropdown exit animation
  }

  test.describe('Workflow editor: Contacts actions', () => { // Contacts picker and drafts
    test('lists the nine Contacts actions and filters them by search', async ({ page }) => { // Check the Contacts picker
      const picker = await openActionPicker(page); // Open from the trigger-path plus
      const search = picker.getByRole('textbox', { name: 'Search apps and actions', exact: true }); // Picker search
      await expect(search).toBeVisible(); // Search is available
      await expect(picker.getByRole('button', { name: 'All', exact: true })).toBeVisible(); // All chip
      for (const category of ['Contacts', 'Core', 'Opportunity', 'Communication', 'Workflow AI']) { // Categories requested
        await expect(picker.getByRole('button', { name: category, exact: true })).toBeVisible(); // Category appears
      }
      const actions = await checkPicker(picker, 'Contacts', contactActions); // Check order and copy
      await search.fill('pw-no-action-match'); // Search with fake text
      await expect(actions).toHaveCount(0); // Actions are filtered out
      await search.clear(); // Restore the full list
      await expect(actions).toHaveCount(contactActions.length); // Actions return
      await page.keyboard.press('Escape'); // Close the picker
      await expect(picker).toBeHidden(); // Confirm closed
      await leaveEditor(page); // Return to workflows
    });
    for (const [name, description] of contactActions) { // One isolated draft check per Contacts action
      test(`opens ${name} and discards the draft`, async ({ page }) => { // Inspect this action
        const panel = await openActionPanel(page, 'Contacts', name, description); // Verify common fields
        const save = panel.getByRole('button', { name: 'Save', exact: true }); // Read the Save state
        await openErrorHandling(panel); // Check both switches before opening any dropdowns
        const text = value => panel.getByText(value, { exact: true }); // Scope labels to the side panel
        if (name === 'Create or Update Contact' || name === 'Update Contact') { // Contact data actions
          // POSSIBLE BUG: Save starts enabled while Contact Data is empty.
          await expect(save).toBeEnabled(); // Record the observed default
          await expect(text(/^Contact Data\s*\*$/)).toBeVisible(); // Required section
          const hint = name === 'Update Contact' ? 'Update contact data' : 'A source-only step updates the current workflow contact. To create a contact, provide a name, email, or phone number.'; // Action-specific hint
          await expect(text(hint)).toBeVisible(); // Confirm the hint
          await panel.getByRole('button', { name: 'Add New Field', exact: true }).click(); // Add a temporary row
          const field = panel.getByRole('combobox').filter({ hasText: 'Choose a field to add...' }); // Empty field selector
          await expect(field).toBeVisible(); // Row added
          if (name === 'Create or Update Contact') { // Inspect the standard fields
            await field.click(); // Open without choosing
            const choices = page.getByRole('listbox'); // Field options
            const standard = choices.getByRole('group', { name: 'Standard Fields', exact: true }); // Observed group name
            await expect(standard).toBeVisible(); // Standard fields group
            for (const option of ['First Name', 'Last Name', 'Full Name', 'Email']) { // Expected fields
              await expect(standard.getByRole('option', { name: option, exact: true })).toBeVisible(); // Option available
            }
            await page.keyboard.press('Escape'); // Close the list
            await expect(choices).toBeHidden({ timeout: 15_000 }); // Wait for the dropdown exit animation
          }
          await panel.getByRole('button', { name: '', exact: true }).last().click(); // Remove the empty field row
          await expect(field).toBeHidden(); // Confirm removal
        }
        if (name === 'Remove Assigned User') { // This action has no additional input
          await expect(panel.getByRole('textbox')).toHaveCount(2); // Only common text inputs
          await expect(panel.getByRole('combobox')).toHaveCount(0); // No selection required
          await expect(save).toBeEnabled(); // Action can be saved as configured
        }
        if (name === 'Assign User' || name === 'Add Contact Tag') { // Inspect the workspace-backed multiselect
          const users = name === 'Assign User'; // Determine which list to inspect
          await expect(text(users ? /^Users\s*\*$/ : /^Tags\s*\*$/)).toBeVisible(); // Required field
          await expect(save).toBeDisabled(); // No items chosen
          await panel.getByRole('button', { name: 'Select a option', exact: true }).click(); // Open the list
          const suggestions = page.getByRole('listbox', { name: 'Suggestions', exact: true }); // Available choices
          await expect(page.getByPlaceholder('Search...', { exact: true })).toBeVisible(); // Search field in the open dropdown
          const all = users ? '(Select All)' : 'Select All'; // Observed select-all label
          await expect(suggestions.getByRole('option', { name: all, exact: true })).toBeVisible(); // Select-all entry
          await expect(suggestions.getByRole('option').filter({ hasNotText: all }).first()).toBeVisible(); // At least one workspace entry
          await page.keyboard.press('Escape'); // Close without selecting
          await expect(suggestions).toBeHidden(); // Confirm closed
        }
        if (name === 'Remove Contact Tag') { // Inspect the remove-all draft
          await expect(text('Remove All Tags')).toBeVisible(); // Toggle label
          await expect(text('Allows you to remove all tags from a contact.')).toBeVisible(); // Toggle hint
          const removeAll = panel.getByRole('switch', { name: '', exact: true }); // Unnamed switch next to its label
          const tags = panel.getByRole('button', { name: 'Select a option', exact: true }); // Tag picker
          await expect(removeAll).not.toBeChecked(); // Default is off
          await expect(text(/^Tags\s*\*$/)).toBeVisible(); // Tags start required
          await expect(save).toBeDisabled(); // Nothing selected
          await removeAll.click(); // Turn on in the draft
          await expect(removeAll).toBeChecked(); // Toggle responded
          // POSSIBLE BUG: Remove All Tags leaves Tags required and keeps Save disabled.
          await expect(text(/^Tags\s*\*$/)).toBeVisible(); // Required marker remains
          await expect(tags).toBeEnabled(); // Tag selection remains available
          await expect(save).toBeDisabled(); // Save still requires input
          await removeAll.click(); // Restore the toggle before canceling
        }
        if (name === 'Assign DND' || name === 'Territory Check') { // Inspect the single required selection
          const dnd = name === 'Assign DND'; // Pick the observed defaults
          await expect(text(dnd ? /^DND Type\s*\*$/ : /^Territory Type\s*\*$/)).toBeVisible(); // Field label
          await expect(panel.getByRole('combobox')).toHaveText(dnd ? 'Select an option' : 'Contact Businesses'); // Default selection
          await expect(text(dnd ? 'Choose a DND type' : 'Territory check type')).toBeVisible(); // Field hint
          if (dnd) await expect(save).toBeDisabled(); // DND needs a type
          else await expect(save).toBeEnabled(); // Territory type has a default
        }
        if (name === 'Add Task') { // Inspect the task form and Title field picker
          for (const label of [/^Title\s*\*$/, /^Assigned To\s*\*$/, /^Due Date\s*\*$/, 'Priority', 'Add Notes']) { // Task-only labels
            await expect(text(label)).toBeVisible(); // Each task field is shown
          }
          await expect(text('Description')).toHaveCount(2); // Common and task descriptions
          await expect(panel.getByRole('combobox').filter({ hasText: /^select a day$/ })).toBeVisible(); // Due date placeholder
          await expect(panel.getByRole('combobox').filter({ hasText: /^Medium$/ })).toBeVisible(); // Priority default
          await expect(save).toBeDisabled(); // Required task inputs are empty
          const title = panel.getByPlaceholder('eg. Call John Doe.', { exact: true }); // Task title input
          const titleFieldPicker = title.locator('xpath=ancestor::div[.//button][1]').getByRole('button'); // Title's tag icon
          await titleFieldPicker.click(); // Open the field picker
          const account = page.getByRole('button', { name: "Account Account's fields", exact: true }); // Account field group
          await expect(page.getByText('Select Field', { exact: true })).toBeVisible(); // Popup title
          await expect(page.getByRole('button', { name: "Custom Value Custom value's fields", exact: true })).toBeVisible(); // Other group
          await account.click(); // Browse account fields
          const back = page.getByRole('button', { name: 'Back to field groups', exact: true }); // Return to groups
          await expect(back).toBeVisible(); // Group navigation
          for (const field of ['Name', 'Owner Name', 'Business Email', 'Business Phone', 'Website', 'Street', 'City', 'State', 'Country', 'Postal Code']) { // Account field labels
            await expect(page.getByRole('dialog').getByRole('button', { name: new RegExp('^' + field + ' ') })).toBeVisible(); // Inspect without choosing
          }
          await back.click(); // Return to groups
          await page.keyboard.press('Escape'); // Close without inserting a field
          await expect(account).toBeHidden(); // Confirm popup closed
        }

        await cancelAction(page, panel); // Discard the action and return
      });
    }

    test('closes an action with X and discards the canvas draft', async ({ page }) => { // Check the alternate close control
      const [name, description] = contactActions[0]; // Use the inspected action
      const panel = await openActionPanel(page, 'Contacts', name, description); // Open with no added rows
      await panel.getByRole('button', { name: '', exact: true }).click(); // X is the only unnamed panel button
      await expect(panel).toBeHidden(); // X closes the panel
      await leaveEditor(page); // Discard builder changes if prompted
    });
  });

  test.describe('Workflow editor: Core actions', () => { // Core picker and drafts
    test('lists the five Core actions in order', async ({ page }) => { // Check the Core picker
      const picker = await openActionPicker(page); // Open from the trigger-path plus
      await checkPicker(picker, 'Core', coreActions); // Check order and copy
      await page.keyboard.press('Escape'); // Close the picker
      await expect(picker).toBeHidden(); // Confirm closed
      await leaveEditor(page); // Return to workflows
    });

    test('opens Conditional Branching without saving', async ({ page }) => { // Check the observed panel
      const [name, description] = coreActions[0]; // Use the picker copy
      const panel = await openActionPanel(page, 'Core', name, description); // Verify header and defaults
      await cancelAction(page, panel); // Discard the draft
    });
    for (const [name, description] of coreActions.slice(1)) { // One isolated draft check per remaining Core action
      test(`opens ${name} and discards the draft`, async ({ page }) => { // Inspect this Core action
        const panelDescription = name === 'Remove from Workflow' ? description + '.' : description; // This panel adds a period to the picker description
        const panel = await openActionPanel(page, 'Core', name, panelDescription); // Verify common fields
        const save = panel.getByRole('button', { name: 'Save', exact: true }); // Inspect the Save state
        const text = value => panel.getByText(value, { exact: true }); // Scope labels to the panel
        const selects = panel.getByRole('combobox'); // Action dropdowns
        if (name === 'Add to Workflow') { // Empty workflow selection
          await expect(text(/^Workflow\s*\*$/)).toBeVisible(); // Required workflow label
          await expect(text('Select another workflow to add the contact to')).toBeVisible(); // Field hint
          await expect(selects).toHaveText('Select an option'); // No workflow chosen
          await expect(save).toBeDisabled(); // Needs a workflow
          await inspectOptions(page, selects); // UAT showed an empty list; available workflows depend on the workspace
        }
        if (name === 'Remove from Workflow') { // Read scope choices
          await expect(text(/^Remove Contact From\s*\*$/)).toBeVisible(); // Required scope label
          await expect(text('Choose whether to remove the contact from this workflow, selected workflows, other workflows, or every workflow.')).toBeVisible(); // Scope hint
          await expect(selects).toHaveText('This Workflow'); // Default scope
          await expect(save).toBeEnabled(); // Default scope is valid
          // Options: This Workflow, Selected Workflows, All Other Workflows, Every Workflow.
          await inspectOptions(page, selects, ['This Workflow', 'Selected Workflows', 'All Other Workflows', 'Every Workflow']); // Inspect only
        }
        if (name === 'Delay') { // Inspect delay controls
          await expect(text(/^Wait Type\s*\*$/)).toBeVisible(); // Wait type label
          await expect(text(/^Delay\s*\*$/)).toBeVisible(); // Delay label
          await expect(text('Choose how this workflow should wait before continuing.')).toBeVisible(); // Wait type hint
          await expect(text('Choose how long to wait before continuing.')).toBeVisible(); // Delay hint
          await expect(text('Use Advanced Window')).toBeVisible(); // Advanced toggle label
          await expect(text('Limit when the delay can resume using days, time windows, and date-part filters.')).toBeVisible(); // Advanced toggle hint
          await expect(panel.getByRole('spinbutton', { name: 'eg. 1', exact: true })).toHaveValue('10'); // Default delay
          const waitType = selects.filter({ hasText: /^Time Delay$/ }); // Wait type control
          const unit = selects.nth(1); // Delay unit, after Wait Type
          await expect(unit).toContainText('Seconds'); // Default unit
          await expect(save).toBeEnabled(); // Defaults are valid
          // Wait types: Time Delay, Event Appointment Time, Email Event, Contact Reply.
          await inspectOptions(page, waitType, ['Time Delay', 'Event Appointment Time', 'Email Event', 'Contact Reply']); // Inspect only
          // Units: Seconds, Minutes, Hours, Days.
          await inspectOptions(page, unit, ['Seconds', 'Minutes', 'Hours', 'Days']); // Inspect delay units without choosing
          const advanced = panel.getByRole('switch', { name: '', exact: true }); // Unnamed Advanced Window switch
          await expect(advanced).not.toBeChecked(); // Off by default
          await advanced.click(); // Open the draft controls
          await expect(advanced).toBeChecked(); // On in the draft
          for (const label of ['Allowed Days', 'Resume Between Hours', 'Additional Filter']) { // Newly displayed controls
            await expect(text(label)).toBeVisible(); // Check the advanced fields
          }
          await advanced.click(); // Restore the default
          await expect(text('Allowed Days')).toBeHidden(); // Advanced controls close
        }
        if (name === 'Webhook') { // Inspect a temporary header pair
          await expect(text(/^METHOD\s*\*$/)).toBeVisible(); // Required method label
          await expect(selects).toHaveText('Select an option'); // No method selected
          await expect(text('Method to call')).toBeVisible(); // Method hint
          await expect(text(/^URL\s*\*$/)).toBeVisible(); // URL label
          await expect(panel.getByRole('textbox', { name: '', exact: true })).toHaveValue(''); // URL starts empty
          await expect(text('Headers')).toBeVisible(); // Header section
          await expect(panel).toContainText('No key-value pairs added yet'); // Empty header list
          await expect(panel).toContainText('Click "Add item" to create your first pair'); // Empty list hint
          await expect(save).toBeDisabled(); // Method and URL are missing
          // Methods: GET, POST.
          await inspectOptions(page, selects, ['GET', 'POST']); // Inspect without choosing
          const add = panel.getByRole('button', { name: 'Add item (0/20)', exact: true }); // Empty header count
          await add.click(); // Add an empty draft row
          await expect(panel.getByRole('button', { name: 'Add item (1/20)', exact: true })).toBeVisible(); // Count increased
          await expect(panel.getByRole('textbox', { name: 'Enter key...', exact: true })).toHaveValue(''); // Empty key
          await expect(panel.getByRole('textbox', { name: 'Enter value...', exact: true })).toHaveValue(''); // Empty value
          await panel.getByRole('button', { name: 'Remove this pair', exact: true }).click(); // Remove only the draft row
          await expect(add).toBeVisible(); // Count reset
        }
        await cancelAction(page, panel); // Discard the draft and return
      });
    }

    for (const [name, description] of [coreActions[1], coreActions[3]]) { // Exercise both requested Core actions
      test(`checks error handling for ${name}`, async ({ page }) => { // Inspect both switch states
        const panel = await openActionPanel(page, 'Core', name, description); // Open a fresh draft
        const { retry, customize } = await openErrorHandling(panel); // Confirm both switches are visible
        const skip = panel.getByText('Skip automatic retries when this action fails.', { exact: true }); // Off-state hint
        const retryHint = panel.getByText('Retry this action up to 3 times for eligible failures.', { exact: true }); // On-state hint
        const builtIn = panel.getByText('Use this action’s built-in stop or continue behavior.', { exact: true }); // Default behavior hint
        const failure = panel.getByRole('combobox', { name: 'If this action fails', exact: true }); // Custom handling control
        await expect(retry).not.toBeChecked(); // Retry defaults off
        await expect(customize).not.toBeChecked(); // Custom handling defaults off
        await expect(skip).toBeVisible(); // Off skips retries
        await expect(builtIn).toBeVisible(); // Built-in handling is active
        await expect(failure).toBeHidden(); // Custom choices are hidden
        await retry.click(); // Turn retries on in the draft
        await expect(retry).toBeChecked(); // Retry enabled
        await expect(retryHint).toBeVisible(); // Enabled retries up to three times
        await customize.click(); // Show failure handling choices
        await expect(customize).toBeChecked(); // Custom handling enabled
        await expect(failure).toHaveText('Stop this run'); // Default custom behavior
        await expect(panel.getByText('After retries, record the failure and stop this contact’s run. Other contacts keep running.', { exact: true })).toBeVisible(); // Failure handling hint
        // Failure options: Stop this run, Continue to next step.
        await inspectOptions(page, failure, ['Stop this run', 'Continue to next step']); // Inspect only
        await customize.click(); // Restore built-in handling
        await retry.click(); // Restore retries off
        await expect(failure).toBeHidden(); // Custom selector closes
        await expect(skip).toBeVisible(); // Default retry hint returns
        await cancelAction(page, panel); // Discard the draft and return
      });
    }
  });

  test.describe('Workflow editor: Opportunity actions', () => { // Opportunity picker and drafts
    const actions = [ // Picker order and copy
      ['Create Opporunity', 'Automatically creates a new opportunity.'], // POSSIBLE BUG: typo, expected 'Create Opportunity'
      ['Update Opportunity', 'Automatically updates an existing opportunity.'],
      ['Assign Opportunity Owner', 'Assign an owner to an opportunity'],
      ['Remove Opportunity Owner', 'Remove owner from opportunity records'],
    ];

    test('lists the four Opportunity actions in order', async ({ page }) => { // Check the category and its actions
      const picker = await openActionPicker(page); // Open from the trigger-path plus
      for (const category of ['Contacts', 'Core', 'Opportunity', 'Communication', 'Workflow AI', 'WhatsApp']) { // Left-side categories
        await expect(picker.getByRole('button', { name: category, exact: true })).toBeVisible(); // Category is present
      }
      await checkPicker(picker, 'Opportunity', actions); // Verify action names, descriptions and order
      await page.keyboard.press('Escape'); // Close the picker
      await expect(picker).toBeHidden(); // Confirm picker closed
      await leaveEditor(page); // Return to the workflow list
    });

    test.fixme('spells Create Opportunity correctly in the picker', async ({ page }) => { // App typo tracked until corrected
      const picker = await openActionPicker(page); // Open from the trigger-path plus
      try {
        await picker.getByRole('button', { name: 'Opportunity', exact: true }).click(); // Open the category
        await expect(picker.getByRole('button', { name: 'Create Opportunity', exact: true })).toBeVisible(); // Desired spelling
      } finally {
        await page.keyboard.press('Escape'); // Close the picker even if the spelling check fails
        await leaveEditor(page); // Return to workflows
      }
    });

    for (const [name, description] of actions) { // Run each action in its own draft
      test(`opens ${name} and discards the draft`, async ({ page }) => { // Inspect the action defaults
        const panel = await openActionPanel(page, 'Opportunity', name, description); // Check the header and common inputs
        const select = panel.getByRole('combobox'); // Initial action dropdown
        const save = panel.getByRole('button', { name: 'Save', exact: true }); // Read-only Save check
        const text = value => panel.getByText(value, { exact: true }); // Exact field copy
        if (name === 'Remove Opportunity Owner') { // Inspect the scope options
          const current = 'Opportunity found or triggered in this workflow'; // Default scope
          const pipeline = 'All opportunities found in the selected pipeline'; // Alternate scope
          await expect(text(/^Remove From\s*\*$/)).toBeVisible(); // Required scope
          await expect(select).toHaveText(current); // Default scope selected
          await expect(text('Choose which opportunities should have owner removed')).toBeVisible(); // Scope hint
          await expect(save).toBeEnabled(); // Default scope is valid
          // Remove From options: Opportunity found or triggered in this workflow; All opportunities found in the selected pipeline.
          await inspectOptions(page, select, [current, pipeline]); // Read options only
        } else {
          await expect(select).toHaveText('Select an option'); // Field starts empty
          await expect(save).toBeDisabled(); // Required selection is missing
          if (name === 'Assign Opportunity Owner') { // Read the owner field and draft toggle
            await expect(text(/^Opportunity Owner\s*\*$/)).toBeVisible(); // Owner is required
            await expect(text('Select the user to assign as opportunity owner')).toBeVisible(); // Owner hint
            await expect(text('Only Apply to Unassigned Opportunities')).toBeVisible(); // Draft toggle label
            await expect(text('When enabled, opportunities that already have an owner will be skipped')).toBeVisible(); // Toggle hint
            // Owner options are workspace users; UAT showed two entries.
            await inspectOptions(page, select); // Open and close without choosing a user
          } else {
            await expect(text(/^Pipeline\s*\*$/)).toBeVisible(); // Pipeline is required
            // POSSIBLE BUG: Create shows the lowercase hint "select a pipline".
            await expect(text(name === 'Create Opporunity' ? 'select a pipline' : 'Select a pipeline')).toBeVisible(); // Assert the displayed copy
            // Both Pipeline dropdowns showed one workspace option labeled Pipeline.
            await inspectOptions(page, select); // Open and close without choosing a pipeline
          }
          if (name !== 'Create Opporunity') { // Both update and assign have one unnamed draft toggle
            if (name === 'Update Opportunity') { // Move-back setting is specific to this action
              await expect(text('Move to any previous Stage')).toBeVisible(); // Move-back toggle label
              await expect(text('Allow Opportunity to move to any previous pipeline stage')).toBeVisible(); // Move-back hint
            }
            const toggle = panel.getByRole('switch', { name: '', exact: true }); // Draft toggle scoped to this panel
            await expect(toggle).not.toBeChecked(); // Starts off
            await toggle.click(); // Turn it on in the draft
            await expect(toggle).toBeChecked(); // Confirm state changed
            await expect(select).toHaveCount(1); // Toggling adds no dropdowns
            await expect(save).toBeDisabled(); // A selection is still required
            await toggle.click(); // Restore the original draft state
            await expect(toggle).not.toBeChecked(); // Confirm reset
          }
        }
        await cancelAction(page, panel); // Discard the draft and return
      });
    }

    test('checks fields revealed by selecting a pipeline in the Update Opportunity draft', async ({ page }) => { // Inspect dependent fields
      const [name, description] = actions[1]; // Update Opportunity
      const panel = await openActionPanel(page, 'Opportunity', name, description); // Open a fresh draft
      const fields = panel.getByRole('combobox'); // Track visible selections
      await expect(fields).toHaveCount(1); // Pipeline is the only initial dropdown
      await fields.click(); // Open Pipeline
      const choices = page.getByRole('listbox'); // Pipeline options
      await expect(choices).toBeVisible(); // Dropdown is open
      const option = choices.getByRole('option').first(); // A workspace pipeline if available
      if (await option.isVisible()) { // Only choose a pipeline when one exists
        const selected = await option.innerText(); // Read the workspace label
        await option.click(); // Draft-only selection; Cancel discards it and nothing is saved
        await expect(fields.first()).toHaveText(selected); // Pipeline selection applied in the draft
        await expect(panel.getByText('Opportunity Details', { exact: true })).toBeVisible(); // Details appears after selection
        await expect(panel.getByRole('button', { name: 'Add New Field', exact: true })).toBeVisible(); // Additional fields control
        await expect(panel.getByText('Additional opportunity fields', { exact: true })).toBeVisible(); // Details hint
        await expect(fields).toHaveCount(1); // A standalone Stage dropdown does not appear
      } else {
        await page.keyboard.press('Escape'); // Close an empty dropdown
      }
      await cancelAction(page, panel); // Discard the draft and return
    });


    test('checks error handling for Update Opportunity', async ({ page }) => { // Check both draft switches
      const [name, description] = actions[1]; // Update Opportunity
      const panel = await openActionPanel(page, 'Opportunity', name, description); // Open a fresh draft
      const { retry, customize } = await openErrorHandling(panel); // Expand the error section
      const skip = panel.getByText('Skip automatic retries when this action fails.', { exact: true }); // Default retry hint
      const retryHint = panel.getByText('Retry this action up to 3 times for eligible failures.', { exact: true }); // Enabled retry hint
      const failure = panel.getByRole('combobox', { name: 'If this action fails', exact: true }); // Custom behavior selector
      await expect(retry).not.toBeChecked(); // Retry starts off
      await expect(customize).not.toBeChecked(); // Custom handling starts off
      await expect(skip).toBeVisible(); // Default retry copy
      await expect(panel.getByText('Use this action’s built-in stop or continue behavior.', { exact: true })).toBeVisible(); // Default handling copy
      await expect(failure).toBeHidden(); // Custom behavior is hidden
      await retry.click(); // Turn retry on in the draft
      await expect(retry).toBeChecked(); // Confirm retry enabled
      await expect(retryHint).toBeVisible(); // Check the new hint
      await retry.click(); // Restore retries off
      await expect(skip).toBeVisible(); // Default hint returns
      await customize.click(); // Turn on custom handling in the draft
      await expect(customize).toBeChecked(); // Confirm active
      await expect(failure).toBeVisible(); // Failure selector appears
      await customize.click(); // Restore built-in handling
      await expect(failure).toBeHidden(); // Failure selector disappears
      await cancelAction(page, panel); // Discard the draft
    });
  });

  function mergeFieldTrigger(panel, label) { // Find the tag button that opens a dialog
    const field = panel.locator('label').filter({ hasText: new RegExp('^' + label + '\\s*\\*?$') }); // Find the field label
    const row = field.locator('xpath=ancestor::div[.//button[@aria-haspopup="dialog"][.//*[contains(@class, "lucide-tag")]]][1]'); // Scope to the field's dialog trigger
    return row.locator('button[aria-haspopup="dialog"]').filter({ has: panel.page().locator('svg.lucide-tag') }); // Exclude other buttons with the same icon
  }

  async function checkMergeFields(panel, label, page, testInfo) { // Inspect a field picker without inserting a value
    await mergeFieldTrigger(panel, label).click(); // Open this field's tag picker
    const popup = page.getByRole('dialog').filter({ has: page.getByRole('heading', { name: 'Select Field', exact: true }) }); // Same popup as Add Task
    const account = popup.getByRole('button', { name: "Account Account's fields", exact: true }); // Account group
    const custom = popup.getByRole('button', { name: "Custom Value Custom value's fields", exact: true }); // Custom Value group
    await expect(account).toBeVisible(); // Account group is offered
    await expect(custom).toBeVisible(); // Custom Value group is offered
    await account.click(); // Browse Account values
    const back = page.getByRole('button', { name: 'Back to field groups', exact: true }); // Accessible Back control
    await expect(back).toBeVisible(); // Back is available
    const accountFields = page.getByRole('dialog').filter({ has: page.getByRole('heading', { name: 'Account', exact: true }) }); // Account view
    for (const name of ['Name', 'Owner Name', 'Business Email', 'Business Phone', 'Website', 'Street', 'City', 'State', 'Country', 'Postal Code']) { // Inspect the known Account fields
      await expect(accountFields.getByRole('button', { name: new RegExp('^' + name + '(?: |$)') })).toBeVisible(); // The field is available
    }
    await back.click(); // Return to field groups
    await custom.click(); // Browse Custom Value without choosing
    const customFields = page.getByRole('dialog').filter({ has: page.getByRole('heading', { name: 'Custom Value', exact: true }) }); // Custom Value view
    await expect(customFields).toBeVisible(); // Wait for Custom Value
    await testInfo.attach(label + ' Custom Value', { // Report whether the workspace has custom values
      body: JSON.stringify({ empty: await customFields.getByText('No option found', { exact: true }).isVisible() }), // Detect the reported empty state
      contentType: 'application/json', // Report format
    });
    await page.keyboard.press('Escape'); // Close without inserting a value
    await expect(customFields).toBeHidden(); // Confirm the popup closed
  }

  test.describe('Workflow editor: Communication actions', () => { // Communication picker and action drafts
    const actions = [ // Picker order and descriptions
      ['Send Email', 'Send an email to a contact'], // Email action
      ['Send SMS', 'Send an SMS to a contact'], // SMS action
      ['Internal Notification', 'Send an internal notification via email, sms, or in-app'], // Notification action
    ];

    const fields = (panel, names) => panel.getByText(new RegExp('^(?:' + names.join('|') + ')\\s*\\*?$')); // Match the full field labels in DOM order

    async function openCommunicationPanel(page, [name, description]) { // Open a new action draft
      const panel = await openActionPanel(page, 'Communication', name, description); // Check common fields
      await expect(panel.getByRole('button', { name: 'Save', exact: true })).toBeDisabled(); // Save starts disabled
      return panel; // Scope action checks to this draft
    }

    async function discardCommunicationDraft(page, panel) { // Close open inspectors before canceling
      const overlay = page.getByRole('listbox').or(page.getByRole('dialog').filter({ has: page.getByRole('heading', { name: /^(Select Field|Account|Custom Value)$/ }) })); // Open dropdown or merge-field popup
      if (await overlay.first().isVisible()) { // An assertion may have failed with an inspector open
        await page.keyboard.press('Escape'); // Close without selecting
        await expect(overlay).toHaveCount(0, { timeout: 15_000 }); // Wait for the inspector to close
      }
      await cancelAction(page, panel); // Discard the action and builder changes
    }

    async function readChoices(page, select, testInfo, field) { // Inspect current choices without a selection
      await select.click(); // Open the dropdown
      const list = page.getByRole('listbox'); // Scope to open choices
      await expect(list).toBeVisible(); // Confirm the dropdown opened
      const options = await list.getByRole('option').allTextContents(); // Read the visible workspace choices
      await testInfo.attach(field + ' options', { // Add findings to the Playwright report
        body: JSON.stringify(options.map(option => option.trim()), null, 2), // Read labels from UAT without hardcoding them
        contentType: 'application/json', // Report format
      });
      await page.keyboard.press('Escape'); // Close without choosing
      await expect(list).toBeHidden({ timeout: 15_000 }); // Confirm the dropdown closed
    }

    test('lists the three Communication actions in order', async ({ page }) => { // Inspect the Communication picker
      const picker = await openActionPicker(page); // Use the plus on the trigger path
      await checkPicker(picker, 'Communication', actions); // Check names, order and descriptions
      await page.keyboard.press('Escape'); // Close the picker
      await expect(picker).toBeHidden(); // Confirm closed
      await leaveEditor(page); // Return to the workflow list
    });

    test('opens Send Email and checks the empty draft', async ({ page }, testInfo) => { // Inspect the email form
      const panel = await openCommunicationPanel(page, actions[0]); // Open Send Email
      try { // Discard the draft after inspection
        const optional = ['From Name', 'From Email', 'CC', 'BCC']; // Optional sender fields
        const required = ['Subject', 'Body']; // Required message fields
        const order = [...optional, 'Templates', ...required, 'Attachments']; // Expected form order
        await expect(fields(panel, order)).toHaveText([...optional, 'Templates', /^Subject\s*\*$/, /^Body\s*\*$/, 'Attachments']); // Check order and required stars
        for (const hint of ['Enter from name', 'Enter from Email', 'Enter CC email addresses', 'Enter BCC email addresses', 'Select a template', 'Enter the email body']) { // Expected field hints
          await expect(panel.getByText(hint, { exact: true })).toBeVisible(); // Check the hint
        }
        await expect(panel.getByText(/^Subject of the email\. You can use placeholders like/)).toBeVisible(); // Check the subject hint
        const bodyPrompt = 'Write your message here'; // Expected empty body prompt
        const body = panel.locator('[contenteditable="true"]');
        await expect(body).toBeVisible();
        await expect.poll(() => body.evaluate(element =>
          getComputedStyle(element, '::before').content
        )).toBe(JSON.stringify(bodyPrompt));
        await expect.poll(async () =>
          /Signature\s*·\s*added automatically/i.test(await panel.ariaSnapshot())
        ).toBe(true); // Keep the signature itself out of failure reports.
        const toolbarButtons = ['Bold', 'Italic', 'Underline', 'Strike through', 'Insert Unordered List', 'Insert Ordered List', 'Insert link', 'Insert Image', 'Insert table', 'Undo', 'Redo', 'Preview', 'Change mode'];
        for (const name of toolbarButtons) {
          await expect(panel.getByRole('listitem', { name, exact: true }).getByRole('button')).toBeVisible();
        }
        const counters = {};
        for (const name of ['CHARS', 'WORDS']) {
          const counter = panel.getByText(new RegExp('^' + name + ':\\s*\\d+$', 'i'));
          await expect(counter).toBeVisible();
          counters[name] = Number((await counter.innerText()).split(':')[1]);
        }
        // POSSIBLE BUG: counter may include the signature when the draft body is empty.
        if (Object.values(counters).some(value => value !== 0)) { // Expose nonzero counts in the report
          testInfo.annotations.push({ type: 'POSSIBLE BUG', description: 'Counter may include the signature: ' + JSON.stringify(counters) }); // Record both observed values
        }
        await testInfo.attach('Empty email counters', { body: JSON.stringify(counters), contentType: 'application/json' }); // Report the measured counts
        const templates = panel.getByRole('combobox').filter({ hasText: /^None$/ }); // Empty template choice
        await expect(templates).toBeVisible(); // Default is None
        await readChoices(page, templates, testInfo, 'Email templates'); // Report workspace choices
        const attachments = panel.getByRole('button', { name: 'Attachments', exact: true }); // Expand only an explicitly labeled section
        if (await attachments.isVisible() && await attachments.getAttribute('aria-expanded') === 'false') { // Section is collapsed
          await attachments.click(); // Inspect the section without choosing a file
        }
        const attachmentLabel = panel.getByText('Attachments', { exact: true }); // Locate the attachment controls
        const attachmentSection = attachmentLabel.locator('xpath=ancestor::div[.//button and not(.//button[normalize-space()="Save"])][1]'); // Smallest attachment container
        await testInfo.attach('Email attachments', { body: await attachmentSection.ariaSnapshot(), contentType: 'text/plain' }); // Report buttons and hints
        await checkMergeFields(panel, 'Subject', page, testInfo); // Inspect Account and Custom Value
      } finally { // Discard the draft even after a failed check
        await discardCommunicationDraft(page, panel); // Cancel and leave without saving
      }
    });

    test('opens Send SMS and checks the empty draft', async ({ page }, testInfo) => { // Inspect the SMS form
      const panel = await openCommunicationPanel(page, actions[1]); // Open Send SMS
      try { // Always discard the draft
        await expect(fields(panel, ['Templates', 'Body', 'Attachments'])).toHaveText(['Templates', /^Body\s*\*$/, 'Attachments']); // Form order and required Body
        await expect(panel.getByText(/^0 characters\s*·\s*0 estimated SMS segments$/)).toBeVisible(); // Empty message estimate
        for (const hint of ['Estimate before personalization. Counts vary by contact and carrier.', 'Enter the sms body', 'Upload or select attachments']) { // SMS hints
          await expect(panel.getByText(hint, { exact: true })).toBeVisible(); // Check each hint
        }
        const templates = panel.getByRole('combobox').filter({ hasText: /^Select a template$/ }); // Default template placeholder
        await expect(templates).toBeVisible(); // Template selector is empty
        await readChoices(page, templates, testInfo, 'SMS templates'); // Report workspace choices without choosing
        const media = panel.getByRole('button', { name: 'Select From Media', exact: true }); // Identify the attachment button
        await expect(media).toBeVisible(); // Inspect the button without opening a file picker
        const attachmentSection = media.locator('xpath=ancestor::div[.//*[normalize-space(text())="Attachments"]][1]'); // Scope to the attachment field
        await testInfo.attach('SMS attachment controls', { body: await attachmentSection.ariaSnapshot(), contentType: 'text/plain' }); // Report accessible names for manual inspection
        await expect(mergeFieldTrigger(panel, 'Body')).toBeVisible(); // Verify the SMS body field-picker trigger
      } finally { // Always discard the draft
        await discardCommunicationDraft(page, panel); // Cancel and leave without saving
      }
    });

    test('opens Internal Notification and checks the default draft', async ({ page }, testInfo) => { // Inspect the notification form
      const panel = await openCommunicationPanel(page, actions[2]); // Open Internal Notification
      try { // Always discard the draft
        const labels = ['Type', 'User Type', 'Title', 'Message', 'Redirect Page']; // Expected fields
        await expect(fields(panel, labels)).toHaveText([/^Type\s*\*$/, /^User Type\s*\*$/, /^Title\s*\*$/, /^Message\s*\*$/, 'Redirect Page']); // Default order and required markers
        for (const hint of ['Select notification type', 'Select recipients', 'Enter notification title', 'Enter notification message', 'Select where the notification should redirect']) { // Default hints
          await expect(panel.getByText(hint, { exact: true })).toBeVisible(); // Check each field hint
        }
        const title = panel.locator('label').filter({ hasText: /^Title\s*\*$/ }); // Required Title label
        await expect(title.locator('xpath=ancestor::div[.//button[.//*[contains(@class, "lucide-tag")]]][1]').getByRole('button').filter({ has: page.locator('svg.lucide-tag') })).toBeVisible(); // Title tag icon
        for (const [label, value] of [['Type', 'Notification'], ['User Type', 'All Users'], ['Redirect Page', 'Contact']]) { // Defaults provided by the attachment
          const select = panel.getByRole('combobox').filter({ hasText: new RegExp('^' + value + '$') }); // Identify the selector by its default
          await expect(select).toBeVisible(); // Verify the default
          await readChoices(page, select, testInfo, label); // Attach all options, then close the dropdown
        }
        await checkMergeFields(panel, 'Message', page, testInfo); // Inspect Account and Custom Value
      } finally { // Always discard the draft
        await discardCommunicationDraft(page, panel); // Cancel and leave without saving
      }
    });

    test('reports which fields change with notification type and recipients', async ({ page }, testInfo) => { // Inspect dependencies inside a draft
      const panel = await openCommunicationPanel(page, actions[2]); // Open Internal Notification
      const save = panel.getByRole('button', { name: 'Save', exact: true }); // Read Save state only
      const dropdown = label => panel.getByText(new RegExp('^' + label + '\\s*\\*?$')).locator('xpath=ancestor::div[.//*[@role="combobox"]][1]').getByRole('combobox').first(); // Find a dropdown from its field label
      const report = []; // Collect observed fields per choice
      async function record(field, value) { // Read current form structure and public defaults
        const formFields = await panel.locator('label:visible').evaluateAll(labels => labels.map(label => { // Read field labels and nearby hints
          let row = label.parentElement; // Start with the label's container
          while (row && !row.querySelector('input, textarea, select, [role="combobox"], [role="textbox"], [contenteditable="true"]')) { // Find the associated input wrapper
            row = row.parentElement; // Walk outward to the field wrapper
          }
          const input = row?.querySelector('input, textarea, select, [role="combobox"], [role="textbox"], [contenteditable="true"]'); // Associated field control
          return { label: label.textContent?.trim(), hint: row?.querySelector('p')?.innerText, placeholder: input?.getAttribute('placeholder'), default: input?.getAttribute('role') === 'combobox' ? input.textContent?.trim() : undefined }; // Report labels, stars, hints and dropdown defaults
        }));
        report.push({ field, value, saveDisabled: await save.isDisabled(), fields: formFields }); // Record what changed
      }
      try { // The permitted selections affect only this draft
        for (const [field, initial] of [['Type', 'Notification'], ['User Type', 'All Users']]) { // Inspect each selector independently
          const select = dropdown(field); // Scope the selector to this field
          await expect(select).toHaveText(initial); // Confirm the baseline
          await record(field, initial); // Include the starting configuration
          await select.click(); // Read the options from the current workspace
          const options = page.getByRole('listbox').getByRole('option'); // Options in the open dropdown
          await expect(options.first()).toBeVisible(); // Wait for options to appear
          const values = (await options.allInnerTexts()).map(value => value.trim()); // Use actual labels, including case
          await page.keyboard.press('Escape'); // Close the inspection dropdown
          await expect(page.getByRole('listbox')).toBeHidden({ timeout: 15_000 }); // Wait for close
          for (const value of [...values.filter(value => value !== initial), initial]) { // Exercise each choice and restore the default
            await select.click(); // Open this option list
            await page.getByRole('listbox').getByRole('option', { name: value, exact: true }).click(); // Select only the permitted Type or User Type in the draft
            await expect(select).toHaveText(value); // Confirm the selection applied
            await record(field, value); // Report the resulting fields and Save state
          }
        }
      } finally { // Nothing was saved
        await testInfo.attach('Notification field dependencies', { body: JSON.stringify(report, null, 2), contentType: 'application/json' }); // Include the observed configurations
        await discardCommunicationDraft(page, panel); // Cancel and leave without saving
      }
    });

    for (const action of actions.slice(1)) { // Check error handling for Send SMS and Internal Notification
      test('checks error handling for ' + action[0], async ({ page }, testInfo) => { // Inspect both draft switches
        const panel = await openCommunicationPanel(page, action); // Open a fresh draft
        try { // Restore the switches and discard the draft
          const { retry, customize } = await openErrorHandling(panel); // Show the error controls
          const skip = panel.getByText('Skip automatic retries when this action fails.', { exact: true }); // Hint from existing action checks
          const retryHint = panel.getByText('Retry this action up to 3 times for eligible failures.', { exact: true }); // Enabled retry hint
          const builtIn = panel.getByText('Use this action’s built-in stop or continue behavior.', { exact: true }); // Default custom behavior hint
          const failure = panel.getByRole('combobox', { name: 'If this action fails', exact: true }); // Custom failure handling field
          await expect(retry).not.toBeChecked(); // Expect retry off by default
          await expect(customize).not.toBeChecked(); // Expect custom handling off by default
          await expect(skip).toBeVisible(); // Default retry hint
          await expect(builtIn).toBeVisible(); // Default handling hint
          await retry.click(); // Inspect enabled retries in the draft
          await expect(retry).toBeChecked(); // Confirm the switch changed
          await expect(retryHint).toBeVisible(); // Check the changed hint
          const enabledRetryHint = await retryHint.innerText(); // Read the hint before restoring the switch
          await retry.click(); // Restore retry off
          await expect(skip).toBeVisible(); // Default retry hint returns
          await customize.click(); // Inspect custom behavior in the draft
          await expect(customize).toBeChecked(); // Confirm the switch changed
          await expect(failure).toHaveText('Stop this run'); // Verify the custom default
          const customHint = panel.getByText('After retries, record the failure and stop this contact’s run. Other contacts keep running.', { exact: true }); // Custom behavior hint from existing action checks
          await expect(customHint).toBeVisible(); // Verify the custom behavior description
          await testInfo.attach('Enabled error handling hints', { body: JSON.stringify({ retry: enabledRetryHint, customize: await customHint.innerText() }), contentType: 'application/json' }); // Record enabled hints
          await customize.click(); // Restore custom handling off
          await expect(failure).toBeHidden(); // Custom controls close
          await expect(builtIn).toBeVisible(); // Default handling hint returns
        } finally { // Always discard the draft
          await discardCommunicationDraft(page, panel); // Cancel and leave without saving
        }
      });
    }
  });

  test.describe('Workflow editor: Workflow AI actions', () => { // Workflow AI picker and action drafts
    const actions = [ // Picker order and descriptions
      ['Translate Content', 'Translate your default content to another language'], // Translation action
      ['Summarize Text', 'Summarize your text content'], // Summarization action
    ];

    async function openAiDraft(page, [name, description]) { // Reuse the existing picker and panel checks
      return openActionPanel(page, 'Workflow AI', name, description); // Open an unsaved action
    }

    function translationFields(panel) { // Identify controls by their supplied placeholders
      return [ // Order used for the required-field checks
        panel.getByPlaceholder('Spanish', { exact: true }), // Source Language
        panel.getByPlaceholder('English', { exact: true }), // Target Language
        panel.getByPlaceholder('Hello, how are you?', { exact: true }), // Text to translate
      ];
    }

    async function discardAiDraft(page, panel) { // Close a field picker before canceling
      const picker = page.getByRole('dialog').filter({ has: page.getByRole('heading', { name: /^(Select Field|Account|Custom Value)$/ }) }); // Match the picker and its subviews
      if (await picker.isVisible()) { // A check may fail while the picker is open
        await page.keyboard.press('Escape'); // Close without inserting a field
        await expect(picker).toBeHidden(); // Confirm the picker closed
      }
      await cancelAction(page, panel); // Cancel, return to workflows, and discard changes
    }

    test('lists the two Workflow AI actions in order', async ({ page }) => { // Check the picker
      const picker = await openActionPicker(page); // Open from the plus on the trigger path
      try { // Ensure the picker closes even if a label changes
        await checkPicker(picker, 'Workflow AI', actions); // Verify names, descriptions, and order
      } finally { // Return without changes
        await page.keyboard.press('Escape'); // Close the picker
        await expect(picker).toBeHidden(); // Confirm the picker closed
        await leaveEditor(page); // Return to workflows
      }
    });

    test('opens Translate Content and inspects the draft fields', async ({ page }, testInfo) => { // Check the translation form
      const panel = await openAiDraft(page, actions[0]); // Verify the header and common fields
      try { // Always discard the draft
        await expect(panel.getByRole('button', { name: 'Save', exact: true })).toBeDisabled(); // Save starts disabled
        for (const label of ['Source Language', 'Target Language', 'Text to translate']) { // Expected labels and hints
          await expect(panel.getByText(new RegExp('^' + label + '\\s*\\*$'))).toBeVisible(); // Check required marker
          await expect(panel.getByText(label, { exact: true })).toBeVisible(); // Check hint copy
        }
        const [source, target, body] = translationFields(panel); // Scope to the three inputs
        // NOTE: free-text language fields, check validation by hand
        for (const language of [source, target]) { // Verify that both controls are plain text inputs
          await expect(language.and(panel.getByRole('textbox')).and(panel.locator('input'))).toBeEditable(); // Editable textbox rendered as an input
          await expect(language).toHaveValue(''); // The language example is a placeholder
        }
        await expect(body.and(panel.locator('textarea'))).toBeEditable(); // Body is a text area
        await expect(body).toHaveValue(''); // Body starts empty
        await checkMergeFields(panel, 'Text to translate', page, testInfo); // Inspect Account and Custom Value without choosing
      } finally { // Always discard the draft
        await discardAiDraft(page, panel); // Cancel and leave without saving
      }
    });

    test('opens Summarize Text and inspects the draft fields', async ({ page }, testInfo) => { // Check the summary form
      const panel = await openAiDraft(page, actions[1]); // Verify the header and common fields
      try { // Always discard the draft
        await expect(panel.getByRole('button', { name: 'Save', exact: true })).toBeDisabled(); // Save starts disabled
        const length = panel.getByText(/^Preferred Summary Length\s*\*?$/); // Find the label with or without a required marker
        await expect(length).toHaveText('Preferred Summary Length'); // The optional label has no required star
        await expect(panel.getByText('Optional. For example, 3 sentences or 100 words.', { exact: true })).toBeVisible(); // Optional length hint
        const lengthInput = length.locator('xpath=ancestor::div[.//input or .//textarea][1]').getByRole('textbox'); // Find the control next to its label
        await expect(lengthInput).toBeVisible(); // Check the length control
        const initialLength = await lengthInput.inputValue(); // Read the actual default value
        const placeholder = await lengthInput.getAttribute('placeholder'); // Read the example separately
        await testInfo.attach('Preferred summary length', { body: JSON.stringify({ value: initialLength, placeholder }), contentType: 'application/json' }); // Report whether the example is a value or a placeholder
        await expect(panel.getByText(/^Summarize Text\s*\*$/)).toBeVisible(); // The text to summarize is required
        const body = panel.getByPlaceholder('Hello, how are you?', { exact: true }); // Locate the empty text area
        await expect(body.and(panel.locator('textarea'))).toBeEditable(); // Body is a text area
        await expect(body).toHaveValue(''); // Body starts empty
        // POSSIBLE BUG (minor): hint starts with lowercase, expected 'Text to summarize'
        await expect(panel.getByText('text to summarize', { exact: true })).toBeVisible(); // Assert the displayed copy
        await checkMergeFields(panel, 'Summarize Text', page, testInfo); // Inspect Account and Custom Value without choosing
      } finally { // Always discard the draft
        await discardAiDraft(page, panel); // Cancel and leave without saving
      }
    });

    test('keeps translation Save disabled while a required field is empty', async ({ page }, testInfo) => { // Check required fields with fake input
      const panel = await openAiDraft(page, actions[0]); // Open a fresh translation draft
      const save = panel.getByRole('button', { name: 'Save', exact: true }); // Inspect Save without clicking
      const labels = ['Source Language', 'Target Language', 'Text to translate']; // Report names in entry order
      const inputs = translationFields(panel); // Collect required controls
      try { // Nothing was saved
        for (const input of inputs) await expect(input).toHaveValue(''); // Establish an empty draft
        await expect(save).toBeDisabled(); // All fields are empty
        for (const [index, input] of inputs.entries()) { // Enter a single fake letter per field
          await input.fill('x'); // Change only the unsaved draft
          await input.press('Tab'); // Let blur validation run
          if (index < inputs.length - 1) await expect(save).toBeDisabled(); // Some required input is still empty
        }
        const enabledAfterAllFields = await save.isEnabled(); // Record how the app handles fake language values
        await testInfo.attach('Translation required fields', { body: JSON.stringify({ entryOrder: labels, firstTwoStepsSaveDisabled: true, enabledAfterAllFields }), contentType: 'application/json' }); // Report the activation point or continued blocking
        for (const [index, input] of inputs.entries()) { // Check that each field independently gates Save
          await input.clear(); // Temporarily leave just this field empty
          await input.press('Tab'); // Give blur validation the same chance as initial entry
          await expect(input, labels[index] + ' must be empty before checking Save').toHaveValue(''); // Verify the field stayed empty
          await expect.soft(save, 'Save must be disabled when ' + labels[index] + ' is empty').toBeDisabled(); // Report every failing field while keeping the test failed
          await input.fill('x'); // Restore this draft field for the next check
          await input.press('Tab'); // Complete validation before checking another field
          await expect(input).toHaveValue('x'); // Ensure the next check leaves only one field empty
        }
      } finally { // Always discard the draft
        await discardAiDraft(page, panel); // Cancel and leave without saving
      }
    });

    test('reports validation for a nonsense source language', async ({ page }, testInfo) => { // Inspect client-side validation only
      const panel = await openAiDraft(page, actions[0]); // Open a fresh translation draft
      try { // Nothing was saved
        const [source, target, body] = translationFields(panel); // Locate the three fields
        await target.fill('x'); // Use a fake one-letter target
        await body.fill('x'); // Use a fake one-letter message
        await source.fill('zzz'); // Try a deliberately invalid draft value
        await source.press('Tab'); // Let blur validation run
        const retainedValue = await source.inputValue(); // Record whether the control retains or rejects the input
        const validation = await source.evaluate(input => { // Read validation indicators without saving
          const errorId = input.getAttribute('aria-errormessage'); // Associated error, if provided
          const references = input.getAttribute('aria-describedby')?.split(/\s+/) ?? []; // Associated hints and errors
          return { // Capture native and accessible validation signals
            ariaInvalid: input.getAttribute('aria-invalid'), // Accessible invalid state
            nativeMessage: input instanceof HTMLInputElement ? input.validationMessage : '', // Native validation text
            error: errorId ? input.ownerDocument.getElementById(errorId)?.textContent?.trim() : undefined, // Explicit error text
            descriptions: references.map(id => input.ownerDocument.getElementById(id)?.textContent?.trim()), // Help or errors connected to the field
          };
        });
        const alerts = await panel.getByRole('alert').allInnerTexts(); // Read any panel-level validation alerts
        const saveEnabled = await panel.getByRole('button', { name: 'Save', exact: true }).isEnabled(); // Inspect whether the draft could be saved
        await testInfo.attach('Nonsense source language validation', { body: JSON.stringify({ submittedValue: 'zzz', retainedValue, target: 'x', ...validation, alerts, saveEnabled }), contentType: 'application/json' }); // Report observed validation
      } finally { // Always discard the draft
        await discardAiDraft(page, panel); // Cancel and leave without saving
      }
    });

    for (const action of actions) { // Inspect error handling on both AI actions
      test('checks error handling for ' + action[0], async ({ page }, testInfo) => { // Read both switch states and hints
        const panel = await openAiDraft(page, action); // Open a fresh action draft
        try { // Always discard the draft
          const { retry, customize } = await openErrorHandling(panel); // Open the existing error handling section
          const section = retry.locator('xpath=ancestor::div[count(.//*[@role="switch"]) >= 2][1]'); // Scope the copy to both error-handling controls
          const retryDefault = await retry.isChecked(); // Read the actual default
          const customizeDefault = await customize.isChecked(); // Read the actual default
          const baseline = await section.ariaSnapshot(); // Record default states and hint copy
          await retry.click(); // Try the opposite retry state in the draft
          await expect(retry).toHaveAttribute('aria-checked', String(!retryDefault)); // Verify the retry state actually changed
          const retryChanged = await section.ariaSnapshot(); // Record the resulting retry hint
          await retry.click(); // Restore the initial retry state
          await expect(retry).toHaveAttribute('aria-checked', String(retryDefault)); // Confirm the original value
          await expect.poll(() => section.ariaSnapshot()).toBe(baseline); // Verify the original hints returned
          await customize.click(); // Try the opposite custom handling state
          await expect(customize).toHaveAttribute('aria-checked', String(!customizeDefault)); // Verify the custom state actually changed
          const customizeChanged = await section.ariaSnapshot(); // Record the resulting custom handling hint
          await customize.click(); // Restore the initial custom state
          await expect(customize).toHaveAttribute('aria-checked', String(customizeDefault)); // Confirm the original value
          await expect.poll(() => section.ariaSnapshot()).toBe(baseline); // Verify the original hints returned
          const defaultRetryMismatch = retryDefault ? /Skip automatic retries/i.test(baseline) : /Retry this action up to/i.test(baseline); // Detect a default text/state mismatch
          const flippedRetryMismatch = retryDefault ? /Retry this action up to/i.test(retryChanged) : /Skip automatic retries/i.test(retryChanged); // Detect a flipped text/state mismatch
          const offCustom = customizeDefault ? customizeChanged : baseline; // Read the state with custom handling off
          const onCustom = customizeDefault ? baseline : customizeChanged; // Read the state with custom handling on
          const customMismatch = /If this action fails/i.test(offCustom) || /Use this action.s built-in stop or continue behavior/i.test(onCustom); // Detect custom controls or hint in the wrong state
          // POSSIBLE BUG: a visible hint may describe the opposite of the switch state.
          if (defaultRetryMismatch || flippedRetryMismatch || customMismatch) { // Flag the issue only when observed
            testInfo.annotations.push({ type: 'POSSIBLE BUG', description: 'Error-handling copy or controls appear in the opposite switch state.' }); // Include the finding in the report
          }
          await testInfo.attach('AI error handling', { body: JSON.stringify({ retryDefault, customizeDefault, baseline, retryChanged, customizeChanged }, null, 2), contentType: 'application/json' }); // Report observed default and changed hints
        } finally { // Always discard the draft
          await discardAiDraft(page, panel); // Cancel and leave without saving
        }
      });
    }
  });

  test.describe('Workflow editor: WhatsApp actions', () => { // WhatsApp picker and draft checks
    const action = ['Send WhatsApp Template', 'Send an approved WhatsApp template message to a contact']; // Action name and description
    const fieldLabels = ['WhatsApp Number', 'Template', 'Language Code', 'Message Preview']; // Default field order

    function draftField(panel, label, role) { // Scope one control to its field label
      const field = panel.getByText(new RegExp('^' + label + '\\s*\\*?$')); // Match the label with its optional star
      return field.locator('xpath=ancestor::div[.//*[@role="combobox" or self::input or self::textarea]][1]').getByRole(role); // Nearest field container
    }

    async function discardWhatsAppDraft(page, panel) { // Close temporary UI before discarding
      const popup = page.getByRole('dialog').filter({ has: page.getByRole('heading', { name: /^(Select Field|Account|Custom Value)$/ }) }); // Field picker or subview
      const overlay = page.getByRole('listbox').or(popup); // Open inspector
      if (await overlay.first().isVisible()) { // A failed check may leave an inspector open
        await page.keyboard.press('Escape'); // Close without selecting
        await expect(overlay.first()).toBeHidden({ timeout: 15_000 }); // Wait for the close animation
      }
      await cancelAction(page, panel); // Cancel and leave without saving
    }

    async function fieldSnapshot(panel) { // Collect visible labels and hints without dumping message or account values
      return panel.locator('label:visible').evaluateAll(labels => labels.map(label => { // Read the current form fields
        const targetId = label.getAttribute('for'); // Check for an associated control
        const linkedInput = targetId ? label.ownerDocument.getElementById(targetId) : null; // Find the linked control
        let row = label.parentElement; // Find the wrapper around the field
        while (row && !row.querySelector('input, textarea, select, [role="combobox"], [role="textbox"]')) { // Walk to the nearest control
          row = row.parentElement; // Move one level up
        }
        const input = linkedInput ?? row?.querySelector('input, textarea, select, [role="combobox"], [role="textbox"]'); // Identify the control
        const text = label.textContent?.trim() ?? ''; // Preserve the exact rendered label
        const hintIds = input?.getAttribute('aria-describedby')?.split(/\s+/) ?? []; // Read connected descriptions
        const hints = hintIds.map(id => label.ownerDocument.getElementById(id)?.textContent?.trim()).filter(Boolean); // Resolve accessible hints
        return { label: text, required: text.endsWith('*') || input?.hasAttribute('required') || input?.getAttribute('aria-required') === 'true', hints: hints.length ? hints : [...(row?.querySelectorAll('p') ?? [])].map(hint => hint.innerText.trim()).filter(Boolean) }; // Report field label, star or required state, and hints
      }));
    }

    test('lists Send WhatsApp Template as the only WhatsApp action', async ({ page }) => { // Check the picker category
      const picker = await openActionPicker(page); // Use the plus on the trigger path
      try { // Ensure the picker closes if an assertion fails
        await checkPicker(picker, 'WhatsApp', [action]); // Check the exact action count, name, and description
      } finally { // Return to the workflow list
        await page.keyboard.press('Escape'); // Close the picker
        await expect(picker).toBeHidden(); // Confirm the picker closed
        await leaveEditor(page); // Leave without saving
      }
    });

    test('checks the Send WhatsApp Template draft', async ({ page }, testInfo) => { // Inspect the default form
      const panel = await openActionPanel(page, 'WhatsApp', ...action); // Verify header and common fields
      try { // Always discard the draft
        await expect(panel.getByRole('button', { name: 'Save', exact: true })).toBeDisabled(); // Save starts disabled
        const labels = panel.getByText(new RegExp('^(?:' + fieldLabels.join('|') + ')\\s*\\*?$')); // Find the four labels in DOM order
        await expect(labels).toHaveText(['WhatsApp Number', /^Template\s*\*$/, /^Language Code\s*\*$/, 'Message Preview']); // Check order and required markers
        for (const hint of ['Select the WhatsApp number to send from', 'Select an approved WhatsApp template', 'WhatsApp template language code, for example en_US', 'Rendered message text for CRM history and OTP detection. Meta sends the approved template.']) { // Copy supplied for each field
          await expect(panel.getByText(hint, { exact: true })).toBeVisible(); // Verify the field hint
        }
        const number = panel.getByRole('combobox').filter({ hasText: /^Select WhatsApp number$/ }); // Verify the number placeholder
        const template = panel.getByRole('combobox').filter({ hasText: /^Select template$/ }); // Verify the template placeholder
        const language = draftField(panel, 'Language Code', 'textbox'); // Scope to Language Code
        const preview = draftField(panel, 'Message Preview', 'textbox'); // Scope to Message Preview
        await expect(language.and(panel.locator('input'))).toBeVisible(); // Language Code is a text input
        await expect(preview.and(panel.locator('textarea'))).toBeVisible(); // Preview is a text area
        await testInfo.attach('Language Code default', { body: JSON.stringify({ value: await language.inputValue(), placeholder: await language.getAttribute('placeholder') }), contentType: 'application/json' }); // Distinguish stored value from placeholder
        for (const [label, select] of [['WhatsApp Number', number], ['Template', template]]) { // Read live options rather than hardcoding account data
          await expect(select).toBeVisible(); // Verify the default control
          await select.click(); // Open without selecting
          const list = page.getByRole('listbox'); // Scope to the opened dropdown
          await expect(list).toBeVisible(); // Confirm it opened
          const options = await list.getByRole('option').allInnerTexts(); // Read the workspace choices
          await testInfo.attach(label + ' choices', { body: JSON.stringify({ options: options.map(option => option.trim()), empty: options.length === 0 }), contentType: 'application/json' }); // Report options or an empty list
          await page.keyboard.press('Escape'); // Close without choosing
          await expect(list).toBeHidden({ timeout: 15_000 }); // Wait for the dropdown to close
        }
        const previewLabel = panel.getByText('Message Preview', { exact: true }); // Locate the optional preview field
        const previewControls = previewLabel.locator('xpath=ancestor::div[.//textarea and .//button][1]'); // Smallest preview area with buttons
        const buttons = await Promise.all((await previewControls.getByRole('button').all()).map(button => button.ariaSnapshot())); // Read each button without activating it
        await testInfo.attach('Message Preview controls', { body: buttons.join('\n'), contentType: 'text/plain' }); // Identify controls for manual inspection
        await checkMergeFields(panel, 'Message Preview', page, testInfo); // Check Account and Custom Value without inserting a field
      } finally { // Always discard the draft
        await discardWhatsAppDraft(page, panel); // Cancel and leave without saving
      }
    });

    test('reports template dependencies and language validation in the draft', async ({ page }, testInfo) => { // Exercise only the permitted draft fields
      const panel = await openActionPanel(page, 'WhatsApp', ...action); // Open a fresh draft
      try { // Nothing was saved
        const template = panel.getByRole('combobox').filter({ hasText: /^Select template$/ }); // Locate the default template picker
        const language = draftField(panel, 'Language Code', 'textbox'); // Read the stored language value
        const preview = draftField(panel, 'Message Preview', 'textbox'); // Check whether preview content is populated
        const save = panel.getByRole('button', { name: 'Save', exact: true }); // Read Save state only
        await expect(save).toBeDisabled(); // Save starts disabled
        const before = { fields: await fieldSnapshot(panel), language: await language.inputValue(), previewFilled: Boolean((await preview.inputValue()).trim()), saveEnabled: await save.isEnabled() }; // Capture baseline form state
        await template.click(); // Open the template dropdown
        const list = page.getByRole('listbox'); // Locate the open options list
        await expect(list).toBeVisible(); // Wait for the dropdown
        const options = list.getByRole('option'); // Read available templates from the workspace
        const option = options.first(); // Choose the first template only when options exist
        const hasTemplates = await option.isVisible() && await option.isEnabled(); // Skip empty lists and disabled placeholders
        if (hasTemplates) { // Selection is authorized only for this dependency check
          await option.click(); // Select into the draft without saving or sending
        } else { // The dropdown contains no templates
          await page.keyboard.press('Escape'); // Close and skip selection
        }
        await expect(list).toBeHidden({ timeout: 15_000 }); // Wait for the form to become available
        const after = { fields: await fieldSnapshot(panel), language: await language.inputValue(), previewFilled: Boolean((await preview.inputValue()).trim()), saveEnabled: await save.isEnabled() }; // Capture the current controls and Save state
        await language.fill('zzz'); // Try a fake invalid language code in the draft
        await language.press('Tab'); // Let blur validation run
        const validation = await language.evaluate(input => { // Inspect native and accessible validation
          const errorId = input.getAttribute('aria-errormessage'); // Associated error ID
          const descriptions = input.getAttribute('aria-describedby')?.split(/\s+/) ?? []; // Associated hints or errors
          return { ariaInvalid: input.getAttribute('aria-invalid'), nativeMessage: input instanceof HTMLInputElement ? input.validationMessage : '', error: errorId ? input.ownerDocument.getElementById(errorId)?.textContent?.trim() : undefined, descriptions: descriptions.map(id => input.ownerDocument.getElementById(id)?.textContent?.trim()) }; // Report exposed validation signals
        });
        await testInfo.attach('WhatsApp template dependencies', { body: JSON.stringify({ templateSelected: hasTemplates, before, after, addedFields: after.fields.filter(field => !before.fields.some(previous => previous.label === field.label)), validation: { ...validation, retainedValue: await language.inputValue(), alerts: await panel.getByRole('alert').allInnerTexts(), saveEnabled: await save.isEnabled() } }, null, 2), contentType: 'application/json' }); // Report dependencies and validation without exposing message text
      } finally { // Always discard the draft
        await discardWhatsAppDraft(page, panel); // Cancel and leave without saving
      }
    });

    test('checks error handling for Send WhatsApp Template', async ({ page }, testInfo) => { // Read the default and flipped states
      const panel = await openActionPanel(page, 'WhatsApp', ...action); // Open a fresh action draft
      try { // Always discard the draft
        const { retry, customize } = await openErrorHandling(panel); // Expand the existing section
        const section = retry.locator('xpath=ancestor::div[count(.//*[@role="switch"]) >= 2][1]'); // Scope the hints to both controls
        const baseline = await section.ariaSnapshot(); // Read the default copy actually shown
        const results = []; // Collect the state and hint changes
        for (const [label, toggle] of [['Retry on failure', retry], ['Customize failure handling', customize]]) { // Exercise each draft toggle once
          const initial = await toggle.isChecked(); // Read the current default
          await expect(toggle).toHaveAttribute('aria-checked', String(initial)); // Verify the accessible default state
          await toggle.click(); // Flip the draft setting
          await expect(toggle).toHaveAttribute('aria-checked', String(!initial)); // Verify the flipped state
          const flipped = await section.ariaSnapshot(); // Read the changed hints and controls
          await toggle.click(); // Restore the initial state
          await expect(toggle).toHaveAttribute('aria-checked', String(initial)); // Verify the switch is restored
          await expect.poll(() => section.ariaSnapshot()).toBe(baseline); // Confirm the original hints also return
          results.push({ label, initial, flipped }); // Record both observations
        }
        const [retryResult, customResult] = results; // Identify the two observations
        const retryOff = retryResult.initial ? retryResult.flipped : baseline; // Snapshot with retry off
        const retryOn = retryResult.initial ? baseline : retryResult.flipped; // Snapshot with retry on
        const customOff = customResult.initial ? customResult.flipped : baseline; // Snapshot with custom handling off
        const customOn = customResult.initial ? baseline : customResult.flipped; // Snapshot with custom handling on
        // POSSIBLE BUG: hint or failure control may describe the opposite of the switch state.
        if (/Retry this action up to/i.test(retryOff) || /Skip automatic retries/i.test(retryOn) || /If this action fails/i.test(customOff) || /Use this action.s built-in stop or continue behavior/i.test(customOn)) { // Flag only an observed mismatch
          testInfo.annotations.push({ type: 'POSSIBLE BUG', description: 'Error-handling copy or controls appear in the opposite switch state.' }); // Expose the mismatch in the report
        }
        await testInfo.attach('WhatsApp error handling', { body: JSON.stringify({ baseline, results }, null, 2), contentType: 'application/json' }); // Report observed defaults and changed hints
      } finally { // Always discard the draft
        await discardWhatsAppDraft(page, panel); // Cancel and leave without saving
      }
    });
  });

  test.describe('Workflow editor: Navigation and recovery', () => { // Read-only editor checks
    test('closes the action picker without changing the builder', async ({ page }) => { // Verify the clean editor state
      const picker = await openActionPicker(page); // Open the picker from the trigger-path plus
      const builder = page.getByRole('tabpanel', { name: 'Builder', exact: true }); // Clean Builder tab
      await expect(picker.getByRole('textbox', { name: 'Search apps and actions', exact: true })).toBeVisible(); // Picker is ready
      await page.keyboard.press('Escape'); // Close without choosing an action
      await expect(picker).toBeHidden(); // Confirm the picker closed
      await expect(builder).toBeVisible(); // Builder remains selected
      await expect(builder.getByRole('button', { name: 'End', exact: true })).toBeVisible(); // Canvas remains available
      await expect(page.getByRole('button', { name: 'Saved', exact: true })).toBeDisabled(); // No draft change was created
      await expect(page.getByRole('status', { name: 'Unsaved builder changes', exact: true })).toHaveCount(0); // No dirty-state message
      await leaveEditor(page); // Return to the list
    });

    test('filters execution logs and restores search and status defaults', async ({ page }) => { // Inspect a read-only log filter
      await openFirstRowMenu(page); // Open the first workflow menu
      await page.getByRole('menuitem', { name: 'Edit Stages', exact: true }).click(); // Enter the editor
      await page.getByRole('tab', { name: 'Execution Logs', exact: true }).click(); // Open run history
      const logs = page.getByRole('tabpanel', { name: 'Execution Logs', exact: true }); // Scope to the selected tab
      const status = logs.getByRole('combobox'); // Native execution status filter
      const search = logs.getByRole('textbox', { name: 'Search executions...', exact: true }); // Run-history search
      const statuses = ['All Status', 'Completed', 'Skipped', 'Ineligible', 'Cancelled', 'Running', 'Processing', 'Failed', 'Pending', 'Paused']; // Status labels from the archived editor capture
      await expect(status.getByRole('option', { includeHidden: true })).toHaveText(statuses); // Check the available statuses and their order
      await expect(status.getByRole('option', { selected: true, includeHidden: true })).toHaveText('All Status'); // Confirm the initial filter
      await status.selectOption({ label: 'Failed' }); // Filter the display without retrying any execution
      await expect(status.getByRole('option', { selected: true, includeHidden: true })).toHaveText('Failed'); // Verify the selected status
      const query = 'pw-no-execution-' + randomUUID(); // Avoid matching a real execution
      await search.fill(query); // Search for a generated value
      await expect(search).toHaveValue(query); // Confirm the search input
      await expect(logs.getByText('No failed workflow executions match your search criteria.', { exact: true })).toBeVisible();
      await search.clear(); // Restore the search
      await status.selectOption({ label: 'All Status' }); // Restore the initial filter
      await expect(search).toHaveValue(''); // Search is clear
      await expect(status.getByRole('option', { selected: true, includeHidden: true })).toHaveText('All Status'); // All statuses are shown again
      await leaveEditor(page); // Return to the list
    });

    test('keeps workflow settings stable when switching editor tabs', async ({ page }) => { // Check unchanged settings across navigation
      await openFirstRowMenu(page); // Open the first workflow menu
      await page.getByRole('menuitem', { name: 'Edit Stages', exact: true }).click(); // Enter the editor
      const settingsTab = page.getByRole('tab', { name: 'Settings', exact: true }); // Open the same Settings tab twice
      await settingsTab.click(); // Open Settings
      const settings = page.getByRole('tabpanel', { name: 'Settings', exact: true }); // Scope the controls
      const controls = [settings.getByRole('switch', { name: 'Allow re-entry', exact: true }), settings.getByRole('switch', { name: 'Stop on Response', exact: true })]; // Contact behavior switches
      const sender = [settings.getByRole('textbox', { name: 'From Name', exact: true }), settings.getByRole('textbox', { name: 'From Email', exact: true })]; // Sender fields
      const timezone = settings.getByRole('combobox', { name: 'Timezone', exact: true }); // Working-hours timezone
      const timezoneHint = 'Steps run during working hours in this timezone. Contact timezone falls back to account timezone, then UTC when unavailable. None disables these limits.'; // Help text from the archived settings capture
      await expect(settings.getByText(timezoneHint, { exact: true })).toBeVisible(); // Verify the timezone fallback is documented
      const states = await Promise.all(controls.map(control => control.isChecked())); // Read each current value
      const senderValues = await Promise.all(sender.map(field => field.inputValue())); // Read sender defaults without logging them
      const zone = (await timezone.innerText()).trim(); // Read the current timezone text
      await expect(settings.getByRole('button', { name: 'Save', exact: true })).toBeDisabled(); // No unsaved change
      await page.getByRole('tab', { name: 'Builder', exact: true }).click(); // Switch away
      await expect(page.getByRole('tabpanel', { name: 'Builder', exact: true })).toBeVisible(); // Builder opened
      await settingsTab.click(); // Return to Settings
      for (const [index, control] of controls.entries()) { // Check the contact settings
        await expect.poll(() => control.isChecked()).toBe(states[index]); // The switch value is unchanged
      }
      for (const [index, field] of sender.entries()) { // Check the sender fields
        await expect.poll(async () => (await field.inputValue()) === senderValues[index]).toBe(true); // Compare without printing sender data
      }
      await expect(timezone).toHaveText(zone); // The selected timezone is unchanged
      await expect(settings.getByRole('button', { name: 'Save', exact: true })).toBeDisabled(); // Navigation alone does not need saving
      await leaveEditor(page); // Return to the list
    });
  });
});
