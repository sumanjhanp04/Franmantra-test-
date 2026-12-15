// @ts-check
// ---------------------------------------------------------------------------
// MANUAL TEST GUIDE — Pipeline
// File: pipeline.spec.js   |   Page: /pipeline
// Run:  npm.cmd run test:pipeline -- --headed
//
// What this test does (repeat these steps by hand in UAT):
//   1. Opportunity tab: pipeline selector, search, Filters, Sort, Smart Lists.
//   2. Board/list toggle: the two icons at the top right of the Opportunity
//      panel switch between the Kanban board and the table.
//   3. Board empty state shows "No pipeline data available"; the list empty
//      state shows "No records found" / "There is nothing to display here yet."
//   4. Opportunity list columns: Opportunity Name, Contact, Stage, Opportunity
//      Value, Status (+ Tags and Actions).
//   5. View menu (Opportunity list): "Change layout" (List/Card) and "Show and
//      reorder columns" with a "Search fields..." box; unticking Tags hides the
//      Tags column - always tick it again afterwards.
//   6. Sort dialog: search fields, pick "Probability" (the dialog closes and the
//      toolbar button takes the sort name), Direction is Ascending by default.
//   7. Smart views: "Saved views" + "All Opportunities" (pressed). Changing the
//      pipeline in the selector reloads the board for that pipeline.
//   8. Switch to the Pipeline tab list; check columns Name, Description,
//      Published, Created At, Updated At.
//   9. The View menu can leave Pipeline/Trash in CARD layout, so the helpers
//      force the List layout before column checks.
//  10. Card layout: PIPELINE label, title, Published/Draft badge, "N stages",
//      "Unassigned", "Updated ... ago" and the "Open pipeline" affordance.
//  11. "Total N" badge matches the visible rows (single page).
//  12. Row selection: "1 of N rows selected." / select all "N of N rows
//      selected." (always untick afterwards), pagination "Page 1 of 1".
//  13. Rows per page opens 20/30/40/50.
//  14. Verify Name sorting in both directions when two or more rows exist.
//  15. Row menu only offers View and Edit - no destructive items.
//  16. "Open pipeline" on a card opens the read-only Pipeline Settings Details.
//  17. Add -> Create Pipeline (From Scratch): clear the draft name to check
//      aria-invalid without submitting; Publish Status is OFF; flow direction Left to right; display
//      colours; add stages and cancel; Close keeps the draft, Cancel discards it.
//  18. Add -> Pipeline Templates (Using Template): card + details panel, STAGES
//      equals the comma count of STAGE NAMES, search, "All tags", info text,
//      "Use template" is visible (never clicked).
//  19. Export dialog: 14 fields, "(N records total)", Select All counter,
//      Current Page vs All Records scope, footer text. Never click Export.
//  20. Trash tab has its own columns; restore icon per row; Card layout shows a
//      red "Deleted" badge plus Restore/Delete icons (never clicked).
//  21. Trash search, Trash export, Trash View menu, tab switching URLs.
//  22. General: breadcrumb, second-factor banner (dismissed with its X), active
//      sidebar link, direct ?mainTab=pipeline URL and browser Back.
//  23. Row checks: every row has a Published switch; Created At / Updated At
//      read like "Dec 15, 2026"; the Actions header and one Open menu button
//      per row; on a single page the Total badge equals the rows; the row
//      checkbox gives "1 of N rows selected." and "Select all" gives
//      "N of N rows selected." (untick afterwards).
//  24. Sort by Name: the Name header opens an Asc / Desc / Hide menu; choose
//      Asc then Desc and check the A-Z / Z-A order (Hide is never clicked).
//      Pagination footer: Rows per page 20, "Page 1 of 1", first/previous
//      disabled on a single page.
//  25. Row menu shows the "Actions" label plus View and Edit only - no Delete.
//  26. View details panel: title "Pipeline Settings Details" and "Review
//      pipeline configuration and stage details"; summary card with the
//      OPPORTUNITY tag, Published/Draft, name and description; six
//      Configuration & Status boxes (Type, Status, Forked, Flow Direction,
//      Stage Display, Stages); Access & Privacy ("Private Pipeline" /
//      "This pipeline is private and has not been shared."); Pipeline Stages
//      badge and rows equal to the Stages number; Activity Created At / Last
//      Updated with date and time; footer Close + Edit Pipeline and the X.
//  27. Edit Pipeline panel (from details or the row menu): title "Edit
//      Pipeline" and "Update pipeline details, stages, and configuration";
//      name pre-filled with a red required star; description pre-filled; Flow
//      Direction Left to right; Publish Status matches the row switch (never
//      toggled); three display colours with one selected; Stages heading,
//      "Add Pipeline Stages", plus icon and a stage row with drag handle,
//      colour swatch and pen/trash/pause icons (never clicked); clearing the
//      name marks it invalid (Update is never clicked); Cancel restores it.
//  28. Opportunity board: every stage column shows its name, amount, "N deals",
//      collapse/expand icon and add icon; "N deals" matches its cards and the
//      amount matches the sum of the card amounts. Empty stages show "No
//      opportunities here yet" with Add opportunity. Cards show drag handle,
//      title, edit pencil, contact, amount, %, close date and six action icons
//      (never dragged or opened). Board search matches a card title and junk
//      hides every card; clearing restores them. Collapse a stage then expand it.
//  29. Add opportunity inline form: Contact, Opportunity Name *, Email, Phone,
//      Expected Revenue, Close Date and Create/Cancel/Close. Clearing the name
//      marks it aria-invalid; closing the form creates no card.
//  30. Opportunity list details: Total badge, "0 of N rows selected." footer,
//      one/all row selection (untick afterwards), stage values also exist on the
//      board, record search + junk empty state, Name header Asc/Desc sort, and a
//      row menu with Actions, View and Edit only. The View menu search leaves
//      only the matching column; card layout switches the table to cards.
//  31. Opportunity filters: builder text, disabled Apply, Contains -> "Filters 1"
//      + Save view, junk filter empty state, then remove the filter (rows return,
//      Save view disappears). Save Smart List: title/subtitle, focused List name
//      (Save disabled until typed, 80-character cap), Selected pipelines chip +
//      Remove, pipeline dropdown, All pipelines helper, Filters summary, Sort
//      section and footer note; Cancel/Escape/X add no view tab. Opportunity
//      export: count fields dynamically, Select All counters, Selected/Current Page/All Records
//      scopes and footer text; fields reset on reopen; never click Export.
//  32. Refreshing the Opportunity tab shows a pipeline. Restore the original selection.
//
//  33. Start From Scratch, enter a unique name, description and three stages.
//      Cancel and reopen to verify the draft reset. On an existing board, use
//      the stage plus to draft a name and revenue. Cancel, reopen and verify
//      both fields reset and the stage card count is unchanged.
//  34. Cancel a named Smart List and reopen to verify its initial defaults.
//      Check the filter count and footer without saving the shared view.
//  35. Check opportunity and contact export fields, scroll to the last field,
//      check Selected (1) and the current page footer. Escape and reopen both
//      export dialogs to verify that field ticks are discarded.
//
// Safety: this suite only reads, types drafts into forms and cancels. The final
// Create / Update / Save / Delete / Export / Use template / Restore buttons are
// never clicked.
// ---------------------------------------------------------------------------
import { test, expect } from '@playwright/test'; // Playwright runner + assertions (test, expect)
import { randomUUID } from 'node:crypto'; // randomUUID builds unique fake values

const loginUrl = 'https://uat.franmantra.com/login'; // Login page URL
const homeUrl = 'https://uat.franmantra.com/'; // Home page URL
const pipelineUrl = `${homeUrl}pipeline`; // Pipeline page URL
const email = process.env.FRANMANTRA_EMAIL || ''; // Login email from .env
const password = process.env.FRANMANTRA_PASSWORD || ''; // Login password from .env

// Pipeline traces and videos can contain credentials and workspace data.
test.use({ trace: 'off', video: 'off', screenshot: 'off' }); // Disable recording of sensitive data

function pipelineListPanel(page) { // Helper: the Pipeline (list) tab panel
  return page.getByRole('tabpanel', { name: 'Pipeline', exact: true }); // Panel named "Pipeline"
}

function opportunityPanel(page) { // Helper: the Opportunity tab panel
  return page.getByRole('tabpanel', { name: 'Opportunity', exact: true }); // Panel named "Opportunity"
}

function trashPanel(page) { // Helper: the Trash tab panel
  return page.getByRole('tabpanel', { name: 'Trash', exact: true }); // Panel named "Trash"
}

function listRows(page) { // Helper: the pipeline list data rows
  return pipelineListPanel(page)
    .getByRole('row') // Rows inside the Pipeline panel
    .filter({ has: page.getByRole('button', { name: 'Open menu', exact: true }) }); // Keep rows that have a row menu
}

function opportunityLayoutTabs(page) { // Helper: the board/list icon tabs inside the Opportunity panel
  return opportunityPanel(page).getByRole('tablist').getByRole('tab'); // The inner tablist holds two icon tabs
}

async function ensureListLayout(panel) { // Helper: force a tab panel into the List layout
  const page = panel.page(); // The page that owns this panel
  if (await panel.getByRole('table').count()) return; // Already showing a table, nothing to do
  await panel.getByRole('button', { name: 'View', exact: true }).click(); // Open the View menu
  const listItem = page.getByRole('menuitemradio', { name: 'List', exact: true }); // The List layout option
  await expect(listItem).toBeVisible({ timeout: 20_000 }); // Wait for the menu to open
  if ((await listItem.getAttribute('aria-checked')) === 'true') { // If List is already checked...
    await page.keyboard.press('Escape'); // ...just close the menu again
  } else {
    await listItem.click(); // Otherwise pick the List layout
  }
  await expect(panel.getByRole('table')).toBeVisible({ timeout: 20_000 }); // Table is now on screen
}

async function ensureBoardLayout(page) { // Helper: put the Opportunity panel back in board layout
  const tabs = opportunityLayoutTabs(page); // The board/list icon tabs
  if ((await tabs.count()) === 0) return; // The panel is not on screen, nothing to restore
  const selected = await tabs.nth(0).getAttribute('aria-selected', { timeout: 10_000 }).catch(() => null); // Read the board icon state safely
  if (selected !== 'true') await tabs.nth(0).click(); // Pick the board icon when needed
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true', { timeout: 20_000 }); // Board layout is active
}

async function ensureOpportunityListLayout(page) { // Helper: put the Opportunity panel in list layout
  const tabs = opportunityLayoutTabs(page); // The board/list icon tabs
  if ((await tabs.count()) === 0) return; // Nothing to switch when the panel is closed
  if ((await tabs.nth(1).getAttribute('aria-selected')) !== 'true') await tabs.nth(1).click(); // Click the list icon only when needed
  await expect(opportunityPanel(page).getByPlaceholder('Search records...')).toBeEditable({ timeout: 20_000 }); // List toolbar is ready
}

async function readTotalBadge(panel) { // Helper: read the number inside the "Total" badge
  const label = panel.getByText('Total', { exact: true }).first(); // The badge label
  const text = await label.evaluate(el => (el.parentElement ? el.parentElement.innerText : '')); // Parent text is "Total\n2"
  const match = text.match(/\d+/); // First number in the badge
  return match ? Number(match[0]) : 0; // Return the number (0 when missing)
}

async function waitForListData(panel) { // Helper: wait until the list finishes loading
  await expect.poll(async () => { // Keep checking until...
    const rowMenus = await panel.getByRole('button', { name: 'Open menu', exact: true }).count(); // Loaded data rows
    const emptyHeading = await panel.getByText('No records found', { exact: true }).count(); // Empty-state heading
    return rowMenus + emptyHeading; // Either one means the list has rendered
  }, { timeout: 20_000 }).toBeGreaterThan(0); // Stop polling once something is on screen
}

async function openCreatePipeline(page) { // Helper: open Create Pipeline (From Scratch)
  await pipelineListPanel(page).getByRole('button', { name: 'Add', exact: true }).click(); // Open the Add menu
  await page.getByRole('menuitem', { name: 'From Scratch', exact: true }).click(); // Choose From Scratch
  const dialog = page.getByRole('dialog', { name: 'Create Pipeline', exact: true }); // The Create Pipeline dialog
  await expect(dialog).toBeVisible(); // Wait for the form
  return dialog; // Hand it back to the test
}

async function openTemplateLibrary(page) { // Helper: open the Pipeline Templates library
  await pipelineListPanel(page).getByRole('button', { name: 'Add', exact: true }).click(); // Open the Add menu
  await page.getByRole('menuitem', { name: 'Using Template', exact: true }).click(); // Choose Using Template
  const dialog = page.getByRole('dialog', { name: 'Pipeline Templates', exact: true }); // The template library dialog
  await expect(dialog).toBeVisible(); // Wait for the library
  return dialog; // Hand it back to the test
}

async function openExportDialog(panel) { // Helper: open the Export fields dialog for a panel
  await panel.getByRole('button', { name: 'Export', exact: true }).click(); // Click Export (this only opens the dialog)
  const dialog = panel.page().getByRole('dialog', { name: 'Select Fields to Export', exact: true }); // The export dialog
  await expect(dialog).toBeVisible(); // Wait for it
  return dialog; // Hand it back to the test
}

async function openPipelineList(page) { // Helper: switch to the Pipeline list tab and wait for it
  await page.getByRole('tab', { name: 'Pipeline', exact: true }).click(); // Click the Pipeline tab
  await expect(page).toHaveURL(/mainTab=pipeline/); // URL shows the pipeline list tab
  const panel = pipelineListPanel(page); // The Pipeline panel
  await expect(panel.getByRole('button', { name: 'Add', exact: true })).toBeVisible({ timeout: 20_000 }); // Add button visible
  await ensureListLayout(panel); // Card layout is remembered per user, so force the list
  await waitForListData(panel); // Wait until the rows (or the empty state) have rendered
}

async function openFirstRowMenu(page) { // Helper: open the first pipeline row menu
  await pipelineListPanel(page).getByRole('button', { name: 'Open menu', exact: true }).first().click(); // Click first Open menu
  await expect(page.getByRole('menu')).toBeVisible(); // Wait for the menu
}

async function openPipelineDetails(page) { // Helper: open the read-only details panel of the first row
  await openFirstRowMenu(page); // Open the first row menu
  await page.getByRole('menuitem', { name: 'View', exact: true }).click(); // Choose View
  const dialog = page.getByRole('dialog', { name: 'Pipeline Settings Details', exact: true }); // The details sheet
  await expect(dialog).toBeVisible({ timeout: 20_000 }); // Wait for the panel
  return dialog; // Hand it back to the test
}

async function openEditPipeline(page) { // Helper: open Edit Pipeline from the first row menu
  await openFirstRowMenu(page); // Open the first row menu
  await page.getByRole('menuitem', { name: 'Edit', exact: true }).click(); // Choose Edit
  const dialog = page.getByRole('dialog', { name: 'Edit Pipeline', exact: true }); // The edit panel
  await expect(dialog).toBeVisible({ timeout: 20_000 }); // Wait for the panel
  return dialog; // Hand it back to the test
}

async function selectOpportunityLayout(page, layout) { // Helper: switch the Opportunity panel to 'board' or 'list'
  const panel = opportunityPanel(page); // The Opportunity panel
  const tabs = opportunityLayoutTabs(page); // The two icon tabs
  const index = layout === 'list' ? 1 : 0; // The list icon is second, the grid icon first
  if ((await tabs.nth(index).getAttribute('aria-selected')) !== 'true') await tabs.nth(index).click(); // Click only when not already active
  await expect(tabs.nth(index)).toHaveAttribute('aria-selected', 'true', { timeout: 20_000 }); // The requested layout is active
  if (layout === 'list') { // List layout shows the records search box
    await expect(panel.getByPlaceholder('Search records...')).toBeEditable({ timeout: 20_000 }); // List toolbar is ready
    await ensureListLayout(panel); // Restore List if Card was remembered
    await waitForListData(panel); // Avoid reading a loading table
  } else { // Board layout shows the opportunity search box
    await expect(panel.getByPlaceholder('Search opportunities...')).toBeEditable({ timeout: 20_000 }); // Board toolbar is ready
  }
}

async function readSelectorNames(page) { // Helper: read the pipeline names from the selector
  const selector = opportunityPanel(page).getByRole('combobox').first(); // The pipeline selector
  await selector.click(); // Open the selector
  const listbox = page.getByRole('listbox');
  const options = listbox.getByRole('option');
  await expect(options.first()).toBeVisible({ timeout: 20_000 });
  const focusedListbox = listbox.and(page.locator(':focus-within'));
  await expect(focusedListbox).toBeVisible();
  const names = (await options.allInnerTexts()).map(name => name.trim()); // Collect the visible names
  await expect(async () => {
    if (await focusedListbox.isVisible()) await page.keyboard.press('Escape');
    await expect(listbox).toBeHidden({ timeout: 1_000 });
  }).toPass({ timeout: 5_000 });
  await expect(selector).toHaveAttribute('aria-expanded', 'false');
  return names; // Hand the names back
}

async function selectPipelineByName(page, name) { // Helper: choose a pipeline in the selector
  const selector = opportunityPanel(page).getByRole('combobox').first(); // The pipeline selector
  await selector.click(); // Open the selector
  const option = page.getByRole('listbox').last().getByRole('option', { name, exact: true }); // The named option
  await expect(page.getByRole('listbox').last().getByRole('option').first()).toBeVisible(); // Wait for options
  if ((await option.count()) === 0) { // The pipeline does not exist
    await page.keyboard.press('Escape'); // Close the selector
    return false; // Tell the caller it was not found
  }
  await option.click(); // Choose the pipeline
  await expect(option).toBeHidden(); // Wait until the selector closes
  await expect.poll(async () => (await selector.innerText()).trim(), { timeout: 20_000 }).toBe(name); // The selector shows the new name
  return true; // Selection succeeded
}

async function expectMatchingNames(cells, query) { // Wait for the table to finish filtering
  await expect.poll(async () => { // Report a boolean without exposing names
    const names = await cells.allInnerTexts(); // Read the current rows
    return names.length > 0 && names.every(name => name.toLowerCase().includes(query.toLowerCase())); // Match every result
  }, { timeout: 20_000 }).toBe(true); // Reject empty and stale results
}

async function findPipelineByRows(page, wantRows) { // Match actual table data, including a single row
  await selectOpportunityLayout(page, 'list'); // Use the opportunity table
  const panel = opportunityPanel(page); // Scope to Opportunity
  for (const name of await readSelectorNames(page)) { // Follow selector order
    if (!(await selectPipelineByName(page, name))) continue; // The option may have disappeared
    await waitForListData(panel); // Wait for rows or the empty state
    const hasRows = await panel.getByRole('button', { name: 'Open menu', exact: true }).first().isVisible(); // Ignore placeholder rows
    if (hasRows === wantRows) return name; // Keep the selected pipeline
  }
  return null; // No matching data
}

async function pickPipelineWithData(page) { // Return to the board for card checks
  const name = await findPipelineByRows(page, true); // Pick by list rows
  if (!name) return null; // No data available
  await selectOpportunityLayout(page, 'board'); // Show this pipeline on the board
  await expect(opportunityPanel(page).getByRole('button', { name: /^Drag / }).first()).toBeVisible({ timeout: 20_000 }); // Wait for a card
  return name; // Keep the selected name
}

async function pickEmptyPipeline(page) { // Find a pipeline without rows
  return findPipelineByRows(page, false); // Leave it in list layout
}

async function applyDraftFilter(page, value, operatorName = 'Does not contain') { // Helper: apply a preview-only filter
  await selectOpportunityLayout(page, 'list'); // Filters live on the list toolbar
  const panel = opportunityPanel(page); // The Opportunity panel
  await panel.getByRole('button', { name: 'Filters', exact: true }).click(); // Open the Filters popover
  const popover = page.getByRole('dialog').last(); // The popover dialog
  await expect(popover.getByText('No filters applied', { exact: true })).toBeVisible({ timeout: 20_000 }); // Start from a clean filter state
  await popover.getByRole('button', { name: 'Add your first filter', exact: true }).click(); // Add the first filter row
  await popover.getByRole('button', { name: 'Select field', exact: true }).click(); // Open the field picker
  await page.getByRole('dialog').last().getByRole('option', { name: 'Opportunity Name', exact: true }).click(); // Filter on Opportunity Name
  await popover.getByRole('combobox').nth(1).click(); // Open the operator list
  await page.getByRole('listbox').last().getByRole('option', { name: operatorName, exact: true }).click(); // Choose the operator
  await popover.locator('input[type="text"]').last().fill(value); // Type the filter value
  await popover.getByRole('button', { name: 'Apply Filter', exact: true }).click(); // Apply the preview filter
  await expect(panel.getByRole('button', { name: 'Filters 1', exact: true })).toBeVisible({ timeout: 20_000 }); // Badge shows one filter
  await expect(panel.getByRole('button', { name: 'Save view', exact: true })).toBeVisible({ timeout: 20_000 }); // Save view appears
}

async function removeDraftFilter(page) { // Helper: remove the preview filter if one is applied
  const panel = opportunityPanel(page); // The Opportunity panel
  const filtersButton = panel.getByRole('button', { name: /^Filters( \d+)?$/ }).first(); // The toolbar Filters button
  if ((await filtersButton.count()) === 0) return; // No toolbar, nothing to do
  if ((await filtersButton.innerText()).trim() === 'Filters') return; // No filter applied
  await filtersButton.click(); // Reopen the Filters popover
  const popover = page.getByRole('dialog').last(); // The popover dialog
  const remove = popover.getByRole('button', { name: 'Remove filter', exact: true }); // The red trash button
  await expect(remove.first()).toBeVisible({ timeout: 20_000 }); // Wait for the filter row
  await remove.first().click(); // Remove the filter (closes the popover)
  await expect(panel.getByRole('button', { name: 'Filters', exact: true })).toBeVisible({ timeout: 20_000 }); // Badge is gone
  await expect(panel.getByRole('button', { name: 'Save view', exact: true })).toHaveCount(0); // Save view is hidden again
}

async function openSaveSmartList(page) { // Helper: open the Save Smart List dialog
  await opportunityPanel(page).getByRole('button', { name: 'Save view', exact: true }).click(); // Click Save view (never the save button inside)
  const dialog = page.getByRole('dialog', { name: 'Save Smart List', exact: true }); // The dialog
  await expect(dialog).toBeVisible({ timeout: 20_000 }); // Wait for it
  return dialog; // Hand it back to the test
}

function opportunityStageColumns(page) { // Helper: the stage columns on the board
  return opportunityPanel(page).locator('div[class*="h-[72vh]"]'); // Each column is a 72vh card
}

