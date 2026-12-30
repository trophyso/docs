/**
 * Add a destination: Add destination → URL and description → Create, then
 * set the billing page URL below the table → Save.
 * Used on context/brand-kit (Destinations).
 */
import { deleteRow, dismissTrial, openTab } from './_brand-kit.mjs'

const URL_ = 'https://fernly.com/breathe'

export const meta = {
  start: '/brand-kit/destinations',
  url: 'app.trophy.so/brand-kit/destinations',
  output: 'assets/context/brand-kit/add_destination.mp4',
  async prepare(page) {
    await dismissTrial(page)
  },
}

export default async function flow(run) {
  const { page } = run
  await run.click(page.locator('button:visible', { hasText: 'Add destination' }).first(), { after: 1200 })
  await run.type(page.locator('input[name=url]:visible'), URL_)
  await run.type(page.locator('textarea[name=description]:visible'), 'Start a breathing exercise. For messages about winding down.', { delay: 45 })
  await run.click(page.getByRole('button', { name: 'Create', exact: true }), { after: 2500 })
  await run.type(page.locator('input[name=billingUrl]:visible'), 'https://fernly.com/account/billing')
  await run.click(page.getByRole('button', { name: 'Save', exact: true }), { after: 2000 })
}

export async function cleanup(page, base) {
  await openTab(page, base, '/brand-kit/destinations')
  await deleteRow(page, URL_)
  // The test org has no billing page URL: clear it again
  const billing = page.locator('input[name=billingUrl]:visible')
  if (await billing.inputValue()) {
    await billing.fill('')
    await page.getByRole('button', { name: 'Save', exact: true }).click()
    await page.waitForTimeout(1500)
  }
}
