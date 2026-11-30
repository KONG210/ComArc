const {test, before, after} = require('node:test');
const assert = require('node:assert/strict');
const {startSite} = require('./helpers.cjs');

let site;
before(async () => { site = await startSite(); });
after(async () => { if (site) await site.close(); });

async function visit(t, hash = '#exam', settings) {
  const context = await site.browser.newContext({reducedMotion:'reduce'});
  t.after(() => context.close());
  if (settings !== undefined) await context.addInitScript(value => localStorage.setItem('dst-exam-cfg', JSON.stringify(value)), settings);
  const page = await context.newPage();
  await page.route('https://fonts.googleapis.com/**', route => route.abort());
  await page.route('https://fonts.gstatic.com/**', route => route.abort());
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(site.url + '/' + hash, {waitUntil:'domcontentloaded'});
  return {page, errors};
}

test('fresh mock exam can start, submit, and create another OS set', async t => {
  const {page, errors} = await visit(t);
  await page.locator('#go').waitFor({timeout:5000});
  assert.equal(await page.locator('#go').isEnabled(), true);
  assert.equal(await page.locator('.fchip.sbj[aria-pressed="true"]').innerText(), 'CA');
  await page.locator('.seg button[data-n="10"]').click();
  await page.locator('#go').click();
  assert.equal(await page.locator('.qcard').count(), 10);
  await page.locator('#esub').click();
  await page.locator('#esub').click();
  await page.locator('#eagain').waitFor();
  assert.match(await page.locator('.result .big').innerText(), /^0\/10$/);
  await page.locator('#eagain').click();
  await page.locator('#go').waitFor();
  assert.equal(await page.locator('#go').isEnabled(), true);
  assert.deepEqual(errors, []);
});

test('removed subjects and malformed saved settings fall back to active ComArc', async t => {
  for (const settings of [{subs:['web','net','se'],n:20}, {subs:['missing','arch'],n:-1}, {subs:null,n:'30'}, null]) {
    const {page, errors} = await visit(t, '#exam', settings);
    await page.locator('#go').waitFor({timeout:5000});
    assert.equal(await page.locator('#go').isEnabled(), true);
    assert.equal(await page.locator('.fchip.sbj[aria-pressed="true"]').innerText(), 'CA');
    assert.equal(await page.locator('.seg button[aria-pressed="true"]').count(), 1);
    await page.locator('#go').click();
    assert.equal(await page.locator('.qcard').count(), 20);
    assert.deepEqual(errors, []);
    await page.close();
  }
});

test('exam pool ignores removed subjects and chapters so result links remain valid', async t => {
  const {page, errors} = await visit(t, '');
  const entries = await page.evaluate(async () => (await examPool(['web','missing','arch'])).map(q => ({cid:q.cid, label:q.srcLabel})));
  assert.ok(entries.length > 0);
  assert.deepEqual([...new Set(entries.map(q => q.cid))].sort(), ['os-1','os-2','os-3','os-4','os-5']);
  assert.ok(entries.every(q => /^ITDS211 L[1-7]$/.test(q.label)));
  assert.deepEqual(errors, []);
});

test('exam topic buttons all load OS questions and legacy topic links recover', async t => {
  const {page, errors} = await visit(t, '#exam:web-q');
  await page.locator('#go').waitFor({timeout:5000});
  const labels = await page.locator('.fchip.tpc').allTextContents();
  assert.ok(labels.length > 0);
  assert.ok(labels.every(text => !/Web|Network|SE Lab|DFD|Git Functions/.test(text)));
  await page.goto(site.url + '/#exam:os', {waitUntil:'domcontentloaded'});
  await page.locator('#go').waitFor();
  assert.equal(await page.locator('#go').isEnabled(), true);
  assert.match(await page.locator('.fchip.tpc[aria-pressed="true"]').innerText(), /L1.?L7/);
  assert.deepEqual(errors, []);
});
