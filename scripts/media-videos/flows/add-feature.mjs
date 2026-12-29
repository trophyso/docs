/**
 * Add a feature: Add feature → name and description → pick its metric (the
 * primary metric fills in) → Create. The feature shows up in the table.
 * Used on context/brand-kit (Product).
 * Every Fernly metric is already in a feature, so prepare() creates a
 * "Breathing exercises" metric off camera; cleanup deletes both.
 */
import { deleteRow, openTab, restyle } from './_brand-kit.mjs'

const METRIC = 'Breathing exercises'
const FEATURE = 'Breathing'

export const meta = {
  start: '/brand-kit/product',
  url: 'app.trophy.so/brand-kit/product',
  output: 'assets/context/brand-kit/add_feature.mp4',
  async prepare(page) {
    const base = new URL(page.url()).origin
    await openTab(page, base, '/metrics')
    await page.locator('button:visible, a:visible', { hasText: 'New metric' }).first().click()
    const dialog = page.locator('[role=dialog]:visible').first()
    await dialog.locator('input[name=name]').fill(METRIC)
    await dialog.locator('input[name=key]').fill('breathing-exercises')
    await dialog.locator('button', { hasText: 'Create metric' }).first().click()
    // Creating a metric opens its configure page
    await page.waitForURL(/\/metrics\/[0-9a-f-]{36}/)
    await openTab(page, base, '/brand-kit/product')
    await restyle(page)
  },
}

export default async function flow(run) {
  const { page } = run
  await run.click(page.locator('button:visible', { hasText: 'Add feature' }).first(), { after: 1200 })
  await run.type(page.locator('input[name=name]:visible'), FEATURE)
  await run.type(page.locator('textarea[name=description]:visible'), 'Short guided breathing exercises that help people wind down before bed.', { delay: 45 })
  const metrics = page.locator('button[aria-haspopup=listbox]:visible', { hasText: 'None selected' }).first()
  await run.select(metrics, METRIC)
  // Close the multi-select; the primary metric fills in with the one picked
  await run.click(page.locator('button[aria-haspopup=listbox]:visible', { hasText: METRIC }).first(), { after: 1000 })
  await run.click(page.getByRole('button', { name: 'Create', exact: true }), { after: 2500 })
}

export async function cleanup(page, base) {
  await openTab(page, base, '/brand-kit/product')
  await deleteRow(page, FEATURE)
  await openTab(page, base, '/metrics')
  await deleteRow(page, METRIC)
}
