#!/usr/bin/env node
/**
 * Screenshot each Brand kit tab for context/brand-kit, in the Fernly test org
 * (it has agentic messaging, so every tab shows).
 *
 *   node brand-kit-stills.mjs             # every tab, written into assets/
 *   node brand-kit-stills.mjs voice       # only tabs whose output contains "voice"
 *   node brand-kit-stills.mjs --review    # write to out/stills/ instead of assets/
 *
 * Full pages are 1680×1050 at 2×, like the docs' other page stills. Fernly has
 * no assets, so one is added for the Assets shot and deleted afterwards.
 */
import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { BASE, docsRoot, here, openDashboard, signIn } from './capture.mjs'
import { deleteRow, openTab } from './flows/_brand-kit.mjs'

const ASSET_IMAGE = fileURLToPath(new URL('./fixtures/fernly-new-fronds.png', import.meta.url))
const ASSET_DESCRIPTION = 'A fern sprouting new fronds. For emails celebrating progress.'

const SHOTS = [
  { route: '/brand-kit', out: 'assets/context/brand-kit/general.png' },
  { route: '/brand-kit/voice', out: 'assets/context/brand-kit/voice.png' },
  { route: '/brand-kit/product', out: 'assets/context/brand-kit/product.png' },
  { route: '/brand-kit/destinations', out: 'assets/context/brand-kit/destinations.png' },
  { route: '/brand-kit/assets', out: 'assets/context/brand-kit/assets.png', setup: addAsset, teardown: removeAsset },
]

const args = process.argv.slice(2)
const review = args.includes('--review')
const filters = args.filter((a) => !a.startsWith('--'))
const outPath = (out) => (review ? path.join(here, 'out', 'stills', path.basename(out)) : path.join(docsRoot, out))
if (review) mkdirSync(path.join(here, 'out', 'stills'), { recursive: true })

async function addAsset(page) {
  await removeAsset(page)
  await page.locator('button:visible', { hasText: 'Add asset' }).first().click()
  await page.locator('input[type=file]').first().setInputFiles(ASSET_IMAGE)
  await page.locator('img[alt="Uploaded image"]').first().waitFor()
  await page.locator('textarea[name=description]:visible').fill(ASSET_DESCRIPTION)
  await page.getByRole('button', { name: 'Create', exact: true }).click()
  await page.locator('table tbody tr', { hasText: 'celebrating progress' }).first().waitFor()
  await openTab(page, BASE, '/brand-kit/assets') // reload, so no "Asset saved" toast
}

async function removeAsset(page) {
  await openTab(page, BASE, '/brand-kit/assets')
  await deleteRow(page, 'celebrating progress')
}

const { ctx, page } = await openDashboard()
await page.setViewportSize({ width: 1680, height: 1050 })
try {
  await page.goto(BASE + '/brand-kit', { waitUntil: 'networkidle' })
  if (/sign-in|accounts\./.test(page.url()) && !(await signIn(page))) {
    throw new Error('Not signed in: ask the user to run node login.mjs')
  }
  for (const s of SHOTS.filter((s) => !filters.length || filters.some((f) => s.out.includes(f)))) {
    await openTab(page, BASE, s.route)
    if (s.setup) await s.setup(page)
    await page.addStyleTag({ content: 'nextjs-portal{display:none!important} *{caret-color:transparent!important}' })
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.mouse.move(1, 1049)
    await page.waitForTimeout(800)
    await page.screenshot({ path: outPath(s.out) })
    console.log(`${s.out}${review ? ' (review)' : ''}`)
    if (s.teardown) await s.teardown(page)
  }
} finally {
  await ctx.close()
}
