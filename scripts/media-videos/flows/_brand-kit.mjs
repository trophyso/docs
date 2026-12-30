/**
 * Shared helpers for the Brand kit flows (add-feature, add-destination,
 * add-asset), recorded in the Fernly test org that has agentic messaging.
 */

/**
 * The test org's trial has ended, so every page opens behind a "Change plan"
 * dialog. Escape closes it and leaves the page usable.
 */
export async function dismissTrial(page) {
  const dialog = page.getByText('Your trial has ended').first()
  await dialog.waitFor({ timeout: 4000 }).catch(() => {})
  if (await dialog.isVisible()) {
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden', timeout: 4000 }).catch(() => {})
  }
}

/** Open a Brand kit tab with the trial dialog out of the way */
export async function openTab(page, base, route) {
  await page.goto(base + route, { waitUntil: 'networkidle' })
  await dismissTrial(page)
}

/**
 * Navigating inside prepare() drops the style capture.mjs adds to the start
 * page (no text caret, no Next.js dev overlay): add it again
 */
export async function restyle(page) {
  await page.addStyleTag({ content: '*{caret-color:transparent!important} nextjs-portal{display:none!important}' })
}

/** Delete a table row's item through its ⋮ menu, if the row exists */
export async function deleteRow(page, text) {
  const row = page.locator('table tbody tr', { hasText: text }).first()
  if (!(await row.count())) return
  await row.locator('button').last().click()
  await page.locator('[role=menuitem]:visible', { hasText: 'Delete' }).first().click()
  await page.getByRole('button', { name: 'Delete', exact: true }).last().click()
  await page.waitForTimeout(1500)
}
