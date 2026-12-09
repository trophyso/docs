/**
 * Create an activation objective: New objective → name it → Activation →
 * pick the Workouts metric → target, activation window and worth → Add
 * objective. The objective shows up in the Activation table.
 * Used on agentic-messaging/objectives (Creating objectives).
 */
export const meta = {
  start: '/agentic-messaging/objectives',
  url: 'app.trophy.so/agentic-messaging/objectives',
  output: 'assets/agentic-messaging/create_objective.mp4',
  /** The test org's objectives have placeholder names: give them the fitness app's */
  async prepare(page) {
    await page.evaluate(() => {
      const names = { One: 'First lesson', 'Trading consistency': 'Weekly lessons', 'Trading volume': 'Lessons completed' }
      for (const el of document.querySelectorAll('main *')) {
        const text = (el.textContent || '').trim()
        if (el.children.length === 0 && names[text]) el.textContent = names[text]
      }
    })
  },
}

export default async function flow(run) {
  const { page } = run
  await run.click(page.locator('a:visible, button:visible', { hasText: 'New objective' }).first(), { after: 1200 })
  await run.type(page.locator('input[name=name]:visible'), 'First workout')
  await run.select(page.locator('button[aria-haspopup=listbox]:visible', { hasText: 'None selected' }).first(), 'Activation')
  await run.select(page.locator('button[aria-haspopup=listbox]:visible', { hasText: 'None selected' }).first(), 'Workouts')
  await run.type(page.locator('input[name=target]:visible'), '1', { clear: true })
  await run.type(page.locator('input[name=windowDays]:visible'), '7', { clear: true })
  await run.type(page.locator('input[name=worth]:visible'), '5', { clear: true })
  await run.click(page.locator('button[type=submit]:visible', { hasText: 'Add objective' }).last(), { after: 2500 })
}

/** Delete the objective again, so the flow can be recorded again */
export async function cleanup(page, base) {
  await page.goto(base + '/agentic-messaging/objectives', { waitUntil: 'networkidle' })
  const row = page.locator('table tbody tr', { hasText: 'First workout' }).first()
  if (!(await row.count())) return
  await row.locator('button').last().click()
  await page.locator('[role=menuitem]:visible', { hasText: 'Delete' }).first().click()
  await page.getByRole('button', { name: 'Delete', exact: true }).last().click()
  await page.waitForTimeout(1500)
}