test.describe('FranMantra Pipeline', () => { // Group all Pipeline checks
  test.setTimeout(90_000); // Allow up to 90 seconds per test

  test.beforeEach(async ({ page }) => { // Runs before every test: log in and open Pipeline
    if (!email || !password) { // If credentials are missing...
      throw new Error('Set FRANMANTRA_EMAIL and FRANMANTRA_PASSWORD in .env or the environment.'); // ...stop with a clear message
    }
    await page.goto(loginUrl); // 1) Open the login page
    await page.getByPlaceholder('eg. yourname@yourdomain.com').fill(email); // 2) Type the email
    await page.getByRole('button', { name: 'Proceed', exact: true }).click(); // 3) Advance to password step
    await page.locator('input[name="password"]').fill(password); // 4) Type the password
    await page.getByRole('button', { name: 'Sign in', exact: true }).click(); // 5) Sign in
    await expect(page).toHaveURL(homeUrl, { timeout: 20_000 }); // 6) Land on home
    await page.getByRole('navigation').getByRole('link', { name: 'Pipeline', exact: true }).click(); // 7) Open Pipeline from the nav
    await expect(page).toHaveURL(/\/pipeline/); // 8) Confirm the URL
    await expect(page.getByRole('tab', { name: 'Opportunity', exact: true })).toHaveAttribute('aria-selected', 'true', { timeout: 30_000 }); // 9) Opportunity tab selected
    await expect(page.getByRole('tab', { name: 'Pipeline', exact: true })).toBeVisible(); // 10) Pipeline tab visible
  });

  test.afterEach(async ({ page }) => { // Restore the active panel even after a failed assertion
    if (page.isClosed()) return; // The context is already gone
    const popups = page.getByRole('dialog').or(page.getByRole('menu')).or(page.getByRole('listbox')); // Visible overlays
    for (let attempt = 0; attempt < 4 && await popups.count(); attempt++) { // Dismiss nested menus before panels
      await page.keyboard.press('Escape'); // Never submit
    }
    const panel = opportunityPanel(page); // Active opportunity view
    for (const tab of [pipelineListPanel(page), trashPanel(page)]) { // Other tabs can remember Card
      if (await tab.isVisible()) await ensureListLayout(tab); // Restore List
    }
    if (!(await panel.isVisible())) return; // No opportunity changes to undo
    const close = panel.getByRole('button', { name: /^Close add opportunity for / }); // Unfinished inline draft
    if (await close.first().isVisible()) await close.first().click(); // Discard the draft
    await removeDraftFilter(page); // Remove the temporary preview
    if (await panel.getByPlaceholder('Search records...').isVisible()) { // Opportunity list mode
      await ensureListLayout(panel); // Undo Card
      const tags = panel.getByRole('columnheader', { name: 'Tags', exact: true }); // Check column visibility
      if (!(await tags.isVisible())) { // Restore Tags after interrupted checks
        await panel.getByRole('button', { name: 'View', exact: true }).click(); // Open column controls
        await page.getByRole('menu').getByRole('checkbox', { name: 'Tags', exact: true }).check(); // Show Tags
        await page.keyboard.press('Escape'); // Close View
        await expect(tags).toBeVisible(); // Verify restoration
      }
    }
    await ensureBoardLayout(page); // Return to the default layout
  });

  test('shows the Opportunity tab toolbar and smart list', async ({ page }) => { // Test: Opportunity toolbar
    const panel = opportunityPanel(page); // The Opportunity panel
    await expect(page.getByRole('tab', { name: 'Opportunity', exact: true })).toHaveAttribute('aria-selected', 'true'); // Opportunity selected
    await expect(panel.getByRole('combobox').first()).toBeVisible(); // Pipeline selector visible
    await expect(panel.getByPlaceholder('Search opportunities...')).toBeEditable(); // Search box editable
    await expect(panel.getByRole('button', { name: 'Filters', exact: true })).toBeVisible(); // Filters button visible
    await expect(panel.getByRole('button', { name: 'Sort', exact: true })).toBeVisible(); // Sort button visible
    await expect(panel.getByRole('region', { name: 'Opportunity Smart Lists', exact: true })).toBeVisible(); // Smart Lists region visible
    await expect(panel.getByRole('button', { name: 'All Opportunities', exact: true })).toHaveAttribute('aria-pressed', 'true'); // All Opportunities is pressed
  });

  test('opens the pipeline selector and lists the available pipelines', async ({ page }) => { // Test: pipeline dropdown
    await opportunityPanel(page).getByRole('combobox').first().click(); // Open the pipeline selector
    await expect(page.getByRole('listbox')).toBeVisible(); // The list opens
    await expect(page.getByRole('option').first()).toBeVisible(); // At least one pipeline option
    await page.keyboard.press('Escape'); // Close the list
    await expect(page.getByRole('listbox')).toBeHidden(); // List is hidden
  });

  test('opens the Filters dialog and adds a filter row', async ({ page }) => { // Test: Filters dialog
    await opportunityPanel(page).getByRole('button', { name: 'Filters', exact: true }).click(); // Click Filters
    const dialog = page.getByRole('dialog'); // The Filters dialog
    await expect(dialog.getByRole('heading', { name: 'No filters applied', exact: true })).toBeVisible(); // Empty state heading
    await dialog.getByRole('button', { name: 'Add your first filter', exact: true }).click(); // Add the first filter
    await expect(dialog.getByRole('heading', { name: 'Filters', exact: true })).toBeVisible(); // Filters heading appears
    await expect(dialog.getByText('Combine filters with:', { exact: true })).toBeVisible(); // Combine controls visible
    await expect(dialog.getByRole('button', { name: 'Select field', exact: true })).toBeVisible(); // Select field button visible
    await expect(dialog.getByRole('button', { name: 'Apply Filter', exact: true })).toBeDisabled(); // Apply disabled until configured
    await page.keyboard.press('Escape'); // Close the dialog
    await expect(dialog).toBeHidden(); // Dialog hidden
  });

  test('opens the Sort dialog with sortable fields', async ({ page }) => { // Test: Sort dialog
    const sortButton = opportunityPanel(page).getByRole('button', { name: 'Sort', exact: true }); // The Sort trigger
    await sortButton.click(); // Click Sort
    const dialog = page.getByRole('dialog').filter({ hasText: 'Sort opportunities' }); // The Sort dialog (ignore any other popover)
    await expect(dialog.getByText('Sort opportunities', { exact: true })).toBeVisible(); // Title text visible
    for (const field of ['Opportunity name', 'Opportunity value', 'Probability', 'Close date', 'Status', 'Created date', 'Updated date']) { // Expected fields
      await expect(dialog.getByRole('button', { name: field, exact: true })).toBeVisible(); // Each field button visible
    }
    await expect(dialog.getByText('Direction', { exact: true })).toBeVisible(); // Direction section visible
    await expect(dialog.getByRole('button', { name: 'Ascending', exact: true })).toBeDisabled(); // Ascending is the default (disabled)
    await page.keyboard.press('Escape'); // Close the dialog
    await expect(dialog).toBeHidden({ timeout: 15_000 }); // Dialog hidden
  });

  // Group A - Opportunity selector, board, inline draft and list (1-38)

  test('shows the smart view tabs with All Opportunities active', async ({ page }) => { // A10: smart views
    const panel = opportunityPanel(page); // The Opportunity panel
    await expect(panel.getByText('Saved views', { exact: true })).toBeVisible(); // Saved views label
    await expect(panel.getByRole('button', { name: 'All Opportunities', exact: true })).toBeVisible(); // All Opportunities tab
    await expect(panel.getByRole('button', { name: 'All Opportunities', exact: true })).toHaveAttribute('aria-pressed', 'true'); // It is the active view
    await expect(panel.getByRole('region', { name: 'Opportunity Smart Lists', exact: true })).toBeVisible(); // Smart list region
  });

  test('lists every pipeline in the selector with exactly one checked option', async ({ page }) => { // O1: selector options
    const names = await readSelectorNames(page); // Read every pipeline name
    expect(names.length).toBeGreaterThan(0); // At least one pipeline exists
    const selector = opportunityPanel(page).getByRole('combobox').first(); // The pipeline selector
    await selector.click(); // Reopen the selector
    const listbox = page.getByRole('listbox').last(); // The open dropdown
    await expect(listbox.getByRole('option').first()).toBeVisible({ timeout: 20_000 }); // Options are rendered
    await expect(listbox.locator('[role="option"][data-state="checked"]')).toHaveCount(1); // Exactly one is checked
    await page.keyboard.press('Escape'); // Close the selector
    await expect(listbox).toBeHidden(); // Dropdown is closed
  });

  test('switches the selector to another pipeline and back', async ({ page }) => { // O2: selector switching
    const selector = opportunityPanel(page).getByRole('combobox').first(); // The pipeline selector
    const before = (await selector.innerText()).trim(); // Current pipeline
    const names = await readSelectorNames(page); // Every pipeline name
    const others = names.filter(name => name !== before); // Pipelines other than the current one
    test.skip(others.length === 0, 'Only one pipeline exists, so there is nothing to switch to.'); // Skip when a single pipeline exists
    expect(await selectPipelineByName(page, others[0])).toBe(true); // Choose a different pipeline
    expect((await selector.innerText()).trim()).toBe(others[0]); // Selector shows the new name
    expect(await selectPipelineByName(page, before)).toBe(true); // Switch back to the original
    expect((await selector.innerText()).trim()).toBe(before); // Selector shows the original name again
  });

  test('changes the selected pipeline in the selector', async ({ page }) => { // A11: pipeline selector change
    const panel = opportunityPanel(page); // The Opportunity panel
    const selector = panel.getByRole('combobox').first(); // The pipeline selector
    const before = (await selector.innerText()).trim(); // Remember the current pipeline
    await selector.click(); // Open the selector
    const options = page.getByRole('listbox').last().getByRole('option'); // Options in the dropdown
    const optionCount = await options.count(); // How many pipelines exist?
    test.skip(optionCount < 2, 'Only one pipeline exists, so there is nothing to switch to.'); // Skip when a single pipeline exists
    await options.nth((await options.allInnerTexts()).findIndex(name => name.trim() !== before)).click(); // Pick a different pipeline
    await expect.poll(async () => (await selector.innerText()).trim(), { timeout: 20_000 }).not.toBe(before); // The selected value changed
    await selector.click(); // Reopen the selector
    await page.getByRole('listbox').last().getByRole('option', { name: before, exact: true }).click(); // Restore the original pipeline
    await expect.poll(async () => (await selector.innerText()).trim(), { timeout: 20_000 }).toBe(before); // Original pipeline is selected again
  });

  test('shows the same pipeline names in the selector and the Pipeline tab', async ({ page }) => { // O3: selector matches list
    const selectorNames = await readSelectorNames(page); // Names offered by the selector
    await openPipelineList(page); // Switch to the Pipeline tab list
    const tableNames = (await pipelineListPanel(page).locator('tbody tr td:nth-child(2)').allInnerTexts()).map(name => name.trim()).filter(Boolean); // Names in the list
    test.skip(tableNames.length === 0, 'The Pipeline tab list has no readable names.'); // Skip when the list cannot be read
    const sortNames = list => [...list].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase())); // Case-insensitive sort
    expect(sortNames(selectorNames)).toEqual(sortNames(tableNames)); // Both lists offer the same pipelines
  });

  test('shows the board empty state when the pipeline has no opportunities', async ({ page }) => { // A1: board empty state
    const panel = opportunityPanel(page); // The Opportunity panel
    await selectOpportunityLayout(page, 'board'); // Empty lists can still have stage columns
    const empty = panel.getByText('No pipeline data available', { exact: true }); // Board without stages
    const stage = panel.getByRole('button', { name: /^Add opportunity to / }).first(); // A populated board structure
    for (const name of await readSelectorNames(page)) { // Inspect every available board
      if (!(await selectPipelineByName(page, name))) continue; // Ignore removed options
      await expect(empty.or(stage).first()).toBeVisible({ timeout: 20_000 }); // Wait for a settled board
      if (await empty.isVisible()) break; // Found the empty state
    }
    test.skip(!(await empty.isVisible()), 'All available boards have stage columns.'); // No empty board available
    await expect(empty).toBeVisible(); // Confirm the empty message
  });

  test('switches the Opportunity panel between board and list layouts', async ({ page }) => { // A2: layout toggle
    const panel = opportunityPanel(page); // The Opportunity panel
    const tabs = opportunityLayoutTabs(page); // Board/list icon tabs
    await tabs.nth(0).click(); // Start from the board (grid) icon
    await expect(panel.getByPlaceholder('Search opportunities...')).toBeEditable(); // Board ready
    await tabs.nth(1).click(); // Click the list icon (top right)
    await expect(panel.getByPlaceholder('Search records...')).toBeEditable({ timeout: 20_000 }); // List search box appears
    await expect(panel.getByRole('button', { name: 'Filters', exact: true })).toBeVisible(); // Filters visible in the list toolbar
    await expect(panel.getByRole('button', { name: 'Sort', exact: true })).toBeVisible(); // Sort visible in the list toolbar
    await expect(panel.getByRole('button', { name: 'Export', exact: true })).toBeVisible(); // Export visible in the list toolbar
    await expect(panel.getByRole('button', { name: 'View', exact: true })).toBeVisible(); // View visible in the list toolbar
    await expect(panel.getByRole('table')).toBeVisible(); // The list table is rendered
    await tabs.nth(0).click(); // Click the grid icon again
    await expect(panel.getByRole('table')).toHaveCount(0, { timeout: 20_000 }); // The table is gone, board is back
    await ensureBoardLayout(page); // Leave the panel in its default board layout
  });

  test('shows the name, amount, deals and both icons on every stage column', async ({ page }) => { // O4: stage columns
    const picked = await pickPipelineWithData(page); // Choose a pipeline that has stages
    test.skip(!picked, 'No pipeline has opportunities, so there are no stage columns to check.'); // Skip without data
    const columns = opportunityStageColumns(page); // Every stage column
    const columnCount = await columns.count(); // How many stages exist?
    test.skip(columnCount === 0, 'This pipeline has no stages.'); // Skip when there are no stages
    for (let index = 0; index < columnCount; index++) { // For every stage column...
      const column = columns.nth(index); // ...the column itself
      await expect(column.locator('h3[title]')).toBeVisible(); // The stage name
      const headerRow = column.locator('div[class*="mt-1.5"]').first(); // The amount plus deals row
      await expect(headerRow.locator('span').filter({ hasText: /^\$[\d,]+$/ }).first()).toBeVisible(); // The money amount
      await expect(column.getByText(/^\d+ deals?$/)).toBeVisible(); // The deals text
      await expect(column.getByRole('button', { name: /^Collapse .* stage$/ })).toBeVisible(); // The collapse icon
      await expect(column.getByRole('button', { name: /^Add opportunity to / })).toBeVisible(); // The plus icon
    }
  });

  test('matches the deals count with the number of cards in each stage', async ({ page }) => { // O5: deals count
    const picked = await pickPipelineWithData(page); // Choose a pipeline with cards
    test.skip(!picked, 'No pipeline has opportunities, so there are no cards to count.'); // Skip without data
    const columns = opportunityStageColumns(page); // Every stage column
    const columnCount = await columns.count(); // How many stages exist?
    const rows = []; // Collected deals/cards pairs
    for (let index = 0; index < columnCount; index++) { // For every stage column...
      const column = columns.nth(index); // ...the column itself
      const dealsText = await column.getByText(/^\d+ deals?$/).innerText(); // Read its deals text
      const deals = Number(dealsText.match(/\d+/)[0]); // The number in "N deals"
      const cards = await column.locator('div.rounded-xl').count(); // Its opportunity cards
      rows.push({ deals, cards }); // Remember the pair
    }
    for (const row of rows) expect(row.cards).toBe(row.deals); // Every stage count matches its cards
  });

  test('shows the empty-stage message and the Add opportunity button', async ({ page }) => { // O6: empty stage
    const picked = await pickPipelineWithData(page); // Choose a pipeline with stages
    test.skip(!picked, 'No pipeline has opportunities, so there are no stages.'); // Skip without data
    const empty = opportunityPanel(page).getByText('No opportunities here yet', { exact: true }).first(); // The empty-stage message
    test.skip((await empty.count()) === 0, 'Every stage already has opportunities, so the empty message is not shown.'); // Skip without an empty stage
    const column = empty.locator('xpath=ancestor::div[contains(@class,"h-[72vh]")][1]'); // Its stage column
    await expect(empty).toBeVisible(); // The message is shown
    await expect(column.getByText('Add the first opportunity to start working this stage.', { exact: true })).toBeVisible(); // The helper text
    await expect(column.getByRole('button', { name: 'Add opportunity', exact: true })).toBeVisible(); // The Add opportunity button
  });

  test('shows every detail on the first opportunity card', async ({ page }) => { // O7: card content
    const picked = await pickPipelineWithData(page); // Choose a pipeline with cards
    test.skip(!picked, 'No pipeline has opportunities, so there is no card to inspect.'); // Skip without data
    const card = opportunityPanel(page).locator('div.rounded-xl').first(); // The first opportunity card
    const drag = card.locator('button[aria-roledescription="Task"]'); // The drag handle
    const title = (await drag.getAttribute('aria-label')).replace(/^Drag /, ''); // The card title
    await expect(drag).toBeVisible(); // Drag handle is visible (never dragged)
    await expect(card.getByRole('button', { name: title, exact: true })).toBeVisible(); // Title button
    await expect(card.getByRole('button', { name: `Edit ${title}`, exact: true })).toBeVisible(); // Pencil icon
    await expect(card.getByRole('button', { name: /@/ }).first()).toBeVisible(); // Contact line with e-mail
    await expect(card.getByText(/^\$[\d,]+$/).first()).toBeVisible(); // Amount
    await expect(card.getByText(/^\d+%$/).first()).toBeVisible(); // Probability percentage
    await expect(card.getByText(/^(No close date|[A-Z][a-z]{2} \d{1,2})$/).first()).toBeVisible(); // Close date text
    for (const action of ['Email contact', 'Call contact', 'Edit tags', 'Open notes', 'Schedule appointment', 'Delete opportunity']) { // The small action icons
      await expect(card.getByRole('button', { name: action, exact: true })).toBeVisible(); // Each one is visible (never clicked)
    }
  });

  test('matches each stage amount with the sum of its card amounts', async ({ page }) => { // O8: stage amount
    const picked = await pickPipelineWithData(page); // Choose a pipeline with cards
    test.skip(!picked, 'No pipeline has opportunities, so there are no amounts to add up.'); // Skip without data
    const columns = opportunityStageColumns(page); // Every stage column
    const columnCount = await columns.count(); // How many stages exist?
    const checks = []; // Collected amount/sum pairs
    for (let index = 0; index < columnCount; index++) { // For every stage column...
      const column = columns.nth(index); // ...the column itself
      const cards = column.locator('div.rounded-xl'); // Its opportunity cards
      const cardCount = await cards.count(); // How many cards are in this stage?
      if (cardCount === 0) continue; // Empty stages have nothing to add
      const headerText = await column.locator('div[class*="mt-1.5"]').first().innerText(); // Header text holds the amount
      const amount = Number(headerText.match(/\$([\d,]+)/)[1].replace(/,/g, '')); // Parse the stage amount
      const cardTexts = await cards.allInnerTexts(); // Every card text
      const sum = cardTexts.reduce((total, text) => { // Add up the card amounts
        const match = text.match(/\$([\d,]+)/); // First amount on the card
        return total + (match ? Number(match[1].replace(/,/g, '')) : 0); // Add it to the running total
      }, 0); // Start at zero
      checks.push({ amount, sum }); // Remember the pair
    }
    test.skip(checks.length === 0, 'Every stage is empty, so no stage amount can be verified.'); // Skip when all stages are empty
    for (const check of checks) expect(check.sum).toBe(check.amount); // The total matches the stage amount
  });

  test('types a draft opportunity name and closes the inline form without saving', async ({ page }) => { // O9: inline draft
    const picked = await pickPipelineWithData(page); // Choose a pipeline with stages
    test.skip(!picked, 'No pipeline has opportunities, so there are no stages.'); // Skip without data
    const empty = opportunityPanel(page).getByText('No opportunities here yet', { exact: true }).first(); // The empty-stage message
    test.skip((await empty.count()) === 0, 'Every stage already has opportunities, so there is no empty stage to add to.'); // Skip without an empty stage
    const stage = opportunityStageColumns(page).filter({ hasText: 'No opportunities here yet' }).first(); // Choose an empty stage
    const title = await stage.locator('h3[title]').getAttribute('title'); // Remember it before the message disappears
    const column = opportunityStageColumns(page).filter({ has: page.getByRole('heading', { name: title, exact: true }) }).first(); // Stable stage
    await column.getByRole('button', { name: 'Add opportunity', exact: true }).click(); // Open the inline form
    const panel = opportunityPanel(page); // The inline form renders at panel level
    await expect(panel.getByText('Contact', { exact: true }).first()).toBeVisible(); // Contact label
    await expect(panel.getByText('Opportunity Name *', { exact: true })).toBeVisible(); // Required name label
    await expect(panel.getByText('Expected Revenue', { exact: true })).toBeVisible(); // Expected Revenue label
    await expect(panel.getByPlaceholder('eg. 1200')).toBeVisible(); // Revenue placeholder
    await expect(panel.getByRole('button', { name: 'Select a Date', exact: true })).toBeVisible(); // Close Date control
    await panel.getByPlaceholder('eg. John Doe').fill('PW draft only'); // Type a draft name
    await expect(panel.getByRole('button', { name: 'Create', exact: true })).toBeVisible(); // Create is visible (never clicked)
    await panel.getByRole('button', { name: /^Close add opportunity for / }).first().click(); // Close the form
    await expect(panel.getByText('PW draft only', { exact: true })).toHaveCount(0); // No card was created
    await expect(column.getByText('No opportunities here yet', { exact: true })).toBeVisible(); // Stage is still empty
  });

  test('marks a cleared Opportunity Name invalid without saving', async ({ page }) => { // O10: required name
    const picked = await pickPipelineWithData(page); // Choose a pipeline with stages
    test.skip(!picked, 'No pipeline has opportunities, so there are no stages.'); // Skip without data
    const empty = opportunityPanel(page).getByText('No opportunities here yet', { exact: true }).first(); // The empty-stage message
    test.skip((await empty.count()) === 0, 'Every stage already has opportunities, so there is no empty stage to use.'); // Skip without an empty stage
    const stage = opportunityStageColumns(page).filter({ hasText: 'No opportunities here yet' }).first(); // Choose an empty stage
    const title = await stage.locator('h3[title]').getAttribute('title'); // Remember it before the message disappears
    const column = opportunityStageColumns(page).filter({ has: page.getByRole('heading', { name: title, exact: true }) }).first(); // Stable stage
    await column.getByRole('button', { name: 'Add opportunity', exact: true }).click(); // Open the inline form
    const panel = opportunityPanel(page); // The inline form renders at panel level
    const nameBox = panel.getByPlaceholder('eg. John Doe'); // The Opportunity Name box
    await nameBox.fill('PW required check'); // Type a temporary name
    await nameBox.fill(''); // Clear the required name
    await expect(nameBox).toHaveAttribute('aria-invalid', 'true'); // The field turns invalid
    await expect(panel.getByRole('button', { name: 'Create', exact: true })).toBeVisible(); // Create stays visible (never clicked)
    await panel.getByRole('button', { name: /^Close add opportunity for / }).first().click(); // Close the form
    await expect(panel.getByText('PW required check', { exact: true })).toHaveCount(0); // Nothing was created
  });

  test('collapses a stage and expands it again', async ({ page }) => { // O11: collapse stage
    const picked = await pickPipelineWithData(page); // Choose a pipeline with stages
    test.skip(!picked, 'No pipeline has opportunities, so there are no stages.'); // Skip without data
    const panel = opportunityPanel(page); // The Opportunity panel
    const collapse = panel.getByRole('button', { name: /^Collapse .* stage$/ }).first(); // The first collapse icon
    test.skip((await collapse.count()) === 0, 'No stage can be collapsed in this build.'); // Skip when there is no collapse control
    const stageName = (await collapse.getAttribute('aria-label')).replace(/^Collapse /, '').replace(/ stage$/, ''); // The stage name
    await collapse.click(); // Collapse the stage
    const expand = panel.getByRole('button', { name: `Expand ${stageName} stage`, exact: true }); // The control becomes Expand
    await expect(expand).toBeVisible({ timeout: 20_000 }); // Stage is collapsed
    await expand.click(); // Expand it again
    await expect(panel.getByRole('button', { name: `Collapse ${stageName} stage`, exact: true })).toBeVisible({ timeout: 20_000 }); // Stage is restored
  });

  test('searches the board by card title and shows no cards for junk', async ({ page }) => { // O12: board search
    const picked = await pickPipelineWithData(page); // Choose a pipeline with cards
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to search.'); // Skip without data
    const panel = opportunityPanel(page); // The Opportunity panel
    const drag = panel.getByRole('button', { name: /^Drag / }).first(); // The first card drag handle
    const title = (await drag.getAttribute('aria-label')).replace(/^Drag /, ''); // The card title
    const search = panel.getByPlaceholder('Search opportunities...'); // The board search box
    await search.fill(title); // Search for the card title
    await expect(panel.getByRole('button', { name: `Drag ${title}`, exact: true })).toBeVisible({ timeout: 20_000 }); // The card stays visible
    await search.fill(`pw-no-match-${randomUUID()}`); // Search for junk
    await expect(panel.getByRole('button', { name: /^Drag / })).toHaveCount(0, { timeout: 20_000 }); // No cards are visible
    await search.clear(); // Clear the search
    await expect.poll(async () => panel.getByRole('button', { name: /^Drag / }).count(), { timeout: 20_000 }).toBeGreaterThan(0); // Cards return
  });

  test('shows the Opportunity list toolbar and its Total badge', async ({ page }) => { // P13: list toolbar
    test.skip(!(await findPipelineByRows(page, true)), 'No opportunity rows for the Total badge.'); // Use a populated pipeline
    await selectOpportunityLayout(page, 'list'); // Force the list layout
    const panel = opportunityPanel(page); // The Opportunity panel
    await expect(panel.getByPlaceholder('Search records...')).toBeEditable(); // Records search box
    for (const name of ['Filters', 'Sort', 'Export', 'View']) { // Toolbar buttons
      await expect(panel.getByRole('button', { name, exact: true })).toBeVisible(); // Each button is visible
    }
    await expect(panel.getByText('Total', { exact: true })).toBeVisible(); // Total badge visible
  });

  test('shows every Opportunity list column and a select-all checkbox', async ({ page }) => { // P14: list columns
    await selectOpportunityLayout(page, 'list'); // Force the list layout
    const panel = opportunityPanel(page); // The Opportunity panel
    for (const name of ['Opportunity Name', 'Contact', 'Stage', 'Opportunity Value', 'Status', 'Tags', 'Actions']) { // Expected columns
      await expect(panel.getByRole('columnheader', { name, exact: true })).toBeVisible(); // Each header is visible
    }
    await expect(panel.getByRole('checkbox', { name: 'Select all', exact: true })).toBeVisible(); // Header select-all checkbox
  });

  test('shows the Opportunity list column headers', async ({ page }) => { // A3: list columns
    const panel = opportunityPanel(page); // The Opportunity panel
    await ensureOpportunityListLayout(page); // Force the list layout
    for (const name of ['Opportunity Name', 'Contact', 'Stage', 'Opportunity Value', 'Status']) { // Expected columns
      await expect(panel.getByRole('columnheader', { name, exact: true })).toBeVisible(); // Each header is visible
    }
    await ensureBoardLayout(page); // Leave the panel in its default board layout
  });

  test('shows the name, contact, stage, value, status, tags and menu on a row', async ({ page }) => { // P15: row content
    const picked = await pickPipelineWithData(page); // Choose a pipeline with rows
    test.skip(!picked, 'No pipeline has opportunities, so there is no row to inspect.'); // Skip without data
    await selectOpportunityLayout(page, 'list'); // Force the list layout
    const row = opportunityPanel(page).locator('tbody tr').first(); // The first data row
    const nameCell = row.locator('td[data-column-id="Name"]'); // The name cell
    expect((await nameCell.innerText()).trim().length).toBeGreaterThan(0); // A name is shown
    await expect(nameCell.getByRole('button').first()).toBeVisible(); // The name is a button
    const contactCell = row.locator('td[data-column-id="contact"]'); // The contact cell
    await expect(contactCell.locator('img').first()).toBeVisible(); // Contact avatar
    await expect(contactCell).not.toBeEmpty(); // Contact name is shown
    await expect(row.locator('td[data-column-id="Stage"]')).not.toBeEmpty(); // Stage is shown
    await expect(row.locator('td[data-column-id="Opportunity Value"]')).toContainText(/\$\s?[\d,]+/); // Value starts with $
    await expect(row.locator('td[data-column-id="Status"]')).not.toBeEmpty(); // Status chip is shown
    await expect(row.locator('td[data-column-id="Tags"]')).not.toBeEmpty(); // Tags cell is shown
    await expect(row.getByRole('button', { name: 'Open menu', exact: true })).toBeVisible(); // The Actions menu button
  });

  test('matches the Total badge with the visible Opportunity rows', async ({ page }) => { // P16: Total badge
    test.skip(!(await findPipelineByRows(page, true)), 'No opportunity rows for the Total badge.'); // Use a populated pipeline
    await selectOpportunityLayout(page, 'list'); // Force the list layout
    const panel = opportunityPanel(page); // The Opportunity panel
    const total = await readTotalBadge(panel); // Read the badge number
    test.skip(total > 20, 'More than one page of opportunities, so the badge cannot equal the visible rows.'); // Skip when paging is needed
    const rows = await panel.locator('tbody tr td[data-column-id="Name"]').count(); // Visible data rows
    expect(rows).toBe(total); // Single page, so rows equal the badge
  });

  test('shows the row counter and single-page footer', async ({ page }) => { // P17: list footer
    test.skip(!(await findPipelineByRows(page, true)), 'No opportunity rows for the Total badge.'); // Use a populated pipeline
    await selectOpportunityLayout(page, 'list'); // Force the list layout
    const panel = opportunityPanel(page); // The Opportunity panel
    const total = await readTotalBadge(panel); // Number of records
    test.skip(total > 20, 'More than one page of opportunities, so the single-page footer checks do not apply.'); // Skip when paging is needed
    await expect(panel.getByText(new RegExp(`^0 of ${total} rows? selected\\.$`))).toBeVisible(); // Nobody is selected
    await expect(panel.getByRole('combobox', { name: 'Rows per page', exact: true })).toContainText('20'); // Rows per page 20
    await expect(panel.getByText('Page 1 of 1', { exact: true })).toBeVisible(); // Only one page
    await expect(panel.getByRole('button', { name: 'Go to first page', exact: true })).toBeDisabled(); // First page disabled
    await expect(panel.getByRole('button', { name: 'Go to previous page', exact: true })).toBeDisabled(); // Previous page disabled
  });

  test('selects one Opportunity row and updates the footer counter', async ({ page }) => { // P18: row selection
    const picked = await pickPipelineWithData(page); // Choose a pipeline with rows
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to select.'); // Skip without data
    await selectOpportunityLayout(page, 'list'); // Force the list layout
    const panel = opportunityPanel(page); // The Opportunity panel
    const total = await readTotalBadge(panel); // Number of records
    const checkbox = panel.getByRole('checkbox', { name: 'Select row', exact: true }).first(); // First row checkbox
    await checkbox.check(); // Tick the row
    await expect(panel.getByText(new RegExp(`^1 of ${total} rows? selected\\.$`))).toBeVisible(); // Footer shows one selected
    await checkbox.uncheck(); // Untick the row
    await expect(panel.getByText(new RegExp(`^0 of ${total} rows? selected\\.$`))).toBeVisible(); // Footer shows none selected
  });

  test('selects all Opportunity rows with the header checkbox', async ({ page }) => { // P19: select all
    const picked = await pickPipelineWithData(page); // Choose a pipeline with rows
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to select.'); // Skip without data
    await selectOpportunityLayout(page, 'list'); // Force the list layout
    const panel = opportunityPanel(page); // The Opportunity panel
    const total = await readTotalBadge(panel); // Number of records
    const selectAll = panel.getByRole('checkbox', { name: 'Select all', exact: true }); // Header checkbox
    await selectAll.check(); // Tick every row
    await expect(panel.getByText(new RegExp(`^${total} of ${total} rows? selected\\.$`))).toBeVisible(); // Footer shows all selected
    await selectAll.uncheck(); // Untick so the next run starts clean
    await expect(panel.getByText(new RegExp(`^0 of ${total} rows? selected\\.$`))).toBeVisible(); // Footer shows none selected
  });

  test('shows only stage names that exist on the board of the same pipeline', async ({ page }) => { // P20: list vs board stages
    const picked = await pickPipelineWithData(page); // Choose a pipeline with cards
    test.skip(!picked, 'No pipeline has opportunities, so there are no stages to compare.'); // Skip without data
    const boardStages = await opportunityPanel(page).locator('h3[title]').evaluateAll(headings => headings.map(heading => heading.getAttribute('title'))); // Stage names on the board
    await selectOpportunityLayout(page, 'list'); // Switch to the list
    const listStages = (await opportunityPanel(page).locator('tbody tr td[data-column-id="Stage"]').allInnerTexts()).map(stage => stage.trim()).filter(Boolean); // Stage values in the list
    test.skip(listStages.length === 0, 'The list has no rows, so no stage can be compared.'); // Skip without rows
    for (const stage of listStages) expect(boardStages).toContain(stage); // Every list stage exists on the board
  });

  test('searches the Opportunity list and shows the empty state for junk', async ({ page }) => { // P21: list search
    const picked = await pickPipelineWithData(page); // Choose a pipeline with rows
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to search.'); // Skip without data
    await selectOpportunityLayout(page, 'list'); // Force the list layout
    const panel = opportunityPanel(page); // The Opportunity panel
    const nameCells = panel.locator('tbody tr td[data-column-id="Name"]'); // Name cells
    const firstName = (await nameCells.first().innerText()).trim(); // First row name
    const search = panel.getByPlaceholder('Search records...'); // The list search box
    await search.fill(firstName); // Search for the first row name
    await expectMatchingNames(nameCells, firstName); // Wait for debounced search results
    await search.fill(`pw-no-match-${randomUUID()}`); // Search for junk
    await expect(panel.getByText('No records found', { exact: true })).toBeVisible({ timeout: 20_000 }); // Empty heading
    await expect(panel.getByText('There is nothing to display here yet.', { exact: true })).toBeVisible(); // Empty helper text
    await search.clear(); // Clear the search
    await expect.poll(async () => nameCells.count(), { timeout: 20_000 }).toBeGreaterThan(0); // Rows return
  });

  test('sorts the Opportunity list by the name header in both directions', async ({ page }) => { // P22: list sort
    const picked = await pickPipelineWithData(page); // Choose a pipeline with rows
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to sort.'); // Skip without data
    await selectOpportunityLayout(page, 'list'); // Force the list layout
    const panel = opportunityPanel(page); // The Opportunity panel
    const nameCells = panel.locator('tbody tr td[data-column-id="Name"]'); // Name cells
    const before = (await nameCells.allInnerTexts()).map(name => name.trim()); // Order before sorting
    test.skip(before.length < 2, 'Need at least two opportunities to compare the sort order.'); // Skip with a single row
    const header = panel.getByRole('columnheader', { name: 'Opportunity Name', exact: true }).getByRole('button').first(); // The name header menu button
    const sortBy = async direction => { // Pick Asc or Desc from the header menu
      await header.click(); // Open the header menu
      await page.getByRole('menuitem', { name: direction, exact: true }).click(); // Choose the direction (never Hide)
      await expect(nameCells).toHaveCount(before.length, { timeout: 20_000 }); // Wait for the rows to settle
      return (await nameCells.allInnerTexts()).map(name => name.trim()); // Return the new order
    };
    const ascending = await sortBy('Asc'); // Sort A to Z
    expect(ascending).toEqual([...before].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))); // Names are A to Z
    const descending = await sortBy('Desc'); // Sort Z to A
    expect(descending).toEqual([...before].sort((a, b) => b.toLowerCase().localeCompare(a.toLowerCase()))); // Names are Z to A
    await sortBy('Asc'); // Restore ascending order
  });

  test('opens the Opportunity row Actions menu without choosing an item', async ({ page }) => { // P23: row menu
    const picked = await pickPipelineWithData(page); // Choose a pipeline with rows
    test.skip(!picked, 'No pipeline has opportunities, so there is no row menu.'); // Skip without data
    await selectOpportunityLayout(page, 'list'); // Force the list layout
    const panel = opportunityPanel(page); // The Opportunity panel
    await panel.getByRole('button', { name: 'Open menu', exact: true }).first().click(); // Open the first row menu
    const menu = page.getByRole('menu').last(); // The open menu
    await expect(menu).toBeVisible({ timeout: 20_000 }); // Menu is open
    await expect(menu.getByText('Actions', { exact: true })).toBeVisible(); // The Actions label
    await expect(menu.getByRole('menuitem', { name: 'View', exact: true })).toBeVisible(); // View item
    await expect(menu.getByRole('menuitem', { name: 'Edit', exact: true })).toBeVisible(); // Edit item
    await page.keyboard.press('Escape'); // Close the menu without choosing anything
    await expect(menu).toBeHidden(); // Menu is closed
  });

  test('shows the empty list state for a pipeline without opportunities', async ({ page }) => { // P24: empty pipeline list
    const empty = await pickEmptyPipeline(page); // Choose a pipeline with no opportunities
    test.skip(!empty, 'Every pipeline has opportunities, so the empty list state cannot be shown.'); // Skip when every pipeline has rows
    const panel = opportunityPanel(page); // The Opportunity panel
    await expect(panel.getByText('No records found', { exact: true })).toBeVisible(); // Empty heading
    await expect(panel.getByText('There is nothing to display here yet.', { exact: true })).toBeVisible(); // Empty helper text
    for (const name of ['Opportunity Name', 'Contact', 'Stage', 'Opportunity Value', 'Status', 'Tags', 'Actions']) { // Columns stay visible
      await expect(panel.getByRole('columnheader', { name, exact: true })).toBeVisible(); // Each header is still there
    }
  });

  test('shows the Opportunity list empty state', async ({ page }) => { // A4: empty list state
    const panel = opportunityPanel(page); // The Opportunity panel
    test.skip(!(await pickEmptyPipeline(page)), 'Every pipeline has opportunities.'); // Find an empty list
    const heading = panel.getByRole('heading', { name: 'No records found', exact: true }); // The empty heading
    await expect(heading).toBeVisible(); // Empty heading on screen
    await expect(panel.getByText('There is nothing to display here yet.', { exact: true })).toBeVisible(); // Empty helper text
  });

  test('shows the complete Filters builder with Apply disabled', async ({ page }) => { // P25: filters builder
    await selectOpportunityLayout(page, 'list'); // Filters live on the list toolbar
    const panel = opportunityPanel(page); // The Opportunity panel
    await panel.getByRole('button', { name: 'Filters', exact: true }).click(); // Open the Filters popover
    const popover = page.getByRole('dialog').last(); // The popover dialog
    await popover.getByRole('button', { name: 'Add your first filter', exact: true }).click(); // Add the first filter row
    await expect(popover.getByRole('heading', { name: 'Filters', exact: true })).toBeVisible(); // Builder title
    await expect(popover.getByText('Combine filters with:', { exact: true })).toBeVisible(); // Combine label
    await expect(popover.getByText('AND', { exact: true })).toBeVisible(); // Default AND
    await expect(popover.getByRole('button', { name: 'Select field', exact: true })).toBeVisible(); // Field picker
    const operator = popover.getByRole('combobox').nth(1); // Operator picker
    await expect(operator).toBeVisible(); // Operator visible
    await expect(operator).toBeDisabled(); // Disabled until a field is chosen
    await expect(popover.locator('input[type="text"]').last()).toBeEditable(); // Value box
    await expect(popover.getByRole('button', { name: 'Remove filter', exact: true })).toBeVisible(); // Red trash button
    await expect(popover.getByRole('button', { name: 'Add Filter', exact: true })).toBeVisible(); // Add Filter button
    await expect(popover.getByRole('button', { name: 'Apply Filter', exact: true })).toBeDisabled(); // Apply disabled without a field
    await page.keyboard.press('Escape'); // Close without applying
    await expect(popover).toBeHidden(); // Popover closed
  });

  test('applies a Contains filter and shows a badge without saving the view', async ({ page }) => { // P26: draft filter
    const picked = await pickPipelineWithData(page); // Choose a pipeline with rows
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to filter.'); // Skip without data
    await selectOpportunityLayout(page, 'list'); // Force the list layout
    const panel = opportunityPanel(page); // The Opportunity panel
    const firstName = (await panel.locator('tbody tr td[data-column-id="Name"]').first().innerText()).trim(); // First row name
    await applyDraftFilter(page, firstName, 'Contains'); // Apply a preview filter
    await expect(panel.getByRole('button', { name: 'Filters 1', exact: true })).toBeVisible(); // Badge shows one filter
    await expect(panel.getByRole('button', { name: 'Save view', exact: true })).toBeVisible(); // Save view appears (never clicked)
    await expectMatchingNames(panel.locator('tbody tr td[data-column-id="Name"]'), firstName); // Wait for the filter preview
    await removeDraftFilter(page); // Remove the preview filter
  });

  test('removes the preview filter and restores every row', async ({ page }) => { // P27: remove filter
    const picked = await pickPipelineWithData(page); // Choose a pipeline with rows
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to filter.'); // Skip without data
    await selectOpportunityLayout(page, 'list'); // Force the list layout
    const panel = opportunityPanel(page); // The Opportunity panel
    await applyDraftFilter(page, `pw-draft-filter-${randomUUID()}`); // "Does not contain" keeps every row
    await expect(panel.getByRole('button', { name: 'Filters 1', exact: true })).toBeVisible(); // Badge shows one filter
    await removeDraftFilter(page); // Remove the filter row
    await expect(panel.getByRole('button', { name: 'Filters', exact: true })).toBeVisible(); // Badge is gone
    await expect(panel.getByRole('button', { name: 'Save view', exact: true })).toHaveCount(0); // Save view is hidden
    await expect.poll(async () => panel.locator('tbody tr td[data-column-id="Name"]').count(), { timeout: 20_000 }).toBeGreaterThan(0); // Rows are back
  });

  test('shows the empty state for a junk filter and removes it', async ({ page }) => { // P28: junk filter
    const picked = await pickPipelineWithData(page); // Choose a pipeline with rows
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to filter.'); // Skip without data
    await selectOpportunityLayout(page, 'list'); // Force the list layout
    const panel = opportunityPanel(page); // The Opportunity panel
    await applyDraftFilter(page, `pw-no-match-${randomUUID()}`, 'Contains'); // Filter for a value that cannot exist
    await expect(panel.getByText('No records found', { exact: true })).toBeVisible({ timeout: 20_000 }); // Empty heading
    await removeDraftFilter(page); // Remove the junk filter
    await expect(panel.getByRole('button', { name: 'Filters', exact: true })).toBeVisible(); // Badge is gone
  });

  test('lists the layout options and column checkboxes in the Opportunity View menu', async ({ page }) => { // P29: view menu
    await selectOpportunityLayout(page, 'list'); // Force the list layout
    const panel = opportunityPanel(page); // The Opportunity panel
    await panel.getByRole('button', { name: 'View', exact: true }).click(); // Open the View menu
    const menu = page.getByRole('menu').last(); // The View menu
    await expect(menu.getByText('Change layout', { exact: true })).toBeVisible(); // Layout heading
    await expect(menu.getByRole('menuitemradio', { name: 'List', exact: true })).toHaveAttribute('aria-checked', 'true'); // List is selected
    await expect(menu.getByRole('menuitemradio', { name: 'Card', exact: true })).toBeVisible(); // Card is offered
    await expect(menu.getByText('Show and reorder columns', { exact: true })).toBeVisible(); // Columns heading
    await expect(menu.getByPlaceholder('Search fields...')).toBeEditable(); // Column search box
    for (const column of ['Name', 'Contact', 'Stage', 'Opportunity Value', 'Status', 'Tags']) { // Offered columns
      await expect(menu.getByRole('checkbox', { name: column, exact: true })).toBeVisible(); // Each checkbox is visible
    }
    await page.keyboard.press('Escape'); // Close the menu
    await expect(menu).toBeHidden(); // Menu closed
  });

  test('shows Change layout and the column list in the Opportunity View menu', async ({ page }) => { // A5: View menu
    const panel = opportunityPanel(page); // The Opportunity panel
    await ensureOpportunityListLayout(page); // Force the list layout
    await panel.getByRole('button', { name: 'View', exact: true }).click(); // Open the View menu
    const menu = page.getByRole('menu').last(); // The View menu popover
    await expect(menu.getByText('Change layout', { exact: true })).toBeVisible(); // "Change layout" heading
    await expect(menu.getByRole('menuitemradio', { name: 'List', exact: true })).toBeVisible(); // List option
    await expect(menu.getByRole('menuitemradio', { name: 'Card', exact: true })).toBeVisible(); // Card option
    await expect(menu.getByText('Show and reorder columns', { exact: true })).toBeVisible(); // Columns heading
    await expect(menu.getByPlaceholder('Search fields...')).toBeEditable(); // Column search box editable
    for (const column of ['Name', 'Contact', 'Stage', 'Opportunity Value', 'Status', 'Tags']) { // Columns offered by the menu
      await expect(menu.getByRole('checkbox', { name: column, exact: true })).toBeVisible(); // Each checkbox visible
    }
    await page.keyboard.press('Escape'); // Close the menu
    await expect(menu).toBeHidden(); // Menu hidden
    await ensureBoardLayout(page); // Leave the panel in its default board layout
  });

  test('toggles the Opportunity Tags column from the View menu', async ({ page }) => { // P30: hide/show column
    await selectOpportunityLayout(page, 'list'); // Force the list layout
    const panel = opportunityPanel(page); // The Opportunity panel
    const tagsHeader = panel.getByRole('columnheader', { name: 'Tags', exact: true }); // The Tags header
    const viewButton = panel.getByRole('button', { name: 'View', exact: true }); // The View button
    await viewButton.click(); // Open the View menu
    await page.getByRole('menu').last().getByRole('checkbox', { name: 'Tags', exact: true }).click(); // Untick Tags
    await page.keyboard.press('Escape'); // Close the menu
    await expect(tagsHeader).toBeHidden({ timeout: 20_000 }); // Tags column disappears
    await viewButton.click(); // Reopen the View menu
    await page.getByRole('menu').last().getByRole('checkbox', { name: 'Tags', exact: true }).click(); // Tick Tags again
    await page.keyboard.press('Escape'); // Close the menu
    await expect(tagsHeader).toBeVisible({ timeout: 20_000 }); // Tags column is back
  });

  test('hides and restores the Opportunity Tags column', async ({ page }) => { // A6: column hide/show
    const panel = opportunityPanel(page); // The Opportunity panel
    await ensureOpportunityListLayout(page); // Force the list layout
    const viewButton = panel.getByRole('button', { name: 'View', exact: true }); // The View button
    const tagsHeader = panel.getByRole('columnheader', { name: 'Tags', exact: true }); // The Tags column header
    await viewButton.click(); // Open the View menu
    await page.getByRole('menu').last().getByRole('checkbox', { name: 'Tags', exact: true }).click(); // Untick Tags
    await page.keyboard.press('Escape'); // Close the menu
    await expect(tagsHeader).toBeHidden({ timeout: 20_000 }); // Tags column disappears
    await viewButton.click(); // Reopen the View menu
    await page.getByRole('menu').last().getByRole('checkbox', { name: 'Tags', exact: true }).click(); // Tick Tags again
    await page.keyboard.press('Escape'); // Close the menu
    await expect(tagsHeader).toBeVisible({ timeout: 20_000 }); // Tags column is back (next run starts clean)
    await ensureBoardLayout(page); // Leave the panel in its default board layout
  });

  test('filters the View column list with the field search', async ({ page }) => { // P31: column field search
    await selectOpportunityLayout(page, 'list'); // Force the list layout
    const panel = opportunityPanel(page); // The Opportunity panel
    await panel.getByRole('button', { name: 'View', exact: true }).click(); // Open the View menu
    const menu = page.getByRole('menu').last(); // The View menu
    const search = menu.getByPlaceholder('Search fields...'); // Column search box
    await search.fill('Stage'); // Search for the Stage column
    await expect(menu.getByRole('checkbox', { name: 'Stage', exact: true })).toBeVisible(); // Stage remains
    await expect(menu.getByRole('checkbox', { name: 'Name', exact: true })).toHaveCount(0); // Others are filtered out
    await search.clear(); // Clear the search
    await expect(menu.getByRole('checkbox', { name: 'Name', exact: true })).toBeVisible(); // All columns return
    await page.keyboard.press('Escape'); // Close the menu
    await expect(menu).toBeHidden(); // Menu closed
  });

  test('filters the Opportunity column list with the field search', async ({ page }) => { // A7: column search
    const panel = opportunityPanel(page); // The Opportunity panel
    await ensureOpportunityListLayout(page); // Force the list layout
    await panel.getByRole('button', { name: 'View', exact: true }).click(); // Open the View menu
    const menu = page.getByRole('menu').last(); // The View menu popover
    const search = menu.getByPlaceholder('Search fields...'); // Column search box
    await search.fill('Stage'); // Search for the Stage column
    await expect(menu.getByRole('checkbox', { name: 'Stage', exact: true })).toBeVisible(); // Stage checkbox remains
    await expect(menu.getByRole('checkbox', { name: 'Name', exact: true })).toHaveCount(0); // Other columns are filtered out
    await search.clear(); // Clear the search
    await expect(menu.getByRole('checkbox', { name: 'Name', exact: true })).toBeVisible(); // All columns return
    await page.keyboard.press('Escape'); // Close the menu
    await ensureBoardLayout(page); // Leave the panel in its default board layout
  });

  test('switches the Opportunity list to Card layout and back', async ({ page }) => { // P32: card layout
    const picked = await pickPipelineWithData(page); // Choose a pipeline with rows
    test.skip(!picked, 'No pipeline has opportunities, so there are no cards to show.'); // Skip without data
    await selectOpportunityLayout(page, 'list'); // Force the list layout
    const panel = opportunityPanel(page); // The Opportunity panel
    const names = await panel.locator('td[data-column-id="Name"]').allInnerTexts(); // Remember the list order
    expect(names.length).toBeGreaterThan(0); // A real comparison requires rows
    await panel.getByRole('button', { name: 'View', exact: true }).click(); // Open the View menu
    await page.getByRole('menuitemradio', { name: 'Card', exact: true }).click(); // Choose Card layout
    await expect(panel.getByRole('table')).toHaveCount(0, { timeout: 20_000 }); // The table is replaced by cards
    const cards = panel.getByRole('article'); // Record cards replace the table
    await expect(cards).toHaveCount(names.length); // One card per visible row
    await expect(cards.getByText(/^Opportunity$/i)).toHaveCount(names.length); // CSS displays the labels in capitals
    await expect.poll(async () => { // Keep opportunity names out of failure output
      const titles = await cards.getByRole('heading', { level: 3 }).allInnerTexts(); // Read card titles
      return titles.length === names.length && titles.every((title, index) => title.trim() === names[index].trim()); // Match each row
    }).toBe(true); // Same opportunities in the same order
    await panel.getByRole('button', { name: 'View', exact: true }).click(); // Reopen the View menu
    await page.getByRole('menuitemradio', { name: 'List', exact: true }).click(); // Switch back to List
    await expect(panel.getByRole('table')).toBeVisible({ timeout: 20_000 }); // The list is back (next run starts clean)
  });

  test('narrows the Sort dialog fields with the field search', async ({ page }) => { // P34: sort field search
    await selectOpportunityLayout(page, 'list'); // Force the list layout
    const panel = opportunityPanel(page); // The Opportunity panel
    await panel.getByRole('button', { name: 'Sort', exact: true }).click(); // Open the Sort popover
    const dialog = page.getByRole('dialog').last(); // The Sort popover
    const search = dialog.getByPlaceholder('Search fields...'); // Sort field search
    await search.fill('Close'); // Search for Close
    await expect(dialog.getByRole('button', { name: 'Close date', exact: true })).toBeVisible(); // Close date remains
    await expect(dialog.getByRole('button', { name: 'Status', exact: true })).toHaveCount(0); // Other fields are hidden
    await search.clear(); // Clear the search
    for (const field of ['Opportunity name', 'Opportunity value', 'Probability', 'Close date', 'Status', 'Created date', 'Updated date']) { // All sortable fields
      await expect(dialog.getByRole('button', { name: field, exact: true })).toBeVisible(); // Every field is back
    }
    await page.keyboard.press('Escape'); // Close without saving
    await expect(dialog).toBeHidden(); // Popover closed
  });

  test('filters the Sort dialog fields with the field search', async ({ page }) => { // A8: sort dialog search
    const panel = opportunityPanel(page); // The Opportunity panel
    await ensureOpportunityListLayout(page); // Force the list layout
    await panel.getByRole('button', { name: 'Sort', exact: true }).click(); // Open the Sort dialog
    const dialog = page.getByRole('dialog'); // The Sort popover
    const search = dialog.getByPlaceholder('Search fields...'); // Sort field search box
    await search.fill('Close'); // Search for "Close"
    await expect(dialog.getByRole('button', { name: 'Close date', exact: true })).toBeVisible(); // The matching field stays
    await expect(dialog.getByRole('button', { name: 'Status', exact: true })).toHaveCount(0); // Other fields are filtered out
    await search.clear(); // Clear the search
    for (const field of ['Opportunity name', 'Opportunity value', 'Probability', 'Close date', 'Status', 'Created date', 'Updated date']) { // All sortable fields
      await expect(dialog.getByRole('button', { name: field, exact: true })).toBeVisible(); // Every field is back
    }
    await page.keyboard.press('Escape'); // Close the dialog without saving
    await expect(dialog).toBeHidden(); // Dialog hidden
    await ensureBoardLayout(page); // Leave the panel in its default board layout
  });

  test('enables the Sort direction after picking Probability', async ({ page }) => { // P35: sort direction
    await selectOpportunityLayout(page, 'list'); // Force the list layout
    const panel = opportunityPanel(page); // The Opportunity panel
    await panel.getByRole('button', { name: 'Sort', exact: true }).click(); // Open the Sort popover
    const dialog = page.getByRole('dialog').last(); // The Sort popover
    await expect(dialog.getByRole('button', { name: 'Ascending', exact: true })).toBeDisabled(); // Direction fixed until a field is picked
    await dialog.getByRole('button', { name: 'Probability', exact: true }).click(); // Pick Probability
    await expect(dialog).toBeHidden({ timeout: 20_000 }); // Picking closes the popover
    await expect(panel.getByRole('button', { name: 'Probability', exact: true })).toBeVisible({ timeout: 20_000 }); // Toolbar shows the sort
    await panel.getByRole('button', { name: 'Probability', exact: true }).click(); // Reopen the popover
    await expect(page.getByRole('dialog').last().getByRole('button', { name: 'Ascending', exact: true })).toBeEnabled(); // Direction is enabled
    await page.keyboard.press('Escape'); // Close without changing anything else
    await expect(page.getByRole('dialog')).toHaveCount(0); // Popover closed
  });

  test('applies a sort field and shows it on the toolbar button', async ({ page }) => { // A9: sort field select
    const panel = opportunityPanel(page); // The Opportunity panel
    await ensureOpportunityListLayout(page); // Force the list layout
    await panel.getByRole('button', { name: 'Sort', exact: true }).click(); // Open the Sort dialog
    const dialog = page.getByRole('dialog'); // The Sort popover
    await expect(dialog.getByRole('button', { name: 'Ascending', exact: true })).toBeDisabled(); // Direction is fixed until a field is picked
    await dialog.getByRole('button', { name: 'Probability', exact: true }).click(); // Pick the Probability field
    await expect(dialog).toBeHidden({ timeout: 20_000 }); // Choosing a field closes the popover
    await expect(panel.getByRole('button', { name: 'Probability', exact: true })).toBeVisible({ timeout: 20_000 }); // Toolbar button now shows the active sort
    await panel.getByRole('button', { name: 'Probability', exact: true }).click(); // Reopen the sort dialog
    await expect(page.getByRole('dialog').getByRole('button', { name: 'Ascending', exact: true })).toBeEnabled(); // Direction is now enabled
    await page.keyboard.press('Escape'); // Close without changing anything else
    await ensureBoardLayout(page); // Leave the panel in its default board layout
  });

  test('keeps a pipeline name after refreshing the page', async ({ page }) => { // P36: refresh
    const selector = opportunityPanel(page).getByRole('combobox').first(); // The pipeline selector
    const before = (await selector.innerText()).trim(); // Current pipeline
    const names = await readSelectorNames(page); // Every pipeline name
    const other = names.find(name => name !== before); // A different pipeline
    test.skip(!other, 'Only one pipeline exists, so there is nothing to switch to.'); // Skip with a single pipeline
    expect(await selectPipelineByName(page, other)).toBe(true); // Choose the other pipeline
    await page.reload({ waitUntil: 'domcontentloaded' }); // Reload the page
    await expect(page.getByRole('tab', { name: 'Opportunity', exact: true })).toHaveAttribute('aria-selected', 'true', { timeout: 30_000 }); // Still on the Opportunity tab
    const after = (await opportunityPanel(page).getByRole('combobox').first().innerText()).trim(); // Pipeline shown after the refresh
    expect(after.length).toBeGreaterThan(0); // A pipeline name is shown
    expect(await selectPipelineByName(page, before)).toBe(true); // Restore the original pipeline
  });

  // Group B - Save Smart List previews and Opportunity export (39-67)

  test('shows Save view only during a draft filter preview', async ({ page }) => { // 39: preview lifecycle
    test.skip(!(await pickPipelineWithData(page)), 'No opportunities to preview.'); // Require records
    await selectOpportunityLayout(page, 'list'); // Use the list toolbar
    const panel = opportunityPanel(page); // Scope the preview
    const save = panel.getByRole('button', { name: 'Save view', exact: true }); // Shared view entry point
    await expect(save).toBeHidden(); // No preview yet
    const rows = panel.getByRole('button', { name: 'Open menu', exact: true }); // Count real records
    const count = await rows.count(); // Capture the initial count
    const value = 'pw-draft-filter-' + randomUUID(); // Unique exclusion
    await applyDraftFilter(page, value); // Preview without saving
    await expect(panel.getByRole('cell').filter({ hasText: value })).toHaveCount(0); // No match remains
    await removeDraftFilter(page); // Clear the preview
    await expect(rows).toHaveCount(count); // All rows return
    await expect(save).toBeHidden(); // No preview remains
  });

  test('opens the Save Smart List dialog with its title, subtitle and focused name', async ({ page }) => { // S1: dialog basics
    const picked = await pickPipelineWithData(page); // Choose a pipeline with records
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to save into a smart list.'); // Skip without data
    await applyDraftFilter(page, `pw-smart-${randomUUID()}`, 'Does not contain'); // Apply a preview filter so Save view appears
    const dialog = await openSaveSmartList(page); // Open the dialog
    await expect(dialog.getByText('Save Smart List', { exact: true }).first()).toBeVisible(); // Dialog title
    await expect(dialog.getByText('Save this view for everyone in the business. Review the current filters and sorting, or adjust them before saving.', { exact: true })).toBeVisible(); // Dialog subtitle
    const nameInput = dialog.getByPlaceholder('For example, High value deals'); // The List name box
    await expect(nameInput).toBeVisible(); // Name box is shown
    await expect(dialog.getByRole('textbox', { name: 'List name', exact: true })).toBeEditable(); // Accessible name and state
    await expect(nameInput).toBeFocused(); // It is focused when the dialog opens
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Close without saving
    await expect(dialog).toBeHidden(); // Dialog is gone
    await removeDraftFilter(page); // Drop the preview filter
  });

  test('keeps Save Smart List disabled until a list name is typed', async ({ page }) => { // S2: required name
    const picked = await pickPipelineWithData(page); // Choose a pipeline with records
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to save into a smart list.'); // Skip without data
    await applyDraftFilter(page, `pw-smart-${randomUUID()}`, 'Does not contain'); // Apply a preview filter
    const dialog = await openSaveSmartList(page); // Open the dialog
    const save = dialog.getByRole('button', { name: 'Save Smart List', exact: true }); // The save button
    const nameInput = dialog.getByPlaceholder('For example, High value deals'); // The List name box
    await expect(save).toBeDisabled(); // Disabled while the name is empty
    await nameInput.fill('PW smart list draft'); // Type a draft name
    await expect(save).toBeEnabled(); // Enabled once a name exists
    await nameInput.fill(''); // Clear the name again
    await expect(save).toBeDisabled(); // Disabled again (never clicked)
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Close without saving
    await removeDraftFilter(page); // Drop the preview filter
  });

  test('shows Selected pipelines checked with the current pipeline chip', async ({ page }) => { // S3: default visibility
    const picked = await pickPipelineWithData(page); // Choose a pipeline with records
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to save into a smart list.'); // Skip without data
    const current = (await opportunityPanel(page).getByRole('combobox').first().innerText()).trim(); // Current pipeline name
    await applyDraftFilter(page, `pw-smart-${randomUUID()}`, 'Does not contain'); // Apply a preview filter
    const dialog = await openSaveSmartList(page); // Open the dialog
    await expect(dialog.getByRole('radio', { name: 'Selected pipelines', exact: true })).toHaveAttribute('aria-checked', 'true'); // Selected is the default
    await expect(dialog.getByRole('radio', { name: 'All pipelines', exact: true })).toHaveAttribute('aria-checked', 'false'); // All pipelines is off
    await expect(dialog.getByText(current, { exact: true }).first()).toBeVisible(); // The pipeline chip
    await expect(dialog.getByRole('button', { name: `Remove ${current}`, exact: true })).toBeVisible(); // Chip remove button
    await expect(dialog.getByText('Choose one or more pipelines where this list will appear. Results use the pipeline currently open.', { exact: true })).toBeVisible(); // Helper text
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Close without saving
    await removeDraftFilter(page); // Drop the preview filter
  });

  test('lists every pipeline in the Save Smart List visibility dropdown', async ({ page }) => { // S4: pipeline picker
    const picked = await pickPipelineWithData(page); // Choose a pipeline with records
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to save into a smart list.'); // Skip without data
    const selectorNames = await readSelectorNames(page); // Read the page selector before the modal opens
    await applyDraftFilter(page, `pw-smart-${randomUUID()}`, 'Does not contain'); // Apply a preview filter
    const dialog = await openSaveSmartList(page); // Open the dialog
    await dialog.getByRole('button', { name: 'Selected pipelines', exact: true }).click(); // Open the pipeline picker
    const options = page.getByRole('listbox').last().getByRole('option'); // The pipeline options
    await expect(options.first()).toBeVisible({ timeout: 20_000 }); // Options are rendered
    const names = (await options.allInnerTexts()).map(name => name.trim()); // Names in the dropdown
    await page.keyboard.press('Escape'); // Close the picker
    expect(JSON.stringify(names.sort()) === JSON.stringify(selectorNames.sort())).toBe(true); // Compare both lists privately
    await expect(dialog).toBeVisible(); // Escape only closed the picker
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Close without saving
    await removeDraftFilter(page); // Drop the preview filter
  });

  test('switches visibility to All pipelines and hides the chips', async ({ page }) => { // S5: all pipelines
    const picked = await pickPipelineWithData(page); // Choose a pipeline with records
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to save into a smart list.'); // Skip without data
    const current = (await opportunityPanel(page).getByRole('combobox').first().innerText()).trim(); // Current pipeline name
    await applyDraftFilter(page, `pw-smart-${randomUUID()}`, 'Does not contain'); // Apply a preview filter
    const dialog = await openSaveSmartList(page); // Open the dialog
    await dialog.getByRole('radio', { name: 'All pipelines', exact: true }).click(); // Choose All pipelines
    await expect(dialog.getByRole('radio', { name: 'All pipelines', exact: true })).toHaveAttribute('aria-checked', 'true'); // Radio is checked
    await expect(dialog.getByRole('button', { name: `Remove ${current}`, exact: true })).toHaveCount(0); // No chip is left
    await expect(dialog.getByText('Available in every pipeline, including new pipelines. Results use the pipeline currently open.', { exact: true })).toBeVisible(); // All-pipelines helper
    await dialog.getByRole('radio', { name: 'Selected pipelines', exact: true }).click(); // Switch back
    await expect(dialog.getByRole('button', { name: `Remove ${current}`, exact: true })).toBeVisible(); // Chip is back
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Close without saving
    await removeDraftFilter(page); // Drop the preview filter
  });

  test('summarizes the applied filter in the Save Smart List dialog', async ({ page }) => { // S6: filter summary
    const picked = await pickPipelineWithData(page); // Choose a pipeline with records
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to save into a smart list.'); // Skip without data
    const value = `pw-smart-${randomUUID()}`; // A value that keeps every row
    await applyDraftFilter(page, value, 'Does not contain'); // Apply a preview filter
    const dialog = await openSaveSmartList(page); // Open the dialog
    await expect(dialog.getByText('Filters', { exact: true }).first()).toBeVisible(); // Filters heading
    await expect(dialog.getByText('Match all of these conditions.', { exact: true })).toBeVisible(); // Match helper
    await expect(dialog.getByText('1 filter', { exact: true })).toBeVisible(); // One filter badge
    await expect(dialog.getByRole('button', { name: 'Filters 1', exact: true })).toBeVisible(); // One preview condition
    await expect(dialog.getByText(value, { exact: true })).toBeVisible(); // Filter summary shows the value
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Close without saving
    await removeDraftFilter(page); // Drop the preview filter
  });

  test('shows the Sort section with No sorting and a disabled direction', async ({ page }) => { // S7: sort defaults
    const picked = await pickPipelineWithData(page); // Choose a pipeline with records
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to save into a smart list.'); // Skip without data
    await applyDraftFilter(page, `pw-smart-${randomUUID()}`, 'Does not contain'); // Apply a preview filter
    const dialog = await openSaveSmartList(page); // Open the dialog
    await expect(dialog.getByText('Sort', { exact: true }).first()).toBeVisible(); // Sort heading
    await expect(dialog.getByText('Current: No sorting', { exact: true })).toBeVisible(); // Current summary
    await expect(dialog.getByRole('combobox', { name: 'Sort field', exact: true })).toContainText('No sorting'); // Field is No sorting
    const direction = dialog.getByRole('combobox', { name: 'Sort direction', exact: true }); // The direction box
    await expect(direction).toContainText('Ascending'); // Direction shows Ascending
    await expect(direction).toBeDisabled(); // Disabled until a field is picked
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Close without saving
    await removeDraftFilter(page); // Drop the preview filter
  });

  test('lists the sortable fields in the Save Smart List sort dropdown', async ({ page }) => { // S8: sort fields
    const picked = await pickPipelineWithData(page); // Choose a pipeline with records
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to save into a smart list.'); // Skip without data
    await applyDraftFilter(page, `pw-smart-${randomUUID()}`, 'Does not contain'); // Apply a preview filter
    const dialog = await openSaveSmartList(page); // Open the dialog
    await dialog.getByRole('combobox', { name: 'Sort field', exact: true }).click(); // Open the sort field dropdown
    const options = page.getByRole('listbox').last().getByRole('option'); // The field options
    await expect(options.first()).toBeVisible({ timeout: 20_000 }); // Options are rendered
    const names = (await options.allInnerTexts()).map(name => name.trim()); // Field names
    await expect(page.getByRole('option', { name: 'No sorting', exact: true })).toHaveAttribute('aria-selected', 'true'); // Default check mark
    for (const field of ['No sorting', 'Opportunity name', 'Opportunity value', 'Probability', 'Close date', 'Status', 'Created date', 'Updated date']) { // Sortable fields
      expect(names).toContain(field); // Every field is offered
    }
    await page.keyboard.press('Escape'); // Close the dropdown
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Close without saving
    await removeDraftFilter(page); // Drop the preview filter
  });

  test('enables the direction after choosing Probability in the save dialog', async ({ page }) => { // S9: sort selection
    const picked = await pickPipelineWithData(page); // Choose a pipeline with records
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to save into a smart list.'); // Skip without data
    await applyDraftFilter(page, `pw-smart-${randomUUID()}`, 'Does not contain'); // Apply a preview filter
    const dialog = await openSaveSmartList(page); // Open the dialog
    const field = dialog.getByRole('combobox', { name: 'Sort field', exact: true }); // The sort field box
    await field.click(); // Open the field dropdown
    await page.getByRole('listbox').last().getByRole('option', { name: 'Probability', exact: true }).click(); // Choose Probability
    await expect(dialog.getByText(/^Current: Probability/)).toBeVisible({ timeout: 20_000 }); // Summary shows Probability
    await expect(dialog.getByRole('combobox', { name: 'Sort direction', exact: true })).toBeEnabled(); // Direction is enabled
    await field.click(); // Reopen the field dropdown
    await page.getByRole('listbox').last().getByRole('option', { name: 'No sorting', exact: true }).click(); // Reset to No sorting
    await expect(dialog.getByText('Current: No sorting', { exact: true })).toBeVisible(); // Summary is reset
    await expect(dialog.getByRole('combobox', { name: 'Sort direction', exact: true })).toBeDisabled(); // Direction reset
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Close without saving
    await removeDraftFilter(page); // Drop the preview filter
  });

  test('lists Ascending and Descending in the save direction dropdown', async ({ page }) => { // S10: directions
    const picked = await pickPipelineWithData(page); // Choose a pipeline with records
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to save into a smart list.'); // Skip without data
    await applyDraftFilter(page, `pw-smart-${randomUUID()}`, 'Does not contain'); // Apply a preview filter
    const dialog = await openSaveSmartList(page); // Open the dialog
    const field = dialog.getByRole('combobox', { name: 'Sort field', exact: true }); // The sort field box
    await field.click(); // Open the field dropdown
    await page.getByRole('listbox').last().getByRole('option', { name: 'Probability', exact: true }).click(); // Choose Probability
    const direction = dialog.getByRole('combobox', { name: 'Sort direction', exact: true }); // The direction box
    await direction.click(); // Open the direction dropdown
    const options = page.getByRole('listbox').last().getByRole('option'); // The direction options
    await expect(options.first()).toBeVisible({ timeout: 20_000 }); // Options are rendered
    const names = (await options.allInnerTexts()).map(name => name.trim()); // Option names
    expect(names).toContain('Ascending'); // Ascending is offered
    expect(names).toContain('Descending'); // Descending is offered
    await page.keyboard.press('Escape'); // Close the dropdown only
    await expect(dialog).toBeVisible(); // The save dialog stays open
    await field.click(); // Reopen the field dropdown
    await page.getByRole('listbox').last().getByRole('option', { name: 'No sorting', exact: true }).click(); // Reset the sort
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Close without saving
    await removeDraftFilter(page); // Drop the preview filter
  });

  test('limits the smart list name to 80 characters', async ({ page }) => { // S11: name limit
    const picked = await pickPipelineWithData(page); // Choose a pipeline with records
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to save into a smart list.'); // Skip without data
    await applyDraftFilter(page, `pw-smart-${randomUUID()}`, 'Does not contain'); // Apply a preview filter
    const dialog = await openSaveSmartList(page); // Open the dialog
    const nameInput = dialog.getByPlaceholder('For example, High value deals'); // The List name box
    await expect(nameInput).toHaveAttribute('maxlength', '80'); // The box caps names at 80 characters
    await nameInput.pressSequentially('x'.repeat(120)); // Type more than the cap, one key at a time
    await expect(nameInput).toHaveValue('x'.repeat(80)); // The value stops at 80 characters
    await expect(dialog.getByRole('button', { name: 'Save Smart List', exact: true })).toBeEnabled(); // The name is long enough to save (never clicked)
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Close without saving
    await removeDraftFilter(page); // Drop the preview filter
  });

  test('shows the Save Smart List footer note and its three buttons', async ({ page }) => { // S12: footer
    const picked = await pickPipelineWithData(page); // Choose a pipeline with records
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to save into a smart list.'); // Skip without data
    await applyDraftFilter(page, `pw-smart-${randomUUID()}`, 'Does not contain'); // Apply a preview filter
    const dialog = await openSaveSmartList(page); // Open the dialog
    await dialog.getByRole('combobox', { name: 'Sort direction', exact: true }).scrollIntoViewIfNeeded(); // Scroll the content above the fixed footer
    await expect(dialog.getByRole('combobox', { name: 'Sort field', exact: true })).toBeInViewport(); // Sort remains in view
    await expect(dialog.getByText('Filter and sort changes preview on this page. Visibility applies when saved. Search text stays temporary and is not saved.', { exact: true })).toBeVisible(); // Footer note
    await expect(dialog.getByRole('button', { name: 'Cancel', exact: true })).toBeVisible(); // Cancel
    await expect(dialog.getByRole('button', { name: 'Save Smart List', exact: true })).toBeVisible(); // Save Smart List (never clicked)
    await expect(dialog.getByRole('button', { name: 'Close', exact: true })).toBeVisible(); // Close X
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Close without saving
    await removeDraftFilter(page); // Drop the preview filter
  });

  test('closes Save Smart List with Cancel and adds no smart list tab', async ({ page }) => { // S13: cancel
    const picked = await pickPipelineWithData(page); // Choose a pipeline with records
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to save into a smart list.'); // Skip without data
    await applyDraftFilter(page, `pw-smart-${randomUUID()}`, 'Does not contain'); // Apply a preview filter
    const views = opportunityPanel(page).getByRole('group', { name: 'Opportunity views' }); // The saved-view tabs
    const before = await views.getByRole('button').count(); // Number of view tabs
    const dialog = await openSaveSmartList(page); // Open the dialog
    await dialog.getByRole('radio', { name: 'All pipelines', exact: true }).click(); // Change the draft scope
    await dialog.getByPlaceholder('For example, High value deals').fill('PW draft that is cancelled'); // Type a draft name
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel the save
    await expect(dialog).toBeHidden(); // Dialog is gone
    await expect(views.getByRole('button')).toHaveCount(before); // No view was added
    const reopened = await openSaveSmartList(page); // Check the cancelled draft
    await expect(reopened.getByPlaceholder('For example, High value deals')).toHaveValue(''); // Name reset
    await expect(reopened.getByRole('radio', { name: 'Selected pipelines', exact: true })).toBeChecked(); // Scope reset
    await reopened.getByRole('button', { name: 'Cancel', exact: true }).click(); // Never save
    await expect(opportunityPanel(page).getByRole('button', { name: 'Filters 1', exact: true })).toBeVisible(); // The preview filter stays
    await removeDraftFilter(page); // Drop the preview filter
  });

  test('closes Save Smart List with Escape and adds no smart list tab', async ({ page }) => { // S14: escape
    const picked = await pickPipelineWithData(page); // Choose a pipeline with records
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to save into a smart list.'); // Skip without data
    await applyDraftFilter(page, `pw-smart-${randomUUID()}`, 'Does not contain'); // Apply a preview filter
    const views = opportunityPanel(page).getByRole('group', { name: 'Opportunity views' }); // The saved-view tabs
    const before = await views.getByRole('button').count(); // Number of view tabs
    const dialog = await openSaveSmartList(page); // Open the dialog
    await page.keyboard.press('Escape'); // Close with Escape
    await expect(dialog).toBeHidden(); // Dialog is gone
    await expect(views.getByRole('button')).toHaveCount(before); // No view was added
    await removeDraftFilter(page); // Drop the preview filter
  });

  test('closes Save Smart List with the X and adds no smart list tab', async ({ page }) => { // S15: close icon
    const picked = await pickPipelineWithData(page); // Choose a pipeline with records
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to save into a smart list.'); // Skip without data
    await applyDraftFilter(page, `pw-smart-${randomUUID()}`, 'Does not contain'); // Apply a preview filter
    const views = opportunityPanel(page).getByRole('group', { name: 'Opportunity views' }); // The saved-view tabs
    const before = await views.getByRole('button').count(); // Number of view tabs
    const dialog = await openSaveSmartList(page); // Open the dialog
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close with the X
    await expect(dialog).toBeHidden(); // Dialog is gone
    await expect(views.getByRole('button')).toHaveCount(before); // No view was added
    await removeDraftFilter(page); // Drop the preview filter
  });

  test('keeps the preview filter after cancelling and drops it when removed', async ({ page }) => { // S16: preview cleanup
    const picked = await pickPipelineWithData(page); // Choose a pipeline with records
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to save into a smart list.'); // Skip without data
    await applyDraftFilter(page, `pw-smart-${randomUUID()}`, 'Does not contain'); // Apply a preview filter
    const panel = opportunityPanel(page); // The Opportunity panel
    const dialog = await openSaveSmartList(page); // Open the dialog
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel the save
    await expect(panel.getByRole('button', { name: 'Filters 1', exact: true })).toBeVisible(); // Preview filter survives the cancel
    await expect(panel.getByRole('button', { name: 'Save view', exact: true })).toBeVisible(); // Save view is still offered
    await removeDraftFilter(page); // Remove the preview filter
    await expect(panel.getByRole('button', { name: 'Filters', exact: true })).toBeVisible(); // Badge is gone
    await expect(panel.getByRole('button', { name: 'Save view', exact: true })).toHaveCount(0); // Save view is hidden
  });

  test('opens the Opportunity Export dialog with all its default text', async ({ page }) => { // P33: export dialog
    const picked = await pickPipelineWithData(page); // Choose a pipeline with records
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to export.'); // Skip without data
    await selectOpportunityLayout(page, 'list'); // Force the list layout
    const panel = opportunityPanel(page); // The Opportunity panel
    const total = await readTotalBadge(panel); // Number of records
    const dialog = await openExportDialog(panel); // Open the Export dialog
    await expect(dialog.getByRole('heading', { name: 'Select Fields to Export', exact: true })).toBeVisible(); // Dialog title
    await expect(dialog.getByText(new RegExp(`Choose which data fields to include \\(${total} records total\\)`))).toBeVisible(); // Record count
    const fieldCount = (await dialog.getByRole('checkbox').count()) - 1; // Every field plus the select-all box
    await expect(dialog.getByText(`Select All Fields (0/${fieldCount} selected)`, { exact: true })).toBeVisible(); // Counter
    for (const field of ['Record ID', 'Business ID', 'Opportunity Name', 'Stage', 'Opportunity Value', 'Status', 'Tags']) { // Main fields
      await expect(dialog.getByText(field, { exact: true }).first()).toBeVisible(); // Each field is listed
    }
    await expect(dialog.getByText('Select at least one field.', { exact: true })).toBeVisible(); // Warning
    await expect(dialog.getByRole('button', { name: 'Export CSV', exact: true })).toBeDisabled(); // CSV disabled
    await expect(dialog.getByRole('button', { name: 'Export Excel', exact: true })).toBeDisabled(); // Excel disabled
    await dialog.getByRole('button', { name: 'Close', exact: true }).last().click(); // Close with the X (never export)
    await expect(dialog).toBeHidden(); // Dialog closed
  });

  test('opens the Export dialog with the title and record count', async ({ page }) => { // S17: export basics
    const picked = await pickPipelineWithData(page); // Choose a pipeline with records
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to export.'); // Skip without data
    await selectOpportunityLayout(page, 'list'); // Export lives on the list toolbar
    const panel = opportunityPanel(page); // The Opportunity panel
    const total = await readTotalBadge(panel); // Number of records
    const dialog = await openExportDialog(panel); // Open the Export dialog
    await expect(dialog.getByText('Select Fields to Export', { exact: true }).first()).toBeVisible(); // Dialog title
    await expect(dialog.getByText(`Choose which data fields to include (${total} records total)`, { exact: true })).toBeVisible(); // Record count subtitle
    await dialog.getByRole('button', { name: 'Close', exact: true }).last().click(); // Close without exporting
    await expect(dialog).toBeHidden(); // Dialog is gone
  });

  test('starts the Export dialog with no fields selected and both buttons disabled', async ({ page }) => { // S18: export defaults
    const picked = await pickPipelineWithData(page); // Choose a pipeline with records
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to export.'); // Skip without data
    await selectOpportunityLayout(page, 'list'); // Export lives on the list toolbar
    const dialog = await openExportDialog(opportunityPanel(page)); // Open the Export dialog
    const fieldCount = (await dialog.getByRole('checkbox').count()) - 1; // Select-all plus every field
    await expect(dialog.getByText(`Select All Fields (0/${fieldCount} selected)`, { exact: true })).toBeVisible(); // Nothing selected
    await expect(dialog.getByText('Select at least one field.', { exact: true })).toBeVisible(); // Warning
    await expect(dialog.getByRole('button', { name: 'Export CSV', exact: true })).toBeDisabled(); // CSV disabled
    await expect(dialog.getByRole('button', { name: 'Export Excel', exact: true })).toBeDisabled(); // Excel disabled
    await dialog.getByRole('button', { name: 'Close', exact: true }).last().click(); // Close without exporting
  });

  test('shows the main opportunity export fields in order', async ({ page }) => { // S26: field order
    const picked = await pickPipelineWithData(page); // Choose a pipeline with records
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to export.'); // Skip without data
    await selectOpportunityLayout(page, 'list'); // Export lives on the list toolbar
    const dialog = await openExportDialog(opportunityPanel(page)); // Open the Export dialog
    for (const field of ['Record ID', 'Business ID']) { // Identifier fields
      await expect(dialog.getByText(field, { exact: true })).toBeVisible(); // Each one is listed
    }
    const labels = (await dialog.locator('div.grid > div').evaluateAll(rows => rows.map(row => row.innerText.replace(/\s+/g, ' ').trim()))); // Every field row label
    const position = name => labels.indexOf(name); // Where a field appears in the grid
    expect(position('Record ID')).toBe(0); // Record ID comes first
    expect(position('Business ID')).toBe(1); // Business ID comes second
    expect(position('Opportunity Name')).toBeGreaterThan(position('Business ID')); // Then the opportunity name
    expect(position('Stage')).toBeGreaterThan(position('Opportunity Name')); // Stage follows the name
    expect(position('Opportunity Value')).toBeGreaterThan(position('Stage')); // Value follows the stage
    expect(position('Status')).toBeGreaterThan(position('Opportunity Value')); // Status follows the value
    await dialog.getByRole('button', { name: 'Close', exact: true }).last().click(); // Close without exporting
  });

  test('labels contact export fields with an em dash', async ({ page }) => { // S27: contact fields
    const picked = await pickPipelineWithData(page); // Choose a pipeline with records
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to export.'); // Skip without data
    await selectOpportunityLayout(page, 'list'); // Export lives on the list toolbar
    const dialog = await openExportDialog(opportunityPanel(page)); // Open the Export dialog
    await expect(dialog.getByText('Contact — ID', { exact: true })).toBeVisible(); // Contact group uses an em dash
    await expect(dialog.getByText('Contact — First Name', { exact: true })).toBeVisible(); // Another contact field
    await dialog.getByRole('button', { name: 'Close', exact: true }).last().click(); // Close without exporting
  });

  test('checks opportunity export fields, scrolling and the current page count', async ({ page }) => { // 59-62 and 67
    test.skip(!(await pickPipelineWithData(page)), 'No opportunities to inspect.'); // Need a nonempty page
    await selectOpportunityLayout(page, 'list'); // Set List
    const panel = opportunityPanel(page); // Scope to Opportunity
    const count = await panel.getByRole('button', { name: 'Open menu', exact: true }).count(); // Current page only
    const dialog = await openExportDialog(panel); // Open without exporting
    const fields = dialog.locator('div.grid > div'); // Export field rows
    const names = ['Record ID', 'Business ID', 'Opportunity Name', 'Stage', 'Opportunity Value', 'Status', 'Tags', 'Close Date', 'Source', 'Source ID', 'Probability', 'Created By', 'Pipeline', 'Assigned To', 'Prev Status', 'Custom Fields', 'Is Deleted', 'Deleted At', 'Created At', 'Updated At']; // Main labels
    for (const field of ['ID', 'First Name', 'Last Name', 'Email', 'Tags', 'Created At', 'Updated At']) names.push('Contact — ' + field); // Contact labels
    names.push('Current Stage — ID', 'Current Stage — Name'); // Related stage labels
    for (const name of names) await expect(dialog.getByText(name, { exact: true })).toBeVisible(); // Check each label
    const box = fields.filter({ has: page.getByText('Opportunity Name', { exact: true }) }).getByRole('checkbox'); // Find by name
    const warning = dialog.getByText('Select at least one field.', { exact: true }); // Selection warning
    await box.check(); // Preview one field
    await expect(dialog).toContainText('1/' + await fields.count() + ' selected'); // Dynamic field count
    await expect(warning).toBeHidden(); // One field selected
    await fields.last().scrollIntoViewIfNeeded(); // Scroll to the end
    await expect(fields.last()).toBeInViewport(); // Last field reached
    await expect(dialog.getByText(/will be exported/)).toContainText(count + ' rows (current page) will be exported'); // Footer matches the table
    for (const name of ['Export CSV', 'Export Excel']) { // Inspect both formats
      const button = dialog.getByRole('button', { name, exact: true }); // Footer button
      await expect(button).toBeInViewport(); // Footer remains visible
      await expect(button).toBeEnabled(); // Never click
    }
    await box.uncheck(); // Reset
    await expect(warning).toBeVisible(); // Warning returns
    for (const name of ['Export CSV', 'Export Excel']) await expect(dialog.getByRole('button', { name, exact: true })).toBeDisabled(); // Both disabled
    await page.keyboard.press('Escape'); // Close without exporting
    await expect(dialog).toBeHidden(); // Dialog closed
  });

  test('enables both export buttons after selecting one field', async ({ page }) => { // S20: one field
    const picked = await pickPipelineWithData(page); // Choose a pipeline with records
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to export.'); // Skip without data
    await selectOpportunityLayout(page, 'list'); // Export lives on the list toolbar
    const dialog = await openExportDialog(opportunityPanel(page)); // Open the Export dialog
    const fieldCount = (await dialog.getByRole('checkbox').count()) - 1; // Number of fields
    await dialog.getByRole('checkbox').nth(1).click(); // Tick the first field
    await expect(dialog.getByText(`Select All Fields (1/${fieldCount} selected)`, { exact: true })).toBeVisible(); // Counter shows one
    await expect(dialog.getByText(new RegExp(`^1 of ${fieldCount} fields? selected`))).toBeVisible(); // Footer shows one
    await expect(dialog.getByText('Ready to export', { exact: true })).toBeVisible(); // Ready note
    await expect(dialog.getByRole('button', { name: 'Export CSV', exact: true })).toBeEnabled(); // CSV enabled
    await expect(dialog.getByRole('button', { name: 'Export Excel', exact: true })).toBeEnabled(); // Excel enabled
    await dialog.getByRole('checkbox').nth(1).click(); // Untick the field again
    await dialog.getByRole('button', { name: 'Close', exact: true }).last().click(); // Close without exporting
  });

  test('selects every export field with the Select All checkbox', async ({ page }) => { // S19: select all
    const picked = await pickPipelineWithData(page); // Choose a pipeline with records
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to export.'); // Skip without data
    await selectOpportunityLayout(page, 'list'); // Export lives on the list toolbar
    const dialog = await openExportDialog(opportunityPanel(page)); // Open the Export dialog
    const fieldCount = (await dialog.getByRole('checkbox').count()) - 1; // Number of fields
    await dialog.getByRole('checkbox').first().click(); // Tick Select All Fields
    await expect(dialog.getByText(`Select All Fields (${fieldCount}/${fieldCount} selected)`, { exact: true })).toBeVisible(); // All fields selected
    const unchecked = await dialog.getByRole('checkbox').evaluateAll(boxes => boxes.filter(box => box.getAttribute('aria-checked') !== 'true').length); // Any checkbox left unchecked?
    expect(unchecked).toBe(0); // Every checkbox is ticked
    await dialog.getByRole('checkbox').first().click(); // Untick so nothing is left selected
    await expect(dialog.getByText(`Select All Fields (0/${fieldCount} selected)`, { exact: true })).toBeVisible(); // Back to zero
    await dialog.getByRole('button', { name: 'Close', exact: true }).last().click(); // Close without exporting
  });

  test('clears every export field by unticking Select All', async ({ page }) => { // S25: clear select all
    const picked = await pickPipelineWithData(page); // Choose a pipeline with records
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to export.'); // Skip without data
    await selectOpportunityLayout(page, 'list'); // Export lives on the list toolbar
    const dialog = await openExportDialog(opportunityPanel(page)); // Open the Export dialog
    const fieldCount = (await dialog.getByRole('checkbox').count()) - 1; // Number of fields
    const all = dialog.getByRole('checkbox').first(); // The select-all checkbox
    await all.click(); // Tick everything
    await expect(dialog.getByText(`Select All Fields (${fieldCount}/${fieldCount} selected)`, { exact: true })).toBeVisible(); // All selected
    await all.click(); // Untick everything
    await expect(dialog.getByText(`Select All Fields (0/${fieldCount} selected)`, { exact: true })).toBeVisible(); // None selected
    await expect(dialog.getByRole('button', { name: 'Export CSV', exact: true })).toBeDisabled(); // CSV disabled again
    await expect(dialog.getByRole('button', { name: 'Export Excel', exact: true })).toBeDisabled(); // Excel disabled again
    await dialog.getByRole('button', { name: 'Close', exact: true }).last().click(); // Close without exporting
  });

  test('drops one field from Select All and restores it', async ({ page }) => { // S28: partial selection
    const picked = await pickPipelineWithData(page); // Choose a pipeline with records
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to export.'); // Skip without data
    await selectOpportunityLayout(page, 'list'); // Export lives on the list toolbar
    const dialog = await openExportDialog(opportunityPanel(page)); // Open the Export dialog
    const fieldCount = (await dialog.getByRole('checkbox').count()) - 1; // Number of fields
    await dialog.getByRole('checkbox').first().click(); // Tick every field
    await dialog.getByRole('checkbox').nth(1).click(); // Untick the first field
    await expect(dialog.getByText(`Select All Fields (${fieldCount - 1}/${fieldCount} selected)`, { exact: true })).toBeVisible(); // One field is missing
    await expect(dialog.getByText(new RegExp(`^${fieldCount - 1} of ${fieldCount} fields? selected`))).toBeVisible(); // Footer agrees
    await dialog.getByRole('checkbox').nth(1).click(); // Tick it again
    await expect(dialog.getByText(`Select All Fields (${fieldCount}/${fieldCount} selected)`, { exact: true })).toBeVisible(); // All fields are back
    await dialog.getByRole('checkbox').first().click(); // Clear everything for the next test
    await dialog.getByRole('button', { name: 'Close', exact: true }).last().click(); // Close without exporting
  });

  test('shows the Current Page export scope by default', async ({ page }) => { // S21: default scope
    const picked = await pickPipelineWithData(page); // Choose a pipeline with records
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to export.'); // Skip without data
    await selectOpportunityLayout(page, 'list'); // Export lives on the list toolbar
    const panel = opportunityPanel(page); // The Opportunity panel
    const total = await readTotalBadge(panel); // Number of records
    const dialog = await openExportDialog(panel); // Open the Export dialog
    await expect(dialog.getByText('Selected (0)', { exact: true })).toBeVisible(); // Selected scope label
    await expect(dialog.getByText(`Current Page (${total})`, { exact: true })).toBeVisible(); // Current Page label
    await expect(dialog.getByText(`All Records (${total})`, { exact: true })).toBeVisible(); // All Records label
    await expect(dialog.getByRole('radio').nth(1)).toHaveAttribute('aria-checked', 'true'); // Current Page is active
    await expect(dialog.getByRole('radio').nth(0)).toBeDisabled(); // Selected needs ticked fields
    await expect(dialog.getByText(/^0 of \d+ fields? selected/)).toBeVisible(); // Nothing selected yet
    await dialog.getByRole('button', { name: 'Close', exact: true }).last().click(); // Close without exporting
  });

  test('switches the export scope to All Records and updates the footer', async ({ page }) => { // S22: all records
    const picked = await pickPipelineWithData(page); // Choose a pipeline with records
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to export.'); // Skip without data
    await selectOpportunityLayout(page, 'list'); // Export lives on the list toolbar
    const dialog = await openExportDialog(opportunityPanel(page)); // Open the Export dialog
    await dialog.getByRole('checkbox').nth(1).click(); // Select one field so the footer has a count
    const allRecords = dialog.getByRole('radio').nth(2); // The All Records radio
    await allRecords.click(); // Choose All Records
    await expect(allRecords).toHaveAttribute('aria-checked', 'true'); // It is checked
    await expect(dialog.getByText(/will be exported/)).toContainText('(all records)'); // Footer names the scope
    await dialog.getByRole('radio').nth(1).click(); // Switch back to Current Page
    await expect(dialog.getByText(/will be exported/)).toContainText('(current page)'); // Footer is back
    await dialog.getByRole('checkbox').nth(1).click(); // Untick the field
    await dialog.getByRole('button', { name: 'Close', exact: true }).last().click(); // Close without exporting
  });

  test('keeps the Selected export scope disabled without selected rows', async ({ page }) => { // S23: selected scope
    const picked = await pickPipelineWithData(page); // Choose a pipeline with records
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to export.'); // Skip without data
    await selectOpportunityLayout(page, 'list'); // Export lives on the list toolbar
    const dialog = await openExportDialog(opportunityPanel(page)); // Open the Export dialog
    const selectedScope = dialog.getByRole('radio').nth(0); // The Selected scope radio
    await expect(selectedScope).toBeDisabled(); // Disabled with zero selected rows
    await dialog.getByRole('checkbox').nth(1).click(); // Tick one field
    await expect(selectedScope).toBeDisabled(); // Still disabled: fields are not rows
    await expect(dialog.getByText('Selected (0)', { exact: true })).toBeVisible(); // It counts selected rows, not fields
    await dialog.getByRole('checkbox').nth(1).click(); // Untick the field
    await dialog.getByRole('button', { name: 'Close', exact: true }).last().click(); // Close without exporting
  });

  test('keeps the dialog open while switching scopes and closes with the X', async ({ page }) => { // S24: scope stays open
    const picked = await pickPipelineWithData(page); // Choose a pipeline with records
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to export.'); // Skip without data
    await selectOpportunityLayout(page, 'list'); // Export lives on the list toolbar
    const dialog = await openExportDialog(opportunityPanel(page)); // Open the Export dialog
    const fieldCount = (await dialog.getByRole('checkbox').count()) - 1; // Number of fields
    await dialog.getByRole('checkbox').nth(1).click(); // Tick one field
    await dialog.getByRole('radio').nth(2).click(); // Change the scope to All Records
    await expect(dialog.getByText('Select Fields to Export', { exact: true }).first()).toBeVisible(); // Dialog is still open
    await expect(dialog.getByText(new RegExp(`^1 of ${fieldCount} fields? selected`))).toBeVisible(); // Selection survived the switch
    await dialog.getByRole('button', { name: 'Close', exact: true }).last().click(); // Close with the X
    await expect(dialog).toBeHidden(); // Dialog is gone
  });

  test('shows one selected opportunity in Export and resets after Escape', async ({ page }) => { // 65-66: selected scope
    test.skip(!(await pickPipelineWithData(page)), 'No opportunity available for selection.'); // Need a row
    await selectOpportunityLayout(page, 'list'); // Show the table
    const panel = opportunityPanel(page); // Use the active panel
    const row = panel.getByRole('checkbox', { name: 'Select row', exact: true }).first(); // First opportunity
    await row.check(); // Select temporarily
    const dialog = await openExportDialog(panel); // Inspect scope
    await expect(dialog.getByText('Selected (1)', { exact: true })).toBeVisible(); // Exactly one selected
    await dialog.getByRole('checkbox').nth(1).check(); // Select one field
    await page.keyboard.press('Escape'); // Close without a download
    await expect(dialog).toBeHidden(); // Closed
    await row.uncheck(); // Restore selection
    const fresh = await openExportDialog(panel); // Reopen
    await expect(fresh.getByRole('checkbox', { checked: true })).toHaveCount(0); // No ticks remembered
    await fresh.getByRole('button', { name: 'Close', exact: true }).last().click(); // Close
  });

  test('does not keep field selections after closing and reopening Export', async ({ page }) => { // S29: no persistence
    const picked = await pickPipelineWithData(page); // Choose a pipeline with records
    test.skip(!picked, 'No pipeline has opportunities, so there is nothing to export.'); // Skip without data
    await selectOpportunityLayout(page, 'list'); // Export lives on the list toolbar
    const panel = opportunityPanel(page); // The Opportunity panel
    let dialog = await openExportDialog(panel); // Open the Export dialog
    await dialog.getByRole('checkbox').nth(1).click(); // Tick one field
    await expect(dialog.getByRole('button', { name: 'Export CSV', exact: true })).toBeEnabled(); // Export is ready
    await dialog.getByRole('button', { name: 'Close', exact: true }).last().click(); // Close without exporting
    dialog = await openExportDialog(panel); // Reopen the Export dialog
    await expect(dialog.getByText(/^Select All Fields \(0\//)).toBeVisible(); // Selections were reset
    await expect(dialog.getByRole('button', { name: 'Export CSV', exact: true })).toBeDisabled(); // Export is disabled again
    await dialog.getByRole('button', { name: 'Close', exact: true }).last().click(); // Close without exporting
  });

  test('shows the pipeline list, columns and toolbar', async ({ page }) => { // Test: list + toolbar
    await openPipelineList(page); // Switch to the Pipeline list
    const panel = pipelineListPanel(page); // The Pipeline panel
    await expect(panel.getByPlaceholder('Search records...')).toBeEditable(); // Search box editable
    await expect(panel.getByRole('button', { name: 'Add', exact: true })).toBeEnabled(); // Add enabled
    await expect(panel.getByRole('button', { name: 'Export', exact: true })).toBeVisible(); // Export visible
    await expect(panel.getByRole('button', { name: 'View', exact: true })).toBeVisible(); // View visible
    for (const name of ['Name', 'Description', 'Published', 'Created At', 'Updated At']) { // Expected columns
      await expect(panel.getByRole('columnheader', { name, exact: true })).toBeVisible(); // Each column visible
    }
    await expect(panel.getByRole('combobox', { name: 'Rows per page', exact: true })).toBeVisible(); // Rows-per-page visible
    await expect(panel).toContainText(/Page 1 of \d+/); // Page indicator shows page 1
  });

  test('finds an existing pipeline by name', async ({ page }) => { // Test: search by name
    await openPipelineList(page); // Switch to the Pipeline list
    const panel = pipelineListPanel(page); // The Pipeline panel
    const pipelineName = (await listRows(page).first().getByRole('cell').nth(1).innerText()).trim(); // Read a name from the first row
    await panel.getByPlaceholder('Search records...').fill(pipelineName); // Search for it
    await expect(panel.getByRole('cell', { name: pipelineName, exact: true }).first()).toBeVisible(); // Matching row appears
    await expect.poll(async () => { // Keep checking until...
      const names = await panel.locator('tbody tr td:nth-child(2)').allTextContents(); // ...read all names
      return names.length > 0 && names.every(name => name.toLowerCase().includes(pipelineName.toLowerCase())); // ...all contain the text
    }).toBe(true); // Pass once true
  });

  test('shows no matches for an unknown pipeline and restores the list when cleared', async ({ page }) => { // Test: no-match + clear
    await openPipelineList(page); // Switch to the Pipeline list
    const panel = pipelineListPanel(page); // The Pipeline panel
    const search = panel.getByPlaceholder('Search records...'); // Search box
    await search.fill(`pw-no-match-${randomUUID()}`); // Type a unique value that cannot exist
    await expect(panel.getByText('No records found', { exact: true })).toBeVisible({ timeout: 10_000 }); // Empty state appears
    await expect(panel.getByRole('button', { name: 'Open menu', exact: true })).toHaveCount(0); // No data rows remain
    await search.clear(); // Clear the search
    await expect(panel.getByRole('button', { name: 'Open menu', exact: true }).first()).toBeVisible({ timeout: 10_000 }); // Rows come back
  });

  test('switches the pipeline list between list and card layouts', async ({ page }) => { // Test: list/card view
    await openPipelineList(page); // Switch to the Pipeline list
    const panel = pipelineListPanel(page); // The Pipeline panel
    await panel.getByRole('button', { name: 'View', exact: true }).click(); // Open the View menu
    await expect(page.getByRole('menuitemradio', { name: 'List', exact: true })).toHaveAttribute('aria-checked', 'true'); // List is checked
    await page.getByRole('menuitemradio', { name: 'Card', exact: true }).click(); // Switch to Card
    await panel.getByRole('button', { name: 'View', exact: true }).click(); // Open View menu again
    await expect(page.getByRole('menuitemradio', { name: 'Card', exact: true })).toHaveAttribute('aria-checked', 'true'); // Card is checked
    // Restore the list layout so later runs start from the default view.
    await page.getByRole('menuitemradio', { name: 'List', exact: true }).click(); // Switch back to List
    await panel.getByRole('button', { name: 'View', exact: true }).click(); // Open View menu again
    await expect(page.getByRole('menuitemradio', { name: 'List', exact: true })).toHaveAttribute('aria-checked', 'true'); // List is checked
  });

  test('opens the Add menu with create and template options', async ({ page }) => { // Test: Add dropdown
    await openPipelineList(page); // Switch to the Pipeline list
    await pipelineListPanel(page).getByRole('button', { name: 'Add', exact: true }).click(); // Click Add
    await expect(page.getByRole('menu')).toBeVisible(); // The menu opens
    await expect(page.getByRole('menuitem', { name: 'From Scratch', exact: true })).toBeVisible(); // From Scratch option
    await expect(page.getByRole('menuitem', { name: 'Using Template', exact: true })).toBeVisible(); // Using Template option
    await page.keyboard.press('Escape'); // Close the menu
    await expect(page.getByRole('menu')).toBeHidden(); // Menu hidden
  });

  test('opens the Create Pipeline form, adds a stage and discards on cancel', async ({ page }) => { // Test: create draft + stage validation
    await openPipelineList(page); // Switch to the Pipeline list
    await pipelineListPanel(page).getByRole('button', { name: 'Add', exact: true }).click(); // Click Add
    await page.getByRole('menuitem', { name: 'From Scratch', exact: true }).click(); // Choose From Scratch
    const dialog = page.getByRole('dialog', { name: 'Create Pipeline', exact: true }); // The Create Pipeline dialog
    await expect(dialog).toBeVisible(); // Dialog is open
    const nameInput = dialog.getByPlaceholder('eg. Standard Sales Process'); // Name field
    const descriptionInput = dialog.getByPlaceholder('eg. This is the default pipeline for tracking new leads from initial contact through to becoming a paying customer.'); // Description field
    await expect(nameInput).toBeEditable(); // Name editable
    await expect(descriptionInput).toBeEditable(); // Description editable
    await expect(dialog.getByRole('combobox', { name: 'Flow Direction *', exact: true })).toContainText('Left to right'); // Flow Direction default
    await expect(dialog.getByRole('switch', { name: 'Publish Status', exact: true })).toBeVisible(); // Publish Status switch
    for (const color of [/Default \(no color\)/, /Colored dot/, /Background tint/]) { // Color choices
      await expect(dialog.getByRole('button', { name: color })).toBeVisible(); // Each color option visible
    }
    await expect(dialog.getByRole('button', { name: 'Create', exact: true })).toBeEnabled(); // Create enabled
    await nameInput.fill('PW pipeline draft only'); // Type a draft name
    await descriptionInput.fill('Created by Playwright, discarded without saving.'); // Type a draft description
    await dialog.getByRole('button', { name: 'Add stage', exact: true }).click(); // Add a stage
    await expect(dialog.getByRole('textbox', { name: 'Stage name', exact: true })).toBeVisible(); // Stage name box appears
    await expect(dialog.getByText('Stage name is required', { exact: true })).toBeVisible(); // Stage validation message
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel without saving
    await expect(dialog).toBeHidden(); // Dialog closes

    await pipelineListPanel(page).getByRole('button', { name: 'Add', exact: true }).click(); // Reopen Add
    await page.getByRole('menuitem', { name: 'From Scratch', exact: true }).click(); // Choose From Scratch again
    await expect(nameInput).toHaveValue(''); // Draft name was discarded
    await expect(descriptionInput).toHaveValue(''); // Draft description was discarded
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Close the dialog
  });

  test('browses the pipeline template library', async ({ page }) => { // Test: template library
    await openPipelineList(page); // Switch to the Pipeline list
    await pipelineListPanel(page).getByRole('button', { name: 'Add', exact: true }).click(); // Click Add
    await page.getByRole('menuitem', { name: 'Using Template', exact: true }).click(); // Choose Using Template
    const dialog = page.getByRole('dialog', { name: 'Pipeline Templates', exact: true }); // Template library dialog
    await expect(dialog).toBeVisible(); // Dialog is open
    await expect(dialog.getByRole('textbox', { name: 'Search by name, keyword, or tag', exact: true })).toBeEditable(); // Template search box
    await expect(dialog.getByRole('combobox').first()).toBeVisible(); // A filter dropdown visible
    await expect(dialog.getByRole('button', { name: 'Use template', exact: true }).first()).toBeVisible(); // A Use template button exists
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close the library
    await expect(dialog).toBeHidden(); // Dialog closes
  });

  test('opens a read-only pipeline settings details view', async ({ page }) => { // Test: View details
    await openPipelineList(page); // Switch to the Pipeline list
    const pipelineName = (await listRows(page).first().getByRole('cell').nth(1).innerText()).trim(); // Read a pipeline name
    await openFirstRowMenu(page); // Open the first row menu
    await page.getByRole('menuitem', { name: 'View', exact: true }).click(); // Click View
    const dialog = page.getByRole('dialog', { name: 'Pipeline Settings Details', exact: true }); // Details dialog
    await expect(dialog).toBeVisible(); // Dialog is open
    await expect(dialog.getByRole('heading', { name: pipelineName, exact: true })).toBeVisible(); // Heading shows the name
    await expect(dialog.getByText('Configuration & Status', { exact: true })).toBeVisible(); // Configuration section
    await expect(dialog.getByText('Access & Privacy', { exact: true })).toBeVisible(); // Access section
    await expect(dialog.getByRole('button', { name: 'Edit Pipeline', exact: true })).toBeVisible(); // Edit Pipeline button
    await dialog.getByRole('button', { name: 'Close', exact: true }).first().click(); // Close the dialog
    await expect(dialog).toBeHidden(); // Dialog closes
  });

  test('opens Edit Pipeline with current values and discards unsaved edits', async ({ page }) => { // Test: edit discard
    await openPipelineList(page); // Switch to the Pipeline list
    const pipelineName = (await listRows(page).first().getByRole('cell').nth(1).innerText()).trim(); // Read a pipeline name
    await openFirstRowMenu(page); // Open the row menu
    await page.getByRole('menuitem', { name: 'Edit', exact: true }).click(); // Click Edit
    const dialog = page.getByRole('dialog', { name: 'Edit Pipeline', exact: true }); // Edit dialog
    const nameInput = dialog.getByPlaceholder('eg. Standard Sales Process'); // Name field
    await expect(nameInput).toHaveValue(pipelineName); // Name pre-filled
    await expect(dialog.getByRole('switch', { name: 'Publish Status', exact: true })).toBeVisible(); // Publish Status switch
    await expect(dialog.getByRole('button', { name: 'Update', exact: true })).toBeVisible(); // Update button
    await nameInput.fill(`${pipelineName} pw edit`); // Change the name (do not save)
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel
    await expect(dialog).toBeHidden(); // Dialog closes

    await openFirstRowMenu(page); // Reopen the row menu
    await page.getByRole('menuitem', { name: 'Edit', exact: true }).click(); // Click Edit again
    await expect(nameInput).toHaveValue(pipelineName); // Original name is back
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Close the dialog
  });

  // Group C - Pipeline list, cards, actions, details and editing (68-95)

  test('shows a Published switch on every pipeline row', async ({ page }) => { // H1: row switches
    await openPipelineList(page); // Switch to the Pipeline list
    const rows = listRows(page); // The data rows
    const rowCount = await rows.count(); // How many rows are visible?
    test.skip(rowCount === 0, 'No pipelines exist, so there are no Published switches.'); // Skip when the list is empty
    for (let index = 0; index < rowCount; index++) { // For every data row...
      await expect(rows.nth(index).getByRole('switch')).toBeVisible(); // ...its Published switch is visible
    }
  });

  test('shows dates in the Created At and Updated At columns', async ({ page }) => { // H2: date cells
    await openPipelineList(page); // Switch to the Pipeline list
    const rows = listRows(page); // The data rows
    const rowCount = await rows.count(); // How many rows are visible?
    test.skip(rowCount === 0, 'No pipelines exist, so there are no date cells to check.'); // Skip when the list is empty
    const datePattern = /^[A-Z][a-z]{2} \d{1,2}, \d{4}$/; // e.g. "Dec 15, 2026"
    for (let index = 0; index < rowCount; index++) { // For every data row...
      const created = (await rows.nth(index).getByRole('cell').nth(4).innerText()).trim(); // Read Created At
      const updated = (await rows.nth(index).getByRole('cell').nth(5).innerText()).trim(); // Read Updated At
      expect(created).toMatch(datePattern); // Created At shows a date
      expect(updated).toMatch(datePattern); // Updated At shows a date
    }
  });

  test('shows the Actions header with an Open menu button per row', async ({ page }) => { // H3: actions column
    await openPipelineList(page); // Switch to the Pipeline list
    const panel = pipelineListPanel(page); // The Pipeline panel
    await expect(panel.getByRole('columnheader', { name: 'Actions', exact: true })).toBeVisible(); // Actions header visible
    const rows = listRows(page); // The data rows
    const rowCount = await rows.count(); // How many rows are visible?
    test.skip(rowCount === 0, 'No pipelines exist, so there are no row menus.'); // Skip when the list is empty
    for (let index = 0; index < rowCount; index++) { // For every data row...
      await expect(rows.nth(index).getByRole('button', { name: 'Open menu', exact: true })).toBeVisible(); // ...the row menu button is visible
    }
  });

  test('shows a Total badge equal to the visible rows', async ({ page }) => { // H4: Total badge
    await openPipelineList(page); // Switch to the Pipeline list
    const panel = pipelineListPanel(page); // The Pipeline panel
    const total = await readTotalBadge(panel); // Read the badge number
    test.skip(total > 20, 'More than one page of pipelines, so the badge cannot equal the visible rows.'); // Skip when paging is needed
    const rowCount = await listRows(page).count(); // Rows actually rendered
    expect(rowCount).toBe(total); // Single page, so rows equal the badge
  });

  test('shows a Total badge that matches the visible rows', async ({ page }) => { // B13: Total badge
    await openPipelineList(page); // Switch to the Pipeline list
    const panel = pipelineListPanel(page); // The Pipeline panel
    const total = await readTotalBadge(panel); // Read the badge number
    expect(total).toBeGreaterThanOrEqual(0); // Badge always shows a number
    if (total <= 20) { // Only one page, so the counts must match
      const rowCount = await listRows(page).count(); // Rows actually rendered
      expect(rowCount).toBe(total); // Single page, so rows equal the badge
    }
  });

  test('selects one row and shows the footer counter', async ({ page }) => { // H5: row selection
    await openPipelineList(page); // Switch to the Pipeline list
    const panel = pipelineListPanel(page); // The Pipeline panel
    const rows = listRows(page); // The data rows
    const rowCount = await rows.count(); // Number of rows
    test.skip(rowCount === 0, 'No pipelines exist, so there is nothing to select.'); // Skip when the list is empty
    const firstCheckbox = rows.first().getByRole('checkbox', { name: 'Select row', exact: true }); // Row selection checkbox
    await firstCheckbox.check(); // Tick the first row
    await expect(panel.getByText(new RegExp(`^1 of ${rowCount} rows selected\\.$`))).toBeVisible(); // Footer shows one selected row
    await firstCheckbox.uncheck(); // Untick the row
    await expect(panel.getByText(new RegExp(`^0 of ${rowCount} rows selected\\.$`))).toBeVisible(); // Footer shows none selected
  });

  test('selects one pipeline row and updates the footer counter', async ({ page }) => { // B14: row selection
    await openPipelineList(page); // Switch to the Pipeline list
    const panel = pipelineListPanel(page); // The Pipeline panel
    const rowCount = await listRows(page).count(); // Number of rows
    test.skip(rowCount === 0, 'No pipelines exist, so there is nothing to select.'); // Skip when the list is empty
    await listRows(page).first().getByRole('checkbox').check(); // Tick the first row
    await expect(panel.getByText(new RegExp(`^1 of ${rowCount} rows selected\\.$`))).toBeVisible(); // Footer shows one selected row
    await listRows(page).first().getByRole('checkbox').uncheck(); // Untick the row
    await expect(panel.getByText(new RegExp(`^0 of ${rowCount} rows selected\\.$`))).toBeVisible(); // Footer shows none selected
  });

  test('selects all rows with the header checkbox', async ({ page }) => { // H6: select all
    await openPipelineList(page); // Switch to the Pipeline list
    const panel = pipelineListPanel(page); // The Pipeline panel
    const rowCount = await listRows(page).count(); // Number of rows
    test.skip(rowCount === 0, 'No pipelines exist, so there is nothing to select.'); // Skip when the list is empty
    const selectAll = panel.getByRole('checkbox', { name: 'Select all', exact: true }); // Header checkbox
    await selectAll.check(); // Tick every row
    await expect(panel.getByText(new RegExp(`^${rowCount} of ${rowCount} rows selected\\.$`))).toBeVisible(); // Footer shows every row selected
    await selectAll.uncheck(); // Untick so the next run starts clean
    await expect(panel.getByText(new RegExp(`^0 of ${rowCount} rows selected\\.$`))).toBeVisible(); // Footer shows none selected
  });

  test('selects all pipeline rows with the header checkbox', async ({ page }) => { // B15: select all
    await openPipelineList(page); // Switch to the Pipeline list
    const panel = pipelineListPanel(page); // The Pipeline panel
    const rowCount = await listRows(page).count(); // Number of rows
    test.skip(rowCount === 0, 'No pipelines exist, so there is nothing to select.'); // Skip when the list is empty
    await panel.getByRole('checkbox', { name: 'Select all', exact: true }).check(); // Tick the header checkbox
    await expect(panel.getByText(new RegExp(`^${rowCount} of ${rowCount} rows selected\\.$`))).toBeVisible(); // Every row is selected
    await panel.getByRole('checkbox', { name: 'Select all', exact: true }).uncheck(); // Untick so the next run starts clean
    await expect(panel.getByText(new RegExp(`^0 of ${rowCount} rows selected\\.$`))).toBeVisible(); // Nothing is selected
  });

  test('sorts the list by the Name header in both directions', async ({ page }) => { // H7: header sort
    await openPipelineList(page); // Switch to the Pipeline list
    const panel = pipelineListPanel(page); // The Pipeline panel
    const nameCells = panel.locator('tbody tr td:nth-child(2)'); // The Name cells in the body
    const rowCount = await listRows(page).count(); // Number of rows
    test.skip(rowCount < 2, 'Need at least two pipelines to compare the sort order.'); // Skip with a single row
    const readNames = async () => (await nameCells.allInnerTexts()).map(name => name.trim()); // Read the Name column
    const before = await readNames(); // Order before sorting
    const nameHeader = panel.locator('thead th').nth(1).getByRole('button').first(); // The Name header menu button
    const sortBy = async (direction) => { // Pick Asc or Desc from the header menu
      await nameHeader.click(); // The header opens an Asc / Desc / Hide menu
      await page.getByRole('menuitem', { name: direction, exact: true }).click(); // Choose the direction (never Hide)
      await expect(nameCells).toHaveCount(before.length, { timeout: 20_000 }); // Wait for the rows to settle
      return readNames(); // Return the new order
    };
    const ascending = await sortBy('Asc'); // Sort A to Z
    expect(ascending).toEqual([...before].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))); // Names are A to Z
    const descending = await sortBy('Desc'); // Sort Z to A
    expect(descending).toEqual([...before].sort((a, b) => b.toLowerCase().localeCompare(a.toLowerCase()))); // Names are Z to A
    await sortBy('Asc'); // Leave the table in ascending order for the later tests
  });

  test('sorts the pipeline list by the Name column header', async ({ page }) => { // B18: sort by column
    await openPipelineList(page); // Switch to the Pipeline list
    const panel = pipelineListPanel(page); // The Pipeline panel
    const nameCells = panel.locator('tbody tr td:nth-child(2)'); // The Name cells in the body
    const rowCount = await listRows(page).count(); // Number of rows
    test.skip(rowCount < 2, 'Need at least two pipelines to compare the sort order.'); // Skip with a single row
    const readNames = async () => (await nameCells.allInnerTexts()).map(name => name.trim()); // Read the Name column
    const before = await readNames(); // Order before sorting
    const nameHeader = panel.locator('thead th').nth(1).getByRole('button').first(); // The Name header menu button
    await nameHeader.click(); // The header opens an Asc / Desc / Hide menu
    await page.getByRole('menuitem', { name: 'Asc', exact: true }).click(); // Choose ascending (A -> Z)
    await expect(nameCells).toHaveCount(before.length, { timeout: 20_000 }); // Wait for the rows to settle
    const ascending = await readNames(); // Order after sorting A -> Z
    expect(ascending).toEqual([...before].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))); // Rows are sorted A to Z
    await nameHeader.click(); // Reopen the header menu
    await page.getByRole('menuitem', { name: 'Desc', exact: true }).click(); // Choose descending (Z -> A)
    await expect(nameCells).toHaveCount(before.length, { timeout: 20_000 }); // Wait for the rows to settle
    const descending = await readNames(); // Order after sorting Z -> A
    expect(descending).toEqual([...before].sort((a, b) => b.toLowerCase().localeCompare(a.toLowerCase()))); // Rows are sorted Z to A
    await nameHeader.click(); // Restore ascending for the later tests
    await page.getByRole('menuitem', { name: 'Asc', exact: true }).click(); // Choose ascending again
    await expect(nameCells).toHaveCount(before.length, { timeout: 20_000 }); // Wait for the rows to settle
  });

  test('shows the pagination footer for a single page', async ({ page }) => { // H8: pagination footer
    await openPipelineList(page); // Switch to the Pipeline list
    const panel = pipelineListPanel(page); // The Pipeline panel
    const total = await readTotalBadge(panel); // Read the badge number
    test.skip(total > 20, 'More than one page of pipelines, so the single-page footer checks do not apply.'); // Skip when paging is needed
    await expect(panel.getByRole('combobox', { name: 'Rows per page', exact: true })).toContainText('20'); // Rows per page shows 20
    await expect(panel.getByText('Page 1 of 1', { exact: true })).toBeVisible(); // Only one page
    await expect(panel.getByRole('button', { name: 'Go to first page', exact: true })).toBeDisabled(); // First page is disabled on page 1
    await expect(panel.getByRole('button', { name: 'Go to previous page', exact: true })).toBeDisabled(); // Previous page is disabled on page 1
  });

  test('shows the paging controls for a single page', async ({ page }) => { // B16: pagination
    await openPipelineList(page); // Switch to the Pipeline list
    const panel = pipelineListPanel(page); // The Pipeline panel
    await expect(panel.getByRole('combobox', { name: 'Rows per page', exact: true })).toContainText('20'); // Default page size is 20
    const total = await readTotalBadge(panel); // Read the badge number
    test.skip(total > 20, 'More than one page of pipelines, so the single-page checks do not apply.'); // Skip when paging is needed
    await expect(panel.getByText('Page 1 of 1', { exact: true })).toBeVisible(); // Only one page
    await expect(panel.getByRole('button', { name: 'Go to first page', exact: true })).toBeDisabled(); // First is disabled on page 1
    await expect(panel.getByRole('button', { name: 'Go to previous page', exact: true })).toBeDisabled(); // Previous is disabled on page 1
  });

  test('opens the Rows per page dropdown and lists the page sizes', async ({ page }) => { // B17: rows per page
    await openPipelineList(page); // Switch to the Pipeline list
    const panel = pipelineListPanel(page); // The Pipeline panel
    await panel.getByRole('combobox', { name: 'Rows per page', exact: true }).click(); // Open the dropdown
    const options = page.getByRole('listbox').last().getByRole('option'); // Page size options
    await expect(options.first()).toBeVisible({ timeout: 10_000 }); // The options list is visible
    for (const size of ['20', '30', '40', '50']) { // Expected page sizes
      await expect(page.getByRole('option', { name: size, exact: true })).toBeVisible(); // Each size is listed
    }
    await page.keyboard.press('Escape'); // Close with Escape (do not change the page size)
    await expect(page.getByRole('listbox')).toBeHidden(); // Dropdown is closed
  });

  test('shows every pipeline card detail in Card layout', async ({ page }) => { // B12: card layout content
    await openPipelineList(page); // Switch to the Pipeline list
    const panel = pipelineListPanel(page); // The Pipeline panel
    await panel.getByRole('button', { name: 'View', exact: true }).click(); // Open the View menu
    await page.getByRole('menuitemradio', { name: 'Card', exact: true }).click(); // Switch to Card layout
    const cards = panel.getByRole('article'); // Each pipeline is an article card
    await expect(cards.first()).toBeVisible({ timeout: 20_000 }); // At least one card is shown
    const cardCount = await cards.count(); // Number of cards on screen
    test.skip(cardCount === 0, 'No pipelines exist, so there are no cards to inspect.'); // Skip when the list is empty
    for (let index = 0; index < cardCount; index++) { // Check every card
      const card = cards.nth(index); // The current card
      await expect(card).toContainText(/pipeline/i); // PIPELINE type label
      await expect(card.getByRole('heading')).toBeVisible(); // Card title
      await expect(card.getByText(/^(Published|Draft)$/)).toBeVisible(); // Published or draft badge
      await expect(card).toContainText(/\d+ stages?/); // "N stages" counter
      await expect(card).toContainText('Unassigned'); // Assignment label
      await expect(card).toContainText(/Updated .+ ago/); // Relative update time
      await expect(card.getByText('Open pipeline', { exact: true })).toBeVisible(); // Open pipeline affordance
    }
    await ensureListLayout(panel); // Switch back to the list layout
  });

  test('opens the pipeline details from the Open pipeline card affordance', async ({ page }) => { // B20: open pipeline
    await openPipelineList(page); // Switch to the Pipeline list
    const panel = pipelineListPanel(page); // The Pipeline panel
    await panel.getByRole('button', { name: 'View', exact: true }).click(); // Open the View menu
    await page.getByRole('menuitemradio', { name: 'Card', exact: true }).click(); // Switch to Card layout
    const card = panel.getByRole('article').first(); // The first pipeline card
    await expect(card).toBeVisible({ timeout: 20_000 }); // Card is rendered
    const cardName = (await card.getByRole('heading').innerText()).trim(); // Title of that card
    await card.getByText('Open pipeline', { exact: true }).click({ force: true }); // Click the Open pipeline affordance
    const dialog = page.getByRole('dialog', { name: 'Pipeline Settings Details', exact: true }); // Details dialog opens
    await expect(dialog).toBeVisible({ timeout: 20_000 }); // Dialog is on screen
    await expect(dialog.getByRole('heading', { name: cardName, exact: true })).toBeVisible(); // Dialog shows the same pipeline
    await dialog.getByRole('button', { name: 'Close', exact: true }).first().click(); // Close the dialog
    await expect(dialog).toBeHidden(); // Dialog closes
    await ensureListLayout(panel); // Switch back to the list layout
  });

  test('shows the Actions label and View / Edit in the row menu', async ({ page }) => { // H9: row menu items
    await openPipelineList(page); // Switch to the Pipeline list
    test.skip((await listRows(page).count()) === 0, 'No pipelines exist, so there is no row menu to open.'); // Skip when the list is empty
    await openFirstRowMenu(page); // Open the first row menu
    const menu = page.getByRole('menu'); // The open menu
    await expect(menu.getByText('Actions', { exact: true })).toBeVisible(); // The "Actions" label is shown
    await expect(page.getByRole('menuitem', { name: 'View', exact: true })).toBeVisible(); // View item is offered
    await expect(page.getByRole('menuitem', { name: 'Edit', exact: true })).toBeVisible(); // Edit item is offered
    await page.keyboard.press('Escape'); // Close the menu without choosing anything
    await expect(menu).toBeHidden(); // Menu hidden
  });

  test('does not offer a Delete item in the row menu', async ({ page }) => { // H10: no Delete item
    await openPipelineList(page); // Switch to the Pipeline list
    test.skip((await listRows(page).count()) === 0, 'No pipelines exist, so there is no row menu to open.'); // Skip when the list is empty
    await openFirstRowMenu(page); // Open the first row menu
    const menu = page.getByRole('menu'); // The open menu
    await expect(menu.getByRole('menuitem', { name: /Delete/i })).toHaveCount(0); // No Delete menu item exists
    await page.keyboard.press('Escape'); // Close the menu
    await expect(menu).toBeHidden(); // Menu hidden
  });

  test('shows only View and Edit in the pipeline row menu', async ({ page }) => { // B19: row menu items
    await openPipelineList(page); // Switch to the Pipeline list
    test.skip((await listRows(page).count()) === 0, 'No pipelines exist, so there is no row menu to open.'); // Skip when the list is empty
    await openFirstRowMenu(page); // Open the first row menu
    await expect(page.getByRole('menuitem', { name: 'View', exact: true })).toBeVisible(); // View item
    await expect(page.getByRole('menuitem', { name: 'Edit', exact: true })).toBeVisible(); // Edit item
    await expect(page.getByRole('menuitem', { name: /Delete|Duplicate/i })).toHaveCount(0); // No destructive or duplicate items
    await page.keyboard.press('Escape'); // Close the menu without choosing anything
    await expect(page.getByRole('menu')).toBeHidden(); // Menu hidden
  });

  test('opens the Pipeline Settings Details side panel', async ({ page }) => { // H11: details panel shell
    await openPipelineList(page); // Switch to the Pipeline list
    const dialog = await openPipelineDetails(page); // Open the read-only details panel
    await expect(dialog.getByRole('heading', { name: 'Pipeline Settings Details', exact: true })).toBeVisible(); // Panel title
    await expect(dialog.getByText('Review pipeline configuration and stage details', { exact: true })).toBeVisible(); // Panel subtitle
    await dialog.getByRole('button', { name: 'Close', exact: true }).first().click(); // Close with the X at the top right
    await expect(dialog).toBeHidden(); // Panel closes
  });

  test('shows the pipeline summary card at the top of the details panel', async ({ page }) => { // H12: summary card
    await openPipelineList(page); // Switch to the Pipeline list
    const firstRow = listRows(page).first(); // The first pipeline row
    const pipelineName = (await firstRow.getByRole('cell').nth(1).innerText()).trim(); // Its name
    const description = (await firstRow.getByRole('cell').nth(2).innerText()).trim(); // Its description
    const dialog = await openPipelineDetails(page); // Open the details panel
    const topCard = dialog.locator('.rounded-xl').first(); // The summary card (first rounded panel)
    await expect(topCard).not.toContainText('Configuration & Status'); // Make sure this really is the top card
    await expect(topCard.getByText('OPPORTUNITY', { exact: true })).toBeVisible(); // The OPPORTUNITY tag
    await expect(topCard).toContainText(/Published|Draft/); // The Published / Draft status
    await expect(topCard.getByRole('heading', { name: pipelineName, exact: true })).toBeVisible(); // The pipeline name
    if (description) { // Only pipelines with a description can show one
      await expect(topCard).toContainText(description); // The description is rendered
    }
    await dialog.getByRole('button', { name: 'Close', exact: true }).first().click(); // Close the panel
    await expect(dialog).toBeHidden(); // Panel closes
  });

  test('shows the six Configuration & Status boxes', async ({ page }) => { // H13: configuration boxes
    await openPipelineList(page); // Switch to the Pipeline list
    const rowSwitch = listRows(page).first().getByRole('switch'); // The row's Published switch
    const status = (await rowSwitch.getAttribute('aria-checked')) === 'true' ? 'Published' : 'Draft'; // Its status label
    const dialog = await openPipelineDetails(page); // Open the details panel
    const grid = dialog.locator('.grid-cols-3').first(); // The three-column box grid
    const boxes = grid.locator(':scope > div'); // The individual boxes
    await expect(boxes).toHaveCount(6); // Exactly six boxes
    const expected = [ // Label plus the value each box must show
      ['Type', /^OPPORTUNITY$/i], // Type box
      ['Status', new RegExp(`^${status}$`, 'i')], // Status box
      ['Forked', /^(No|Yes)$/i], // Forked box
      ['Flow Direction', /^(LTR|RTL)$/i], // Flow Direction box
      ['Stage Display', /^(none|dot|tint)$/i], // Stage Display box
      ['Stages', /^\d+$/], // Stages box
    ];
    for (let index = 0; index < expected.length; index++) { // For every box...
      const [label, value] = expected[index]; // ...its label and value
      await expect(boxes.nth(index)).toContainText(label); // Label is shown
      await expect(boxes.nth(index).locator('p')).toHaveText(value); // Value is shown
    }
    await dialog.getByRole('button', { name: 'Close', exact: true }).first().click(); // Close the panel
    await expect(dialog).toBeHidden(); // Panel closes
  });

  test('shows the Private Pipeline note in Access & Privacy', async ({ page }) => { // H14: access & privacy
    await openPipelineList(page); // Switch to the Pipeline list
    const dialog = await openPipelineDetails(page); // Open the details panel
    await expect(dialog.getByText('Access & Privacy', { exact: true })).toBeVisible(); // Section heading
    await expect(dialog.getByText('Private Pipeline', { exact: true })).toBeVisible(); // Private Pipeline label
    await expect(dialog.getByText('This pipeline is private and has not been shared.', { exact: true })).toBeVisible(); // Privacy note
    await dialog.getByRole('button', { name: 'Close', exact: true }).first().click(); // Close the panel
    await expect(dialog).toBeHidden(); // Panel closes
  });

  test('matches the Stages box with the stage badge and stage rows', async ({ page }) => { // H15: stages consistency
    await openPipelineList(page); // Switch to the Pipeline list
    const dialog = await openPipelineDetails(page); // Open the details panel
    const stagesBox = dialog.locator('.grid-cols-3').first().locator(':scope > div').nth(5); // The Stages box
    const stagesNumber = Number((await stagesBox.locator('p').innerText()).trim()); // Number inside the box
    const badge = dialog.getByText(/^\d+\s+Stages?$/); // The "N Stage(s)" badge
    await expect(badge).toBeVisible(); // The badge is shown
    const badgeNumber = Number((await badge.innerText()).match(/\d+/)[0]); // Number inside the badge
    expect(badgeNumber).toBe(stagesNumber); // Badge matches the Stages box
    const stageRowCount = await dialog.locator('.space-y-2').first().locator(':scope > div').count(); // Stage rows listed
    expect(stageRowCount).toBe(stagesNumber); // Rows match the Stages box
    await dialog.getByRole('button', { name: 'Close', exact: true }).first().click(); // Close the panel
    await expect(dialog).toBeHidden(); // Panel closes
  });

  test('shows Created At and Last Updated timestamps in Activity', async ({ page }) => { // H16: activity
    await openPipelineList(page); // Switch to the Pipeline list
    const dialog = await openPipelineDetails(page); // Open the details panel
    await expect(dialog.getByText('Activity', { exact: true })).toBeVisible(); // Activity heading
    const timePattern = /\d{1,2} [A-Z][a-z]{2} \d{4}, \d{1,2}:\d{2} (AM|PM)/; // Date plus time format
    const createdBox = dialog.getByText('Created At', { exact: true }).locator('..').locator('..'); // Created At box
    const updatedBox = dialog.getByText('Last Updated', { exact: true }).locator('..').locator('..'); // Last Updated box
    await expect(createdBox).toContainText(timePattern); // Created At has a date and time
    await expect(updatedBox).toContainText(timePattern); // Last Updated has a date and time
    await dialog.getByRole('button', { name: 'Close', exact: true }).first().click(); // Close the panel
    await expect(dialog).toBeHidden(); // Panel closes
  });

  test('shows the footer buttons and closes the details panel with the X', async ({ page }) => { // H17: footer + X
    await openPipelineList(page); // Switch to the Pipeline list
    const dialog = await openPipelineDetails(page); // Open the details panel
    await expect(dialog.getByRole('button', { name: 'Close', exact: true })).toHaveCount(2); // X plus footer Close
    await expect(dialog.getByRole('button', { name: 'Edit Pipeline', exact: true })).toBeVisible(); // Footer Edit Pipeline
    await dialog.getByRole('button', { name: 'Close', exact: true }).first().click(); // Click the X at the top right
    await expect(dialog).toBeHidden(); // Panel closes
  });

  test('opens Edit Pipeline from the details panel', async ({ page }) => { // H18: details -> edit
    await openPipelineList(page); // Switch to the Pipeline list
    const details = await openPipelineDetails(page); // Open the details panel
    await details.getByRole('button', { name: 'Edit Pipeline', exact: true }).click(); // Click Edit Pipeline
    const edit = page.getByRole('dialog', { name: 'Edit Pipeline', exact: true }); // The edit panel replaces it
    await expect(edit).toBeVisible({ timeout: 20_000 }); // Edit panel is open
    await expect(details).toBeHidden(); // Details panel is replaced
    await edit.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel
    await expect(edit).toBeHidden(); // Panel closes
  });

  test('opens the Edit Pipeline panel with its title and subtitle', async ({ page }) => { // H19: edit shell
    await openPipelineList(page); // Switch to the Pipeline list
    const edit = await openEditPipeline(page); // Open the edit panel
    await expect(edit.getByRole('heading', { name: 'Edit Pipeline', exact: true })).toBeVisible(); // Panel title
    await expect(edit.getByText('Update pipeline details, stages, and configuration', { exact: true })).toBeVisible(); // Panel subtitle
    await edit.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel
    await expect(edit).toBeHidden(); // Panel closes
  });

  test('prefills the name, required marker and description in Edit Pipeline', async ({ page }) => { // H20: prefilled fields
    await openPipelineList(page); // Switch to the Pipeline list
    const firstRow = listRows(page).first(); // The first pipeline row
    const pipelineName = (await firstRow.getByRole('cell').nth(1).innerText()).trim(); // Its name
    const description = (await firstRow.getByRole('cell').nth(2).innerText()).trim(); // Its description
    const edit = await openEditPipeline(page); // Open the edit panel
    const nameInput = edit.getByPlaceholder('eg. Standard Sales Process'); // Name field
    await expect(nameInput).toHaveValue(pipelineName); // Name is pre-filled
    const nameLabel = edit.locator('label').first(); // The Name label
    await expect(nameLabel).toContainText('Name'); // Label text
    await expect(nameLabel.locator('span.text-destructive')).toHaveText('*'); // Red required star
    const descriptionInput = edit.getByPlaceholder('eg. This is the default pipeline for tracking new leads from initial contact through to becoming a paying customer.'); // Description field
    if (description) { // Only pipelines with a description can prefill one
      expect((await descriptionInput.inputValue()).trim()).toBe(description); // Description is pre-filled
    }
    await expect(edit.getByRole('combobox')).toContainText('Left to right'); // Flow Direction default
    await edit.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel
    await expect(edit).toBeHidden(); // Panel closes
  });

  test('matches Publish Status with the Published switch of the row', async ({ page }) => { // H21: publish state
    await openPipelineList(page); // Switch to the Pipeline list
    const rowChecked = await listRows(page).first().getByRole('switch').getAttribute('aria-checked'); // Row switch state
    const edit = await openEditPipeline(page); // Open the edit panel
    await expect(edit.getByRole('switch')).toHaveAttribute('aria-checked', rowChecked); // Both match (never toggled)
    await edit.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel
    await expect(edit).toBeHidden(); // Panel closes
  });

  test('shows the three display colour options with one selected', async ({ page }) => { // H22: display colours
    await openPipelineList(page); // Switch to the Pipeline list
    const edit = await openEditPipeline(page); // Open the edit panel
    const colorCards = edit.getByRole('button', { name: /Default \(no color\)|Colored dot|Background tint/ }); // The three colour cards
    await expect(colorCards).toHaveCount(3); // All three are present
    await expect(colorCards.nth(0)).toBeVisible(); // Default (no color)
    await expect(colorCards.nth(1)).toBeVisible(); // Colored dot
    await expect(colorCards.nth(2)).toBeVisible(); // Background tint
    let selected = 0; // How many cards look selected?
    for (let index = 0; index < 3; index++) { // For every colour card...
      const classes = ((await colorCards.nth(index).getAttribute('class')) || '').split(/\s+/); // ...read its classes
      if (classes.includes('border-primary')) selected += 1; // Selected cards use border-primary
    }
    expect(selected).toBe(1); // Exactly one card is selected
    await edit.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel
    await expect(edit).toBeHidden(); // Panel closes
  });

  test('shows the Stages section with an add plus and a full stage row', async ({ page }) => { // H23: stages section
    await openPipelineList(page); // Switch to the Pipeline list
    const rows = listRows(page); // The data rows
    const rowCount = await rows.count(); // How many pipelines are listed?
    test.skip(rowCount === 0, 'No pipelines exist, so there is no Edit panel to inspect.'); // Skip when the list is empty
    const edit = page.getByRole('dialog', { name: 'Edit Pipeline', exact: true }); // The Edit panel locator
    const colorInputs = edit.locator('input[type="color"]'); // One colour swatch per stage row
    let stageCount = 0; // Number of stages in the open panel
    for (let index = 0; index < rowCount && stageCount === 0; index++) { // Try each row until one has stages
      await rows.nth(index).getByRole('button', { name: 'Open menu', exact: true }).click(); // Open that row's menu
      await page.getByRole('menuitem', { name: 'Edit', exact: true }).click(); // Choose Edit
      await expect(edit).toBeVisible({ timeout: 20_000 }); // Wait for the panel
      stageCount = await colorInputs.count(); // Count the stage colour swatches
      if (stageCount === 0) { // No stages in this pipeline...
        await edit.getByRole('button', { name: 'Cancel', exact: true }).click(); // ...close the panel
        await expect(edit).toBeHidden(); // Panel closed
      }
    }
    test.skip(stageCount === 0, 'No pipeline has stages, so there is no stage row to inspect.'); // Skip when every pipeline has no stages
    await expect(edit.getByRole('heading', { name: 'Stages', exact: true })).toBeVisible(); // Stages heading
    await expect(edit.getByText('Add Pipeline Stages', { exact: true })).toBeVisible(); // Helper text
    await expect(edit.getByRole('heading', { name: 'Stages', exact: true }).locator('svg.lucide-plus')).toBeVisible(); // Plus (add) icon
    for (const input of await colorInputs.all()) { // Check every stage without editing it
      const stage = input.locator('xpath=ancestor::div[contains(@class,"rounded-xl")][1]'); // Stage row
      await stage.scrollIntoViewIfNeeded(); // Allow long lists
      await expect(stage.locator('button[aria-roledescription="sortable"]')).toBeVisible(); // Drag handle
      await expect(stage.locator('input[type="color"]')).toBeVisible(); // Colour swatch
      await expect(stage.locator('svg.lucide-pen-line')).toBeVisible(); // Edit (pen) icon
      await expect(stage.locator('svg.lucide-trash2')).toBeVisible(); // Delete (trash) icon
      await expect(stage.locator('svg.lucide-circle-pause')).toBeVisible(); // Pause icon
    }
    await edit.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel (icons are never clicked)
    await expect(edit).toBeHidden(); // Panel closes
  });

  test('clears the name, shows it invalid and keeps the original after Cancel', async ({ page }) => { // H24: required name
    await openPipelineList(page); // Switch to the Pipeline list
    const pipelineName = (await listRows(page).first().getByRole('cell').nth(1).innerText()).trim(); // Read the original name
    const edit = await openEditPipeline(page); // Open the edit panel
    const nameInput = edit.getByPlaceholder('eg. Standard Sales Process'); // Name field
    const updateButton = edit.getByRole('button', { name: 'Update', exact: true }); // Update button (never clicked)
    await nameInput.fill(''); // Clear the required name
    await expect(nameInput).toHaveAttribute('aria-invalid', 'true'); // Field turns invalid
    await expect(updateButton).toBeVisible(); // Update stays visible
    await expect(updateButton).toBeEnabled(); // Update is still enabled
    await edit.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel without saving
    await expect(edit).toBeHidden(); // Panel closes
    const reopened = await openEditPipeline(page); // Reopen the panel
    await expect(reopened.getByPlaceholder('eg. Standard Sales Process')).toHaveValue(pipelineName); // Original name is back
    await reopened.getByRole('button', { name: 'Cancel', exact: true }).click(); // Close the panel
    await expect(reopened).toBeHidden(); // Panel closes
  });

  test('shows Cancel and Update and closes Edit Pipeline with Cancel', async ({ page }) => { // H25: footer buttons
    await openPipelineList(page); // Switch to the Pipeline list
    const edit = await openEditPipeline(page); // Open the edit panel
    await expect(edit.getByRole('button', { name: 'Cancel', exact: true })).toBeVisible(); // Cancel visible
    await expect(edit.getByRole('button', { name: 'Update', exact: true })).toBeVisible(); // Update visible
    await edit.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel
    await expect(edit).toBeHidden(); // Panel closes
  });

  // =========================================================================
  // Group C (96-105) Create Pipeline form (From Scratch) — drafts only, always cancelled
  // =========================================================================

  test('requires a pipeline name before creating', async ({ page }) => { // C21: required name
    await openPipelineList(page); // Switch to the Pipeline list
    const dialog = await openCreatePipeline(page); // Open the Create Pipeline form
    const nameInput = dialog.getByPlaceholder('eg. Standard Sales Process'); // The Name field
    await expect(nameInput).toHaveValue(''); // Name starts empty
    await nameInput.fill('PW validation draft'); // Start a new draft
    await nameInput.clear(); // Trigger validation without submitting
    await nameInput.blur(); // Leave the required field
    await expect(nameInput).toHaveAttribute('aria-invalid', 'true'); // The field is marked invalid
    await expect(dialog).toBeVisible(); // The dialog stayed open, nothing was created
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel
    await expect(dialog).toBeHidden(); // Dialog closes
  });

  test('starts with Publish Status switched off', async ({ page }) => { // C22: publish default
    await openPipelineList(page); // Switch to the Pipeline list
    const dialog = await openCreatePipeline(page); // Open the Create Pipeline form
    const publishSwitch = dialog.getByRole('switch', { name: 'Publish Status', exact: true }); // The Publish Status switch
    await expect(publishSwitch).toBeVisible(); // Switch is visible
    await expect(publishSwitch).toHaveAttribute('aria-checked', 'false'); // It is OFF by default
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel
    await expect(dialog).toBeHidden(); // Dialog closes
  });

  test('toggles Publish Status on and discards the draft', async ({ page }) => { // C23: publish toggle
    await openPipelineList(page); // Switch to the Pipeline list
    const dialog = await openCreatePipeline(page); // Open the Create Pipeline form
    const publishSwitch = dialog.getByRole('switch', { name: 'Publish Status', exact: true }); // The Publish Status switch
    await publishSwitch.click(); // Turn publishing on
    await expect(publishSwitch).toHaveAttribute('aria-checked', 'true'); // Switch is ON
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel without saving
    await expect(dialog).toBeHidden(); // Dialog closes
    const reopened = await openCreatePipeline(page); // Reopen the form
    await expect(reopened.getByRole('switch', { name: 'Publish Status', exact: true })).toHaveAttribute('aria-checked', 'false'); // Draft state was discarded
    await reopened.getByRole('button', { name: 'Cancel', exact: true }).click(); // Close the dialog
  });

  test('lists the flow direction options', async ({ page }) => { // C24: flow direction
    await openPipelineList(page); // Switch to the Pipeline list
    const dialog = await openCreatePipeline(page); // Open the Create Pipeline form
    const flow = dialog.getByRole('combobox', { name: 'Flow Direction *', exact: true }); // The flow direction dropdown
    await expect(flow).toContainText('Left to right'); // Default is left to right
    await flow.click(); // Open the dropdown
    const options = page.getByRole('listbox').last().getByRole('option'); // Flow direction options
    await expect(options.first()).toBeVisible({ timeout: 10_000 }); // Options are listed
    await expect(page.getByRole('option', { name: 'Left to right', exact: true })).toBeVisible(); // Left to right is offered
    await expect(page.getByRole('option', { name: 'Right to left', exact: true })).toBeVisible(); // Right to left is offered
    await page.getByRole('option', { name: 'Left to right', exact: true }).click(); // Keep the default without dismissing the draft
    await expect(page.getByRole('listbox')).toBeHidden(); // Dropdown is closed
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel
    await expect(dialog).toBeHidden(); // Dialog closes
  });

  test('switches the stage display colour option', async ({ page }) => { // C25: display colours
    await openPipelineList(page); // Switch to the Pipeline list
    const dialog = await openCreatePipeline(page); // Open the Create Pipeline form
    const selectedStyle = /(^|\s)border-primary(\s|$)/; // A selected colour card is outlined with border-primary
    const defaultCard = dialog.getByRole('button', { name: /Default \(no color\)/ }); // Default colour card
    const dotCard = dialog.getByRole('button', { name: /Colored dot/ }); // Colored dot card
    const tintCard = dialog.getByRole('button', { name: /Background tint/ }); // Background tint card
    await expect(defaultCard).toHaveClass(selectedStyle); // Default (no color) is selected first
    await dotCard.click(); // Pick Colored dot
    await expect(dotCard).toHaveClass(selectedStyle); // Colored dot becomes selected
    await expect(defaultCard).not.toHaveClass(selectedStyle); // Default is no longer selected
    await tintCard.click(); // Pick Background tint
    await expect(tintCard).toHaveClass(selectedStyle); // Background tint becomes selected
    await defaultCard.click(); // Restore the default option before leaving
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel
    await expect(dialog).toBeHidden(); // Dialog closes
  });

  test('shows the empty stages message before adding a stage', async ({ page }) => { // C26: empty stages
    await openPipelineList(page); // Switch to the Pipeline list
    const dialog = await openCreatePipeline(page); // Open the Create Pipeline form
    await expect(dialog.getByText('No stages yet. Add one to start your pipeline.', { exact: true })).toBeVisible(); // Empty stages helper text
    await expect(dialog.getByRole('textbox', { name: 'Stage name', exact: true })).toHaveCount(0); // No stage rows yet
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel
    await expect(dialog).toBeHidden(); // Dialog closes
  });

  test('adds a stage and removes it again', async ({ page }) => { // C27: add + delete stage
    await openPipelineList(page); // Switch to the Pipeline list
    const dialog = await openCreatePipeline(page); // Open the Create Pipeline form
    const stageRows = dialog.getByRole('textbox', { name: 'Stage name', exact: true }); // Stage name inputs
    await dialog.getByRole('button', { name: 'Add stage', exact: true }).click(); // Add one stage
    await expect(stageRows).toHaveCount(1); // One stage row appears
    await expect(dialog.getByRole('button', { name: 'Remove stage 1', exact: true })).toBeVisible(); // Inspect only
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Discard the entire draft
    const reopened = await openCreatePipeline(page); // Start fresh
    await expect(stageRows).toHaveCount(0); // No draft stage remains
    await expect(reopened.getByText('No stages yet. Add one to start your pipeline.', { exact: true })).toBeVisible(); // Empty state
    await reopened.getByRole('button', { name: 'Cancel', exact: true }).click(); // Close safely
  });

  test('adds three named stages and keeps their values', async ({ page }) => { // C28: multiple stages
    await openPipelineList(page); // Switch to the Pipeline list
    const dialog = await openCreatePipeline(page); // Open the Create Pipeline form
    for (let index = 0; index < 3; index++) { // Add three stage rows
      await dialog.getByRole('button', { name: 'Add stage', exact: true }).click(); // Click Add stage
    }
    const stageRows = dialog.getByRole('textbox', { name: 'Stage name', exact: true }); // Stage name inputs
    await expect(stageRows).toHaveCount(3); // Three rows exist
    for (let index = 0; index < 3; index++) { // Fill every stage name
      await stageRows.nth(index).fill(`PW Stage ${index + 1}`); // Type a fake stage name
      await expect(stageRows.nth(index)).toHaveValue(`PW Stage ${index + 1}`); // Value stuck to the right row
    }
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel without saving
    await expect(dialog).toBeHidden(); // Dialog closes
  });

  test('shows a colour picker for every stage row', async ({ page }) => { // C29: stage colour picker
    await openPipelineList(page); // Switch to the Pipeline list
    const dialog = await openCreatePipeline(page); // Open the Create Pipeline form
    for (let index = 0; index < 2; index++) { // Add two stage rows
      await dialog.getByRole('button', { name: 'Add stage', exact: true }).click(); // Click Add stage
    }
    const colourInputs = dialog.getByRole('textbox', { name: /^Color for stage/ }); // The colour inputs per stage
    await expect(colourInputs).toHaveCount(2); // One colour picker per stage
    await expect(dialog.getByRole('textbox', { name: 'Color for stage 1', exact: true })).toHaveValue(/^#[0-9a-f]{6}$/i); // Stage 1 has a hex colour
    await expect(dialog.getByRole('textbox', { name: 'Color for stage 2', exact: true })).toHaveValue(/^#[0-9a-f]{6}$/i); // Stage 2 has a hex colour
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel
    await expect(dialog).toBeHidden(); // Dialog closes
  });

  test('closes the Create Pipeline form with Close and keeps the draft until Cancel', async ({ page }) => { // C30: close button
    await openPipelineList(page); // Switch to the Pipeline list
    const opened = await openCreatePipeline(page); // Open the Create Pipeline form
    await opened.getByPlaceholder('eg. Standard Sales Process').fill('PW draft kept by close'); // Type a draft name
    await opened.getByRole('button', { name: 'Add stage', exact: true }).click(); // Add a stage row
    await expect(opened.getByRole('textbox', { name: 'Stage name', exact: true })).toHaveCount(1); // Stage row exists
    await opened.getByRole('button', { name: 'Close', exact: true }).click(); // Close the dialog with its X
    await expect(opened).toBeHidden(); // Dialog closes
    const reopened = await openCreatePipeline(page); // Reopen the form
    await expect(reopened.getByPlaceholder('eg. Standard Sales Process')).toHaveValue('PW draft kept by close'); // Close keeps the draft in this build
    await expect(reopened.getByRole('textbox', { name: 'Stage name', exact: true })).toHaveCount(1); // The draft stage is still there
    await reopened.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel really discards the draft
    await expect(reopened).toBeHidden(); // Dialog closes
    const cancelled = await openCreatePipeline(page); // Reopen once more
    await expect(cancelled.getByPlaceholder('eg. Standard Sales Process')).toHaveValue(''); // Cancel cleared the name
    await expect(cancelled.getByRole('textbox', { name: 'Stage name', exact: true })).toHaveCount(0); // Cancel cleared the stages
    await cancelled.getByRole('button', { name: 'Cancel', exact: true }).click(); // Close the dialog
  });

  test('drafts a pipeline with stages then an opportunity on an existing board and discards both', async ({ page }) => { // Combined draft flow
    await openPipelineList(page); // Start with Pipeline
    const draft = await openCreatePipeline(page); // From Scratch
    const id = randomUUID().slice(0, 8); // Unique test suffix
    const name = draft.getByPlaceholder('eg. Standard Sales Process', { exact: true }); // Pipeline name
    const description = draft.getByPlaceholder('eg. This is the default pipeline for tracking new leads from initial contact through to becoming a paying customer.', { exact: true }); // Description
    await name.fill('PW pipeline ' + id); // Fake name
    await description.fill('PW draft only ' + id); // Fake description
    const stages = draft.getByRole('textbox', { name: 'Stage name', exact: true }); // Stage inputs
    for (const [index, label] of ['New', 'Qualified', 'Won'].entries()) { // Draft stage order
      await draft.getByRole('button', { name: 'Add stage', exact: true }).click(); // Add one stage
      await stages.nth(index).fill('PW ' + label); // Enter its name
      await expect(stages.nth(index)).toHaveValue('PW ' + label); // Check order
    }
    await expect(draft.getByRole('button', { name: 'Create', exact: true })).toBeEnabled(); // Stop before submission
    await draft.getByRole('button', { name: 'Cancel', exact: true }).click(); // Discard
    await openCreatePipeline(page); // Reopen a clean draft
    await expect(name).toHaveValue(''); // Name cleared
    await expect(description).toHaveValue(''); // Description cleared
    await expect(stages).toHaveCount(0); // Stages cleared
    await draft.getByRole('button', { name: 'Cancel', exact: true }).click(); // Leave without saving
    await page.getByRole('tab', { name: 'Opportunity', exact: true }).click(); // A cancelled pipeline cannot be selected
    await selectOpportunityLayout(page, 'board'); // Open an existing board
    const panel = opportunityPanel(page); // Scope the board
    const add = panel.getByRole('button', { name: /^Add opportunity to / }).first(); // Stage plus
    for (const pipeline of await readSelectorNames(page)) { // Find any pipeline with stages
      if (!(await selectPipelineByName(page, pipeline))) continue; // Ignore missing options
      await expect(add.or(panel.getByText('No pipeline data available', { exact: true })).first()).toBeVisible({ timeout: 20_000 }); // Wait for board
      if (await add.isVisible()) break; // Ready for drafting
    }
    test.skip(!(await add.isVisible()), 'No existing pipeline has a stage for an opportunity.'); // Require a stage
    const cards = panel.getByRole('button', { name: /^Drag / }); // Existing cards
    const before = await cards.count(); // Remember total
    await add.click(); // Open inline form
    const title = panel.getByPlaceholder('eg. John Doe', { exact: true }); // Opportunity name
    const revenue = panel.getByPlaceholder('eg. 1200', { exact: true }); // Revenue
    const cancel = panel.getByRole('button', { name: 'Cancel', exact: true }); // Cancel inline draft
    await title.fill('PW opportunity ' + id); // Unique name
    await revenue.fill('1200'); // Fake revenue
    await expect(title).toHaveValue('PW opportunity ' + id); // Name retained
    await expect(revenue).not.toHaveValue(''); // Revenue retained
    await cancel.click(); // Discard
    await expect(title).toBeHidden(); // Form closed
    await add.click(); // Reopen the same form
    await expect(title).toHaveValue(''); // No name retained
    await expect(revenue).toHaveValue(''); // No revenue retained
    await cancel.click(); // Leave the board clean
    await expect(cards).toHaveCount(before); // No new card
    await expect(panel.getByText('PW opportunity ' + id, { exact: true })).toHaveCount(0); // No new opportunity
  });

  // =========================================================================
  // Group C (106-113) Pipeline Templates dialog — read only, never "Use template"
  // =========================================================================

  test('shows the template card summary details', async ({ page }) => { // D31: template card
    await openPipelineList(page); // Switch to the Pipeline list
    const dialog = await openTemplateLibrary(page); // Open the template library
    const cards = dialog.getByRole('main').getByRole('button'); // Template cards live in the scrollable list
    await expect(cards.first()).toBeVisible({ timeout: 20_000 }); // At least one template card
    const card = cards.first(); // Inspect the first card
    await expect(card).toContainText('Global'); // "Global" library badge
    await expect(card).toContainText('Stages'); // Stages label
    await expect(card.getByText(/^\d+$/).first()).toBeVisible(); // Stage count value
    await expect(card).toContainText('Status'); // Status label
    await expect(card.getByText(/^(Draft|Published)$/)).toBeVisible(); // Status value
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close the library
    await expect(dialog).toBeHidden(); // Dialog closes
  });

  test('shows the template details panel for the selected card', async ({ page }) => { // D32: details panel
    await openPipelineList(page); // Switch to the Pipeline list
    const dialog = await openTemplateLibrary(page); // Open the template library
    const cards = dialog.getByRole('main').getByRole('button'); // Template cards
    await cards.first().click(); // Select the first template
    const details = dialog.getByRole('complementary'); // The template details panel
    await expect(details.getByText('Template details', { exact: true })).toBeVisible({ timeout: 20_000 }); // Panel title
    await expect(details.getByRole('term')).toHaveCount(9, { timeout: 20_000 }); // All nine labels have rendered
    for (const label of ['Template name', 'Description', 'Library', 'Last updated', 'Pipeline', 'Type', 'Published', 'Stages', 'Stage names']) { // Expected rows (the UI uppercases them with CSS)
      await expect(details.getByText(label, { exact: true })).toBeVisible(); // Each label is shown
    }
    await expect(details.getByText('Tags', { exact: true })).toBeVisible(); // Tags section is shown
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close the library
    await expect(dialog).toBeHidden(); // Dialog closes
  });

  test('matches the STAGES count with the STAGE NAMES list', async ({ page }) => { // D33: stage names
    await openPipelineList(page); // Switch to the Pipeline list
    const dialog = await openTemplateLibrary(page); // Open the template library
    await dialog.getByRole('main').getByRole('button').first().click(); // Select the first template
    const values = await dialog.getByRole('definition').allInnerTexts(); // All definition values in order
    const stages = Number(values[7].trim()); // STAGES value (8th row)
    const stageNames = values[8].split(',').map(name => name.trim()).filter(Boolean); // STAGE NAMES split by comma
    expect(stageNames.length).toBe(stages); // Count must match
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close the library
    await expect(dialog).toBeHidden(); // Dialog closes
  });

  test('finds a template by its own name', async ({ page }) => { // D34: template search match
    await openPipelineList(page); // Switch to the Pipeline list
    const dialog = await openTemplateLibrary(page); // Open the template library
    const details = dialog.getByRole('complementary'); // The template details panel
    const templateName = (await details.getByRole('heading', { level: 3 }).innerText()).trim(); // Name of the selected template
    const search = dialog.getByRole('textbox', { name: 'Search by name, keyword, or tag', exact: true }); // Template search box
    await search.fill(templateName); // Search for the template name
    await expect(dialog.getByRole('main').getByRole('button').first()).toBeVisible({ timeout: 20_000 }); // The card is still listed
    await search.clear(); // Clear the search
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close the library
    await expect(dialog).toBeHidden(); // Dialog closes
  });

  test('shows the template empty state for an unknown search', async ({ page }) => { // D35: template search no match
    await openPipelineList(page); // Switch to the Pipeline list
    const dialog = await openTemplateLibrary(page); // Open the template library
    const search = dialog.getByRole('textbox', { name: 'Search by name, keyword, or tag', exact: true }); // Template search box
    await search.fill(`pw-no-template-${randomUUID()}`); // Search for something that cannot exist
    await expect(dialog.getByText('No templates found', { exact: true })).toBeVisible({ timeout: 20_000 }); // Empty state heading
    await expect(dialog.getByText('Try another search term or clear the selected tags.', { exact: true })).toBeVisible(); // Empty state helper text
    await expect(dialog.getByRole('main').getByRole('button')).toHaveCount(0); // No template cards remain
    await search.clear(); // Clear the search
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close the library
    await expect(dialog).toBeHidden(); // Dialog closes
  });

  test('opens the All tags dropdown in the template library', async ({ page }) => { // D36: All tags dropdown
    await openPipelineList(page); // Switch to the Pipeline list
    const dialog = await openTemplateLibrary(page); // Open the template library
    await dialog.getByRole('combobox').first().click(); // open the "All tags" dropdown
    const options = page.getByRole('option'); // Tag options render in a portal
    await expect(options.first()).toBeVisible({ timeout: 10_000 }); // The option list is visible
    expect(await options.count()).toBeGreaterThan(0); // At least one tag exists
    await page.keyboard.press('Escape'); // Close with Escape without filtering
    await expect(page.getByRole('option')).toHaveCount(0); // Dropdown closed
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close the library
    await expect(dialog).toBeHidden(); // Dialog closes
  });

  test('explains what happens when a template is used', async ({ page }) => { // D37: info explanation
    await openPipelineList(page); // Switch to the Pipeline list
    const dialog = await openTemplateLibrary(page); // Open the template library
    await expect(dialog.getByText(/A copy of this pipeline template will be created in your workspace\./)).toBeVisible(); // Copy explanation text
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close the library
    await expect(dialog).toBeHidden(); // Dialog closes
  });

  test('shows an enabled Use template button without clicking it', async ({ page }) => { // D38: Use template visible
    await openPipelineList(page); // Switch to the Pipeline list
    const dialog = await openTemplateLibrary(page); // Open the template library
    const useTemplate = dialog.getByRole('button', { name: 'Use template', exact: true }); // The Use template button
    await expect(useTemplate).toBeVisible(); // Button is visible
    await expect(useTemplate).toBeEnabled(); // Button is enabled (never clicked)
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close the library
    await expect(dialog).toBeHidden(); // Dialog closes
  });

  // =========================================================================
  // Group C (114-122) Export dialog — fields, counters, scopes; never click Export CSV/Excel
  // =========================================================================

  const exportFields = ['Record ID', 'Business ID', 'Name', 'Description', 'Published', 'Type', 'Stages', 'Is Deleted', 'Deleted At', 'Shared With', 'Flow Direction', 'Stage Display Mode', 'Created At', 'Updated At']; // The 14 pipeline export fields

  function exportFieldBox(dialog, label) { // Helper: the checkbox of one export field
    return dialog.getByRole('checkbox').nth(exportFields.indexOf(label) + 1); // +1 skips the Select All checkbox
  }

  test('opens the Export dialog with its title and record count', async ({ page }) => { // E39: export title
    await openPipelineList(page); // Switch to the Pipeline list
    const dialog = await openExportDialog(pipelineListPanel(page)); // Open the export dialog
    await expect(dialog.getByRole('heading', { name: 'Select Fields to Export', exact: true })).toBeVisible(); // Dialog title
    await expect(dialog).toContainText(/\(\d+ records total\)/); // Record count in the subtitle
    await expect(dialog.getByRole('button', { name: 'Close', exact: true })).toBeVisible(); // Close control
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close the dialog
    await expect(dialog).toBeHidden(); // Dialog closes
  });

  test('lists all 14 exportable pipeline fields', async ({ page }) => { // E40: export fields
    await openPipelineList(page); // Switch to the Pipeline list
    const dialog = await openExportDialog(pipelineListPanel(page)); // Open the export dialog
    for (const field of exportFields) { // Every expected field
      await expect(dialog.getByText(field, { exact: true })).toBeVisible(); // Field label is listed
    }
    await expect(dialog.getByRole('checkbox')).toHaveCount(exportFields.length + 1); // 14 field boxes plus Select All
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close the dialog
    await expect(dialog).toBeHidden(); // Dialog closes
  });

  test('starts the Export dialog with no fields selected', async ({ page }) => { // E41: export default state
    await openPipelineList(page); // Switch to the Pipeline list
    const dialog = await openExportDialog(pipelineListPanel(page)); // Open the export dialog
    await expect(dialog).toContainText(/Select All Fields \(0\/14 selected\)/); // Nothing selected
    await expect(dialog.getByText('Select at least one field.', { exact: true })).toBeVisible(); // Warning is shown
    await expect(dialog.getByRole('button', { name: 'Export CSV', exact: true })).toBeDisabled(); // CSV export disabled
    await expect(dialog.getByRole('button', { name: 'Export Excel', exact: true })).toBeDisabled(); // Excel export disabled
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close the dialog
    await expect(dialog).toBeHidden(); // Dialog closes
  });

  test('enables the export buttons after selecting one field', async ({ page }) => { // E42: select one field
    await openPipelineList(page); // Switch to the Pipeline list
    const dialog = await openExportDialog(pipelineListPanel(page)); // Open the export dialog
    await exportFieldBox(dialog, 'Name').check(); // Tick the Name field
    await expect(dialog).toContainText(/1\/14 selected/); // Counter shows one field
    await expect(dialog.getByText('Select at least one field.', { exact: true })).toBeHidden(); // Warning disappears
    await expect(dialog).toContainText(/Ready to export/); // Ready message appears
    await expect(dialog.getByRole('button', { name: 'Export CSV', exact: true })).toBeEnabled(); // CSV export enabled
    await expect(dialog.getByRole('button', { name: 'Export Excel', exact: true })).toBeEnabled(); // Excel export enabled
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close without exporting
    await expect(dialog).toBeHidden(); // Dialog closes
  });

  test('selects and clears all export fields with Select All', async ({ page }) => { // E43: select all fields
    await openPipelineList(page); // Switch to the Pipeline list
    const dialog = await openExportDialog(pipelineListPanel(page)); // Open the export dialog
    const selectAll = dialog.getByRole('checkbox').first(); // The Select All checkbox
    await selectAll.check(); // Tick every field
    await expect(dialog).toContainText(/Select All Fields \(14\/14 selected\)/); // All fields selected
    await selectAll.uncheck(); // Clear the selection
    await expect(dialog).toContainText(/Select All Fields \(0\/14 selected\)/); // Nothing selected
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close the dialog
    await expect(dialog).toBeHidden(); // Dialog closes
  });

  test('switches the export scope between Current Page and All Records', async ({ page }) => { // E44: scope tabs
    await openPipelineList(page); // Switch to the Pipeline list
    const dialog = await openExportDialog(pipelineListPanel(page)); // Open the export dialog
    const selectedScope = dialog.getByRole('radio', { name: /^Selected/ }); // Selected-rows scope
    const currentPage = dialog.getByRole('radio', { name: /^Current Page/ }); // Current page scope
    const allRecords = dialog.getByRole('radio', { name: /^All Records/ }); // All records scope
    await expect(selectedScope).toBeVisible(); // Selected (0) tab visible
    await expect(currentPage).toBeVisible(); // Current Page tab visible
    await expect(allRecords).toBeVisible(); // All Records tab visible
    await expect(currentPage).toHaveAttribute('aria-checked', 'true'); // Current Page is active by default
    await allRecords.click(); // Switch to All Records
    await expect(allRecords).toHaveAttribute('aria-checked', 'true'); // All Records is now active
    await expect(currentPage).toHaveAttribute('aria-checked', 'false'); // Current Page is no longer active
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close the dialog
    await expect(dialog).toBeHidden(); // Dialog closes
  });

  test('updates the export footer when the scope changes', async ({ page }) => { // E45: footer text
    await openPipelineList(page); // Switch to the Pipeline list
    const dialog = await openExportDialog(pipelineListPanel(page)); // Open the export dialog
    await expect(dialog).toContainText(/0 of 14 fields selected/); // Field counter in the footer
    await expect(dialog).toContainText(/rows \(current page\) will be exported/); // Current page wording
    await dialog.getByRole('radio', { name: /^All Records/ }).click(); // Switch scope to all records
    await expect(dialog).toContainText(/rows \(all records\) will be exported/); // All records wording
    await expect(dialog).toContainText(/0 of 14 fields selected/); // Counter is unchanged
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close the dialog
    await expect(dialog).toBeHidden(); // Dialog closes
  });

  test('closes the export dialog with its Close button', async ({ page }) => { // E46: close export
    await openPipelineList(page); // Switch to the Pipeline list
    const dialog = await openExportDialog(pipelineListPanel(page)); // Open the export dialog
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Click the dialog Close button
    await expect(dialog).toBeHidden(); // Dialog is closed
    await expect(pipelineListPanel(page).getByRole('button', { name: 'Export', exact: true })).toBeEnabled(); // Page is usable again
  });

  test('resets Pipeline export fields after Escape', async ({ page }) => { // 121-122: discard field choices
    await openPipelineList(page); // Start in List
    const panel = pipelineListPanel(page); // Scope export
    const dialog = await openExportDialog(panel); // Choose fields only
    await exportFieldBox(dialog, 'Name').check(); // Temporary selection
    await page.keyboard.press('Escape'); // Dismiss without exporting
    await expect(dialog).toBeHidden(); // Closed
    const reopened = await openExportDialog(panel); // Reopen the export dialog
    await expect(reopened.getByRole('checkbox', { checked: true })).toHaveCount(0); // No selected fields
    await reopened.getByRole('button', { name: 'Close', exact: true }).click(); // Close
  });

  test('shows the Trash tab with its own columns', async ({ page }) => { // Test: Trash tab
    await page.getByRole('tab', { name: 'Trash', exact: true }).click(); // Open Trash tab
    const panel = trashPanel(page); // The Trash panel
    await ensureListLayout(panel); // Respect remembered layouts
    await expect(panel).toBeVisible(); // Panel visible
    for (const name of ['Name', 'Description', 'Deleted At', 'Last Updated', 'Actions']) { // Expected Trash columns
      await expect(panel.getByRole('columnheader', { name, exact: true })).toBeVisible(); // Each column visible
    }
    await expect(panel.getByPlaceholder('Search records...')).toBeEditable(); // Trash search box editable
  });

  // =========================================================================
  // Group D (123-130) Trash tab — list layout, totals, restore icon, cards, search, export
  // =========================================================================

  test('shows the Trash list columns and header checkbox', async ({ page }) => { // F48: trash columns
    await page.getByRole('tab', { name: 'Trash', exact: true }).click(); // Open the Trash tab
    const panel = trashPanel(page); // The Trash panel
    await expect(page).toHaveURL(/mainTab=trash/); // URL shows the trash tab
    await ensureListLayout(panel); // Trash can remember the card layout, so force the list
    for (const name of ['Name', 'Description', 'Deleted At', 'Last Updated', 'Actions']) { // Expected Trash columns
      await expect(panel.getByRole('columnheader', { name, exact: true })).toBeVisible(); // Each column is visible
    }
    await expect(panel.getByRole('checkbox', { name: 'Select all', exact: true })).toBeVisible(); // Header checkbox exists
  });

  test('shows a Trash total badge that matches the visible rows', async ({ page }) => { // F49: trash total
    await page.getByRole('tab', { name: 'Trash', exact: true }).click(); // Open the Trash tab
    const panel = trashPanel(page); // The Trash panel
    await ensureListLayout(panel); // Force the list layout
    const total = await readTotalBadge(panel); // Read the badge number
    expect(total).toBeGreaterThanOrEqual(0); // Badge always shows a number
    if (total <= 20) { // Only one page, so the counts must match
      const rowCount = await panel.locator('tbody tr').count(); // Rows actually rendered
      expect(rowCount).toBe(total); // Single page, so rows equal the badge
    }
  });

  test('shows a Restore icon button on every Trash row', async ({ page }) => { // F50: restore icon
    await page.getByRole('tab', { name: 'Trash', exact: true }).click(); // Open the Trash tab
    const panel = trashPanel(page); // The Trash panel
    await ensureListLayout(panel); // Force the list layout
    const rowCount = await panel.locator('tbody tr').count(); // Number of trashed rows
    test.skip(rowCount === 0, 'The Trash bin is empty, so there are no restore icons.'); // Skip when trash is empty
    const actionButtons = panel.locator('tbody tr td:last-child button'); // The single per-row action button
    await expect(actionButtons).toHaveCount(rowCount); // Exactly one action button per row
    for (const action of await actionButtons.all()) { // Inspect every row
      await expect(action).toBeVisible(); // Never restore a record
      await expect(action.locator('svg')).toHaveClass(/lucide-rotate-ccw/); // Restore icon
    }
  });

  test('shows deleted cards with restore and delete icons in Card layout', async ({ page }) => { // F51: trash cards
    await page.getByRole('tab', { name: 'Trash', exact: true }).click(); // Open the Trash tab
    const panel = trashPanel(page); // The Trash panel
    await ensureListLayout(panel); // Start from a known layout
    const actions = panel.locator('tbody tr td:last-child button'); // Each deleted row has a restore action
    await expect(actions.first().or(panel.getByText('No records found', { exact: true }))).toBeVisible({ timeout: 20_000 }); // Wait for Trash
    const count = await actions.count(); // Exclude empty placeholders
    test.skip(!count, 'No deleted pipelines to inspect.'); // Require Trash records
    await panel.getByRole('button', { name: 'View', exact: true }).click(); // Open the View menu
    await page.getByRole('menuitemradio', { name: 'Card', exact: true }).click(); // Switch to Card layout
    const cards = panel.getByRole('article'); // Deleted records
    await expect(cards).toHaveCount(count); // One card per row
    for (const card of await cards.all()) { // Check each card
      await expect(card).toBeVisible({ timeout: 20_000 }); // Card is rendered
      const deletedBadge = card.getByText('Deleted', { exact: true }); // The red Deleted badge
      await expect(deletedBadge).toBeVisible(); // Badge is visible
      await expect(deletedBadge).toHaveClass(/destructive/); // Badge uses the destructive (red) style
      await expect(card.getByRole('button', { name: 'Restore pipeline', exact: true })).toBeVisible(); // Restore icon button (never clicked)
      await expect(card.getByRole('button', { name: 'Delete permanently', exact: true })).toBeVisible(); // Delete icon button (never clicked)
    }
    await ensureListLayout(panel); // Switch back to the list layout
  });

  test('searches the Trash list and shows the empty state for junk', async ({ page }) => { // F52: trash search
    await page.getByRole('tab', { name: 'Trash', exact: true }).click(); // Open the Trash tab
    const panel = trashPanel(page); // The Trash panel
    await ensureListLayout(panel); // Force the list layout
    const rowCount = await panel.locator('tbody tr').count(); // Number of trashed rows
    test.skip(rowCount === 0, 'The Trash bin is empty, so there is nothing to search.'); // Skip when trash is empty
    const firstName = (await panel.locator('tbody tr').first().locator('td').nth(1).innerText()).trim(); // Name in the first row
    const search = panel.getByPlaceholder('Search records...'); // Trash search box
    await search.fill(firstName); // Search for that name
    await expect.poll(async () => { // Keep checking until...
      const names = await panel.locator('tbody tr td:nth-child(2)').allTextContents(); // ...read all names
      return names.length > 0 && names.every(name => name.toLowerCase().includes(firstName.toLowerCase())); // ...all match the search
    }).toBe(true); // Pass once true
    await search.fill(`pw-no-match-${randomUUID()}`); // Search for something that cannot exist
    await expect(panel.getByRole('heading', { name: 'No records found', exact: true })).toBeVisible({ timeout: 20_000 }); // Empty state appears
    await search.clear(); // Clear the search
    await expect(panel.locator('tbody tr').first()).toBeVisible({ timeout: 20_000 }); // Rows come back
  });

  test('opens the Trash export dialog and closes it', async ({ page }) => { // F53: trash export
    await page.getByRole('tab', { name: 'Trash', exact: true }).click(); // Open the Trash tab
    const panel = trashPanel(page); // The Trash panel
    await ensureListLayout(panel); // Force the list layout
    const dialog = await openExportDialog(panel); // Open the Trash export dialog
    await expect(dialog.getByRole('heading', { name: 'Select Fields to Export', exact: true })).toBeVisible(); // Same export dialog opens
    await expect(dialog).toContainText(/records total/); // Record count is shown
    await dialog.getByRole('button', { name: 'Close', exact: true }).click(); // Close without exporting
    await expect(dialog).toBeHidden(); // Dialog closes
  });

  test('shows Change layout and columns in the Trash View menu', async ({ page }) => { // F54: trash View menu
    await page.getByRole('tab', { name: 'Trash', exact: true }).click(); // Open the Trash tab
    const panel = trashPanel(page); // The Trash panel
    await ensureListLayout(panel); // Force the list layout
    await panel.getByRole('button', { name: 'View', exact: true }).click(); // Open the View menu
    const menu = page.getByRole('menu').last(); // The View menu popover
    await expect(menu.getByText('Change layout', { exact: true })).toBeVisible(); // Layout section
    await expect(menu.getByText('Show and reorder columns', { exact: true })).toBeVisible(); // Columns section
    await page.keyboard.press('Escape'); // Close the menu
    await expect(menu).toBeHidden(); // Menu hidden
  });

  test('switches between the Trash, Pipeline and Opportunity tabs', async ({ page }) => { // F55: tab switching
    await page.getByRole('tab', { name: 'Trash', exact: true }).click(); // Open the Trash tab
    await ensureListLayout(trashPanel(page)); // Restore Trash layout
    await expect(page).toHaveURL(/mainTab=trash/); // Trash URL
    await page.getByRole('tab', { name: 'Pipeline', exact: true }).click(); // Switch to the Pipeline tab
    await expect(page).toHaveURL(/mainTab=pipeline/); // Pipeline URL
    await expect(page.getByRole('tab', { name: 'Pipeline', exact: true })).toHaveAttribute('aria-selected', 'true'); // Pipeline tab selected
    await page.getByRole('tab', { name: 'Opportunity', exact: true }).click(); // Switch to the Opportunity tab
    await expect(page.getByRole('tab', { name: 'Opportunity', exact: true })).toHaveAttribute('aria-selected', 'true'); // Opportunity tab selected
    await expect(page).not.toHaveURL(/mainTab=(pipeline|trash)/); // Opportunity tab has no mainTab parameter
  });

  test('keeps Pipeline accessible after refresh', async ({ page }) => { // Test: refresh persistence
    await expect(page.getByRole('tab', { name: 'Opportunity', exact: true })).toHaveAttribute('aria-selected', 'true'); // Opportunity selected before refresh
    await page.reload(); // Refresh the page
    await expect(page).toHaveURL(/\/pipeline/); // Still on /pipeline
    await expect(page.getByRole('tab', { name: 'Opportunity', exact: true })).toHaveAttribute('aria-selected', 'true', { timeout: 20_000 }); // Opportunity still selected
    await expect.poll(async () => (await page.getByRole('button', { name: 'Account menu', exact: true }).innerText()).includes(email)).toBe(true); // Keep account data private
  });

  // =========================================================================
  // Group E (131-135) General page checks — breadcrumb, banner, sidebar, URL, back button
  // =========================================================================

  test('shows the Pipeline breadcrumb on every tab', async ({ page }) => { // G56: breadcrumb
    const breadcrumb = page.getByRole('navigation', { name: /breadcrumb/i }); // The breadcrumb navigation
    const pipelineCrumb = breadcrumb.getByRole('link', { name: 'Pipeline', exact: true }).first(); // Pipeline crumb (first match)
    await expect(pipelineCrumb).toBeVisible(); // Visible on the Opportunity tab
    await page.getByRole('tab', { name: 'Pipeline', exact: true }).click(); // Switch to the Pipeline tab
    await expect(pipelineCrumb).toBeVisible({ timeout: 20_000 }); // Still visible on the Pipeline tab
    await page.getByRole('tab', { name: 'Trash', exact: true }).click(); // Switch to the Trash tab
    await expect(pipelineCrumb).toBeVisible({ timeout: 20_000 }); // Still visible on the Trash tab
  });

  test('dismisses the second-factor prompt when it is shown', async ({ page }) => { // G57: second-factor banner
    const banner = page.getByText('Protect your account with a second factor'); // The prompt text
    const isShown = await banner.isVisible().catch(() => false); // Is the prompt displayed?
    test.skip(!isShown, 'The second-factor prompt is not shown for this account (already dismissed or not applicable).'); // Skip when absent
    await expect(page.getByRole('button', { name: 'Set up', exact: true })).toBeVisible(); // Set up link is offered
    await page.getByRole('button', { name: 'Dismiss two-factor prompt', exact: true }).click(); // Close it with the X
    await expect(banner).toBeHidden({ timeout: 20_000 }); // Prompt is gone
  });

  test('highlights the Pipeline link in the sidebar', async ({ page }) => { // G58: sidebar active
    const sidebarLink = page.getByRole('complementary').getByRole('link', { name: 'Pipeline', exact: true }); // Pipeline entry in the sidebar
    await expect(sidebarLink).toBeVisible(); // Sidebar link is visible
    await expect(sidebarLink).toHaveClass(/text-primary/); // Active entries use the primary text colour
  });

  test('opens the Pipeline tab directly from the URL', async ({ page }) => { // G59: direct URL
    await page.goto(`${pipelineUrl}?mainTab=pipeline`); // Load the pipeline list URL directly
    await expect(page.getByRole('tab', { name: 'Pipeline', exact: true })).toHaveAttribute('aria-selected', 'true', { timeout: 30_000 }); // Pipeline tab is selected
    await expect(pipelineListPanel(page).getByRole('button', { name: 'Add', exact: true })).toBeVisible({ timeout: 20_000 }); // Pipeline panel is rendered
  });

  test('returns to the base pipeline URL with the browser Back button', async ({ page }) => { // G60: browser back
    await page.getByRole('tab', { name: 'Pipeline', exact: true }).click(); // Open the Pipeline tab (adds a history entry)
    await expect(page).toHaveURL(/mainTab=pipeline/); // Confirm the pipeline URL
    await waitForListData(pipelineListPanel(page)); // Finish navigation before going back
    await page.goBack(); // Press the browser Back button
    await expect(page).not.toHaveURL(/mainTab=pipeline/); // Back returns to the base pipeline URL
    await expect(page.getByRole('tab', { name: 'Opportunity', exact: true })).toBeVisible({ timeout: 20_000 }); // Page did not crash: tabs are back
    await expect(page.getByRole('tab', { name: 'Opportunity', exact: true })).toHaveAttribute('aria-selected', 'true'); // Back restores Opportunity
    await expect(opportunityPanel(page)).toBeVisible(); // The board must render without reloading
  });
});
