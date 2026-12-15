// @ts-check
// ---------------------------------------------------------------------------
// MANUAL TEST GUIDE — Tasks
// File: tasks.spec.js   |   Page: /tasks
// Run:  npm.cmd run test:tasks -- --headed
//
// What this test does (repeat these steps by hand in UAT):
//   1. Tasks / Trash tabs; columns Title, Description, Contacts, Assigned to,
//      Due date, Priority, Recurring, Status; toolbar Search/Add/Export/View.
//   2. Search by title; search junk -> "No records found".
//   3. Add Tasks -> Create Task (contacts picker, due date, recurring). Draft is
//      discarded on Cancel.
//   4. Row View is read-only; Edit discards unsaved changes; Delete requires
//      typing DELETE.
//   5. Trash tab columns; refresh keeps Tasks open.
//   6. Export: "Select Fields to Export" blocks export until a field is picked.
//   7. Create Task required fields (Title, Contacts, Assigned to, Due date).
//   8. Recurring toggle ("Repeats every", "Ends on", overdue option).
//   9. Card view cards match Total and open Task Overview; Overview sections.
//  10. Status badges only Pending/Upcoming/Overdue; Recurring Enable/Disable.
//  11. Due date row/View/Edit match (bug check); Trash Total matches rows (bug check).
//  12. Row selection counts; pagination defaults to 20 on page 1.
// ---------------------------------------------------------------------------
import { test, expect } from '@playwright/test'; // Playwright runner + assertions (test, expect)
import { randomUUID } from 'node:crypto'; // randomUUID builds unique fake values
import ExcelJS from 'exceljs'; // ExcelJS builds/verifies Tasks-UAT-Test-Cases.xlsx
import path from 'node:path'; // path builds the output file location (project root)

const loginUrl = 'https://uat.franmantra.com/login'; // Login page URL
const homeUrl = 'https://uat.franmantra.com/'; // Home page URL
const tasksUrl = `${homeUrl}tasks`; // Tasks page URL
const email = process.env.FRANMANTRA_EMAIL || ''; // Login email from .env
const password = process.env.FRANMANTRA_PASSWORD || ''; // Login password from .env

// Task traces and videos can contain credentials and workspace data.
test.use({ trace: 'off', video: 'off', screenshot: 'off' }); // Disable recording of sensitive data

function tasksPanel(page) { // Helper: the Tasks tab panel
  return page.getByRole('tabpanel', { name: 'Tasks', exact: true }); // Panel named "Tasks"
}

function taskRows(page) { // Helper: the task data rows
  return tasksPanel(page)
    .getByRole('row') // Rows inside the Tasks panel
    .filter({ has: page.getByRole('button', { name: 'Open menu', exact: true }) }); // Keep rows that have a row menu
}

async function openFirstRowMenu(page) { // Helper: open the first task's row menu
  await tasksPanel(page).getByRole('button', { name: 'Open menu', exact: true }).first().click(); // Click first Open menu
  await expect(page.getByRole('menu')).toBeVisible(); // Wait for the menu
}


async function totalCount(panel) { // Helper: read the panel Total number
  const text = await panel.innerText(); // Panel text
  const match = text.match(/Total\s*:?\s*(\d+)/i); // Total number in the text
  return match ? Number(match[1]) : 0; // Total, or 0 when not shown
} // End of totalCount

async function columnIndex(panel, name) { // Helper: index of a column header
  const headers = await panel.getByRole('columnheader').allTextContents(); // All header texts
  return headers.findIndex(header => header.trim().toLowerCase() === name.toLowerCase()); // Matching index, or -1
} // End of columnIndex

function parseDateParts(text) { // Helper: parse a date like "15 Dec, 2026"
  const iso = text.match(/(\d{4})-(\d{1,2})-(\d{1,2})/); // ISO date yyyy-mm-dd
  if (iso) return { day: Number(iso[3]), month: Number(iso[2]), year: Number(iso[1]) }; // ISO parts
  const dayFirst = text.match(/(\d{1,2})\s+([A-Za-z]{3,9})[ ,]+(\d{4})/); // Day-first date
  if (dayFirst) return { day: Number(dayFirst[1]), monthText: dayFirst[2].slice(0, 3).toLowerCase(), year: Number(dayFirst[3]) }; // Day-first parts
  const monthFirst = text.match(/([A-Za-z]{3,9})\s+(\d{1,2}),?\s+(\d{4})/); // Month-first date
  if (monthFirst) return { day: Number(monthFirst[2]), monthText: monthFirst[1].slice(0, 3).toLowerCase(), year: Number(monthFirst[3]) }; // Month-first parts
  return null; // No date found
} // End of parseDateParts

function sameDay(a, b) { // Helper: do two parsed dates share a day?
  if (!a || !b) return false; // Missing date never matches
  if (a.month !== undefined && b.month !== undefined) return a.day === b.day && a.month === b.month && a.year === b.year; // Numeric months
  if (a.monthText && b.monthText) return a.day === b.day && a.monthText === b.monthText && a.year === b.year; // Titled months
  const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']; // Short month names
  const aMonth = a.month !== undefined ? a.month : months.indexOf(a.monthText) + 1; // Month number for a
  const bMonth = b.month !== undefined ? b.month : months.indexOf(b.monthText) + 1; // Month number for b
  return a.day === b.day && aMonth === bMonth && a.year === b.year; // Same day, month and year
} // End of sameDay

function findSameDate(text, wanted) { // Helper: find a date in text matching wanted
  const found = text.match(/\d{4}-\d{1,2}-\d{1,2}|\d{1,2}\s+[A-Za-z]{3,9}[ ,]+\d{4}|[A-Za-z]{3,9}\s+\d{1,2},?\s+\d{4}/g) || []; // All dates in text
  return found.some(value => sameDay(parseDateParts(value), wanted)); // Any date is the wanted day
} // End of findSameDate

