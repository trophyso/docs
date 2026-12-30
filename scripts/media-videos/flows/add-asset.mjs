/**
 * Add an asset: Add asset → upload an image → describe it → Create.
 * The image shows up in the assets table.
 * Used on context/brand-kit (Assets).
 */
import { fileURLToPath } from 'node:url'

import { deleteRow, dismissTrial, openTab } from './_brand-kit.mjs'

const IMAGE = fileURLToPath(new URL('../fixtures/fernly-new-fronds.png', import.meta.url))
const DESCRIPTION = 'A fern sprouting new fronds. For emails celebrating progress.'

export const meta = {
  start: '/brand-kit/assets',
  url: 'app.trophy.so/brand-kit/assets',
  output: 'assets/context/brand-kit/add_asset.mp4',
  async prepare(page) {
    await dismissTrial(page)
  },
}

export default async function flow(run) {
  const { page } = run
  await run.click(page.locator('button:visible', { hasText: 'Add asset' }).first(), { after: 1200 })
  await run.upload(page.getByText('Click to upload').first(), page.locator('input[type=file]').first(), IMAGE, { after: 1500 })
  // Let the "Image uploaded!" toast clear before typing next to it
  await page.getByText('Image uploaded!').waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {})
  await run.type(page.locator('textarea[name=description]:visible'), DESCRIPTION, { delay: 45 })
  await run.click(page.getByRole('button', { name: 'Create', exact: true }), { after: 2500 })
}

export async function cleanup(page, base) {
  await openTab(page, base, '/brand-kit/assets')
  await deleteRow(page, 'celebrating progress')
}
