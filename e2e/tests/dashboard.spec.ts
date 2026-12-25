import { expect, test, APIRequestContext } from '@playwright/test';
import { randomUUID } from 'node:crypto';

// Each run uses its own test experiment (test-...): it is never the default view of the Dashboard,
// so the real log lines of the showcase stay as they are.
const experiment = `test-e2e-${Date.now()}`;
// The showcase of this Dashboard (every showcase has its own); read in beforeAll.
let showcase = '';
const run = `e2e-${randomUUID().slice(0, 8)}`;

function line(type: string, subjectId: string, content: object, extra: object = {}) {
  return {
    context: { version: '0.4.1', id: randomUUID(), source: 'e2e/0.1.0', type, timestamp: new Date().toISOString() },
    subject: { id: subjectId, source: 'e2e', content },
    customData: {
      durationSeconds: 1,
      run,
      commit: { sha: 'e2e0001', time: new Date().toISOString() },
      trigger: { kind: 'human', name: 'E2E' },
      product: 'e2e-product',
      subProduct: { name: 'e2e-sub', version: '1.2.3', containers: { 'e2e-frontend': '1.2.3' } },
      showcase,
      experiment,
      environment: 'werkplek',
      releaseType: 'planned',
      ...extra,
    },
  };
}

async function send(request: APIRequestContext, body: object) {
  const response = await request.post('/api/v1/events', { data: body });
  expect(response.status()).toBe(202);
}

test.beforeAll(async ({ request }) => {
  showcase = (await (await request.get('/api/v1/overview')).json()).showcase;
  await send(request, line('dev.cdevents.pipelinerun.started.0.2.0', run, { pipelineName: 'e2e', outcome: 'running' }));
  await send(request, line('dev.cdevents.taskrun.finished.0.2.0', 'unit-tests', { taskName: 'unit-tests', step: 2, title: 'Unittests', outcome: 'failed', reason: 'unit: 1 van 3 tests mislukt' }));
  await send(request, line('dev.cdevents.testsuiterun.finished.0.2.0', 'unit', { testType: 'unit', outcome: 'fail', tests: 3, passed: 2, failed: 1, skipped: 0, seconds: 1.5, failures: 'adds a dish' }));
  await send(request, line('dev.cdeventsx.fcd-qualitygate.evaluated.0.1.0', 'code-gate', { gate: 'code', afterSteps: '1-3', outcome: 'closed', reason: 'unit: 1 van 3 tests mislukt', explain: '' }));
  await send(request, line('dev.cdevents.pipelinerun.finished.0.2.0', run, { pipelineName: 'e2e', outcome: 'failure', errors: 'code-gate dicht' }));
  for (const bar of [true, false]) {
    await send(
      request,
      line(
        'dev.cdeventsx.fcd-keyresult.measured.0.1.0',
        randomUUID(),
        { keyResult: 'Elke bestelling komt aan', orderId: randomUUID(), tableNumber: 7, complete: bar,
          receivers: { kitchen: { arrived: true }, bar: { arrived: bar }, 'cash-register': { arrived: true } } },
        { run: '', environment: 'lokaal', trigger: { kind: 'guest', name: 'gast' } },
      ),
    );
  }
});

test('shows a product that is stuck at a closed gate, and drills down to the sub-product', async ({ page }) => {
  await page.goto(`/?experiment=${experiment}`);
  const product = page.locator('[data-product="e2e-product"]');
  await expect(product).toContainText('rood');
  await expect(product.locator('.stuck')).toContainText('e2e-sub: Codegate dicht');

  await product.locator('td.name', { hasText: 'e2e-sub' }).click();
  const detail = page.getByLabel('Deelproduct');
  await expect(detail).toContainText('Unittests');
  await expect(detail).toContainText('Codegate');
  await expect(detail).toContainText('unit: 1 van 3 tests mislukt');
});

test('shows the test results and the failed test', async ({ page }) => {
  await page.goto(`/?experiment=${experiment}`);
  await page.getByRole('tab', { name: 'Testresultaten' }).click();
  await expect(page.locator('.tests')).toContainText('e2e-sub');
  await expect(page.locator('.failures')).toContainText('adds a dish');
});

test('shows the log lines, newest first', async ({ page }) => {
  await page.goto(`/?experiment=${experiment}`);
  await page.getByRole('tab', { name: 'Logregels' }).click();
  const rows = page.locator('.loglines tbody tr');
  // The key-result measurements were sent last, so they are on top.
  await expect(rows.first()).toContainText('key result bestelling');
  await expect(rows.filter({ hasText: 'E2E' }).filter({ hasText: 'codegate' }).or(rows.filter({ hasText: 'code-gate' })).first()).toBeVisible();
});

test('shows the key result: two orders, one did not reach the bar', async ({ page }) => {
  await page.goto(`/?experiment=${experiment}`);
  await page.getByRole('tab', { name: 'Key result' }).click();
  await expect(page.locator('.keyresult .tile .value')).toHaveText(['2', '1', '50%']);
  await expect(page.locator('.keyresult tbody tr').first()).toContainText('bar');
});

test('rejects a log line of another showcase', async ({ request }) => {
  const other = showcase === 'classic' ? 'ideal' : 'classic';
  const body = line('dev.cdevents.pipelinerun.started.0.2.0', run, { pipelineName: 'e2e', outcome: 'running' }, { showcase: other });
  const response = await request.post('/api/v1/events', { data: body });
  expect(response.status()).toBe(400);
});

test('rejects a log line that does not conform to the contract', async ({ request }) => {
  const response = await request.post('/api/v1/events', { data: { context: {}, subject: {} } });
  expect(response.status()).toBe(400);
});

test('answers on its own host names and its own origin', async ({ request, baseURL }) => {
  // The kind does not exist, so nothing is ever claimed here.
  const claim = (headers: Record<string, string>) =>
    request.post('/api/v1/commands/claim?kind=e2e-none', { headers });
  for (const origin of ['http://other.example', 'null', 'http://127.0.0.1:1']) {
    expect((await claim({ Origin: origin })).status(), origin).toBe(403);
  }
  for (const path of ['/', '/api/v1/overview', '/api/v1/live']) {
    const headers = { Host: 'other.example:8080', Origin: 'http://other.example:8080' };
    expect((await request.get(path, { headers })).status(), path).toBe(421);
  }
  // The products send their log lines to host.docker.internal; the frontend sends its own origin.
  const viaDocker = await request.get('/api/v1/overview', { headers: { Host: 'host.docker.internal:8070' } });
  expect(viaDocker.status()).toBe(200);
  const own = await request.get('/api/v1/overview', { headers: { Origin: new URL(baseURL!).origin } });
  expect(own.status()).toBe(200);
});