test.describe('FranMantra Tasks', () => { // Group all Tasks checks
  test.setTimeout(90_000); // Allow up to 90 seconds per test

  test.beforeEach(async ({ page }) => { // Runs before every test: log in and open Tasks
    if (!email || !password) { // If credentials are missing...
      throw new Error('Set FRANMANTRA_EMAIL and FRANMANTRA_PASSWORD in .env or the environment.'); // ...stop with a clear message
    }
    await page.goto(loginUrl); // 1) Open the login page
    await page.getByPlaceholder('eg. yourname@yourdomain.com').fill(email); // 2) Type the email
    await page.getByRole('button', { name: 'Proceed', exact: true }).click(); // 3) Advance to password step
    await page.locator('input[name="password"]').fill(password); // 4) Type the password
    await page.getByRole('button', { name: 'Sign in', exact: true }).click(); // 5) Sign in
    await expect(page).toHaveURL(homeUrl, { timeout: 20_000 }); // 6) Land on home
    await page.getByRole('navigation').getByRole('link', { name: 'Tasks', exact: true }).click(); // 7) Open Tasks from the nav
    await expect(page).toHaveURL(tasksUrl); // 8) Confirm the URL
    await expect(page.getByRole('tab', { name: 'Tasks', exact: true })).toHaveAttribute('aria-selected', 'true', { timeout: 30_000 }); // 9) Tasks tab selected
    await expect(tasksPanel(page).getByRole('button', { name: 'Add Tasks', exact: true })).toBeVisible({ timeout: 20_000 }); // 10) Add Tasks visible
    await expect(tasksPanel(page).getByRole('table')).toBeVisible({ timeout: 20_000 }); // 11) Table visible
  });

  test('shows the task tabs, toolbar and list columns', async ({ page }) => { // Test: list + toolbar
    const panel = tasksPanel(page); // The Tasks panel
    await expect(page.getByRole('tablist', { name: 'Task source', exact: true })).toBeVisible(); // The tab list is visible
    for (const name of ['Tasks', 'Trash']) { // Expected tabs
      await expect(page.getByRole('tab', { name, exact: true })).toBeVisible(); // Each tab visible
    }
    await expect(page.getByRole('tab', { name: 'Tasks', exact: true })).toHaveAttribute('aria-selected', 'true'); // Tasks tab selected
    await expect(panel.getByPlaceholder('Search records...')).toBeEditable(); // Search box editable
    await expect(panel.getByRole('button', { name: 'Add Tasks', exact: true })).toBeEnabled(); // Add Tasks enabled
    await expect(panel.getByRole('button', { name: 'Export', exact: true })).toBeVisible(); // Export visible
    await expect(panel.getByRole('button', { name: 'View', exact: true })).toBeVisible(); // View visible
    for (const name of ['Title', 'Description', 'Contacts', 'Assigned to', 'Due date', 'Priority', 'Recurring', 'Status']) { // Expected columns
      await expect(panel.getByRole('columnheader', { name, exact: true })).toBeVisible(); // Each column header visible
    }
    await expect(panel.getByRole('combobox', { name: 'Rows per page', exact: true })).toBeVisible(); // Rows-per-page visible
    await expect(panel).toContainText(/Page 1 of \d+/); // Page indicator shows page 1
  });

  test('finds an existing task by title', async ({ page }) => { // Test: search by title
    const panel = tasksPanel(page); // The Tasks panel
    const title = (await taskRows(page).first().getByRole('cell').nth(1).innerText()).trim(); // Read a title from the first row
    await panel.getByPlaceholder('Search records...').fill(title); // Search for it
    await expect(panel.getByRole('cell', { name: title, exact: true }).first()).toBeVisible(); // Matching row appears
    await expect.poll(async () => { // Keep checking until...
      const titles = await panel.locator('tbody tr td:nth-child(2)').allTextContents(); // ...read all titles
      return titles.length > 0 && titles.every(value => value.toLowerCase().includes(title.toLowerCase())); // ...all contain the text
    }).toBe(true); // Pass once true
  });

  test('shows no matches for an unknown task and restores the list when cleared', async ({ page }) => { // Test: no-match + clear
    const panel = tasksPanel(page); // The Tasks panel
    const search = panel.getByPlaceholder('Search records...'); // Search box
    await search.fill(`pw-no-match-${randomUUID()}`); // Type a unique value that cannot exist
    await expect(panel.getByText('No records found', { exact: true })).toBeVisible({ timeout: 10_000 }); // Empty state appears
    await expect(panel.getByRole('button', { name: 'Open menu', exact: true })).toHaveCount(0); // No data rows remain
    await search.clear(); // Clear the search
    await expect(panel.getByRole('button', { name: 'Open menu', exact: true }).first()).toBeVisible({ timeout: 10_000 }); // Rows come back
  });

  test('switches the task list between list and card layouts', async ({ page }) => { // Test: list/card view
    const panel = tasksPanel(page); // The Tasks panel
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

  test('opens the Create Task form and discards the draft on cancel', async ({ page }) => { // Test: create draft discard
    await tasksPanel(page).getByRole('button', { name: 'Add Tasks', exact: true }).click(); // Open the Create Task form
    const dialog = page.getByRole('dialog', { name: 'Create Task', exact: true }); // The Create Task dialog
    await expect(dialog).toBeVisible(); // Dialog is open
    const titleInput = dialog.getByPlaceholder('e.g., Follow up with client regarding contract'); // Title field
    const descriptionInput = dialog.getByPlaceholder('e.g., Call the client to confirm the contract terms and address any questions.'); // Description field
    const noteInput = dialog.getByPlaceholder('e.g., Client prefers morning calls.'); // Note field
    await expect(titleInput).toBeEditable(); // Title editable
    await expect(descriptionInput).toBeEditable(); // Description editable
    await expect(noteInput).toBeEditable(); // Note editable
    await expect(dialog.getByRole('combobox').first()).toBeVisible(); // Contacts picker visible
    await expect(dialog.getByRole('combobox', { name: 'Assigned to*', exact: true })).toBeVisible(); // Assigned to visible
    await expect(dialog.getByRole('combobox', { name: 'Priority', exact: true })).toBeVisible(); // Priority visible
    await expect(dialog.getByRole('button', { name: 'Pick a date', exact: true })).toBeVisible(); // Due date button visible
    await expect(dialog.locator('input[type="checkbox"]')).toBeAttached(); // Recurring checkbox exists
    await expect(dialog.getByRole('button', { name: 'Create Task', exact: true })).toBeEnabled(); // Create Task enabled
    await titleInput.fill('PW task draft only'); // Type a draft title
    await descriptionInput.fill('Created by Playwright, discarded without saving.'); // Type a draft description
    await noteInput.fill('Discarded on cancel.'); // Type a draft note

    // Contacts picker offers the workspace contacts.
    await dialog.getByRole('combobox').first().click(); // Open the contacts picker
    await expect(page.getByRole('listbox', { name: 'Suggestions', exact: true })).toBeVisible(); // Suggestions list opens
    await expect(page.getByRole('option').first()).toBeVisible(); // At least one option shows
    await page.keyboard.press('Escape'); // Close the picker
    await expect(page.getByRole('listbox', { name: 'Suggestions', exact: true })).toBeHidden(); // Suggestions hidden

    // Due date opens a calendar picker.
    await dialog.getByRole('button', { name: 'Pick a date', exact: true }).click(); // Open the date picker
    await expect(page.getByRole('gridcell').first()).toBeVisible(); // Calendar grid appears
    await page.keyboard.press('Escape'); // Close the picker
    await expect(dialog).toBeVisible(); // Back on the task dialog

    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel without saving
    await expect(dialog).toBeHidden(); // Dialog closes

    await tasksPanel(page).getByRole('button', { name: 'Add Tasks', exact: true }).click(); // Reopen the form
    await expect(titleInput).toHaveValue(''); // Draft title was discarded
    await expect(descriptionInput).toHaveValue(''); // Draft description was discarded
    await expect(noteInput).toHaveValue(''); // Draft note was discarded
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Close the form
  });

  test('opens a read-only task overview', async ({ page }) => { // Test: View overview
    const title = (await taskRows(page).first().getByRole('cell').nth(1).innerText()).trim(); // Read a task title
    await openFirstRowMenu(page); // Open the first row menu
    await page.getByRole('menuitem', { name: 'View', exact: true }).click(); // Click View
    const dialog = page.getByRole('dialog', { name: 'Task Overview', exact: true }); // Task Overview dialog
    await expect(dialog).toBeVisible(); // Dialog is open
    await expect(dialog.getByRole('heading', { name: title, exact: true })).toBeVisible(); // Heading shows the title
    for (const label of ['Assigned To', 'Contacts', 'Created By', 'Schedule']) { // Expected labels
      await expect(dialog.getByText(label, { exact: true })).toBeVisible(); // Each label visible
    }
    await expect(dialog.getByRole('button', { name: 'Edit Task', exact: true })).toBeVisible(); // Edit Task button
    await dialog.getByRole('button', { name: 'Close', exact: true }).first().click(); // Close the dialog
    await expect(dialog).toBeHidden(); // Dialog closes
  });

  test('opens Update Task with current values and discards unsaved edits', async ({ page }) => { // Test: edit discard
    const title = (await taskRows(page).first().getByRole('cell').nth(1).innerText()).trim(); // Read a task title
    await openFirstRowMenu(page); // Open the row menu
    await page.getByRole('menuitem', { name: 'Edit', exact: true }).click(); // Click Edit
    const dialog = page.getByRole('dialog', { name: 'Update Task', exact: true }); // Update Task dialog
    const titleInput = dialog.getByPlaceholder('e.g., Follow up with client regarding contract'); // Title field
    await expect(titleInput).toHaveValue(title); // Title is pre-filled
    await expect(dialog.getByRole('button', { name: 'Update Task', exact: true })).toBeVisible(); // Update Task button
    await titleInput.fill(`${title} pw edit`); // Change the title (do not save)
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel without saving
    await expect(dialog).toBeHidden(); // Dialog closes

    await openFirstRowMenu(page); // Reopen the row menu
    await page.getByRole('menuitem', { name: 'Edit', exact: true }).click(); // Click Edit again
    await expect(titleInput).toHaveValue(title); // Original title is back
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Close the dialog
  });

  test('requires typing DELETE before moving a task to trash', async ({ page }) => { // Test: delete confirmation
    await openFirstRowMenu(page); // Open the row menu
    await page.getByRole('menuitem', { name: 'Delete', exact: true }).click(); // Click Delete
    const dialog = page.getByRole('alertdialog', { name: 'Move Task to Trash', exact: true }); // Confirmation dialog
    await expect(dialog).toBeVisible(); // Dialog is open
    await expect(dialog.getByRole('textbox')).toBeEditable(); // Type-to-confirm box editable
    await expect(dialog.getByRole('button', { name: 'Move to Trash', exact: true })).toBeDisabled(); // Move to Trash disabled
    await dialog.getByRole('textbox').fill('DELETE'); // Type DELETE
    await expect(dialog.getByRole('button', { name: 'Move to Trash', exact: true })).toBeEnabled(); // Move to Trash enabled
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel, do not delete
    await expect(dialog).toBeHidden(); // Dialog closes
  });

  test('shows the Trash tab with its own columns', async ({ page }) => { // Test: Trash tab
    await page.getByRole('tab', { name: 'Trash', exact: true }).click(); // Open Trash tab
    const panel = page.getByRole('tabpanel', { name: 'Trash', exact: true }); // The Trash panel
    await expect(panel).toBeVisible(); // Panel visible
    for (const name of ['Title', 'Description', 'Deleted At', 'Actions']) { // Expected Trash columns
      await expect(panel.getByRole('columnheader', { name, exact: true })).toBeVisible(); // Each column visible
    }
    await expect(panel.getByPlaceholder('Search records...')).toBeEditable(); // Trash search box editable
  });

  test('keeps Tasks accessible after refresh', async ({ page }) => { // Test: refresh persistence
    await page.reload(); // Refresh the page
    await expect(page).toHaveURL(tasksUrl); // Still on /tasks
    await expect(page.getByRole('tab', { name: 'Tasks', exact: true })).toHaveAttribute('aria-selected', 'true', { timeout: 20_000 }); // Tasks tab selected
    await expect(tasksPanel(page).getByRole('button', { name: 'Add Tasks', exact: true })).toBeVisible({ timeout: 20_000 }); // Add Tasks visible
    await expect(page.getByRole('button', { name: 'Account menu', exact: true })).toContainText(email); // Still signed in
  });

  test('export dialog blocks export until a field is selected', async ({ page }) => { // Test 1: export dialog
    const panel = tasksPanel(page); // The Tasks panel
    await expect(taskRows(page).first()).toBeVisible(); // Rows loaded before reading Total
    const total = await totalCount(panel); // Real record total
    await panel.getByRole('button', { name: 'Export', exact: true }).click(); // Open Export
    const dialog = page.getByRole('dialog', { name: 'Select Fields to Export', exact: true }); // Export dialog
    await expect(dialog).toBeVisible(); // Dialog is open
    await expect(dialog).toContainText(/0 of \d+ fields selected/); // No field selected yet
    const fieldsTotal = Number((await dialog.innerText()).match(/0 of (\d+) fields selected/)?.[1]); // Field count shown by the dialog
    expect(fieldsTotal).toBeGreaterThan(0); // Field count is readable
    await expect(dialog.getByText('Select at least one field.', { exact: true })).toBeVisible(); // Hint is shown
    await expect(dialog.getByRole('button', { name: 'Export CSV', exact: true })).toBeDisabled(); // CSV disabled
    await expect(dialog.getByRole('button', { name: 'Export Excel', exact: true })).toBeDisabled(); // Excel disabled
    await expect(dialog.getByRole('radio', { name: `Current Page (${total})`, exact: true })).toBeVisible(); // Current Page option
    await expect(dialog.getByRole('radio', { name: `All Records (${total})`, exact: true })).toBeVisible(); // All Records option
    await dialog.getByText('Title', { exact: true }).click(); // Tick the Title field row
    await expect(dialog.getByRole('button', { name: 'Export CSV', exact: true })).toBeEnabled(); // CSV now enabled
    await expect(dialog.getByRole('button', { name: 'Export Excel', exact: true })).toBeEnabled(); // Excel now enabled
    await dialog.getByRole('checkbox').first().check(); // Select every field (header checkbox)
    await expect(dialog).toContainText(new RegExp(`${fieldsTotal} of ${fieldsTotal} fields selected|${fieldsTotal}\\s*/\\s*${fieldsTotal} selected`)); // All fields selected
    const close = dialog.getByRole('button', { name: 'Close', exact: true }); // Close button if present
    const cancel = dialog.getByRole('button', { name: 'Cancel', exact: true }); // Cancel button if present
    if (await close.count()) await close.first().click(); // Close without exporting
    else await cancel.first().click(); // Cancel without exporting
    await expect(dialog).toBeHidden(); // Dialog closes, nothing exported
  }); // End of test 1

  test('create task requires Title, Contacts, Assigned to and Due date', async ({ page }) => { // Test 2: required fields
    await tasksPanel(page).getByRole('button', { name: 'Add Tasks', exact: true }).click(); // Open Add Tasks
    const dialog = page.getByRole('dialog', { name: 'Create Task', exact: true }); // Create Task dialog
    await expect(dialog).toBeVisible(); // Dialog is open
    await expect(dialog.getByText(/Title\s*\*/)).toBeVisible(); // Title is required
    await expect(dialog.getByText(/Contacts\s*\*/)).toBeVisible(); // Contacts is required
    await expect(dialog.getByText(/Assigned to\s*\*/i)).toBeVisible(); // Assigned to is required
    await expect(dialog.getByText(/Due date\s*\*/i)).toBeVisible(); // Due date is required
    await dialog.getByRole('button', { name: 'Create Task', exact: true }).click(); // Submit the empty form
    await expect(dialog).toBeVisible(); // Dialog stays open
    await expect(dialog.getByText(/required|please select|please enter/i).first()).toBeVisible(); // Validation errors appear
    await dialog.getByPlaceholder('e.g., Follow up with client regarding contract').fill(`PW required only ${randomUUID()}`); // Fill Title only
    await dialog.getByRole('button', { name: 'Create Task', exact: true }).click(); // Submit again
    await expect(dialog).toBeVisible(); // Still not saved
    await expect(dialog.getByText(/required|please select|please enter/i).first()).toBeVisible(); // Errors still shown
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel, do not save
    await expect(dialog).toBeHidden(); // Dialog closes
  }); // End of test 2

  test('recurring toggle shows repeats, ends-on and overdue options', async ({ page }) => { // Test 3: recurring toggle
    await tasksPanel(page).getByRole('button', { name: 'Add Tasks', exact: true }).click(); // Open Add Tasks
    const dialog = page.getByRole('dialog', { name: 'Create Task', exact: true }); // Create Task dialog
    await expect(dialog).toBeVisible(); // Dialog is open
    const toggle = dialog.getByRole('switch'); // Recurring toggle (the dialog's only switch)
    await toggle.first().click(); // Turn Recurring task on
    const repeatsEvery = dialog.getByRole('spinbutton').first(); // Repeats every input (unnamed spinbutton)
    await expect(dialog.getByText('Repeats every', { exact: true })).toBeVisible(); // Repeats every label visible
    await expect(repeatsEvery).toBeVisible(); // Repeats every is visible (empty by default in UAT)
    await expect(dialog.getByText(/Ends on/i)).toBeVisible(); // Ends on label visible
    await expect(dialog.getByRole('radio', { name: 'Never', exact: true })).toBeChecked(); // Never selected by default
    await expect(dialog.getByRole('radio', { name: 'On', exact: true })).toBeVisible(); // On radio visible
    await expect(dialog.getByRole('radio', { name: 'After', exact: true })).toBeVisible(); // After radio visible
    await expect(dialog.getByText('Create a new task even if previous task is overdue', { exact: true })).toBeVisible(); // Overdue option visible
    await dialog.getByRole('radio', { name: 'After', exact: true }).click(); // Choose After
    await expect(dialog.getByText(/occurrence/i).first()).toBeVisible(); // Extra After field appears
    await dialog.getByRole('radio', { name: 'On', exact: true }).click(); // Choose On
    await expect.poll(() => dialog.getByRole('button', { name: 'Pick a date', exact: true }).count()).toBeGreaterThan(1); // Extra On date field appears
    await toggle.first().click(); // Turn Recurring task off
    await expect(repeatsEvery).toBeHidden(); // Repeats every disappears
    await expect(dialog.getByText(/Ends on/i)).toBeHidden(); // Ends on disappears
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel, do not save
    await expect(dialog).toBeHidden(); // Dialog closes
  }); // End of test 3

  test('card view cards match the total and open the overview', async ({ page }) => { // Test 4: card view content
    const panel = tasksPanel(page); // The Tasks panel
    await expect(taskRows(page).first()).toBeVisible(); // Rows loaded before reading Total
    const total = await totalCount(panel); // Real record total
    await panel.getByRole('button', { name: 'View', exact: true }).click(); // Open the View menu
    await page.getByRole('menuitemradio', { name: 'Card', exact: true }).click(); // Switch to Card
    await expect(panel.getByText('Open task', { exact: true }).first()).toBeVisible(); // First card link visible
    const openLinks = panel.getByText('Open task', { exact: true }); // All Open task links
    await expect.poll(() => openLinks.count()).toBe(total); // Card count equals Total
    const firstCard = openLinks.first().locator('xpath=ancestor::*[contains(.,"Priority")][1]'); // First card container
    await expect(firstCard).toContainText(/Task/i); // TASK label shown
    await expect(firstCard).toContainText(/Priority/i); // PRIORITY shown
    await expect(firstCard).toContainText(/Due date/i); // DUE DATE shown
    await expect(firstCard).toContainText(/Updated .* ago/); // Updated-ago text shown
    await expect(firstCard).toContainText(/Pending|Upcoming|Overdue/); // Status badge shown
    await panel.locator('article').first().getByRole('button').first().click(); // Open the first card task (card overlay button)
    const dialog = page.getByRole('dialog', { name: 'Task Overview', exact: true }); // Task Overview dialog
    await expect(dialog).toBeVisible(); // Overview opens
    await dialog.getByRole('button', { name: 'Close', exact: true }).first().click(); // Close the overview
    await expect(dialog).toBeHidden(); // Overview closes
    await panel.getByRole('button', { name: 'View', exact: true }).click(); // Open View menu again
    await page.getByRole('menuitemradio', { name: 'List', exact: true }).click(); // Switch back to List
    await expect(tasksPanel(page).getByRole('table')).toBeVisible(); // List table is back
  }); // End of test 4

  test('overview shows assignments, schedule and activity sections', async ({ page }) => { // Test 5: overview sections
    await openFirstRowMenu(page); // Open the first row menu
    await page.getByRole('menuitem', { name: 'View', exact: true }).click(); // Click View
    const dialog = page.getByRole('dialog', { name: 'Task Overview', exact: true }); // Task Overview dialog
    await expect(dialog).toBeVisible(); // Dialog is open
    for (const section of [/Assignments & Contact/i, /Schedule/i, /Activity/i]) { // Expected sections
      await expect(dialog.getByText(section).first()).toBeVisible(); // Each section visible
    } // End of section loop
    for (const label of ['Assigned To', 'Contacts', 'Created By', 'Timezone', 'Due Date', 'Due Status', 'Created At', 'Last Updated']) { // Expected labels
      await expect(dialog.getByText(label, { exact: true })).toBeVisible(); // Each label visible
    } // End of label loop
    await expect(dialog.getByText(/Priority/).first()).toBeVisible(); // Priority badge visible
    await dialog.getByRole('button', { name: 'Close', exact: true }).first().click(); // Close the dialog
    await expect(dialog).toBeHidden(); // Dialog closes
  }); // End of test 5

  test('status and recurring cells only show allowed values', async ({ page }) => { // Test 6: status badges
    const panel = tasksPanel(page); // The Tasks panel
    const statusIndex = await columnIndex(panel, 'Status'); // Status column index
    const dueIndex = await columnIndex(panel, 'Due date'); // Due date column index
    const recurringIndex = await columnIndex(panel, 'Recurring'); // Recurring column index
    const today = new Date(); // Today
    today.setHours(0, 0, 0, 0); // Start of today
    const rows = taskRows(page); // The task data rows
    const count = await rows.count(); // Number of rows
    for (let i = 0; i < count; i++) { // Check every row
      const row = rows.nth(i); // Row i
      const status = (await row.getByRole('cell').nth(statusIndex).innerText()).trim(); // Status cell text
      expect(['Pending', 'Upcoming', 'Overdue'], `Row ${i + 1} status "${status}" is not allowed`).toContain(status); // Allowed status only
      const recurring = (await row.getByRole('cell').nth(recurringIndex).innerText()).trim(); // Recurring cell text
      expect(['Enable', 'Disable'], `Row ${i + 1} recurring "${recurring}" is not allowed`).toContain(recurring); // Allowed recurring only
      const dueText = (await row.getByRole('cell').nth(dueIndex).innerText()).trim(); // Due date cell text
      const parts = parseDateParts(dueText); // Parsed due date
      if (parts) { // Date parsed ok
        const due = parts.month !== undefined ? new Date(parts.year, parts.month - 1, parts.day) : new Date(`${parts.monthText} ${parts.day}, ${parts.year}`); // Due date value
        if (due < today) expect(status, `Row ${i + 1} due "${dueText}" is in the past but status is "${status}"`).toBe('Overdue'); // Past date must be Overdue
      } // End of date check
    } // End of row loop
  }); // End of test 6

  test('due date matches between the row, View and Edit', async ({ page }) => { // Test 7: data consistency bug check
    const panel = tasksPanel(page); // The Tasks panel
    const dueIndex = await columnIndex(panel, 'Due date'); // Due date column index
    const rowDueText = (await taskRows(page).first().getByRole('cell').nth(dueIndex).innerText()).trim(); // Due date from first row
    const wanted = parseDateParts(rowDueText); // Parsed row due date
    expect(wanted, `First row due date "${rowDueText}" is not a readable day`).not.toBeNull(); // Row date readable
    await openFirstRowMenu(page); // Open the first row menu
    await page.getByRole('menuitem', { name: 'View', exact: true }).click(); // Click View
    const overview = page.getByRole('dialog', { name: 'Task Overview', exact: true }); // Task Overview dialog
    await expect(overview).toBeVisible(); // Overview is open
    const overviewText = await overview.innerText(); // Overview text
    expect(findSameDate(overviewText, wanted), `BUG: list row due date "${rowDueText}" differs from Task Overview`).toBe(true); // Overview day matches row
    await overview.getByRole('button', { name: 'Close', exact: true }).first().click(); // Close the overview
    await expect(overview).toBeHidden(); // Overview closes
    await openFirstRowMenu(page); // Open the row menu again
    await page.getByRole('menuitem', { name: 'Edit', exact: true }).click(); // Click Edit
    const dialog = page.getByRole('dialog', { name: 'Update Task', exact: true }); // Update Task dialog
    await expect(dialog).toBeVisible(); // Edit dialog is open
    const buttonText = await dialog.getByRole('button', { name: /Pick a date|Dec|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov/i }).first().innerText().catch(() => ''); // Date button text
    const inputValues = await dialog.locator('input').evaluateAll(inputs => inputs.map(input => input.value).join(' ')); // All input values
    const editText = `${buttonText} ${inputValues}`; // Text that may hold the date
    expect(findSameDate(editText, wanted), `BUG: list row due date "${rowDueText}" differs from Edit date picker ("${editText.trim()}")`).toBe(true); // Edit day matches row
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); // Cancel, do not save
    await expect(dialog).toBeHidden(); // Dialog closes
  }); // End of test 7

  test('trash tab total matches its table when items exist', async ({ page }) => { // Test 8: trash tab bug check
    await page.getByRole('tab', { name: 'Trash', exact: true }).click(); // Open Trash tab
    const panel = page.getByRole('tabpanel', { name: 'Trash', exact: true }); // The Trash panel
    await expect(panel).toBeVisible(); // Panel visible
    const total = await totalCount(panel); // Trash Total number
    for (const name of ['Title', 'Description', 'Deleted At', 'Actions']) { // Expected Trash columns
      await expect(panel.getByRole('columnheader', { name, exact: true })).toBeVisible(); // Each column visible
    } // End of header loop
    await expect(panel.getByPlaceholder('Search records...')).toBeEditable(); // Search box editable
    if (total > 0) { // Items are in Trash
      await expect(panel.getByRole('table')).toBeVisible(); // Trash table visible
      const bodyRows = panel.getByRole('row').filter({ hasNot: panel.getByRole('columnheader') }); // Trash data rows
      expect(await bodyRows.count(), `BUG: Trash Total is ${total} but the table shows a different row count`).toBe(total); // Rows match Total
    } // End of Total check
  }); // End of test 8

  test('row selection counts 0, 1 and all rows then back to 0', async ({ page }) => { // Test 9: select rows
    const panel = tasksPanel(page); // The Tasks panel
    await expect(taskRows(page).first()).toBeVisible(); // Rows loaded before reading Total
    const total = await totalCount(panel); // Real record total
    const rowCount = await taskRows(page).count(); // Rows on this page
    await expect(panel).toContainText(new RegExp(`0 of ${total} rows? selected`)); // Starts at zero selected
    await taskRows(page).first().getByRole('checkbox').first().check(); // Tick the first row
    await expect(panel).toContainText(new RegExp(`1 of ${total} rows? selected`)); // One row selected
    const headerCheckbox = panel.getByRole('columnheader').first().getByRole('checkbox'); // Header checkbox
    await headerCheckbox.check(); // Tick the header checkbox
    await expect(panel).toContainText(new RegExp(`${rowCount} of ${total} rows? selected`)); // All rows selected
    await headerCheckbox.uncheck(); // Untick the header checkbox
    await expect(panel).toContainText(new RegExp(`0 of ${total} rows? selected`)); // Back to zero selected
  }); // End of test 9

  test('pagination defaults to 20 rows per page on page 1', async ({ page }) => { // Test 10: pagination
    const panel = tasksPanel(page); // The Tasks panel
    const total = await totalCount(panel); // Real record total
    const pages = Math.max(1, Math.ceil(total / 20)); // Expected page count
    const rowsPerPage = panel.getByRole('combobox', { name: 'Rows per page', exact: true }); // Rows-per-page control
    await expect(rowsPerPage).toBeVisible(); // Control visible
    await expect(rowsPerPage).toContainText('20'); // Shows 20 by default
    await expect(panel).toContainText(`Page 1 of ${pages}`); // Page indicator
    await expect(panel.getByRole('button', { name: /first/i }).first()).toBeDisabled(); // First disabled on page 1
    await expect(panel.getByRole('button', { name: /previous/i }).first()).toBeDisabled(); // Previous disabled on page 1
  }); // End of test 10
});

// ---------------------------------------------------------------------------
// Tasks UAT Excel workbook — creates Tasks-UAT-Test-Cases.xlsx in project root
// Run only this check (no login/browser page needed):
//   npx.cmd playwright test 01-SubAccount/tests/tasks.spec.js -g "Excel workbook" --project=subaccount
// ---------------------------------------------------------------------------
const excelOutputFile = path.join(process.cwd(), 'Tasks-UAT-Test-Cases.xlsx');
const excelHeaderFill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF305496' } };
const excelHeaderFont = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
const excelBorder = {
  top: { style: 'thin', color: { argb: 'FFBFBFBF' } },
  left: { style: 'thin', color: { argb: 'FFBFBFBF' } },
  bottom: { style: 'thin', color: { argb: 'FFBFBFBF' } },
  right: { style: 'thin', color: { argb: 'FFBFBFBF' } },
};

const excelTestCases = [
  ['TC-01', 'Tabs, toolbar and columns', 'Open Tasks page', 'Tabs Tasks and Trash show. Search, Add Tasks, Export and View show. Columns: Title, Description, Contacts, Assigned to, Due date, Priority, Recurring, Status. "Page 1 of N" shows', 'High'],
  ['TC-02', 'Search by title', 'Copy a title from row 1 and type it in Search', 'Only rows containing that text show', 'High'],
  ['TC-03', 'Search with no match', 'Type random junk text. Then clear the search', '"No records found" shows. After clearing, rows come back', 'Medium'],
  ['TC-04', 'List and Card layout', 'Click View, choose Card. Then switch back to List', 'Layout changes. List is the default again at the end', 'Medium'],
  ['TC-05', 'Create form draft discard', 'Click Add Tasks, type title, description and note. Open the contacts and date pickers. Click Cancel. Reopen the form', 'Contacts list opens. Calendar opens. After Cancel and reopen, all fields are empty', 'High'],
  ['TC-06', 'Task Overview is read-only', 'Row menu, then View', 'Heading shows the task title. Labels Assigned To, Contacts, Created By, Schedule show. Edit Task button shows. Close works', 'Medium'],
  ['TC-07', 'Update Task discard', 'Row menu, then Edit. Change the title. Click Cancel. Open Edit again', 'Title is pre-filled. Edited text is not saved. Original title is back', 'High'],
  ['TC-08', 'Delete needs "DELETE"', 'Row menu, then Delete', '"Move to Trash" is disabled until you type DELETE. After typing it, the button is enabled. Cancel closes the dialog', 'High'],
  ['TC-09', 'Trash tab', 'Click Trash tab', 'Columns Title, Description, Deleted At, Actions show. Search box is editable', 'Medium'],
  ['TC-10', 'Refresh keeps Tasks', 'Press F5 on the Tasks page', 'URL stays /tasks. Tasks tab is selected. User is still signed in', 'Medium'],
  ['TC-11', 'Export dialog', 'Click Export. Check the buttons. Tick Title. Click Select All Fields. Close', '"0 of 35 fields selected" and "Select at least one field." show. Export CSV and Export Excel are disabled. After ticking one field, both are enabled. Select All shows 35/35. Tabs Current Page (4) and All Records (4) show', 'High'],
  ['TC-12', 'Create Task required fields', 'Click Add Tasks. Click Create Task with an empty form. Fill only Title and click again. Cancel', 'Stars (*) show on Title, Contacts, Assigned to, Due date. The dialog stays open. Validation errors show. Nothing is saved', 'High'],
  ['TC-13', 'Recurring toggle', 'In Create Task, turn on Recurring task. Pick "After" and "On". Turn the toggle off', '"Repeats every" (default 1) and "Day(s)" show. "Ends on" has Never (selected), On, After. The overdue checkbox shows. An extra field appears for On and After. Options disappear when the toggle is off', 'Medium'],
  ['TC-14', 'Card view content', 'View, then Card. Count the cards. Click "Open task" on card 1. Close. Switch back to List', 'Each card shows TASK label, title, status badge, PRIORITY, DUE DATE, "Open task", "Updated ... ago". Card count equals Total. Overview opens', 'Medium'],
  ['TC-15', 'Overview sections', 'Row menu, then View', 'Sections ASSIGNMENTS & CONTACT, SCHEDULE, ACTIVITY show. Labels Assigned To, Contacts, Created By, Timezone, Due Date, Due Status, Created At, Last Updated show. Priority badge shows', 'Medium'],
  ['TC-16', 'Status badges', 'Check the Status and Recurring columns for all rows', 'Status is only Pending, Upcoming or Overdue. A past due date shows Overdue. Recurring is only Enable or Disable', 'Medium'],
  ['TC-17', 'Due date consistency (bug check)', 'Read the Due date in the list. Open View. Open Edit', 'The same day shows in the list, the Overview and the Edit date picker. A mismatch is a bug', 'High'],
  ['TC-18', 'Trash tab (bug check)', 'Open Trash. Read Total', 'If Total is more than 0, a table with rows shows. Headers Title, Description, Deleted At, Actions show', 'High'],
  ['TC-19', 'Select rows', 'Tick row 1. Tick the header checkbox. Untick it', '"0 of N" changes to "1 of N". Header tick selects all rows. Unticking goes back to "0 of N"', 'Low'],
  ['TC-20', 'Pagination', 'Look at the footer', 'Rows per page is 20. "Page 1 of 1" shows. First and Previous buttons are disabled', 'Low'],
];

const excelBugs = [
  [1, 'TC-17', 'List and Overview show 15 Dec 2026, but Update Task shows December 14th, 2026', 'Same date everywhere', 'High', 'Open'],
  [2, 'TC-18', 'Trash tab shows Total 4 but no rows or table', 'Rows should be visible', 'High', 'Open'],
  [3, 'TC-07', 'Contacts is marked required (*) on Update Task, but the task has no contact. Check if Update is blocked', 'Update should work, or the star should be removed', 'Medium', 'Open'],
];

function styleExcelHeaderRow(ws, rowNumber, columnCount) {
  for (let col = 1; col <= columnCount; col++) {
    const cell = ws.getCell(rowNumber, col);
    cell.fill = excelHeaderFill;
    cell.font = excelHeaderFont;
    cell.alignment = { wrapText: true, vertical: 'center', horizontal: 'center' };
    cell.border = excelBorder;
  }
  ws.getRow(rowNumber).height = 30;
}

function styleExcelDataCell(cell) {
  cell.font = { name: 'Calibri', size: 11 };
  cell.alignment = { wrapText: true, vertical: 'top' };
  cell.border = excelBorder;
}

function estimateExcelRowHeight(values, widths) {
  let lines = 1;
  values.forEach((value, i) => {
    const text = value == null ? '' : String(value);
    lines = Math.max(lines, Math.ceil(text.length / Math.max(widths[i] - 2, 8)));
  });
  return Math.min(Math.max(lines * 15, 30), 105);
}

function buildTasksUatWorkbook() {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'FranMantra QA';
  workbook.created = new Date();

  const ws = workbook.addWorksheet('Test Cases');
  const headers = ['Test ID', 'Test Case', 'Steps', 'Expected Result', 'Priority', 'Automated?', 'Status', 'Actual Result', 'Bug ID', 'Tested By', 'Date'];
  const widths = [10, 26, 48, 55, 11, 12, 13, 30, 10, 14, 12];
  ws.columns = headers.map((key, i) => ({ header: key, key: `c${i + 1}`, width: widths[i] }));
  styleExcelHeaderRow(ws, 1, headers.length);
  ws.views = [{ state: 'frozen', ySplit: 1 }];
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: headers.length } };

  excelTestCases.forEach(([id, name, steps, expected, priority]) => {
    const row = ws.addRow([id, name, steps, expected, priority, 'Yes', 'Not Run', null, null, null, null]);
    row.eachCell({ includeEmpty: true }, (cell) => styleExcelDataCell(cell));
    row.height = estimateExcelRowHeight(row.values.slice(1), widths);
  });
  for (let r = 2; r <= excelTestCases.length + 1; r++) {
    for (let c = 1; c <= headers.length; c++) styleExcelDataCell(ws.getCell(r, c));
  }

  const lastRow = excelTestCases.length + 1;
  ws.dataValidations.add(`G2:G${lastRow}`, {
    type: 'list',
    allowBlank: true,
    formulae: ['"Not Run,Pass,Fail,Blocked"'],
    showErrorMessage: true,
    errorTitle: 'Pick a status',
    error: 'Please choose Not Run, Pass, Fail or Blocked.',
    promptTitle: 'Status',
    prompt: 'Choose Not Run, Pass, Fail or Blocked.',
    showDropDown: false,
  });
  ws.addConditionalFormatting({
    ref: `G2:G${lastRow}`,
    rules: [
      { type: 'cellIs', operator: 'equal', formulae: ['"Pass"'], style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: 'FFC6EFCE' } }, font: { color: { argb: 'FF006100' }, bold: true } } },
      { type: 'cellIs', operator: 'equal', formulae: ['"Fail"'], style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: 'FFFFC7CE' } }, font: { color: { argb: 'FF9C0006' }, bold: true } } },
      { type: 'cellIs', operator: 'equal', formulae: ['"Blocked"'], style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: 'FFFFEB9C' } }, font: { color: { argb: 'FF9C5700' }, bold: true } } },
    ],
  });

  const summary = workbook.addWorksheet('Summary');
  summary.columns = [{ header: 'Metric', key: 'metric', width: 22 }, { header: 'Count', key: 'count', width: 16 }];
  styleExcelHeaderRow(summary, 1, 2);
  summary.views = [{ state: 'frozen', ySplit: 1 }];
  const statusRef = `'Test Cases'!$G$2:$G$${lastRow}`;
  [
    ['Total test cases', { formula: `COUNTA('Test Cases'!$A$2:$A$${lastRow})` }],
    ['Pass', { formula: `COUNTIF(${statusRef},"Pass")` }],
    ['Fail', { formula: `COUNTIF(${statusRef},"Fail")` }],
    ['Blocked', { formula: `COUNTIF(${statusRef},"Blocked")` }],
    ['Not Run', { formula: `COUNTIF(${statusRef},"Not Run")` }],
    ['Pass percentage', { formula: 'IF(B2=0,0,B3/B2)' }],
  ].forEach(([metric, formula]) => {
    const row = summary.addRow([metric, formula]);
    row.eachCell({ includeEmpty: true }, (cell) => styleExcelDataCell(cell));
  });
  summary.getCell('A7').font = { name: 'Calibri', size: 11, bold: true };
  summary.getCell('B7').numFmt = '0.00%';
  summary.getCell('B7').font = { name: 'Calibri', size: 11, bold: true };

  const bugs = workbook.addWorksheet('Bugs To Verify');
  const bugHeaders = ['Bug No', 'Related Test', 'What I Saw', 'Expected', 'Severity', 'Status'];
  const bugWidths = [10, 14, 62, 42, 12, 12];
  bugs.columns = bugHeaders.map((key, i) => ({ header: key, key: `b${i + 1}`, width: bugWidths[i] }));
  styleExcelHeaderRow(bugs, 1, bugHeaders.length);
  bugs.views = [{ state: 'frozen', ySplit: 1 }];
  bugs.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: bugHeaders.length } };
  excelBugs.forEach((bug) => {
    const row = bugs.addRow(bug);
    row.eachCell({ includeEmpty: true }, (cell) => styleExcelDataCell(cell));
    row.height = estimateExcelRowHeight(bug, bugWidths);
  });

  return workbook;
}

