/**
 * Connect Stripe on the Integrations page: open Stripe → enter the customer
 * metadata key → Connect Stripe. Trophy says it made plans from the products,
 * and the Stripe card shows "Reading customers".
 * Used on data-sources/billing (Syncing from Stripe or RevenueCat).
 *
 * Nothing is really connected, so there's no cleanup. In the browser only:
 * - Staging has the Stripe app in test mode only, so Production is given it
 *   in live mode too, as the docs describe.
 * - Connect Stripe skips Stripe's consent screen and comes back the way its
 *   callback does, with the card's integration filled in.
 */
export const meta = {
  start: '/integrations',
  url: 'app.trophy.so/integrations',
  output: 'assets/features/billing/connect_stripe.mp4',
  prepare,
}

const CONNECTED = '/integrations?integration=stripe&connected=1&created=3&mapped=0&skipped=0'

const INTEGRATION = {
  uuid: '00000000-0000-4000-8000-000000000000',
  source: 'stripe',
  connected: true,
  webhookUrl: '',
  projectId: 'acct_stride',
  environment: 'production',
  userIdKey: 'user_id',
  lastEventAt: null,
  skippedEvents: 0,
  backfillStartedAt: null,
  backfillFinishedAt: null,
  backfillFailedAt: null,
  disconnectedAt: null,
}

async function prepare(page) {
  let connected = false
  // The page's props, in its HTML (escaped inside a script) or its RSC response
  await page.route(/\/integrations(\?|$)/, async (route) => {
    const request = route.request()
    if (request.method() !== 'GET') return route.continue()
    const response = await route.fetch()
    let body = await response.text()
    const swap = (from, to) => {
      const escape = (s) => s.replaceAll('"', '\\"')
      body = body.replace(from, () => to).replace(escape(from), () => escape(to))
    }
    swap('"stripeAppEnvironments":["sandbox"]', '"stripeAppEnvironments":["production","sandbox"]')
    if (connected) swap('"integrations":[]', `"integrations":${JSON.stringify([INTEGRATION])}`)
    await route.fulfill({ response, body })
  })
  await page.route(/\/oauth\/stripe\/connect/, (route) => {
    connected = true
    return route.fulfill({ status: 302, headers: { location: CONNECTED } })
  })
  await page.reload({ waitUntil: 'networkidle' })
  await page.addStyleTag({ content: '*{caret-color:transparent!important} nextjs-portal{display:none!important}' })
  await page.waitForTimeout(1500)
  // The test org's trial has ended, so it's asked to choose a plan
  if (await page.locator('[role=dialog]:visible', { hasText: 'Change plan' }).count()) await page.keyboard.press('Escape')
}

export default async function flow(run) {
  const { page } = run
  await run.click(page.locator('button:visible', { hasText: 'Sync subscriptions, payments' }).first(), { after: 1200 })
  await run.type(page.locator('input[name=userIdKey]:visible'), 'user_id', { clear: true })
  await run.click(page.getByRole('button', { name: 'Connect Stripe' }), { after: 3000 })
}
