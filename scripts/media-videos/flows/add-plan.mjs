/**
 * Set the currency and add a plan on the Billing page: pick Euro → Save
 * changes → Add plan → name it (the key fills in) → price, interval and LTV →
 * Create. The plan shows up in the table, priced in euros.
 * Used on data-sources/billing (Currency, Plans).
 *
 * Cleanup deletes the plan and puts the currency back to USD.
 */
export const meta = {
  start: '/billing',
  url: 'app.trophy.so/billing',
  output: 'assets/features/billing/add_plan.mp4',
}

export default async function flow(run) {
  const { page } = run
  await run.select(page.locator('button[aria-haspopup=listbox]:visible', { hasText: 'United States Dollar' }).first(), 'Euro (EUR)')
  await run.click(page.locator('button[type=submit]:visible', { hasText: 'Save changes' }).first(), { after: 1500 })
  await run.click(page.locator('button:visible', { hasText: 'Add plan' }).first(), { after: 1200 })
  const name = page.locator('input[name=name]:visible')
  await run.type(name, 'Premium')
  // The key fills in from the name when the name field loses focus
  await run.blur(name)
  await run.type(page.locator('input[name=price]:visible'), '12.99', { clear: true })
  await run.type(page.locator('input[name=worth]:visible'), '150', { clear: true })
  await run.click(page.locator('button[type=submit]:visible', { hasText: 'Create' }).last(), { after: 2500 })
}

/** Delete the plan and put the currency back, so the flow can be recorded again */
export async function cleanup(page, base) {
  await page.goto(base + '/billing', { waitUntil: 'networkidle' })
  const row = page.locator('table tbody tr', { hasText: 'premium' }).first()
  if (await row.count()) {
    await row.locator('button').last().click()
    await page.locator('[role=menuitem]:visible', { hasText: 'Delete' }).first().click()
    await page.getByRole('button', { name: 'Delete', exact: true }).last().click()
    await page.waitForTimeout(1500)
  }
  const currency = page.locator('button[aria-haspopup=listbox]:visible').first()
  if (/\(USD\)/.test(await currency.innerText())) return
  await currency.click()
  await page.locator('[role=option]:visible', { hasText: 'United States Dollar (USD)' }).first().click()
  await page.locator('button[type=submit]:visible', { hasText: 'Save changes' }).first().click()
  await page.waitForTimeout(1500)
}