test.describe('FranMantra Tasks UAT Excel workbook', () => {
  test.setTimeout(90_000);

  test('Excel workbook creates Tasks-UAT-Test-Cases.xlsx with 20 rows, 3 sheets and Status dropdown', async () => {
    await buildTasksUatWorkbook().xlsx.writeFile(excelOutputFile);

    const check = new ExcelJS.Workbook();
    await check.xlsx.readFile(excelOutputFile);
    expect(check.worksheets.map((s) => s.name)).toEqual(['Test Cases', 'Summary', 'Bugs To Verify']);

    const ws = check.getWorksheet('Test Cases');
    expect(ws.rowCount - 1).toBe(20);
    expect(ws.getCell('A2').value).toBe('TC-01');
    expect(ws.getCell('A21').value).toBe('TC-20');
    expect(ws.getCell('F2').value).toBe('Yes');
    expect(ws.getCell('G2').value).toBe('Not Run');
    expect(ws.getCell('H2').value).toBeNull();
    expect(ws.getCell('I2').value).toBeNull();
    expect(ws.getCell('J2').value).toBeNull();
    expect(ws.getCell('K2').value).toBeNull();
    const validation = ws.dataValidations.model['G2'];
    expect(validation.type).toBe('list');
    expect(String(validation.formulae)).toContain('Not Run,Pass,Fail,Blocked');
    expect(ws.dataValidations.model['G21']).toBeTruthy();

    const summary = check.getWorksheet('Summary');
    expect(summary.getCell('B2').value).toEqual({ formula: "COUNTA('Test Cases'!$A$2:$A$21)" });
    expect(summary.getCell('B3').value).toEqual({ formula: 'COUNTIF(\'Test Cases\'!$G$2:$G$21,"Pass")' });
    expect(summary.getCell('B7').value).toEqual({ formula: 'IF(B2=0,0,B3/B2)' });

    const bugs = check.getWorksheet('Bugs To Verify');
    expect(bugs.rowCount - 1).toBe(3);
    expect(bugs.getCell('B2').value).toBe('TC-17');
    expect(bugs.getCell('B3').value).toBe('TC-18');
    expect(bugs.getCell('B4').value).toBe('TC-07');
  });
});
