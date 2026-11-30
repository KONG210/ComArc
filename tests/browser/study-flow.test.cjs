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

test('a fresh timed exam keeps feedback hidden until submission', async t => {
  const {page, errors} = await visit(t);
  await page.locator('#go').click();
  const card = page.locator('.qcard').first();
  await card.locator('.opt').first().click();
  assert.equal(await card.locator('.fb, .right, .wrong').count(), 0, 'exam answers should stay hidden before submission');
  await page.locator('#esub').click();
  await page.locator('#esub').click();
  await page.locator('#eagain').waitFor();
  assert.ok(await card.locator('.fb').count() > 0);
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
  assert.deepEqual([...new Set(entries.map(q => q.cid))].sort(), ['os-1','os-2','os-3','os-4','os-5','os-6','os-7']);
  assert.ok(entries.every(q => /^ITDS211 L[1-7]$/.test(q.label)));
  assert.deepEqual(errors, []);
});

test('home page exposes chapter quizzes, mock exams, and wrong answers', async t => {
  const {page, errors} = await visit(t, '');
  for (const hash of ['#quizzes','#exam','#wrong']) assert.equal(await page.locator(`#app a[href="${hash}"]`).isVisible(), true, `${hash} should be discoverable`);
  await page.locator('#app a[href="#quizzes"]').click();
  assert.equal(await page.locator('#app .lesson-card[href$="-quiz"]').count(), 7);
  await page.locator('#app .lesson-card[href="#os-6-quiz"]').click();
  await page.locator('#quiz .qcard').first().waitFor();
  assert.equal(await page.getByRole('tab', {name:'แบบทดสอบ',exact:true}).getAttribute('aria-selected'), 'true');
  assert.equal(await page.locator('#quiz .qcard').count(), 14);
  assert.deepEqual(errors, []);
});

test('every chapter quiz is available with its quiz tab selected', async t => {
  const {page, errors} = await visit(t, '#os-1-quiz');
  for (const [chapter,count] of [[1,13],[2,16],[3,19],[4,23],[5,22],[6,14],[7,16]]) {
    await page.goto(`${site.url}/#os-${chapter}-quiz`, {waitUntil:'domcontentloaded'});
    await page.waitForFunction(expected => document.querySelectorAll('#quiz .qcard').length === expected, count);
    assert.equal(await page.getByRole('tab', {name:'แบบทดสอบ',exact:true}).getAttribute('aria-selected'), 'true');
    assert.equal(await page.locator('header a[href="#wrong"]').isVisible(), true);
    for (const name of ['สรุปละเอียด','สรุปก่อนสอบ','ข้อเขียน']) assert.equal(await page.getByRole('tab', {name,exact:true}).count(), 1);
  }
  assert.deepEqual(errors, []);
});

test('a wrong answer is saved, survives navigation, and leaves the notebook after a correct review', async t => {
  const {page, errors} = await visit(t, '#os-7-quiz');
  await page.locator('#quiz .qcard').first().waitFor();
  const correct = await page.evaluate(async () => (await loadQuiz('arch'))['os-7'][0].a);
  await page.locator('#quiz .qcard').first().locator('.opt').nth((correct + 1) % 4).click();
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('dst-wrong'))['os-7:0']), 1);
  assert.equal(await page.locator('#wcnt').innerText(), '1');
  await page.locator('header a[href="#wrong"]').click();
  await page.waitForFunction(() => document.querySelectorAll('#quiz .qcard').length === 1);
  assert.equal(await page.locator('#quiz .src').getAttribute('href'), '#os-7-quiz');
  await page.locator('#quiz .qcard .opt').nth(correct).click();
  assert.equal(await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('dst-wrong'))).length), 0);
  await page.locator('#retry').click();
  await page.locator('#quiz .empty').waitFor();
  assert.deepEqual(errors, []);
});

test('home and quiz navigation fit a narrow phone screen', async t => {
  const {page, errors} = await visit(t, '');
  await page.setViewportSize({width:390,height:844});
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await page.goto(site.url + '/#os-6-quiz', {waitUntil:'domcontentloaded'});
  await page.locator('#quiz .qcard').first().waitFor();
  await page.getByRole('tab', {name:'แบบทดสอบ',exact:true}).scrollIntoViewIfNeeded();
  assert.equal(await page.getByRole('tab', {name:'แบบทดสอบ',exact:true}).isVisible(), true);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  assert.deepEqual(errors, []);
});

test('calculator shows the real HW2 problem before optional editing and keeps the tutor working', async t => {
  const {page, errors} = await visit(t, '#hwcalc');
  const panel = page.locator('#calc-panel-0');
  const picture = panel.locator('.homework-question img').first();
  await picture.waitFor({timeout:5000});
  assert.equal(await picture.evaluate(img => img.complete && img.naturalWidth >= 1400), true);
  assert.match(await picture.getAttribute('alt'), /P1.*P5/);
  assert.equal(await panel.locator('.tutor-intro').getAttribute('open'), null);
  assert.equal(await page.locator('#hw-procs').isVisible(), false);
  assert.equal(await panel.locator('.homework-original').getAttribute('href'), 'https://drive.google.com/file/d/1svyNIzNPzx5TK4GwzHbeyBZ0cZ7sMx9q/view');
  await page.locator('#hw-run-sched').click();
  await panel.locator('[data-guide]').waitFor();
  assert.equal(await panel.locator('[data-guide-step]:visible').count(), 1);
  assert.deepEqual(errors, []);
});

test('each calculator has readable source questions and original data can be restored', async t => {
  const {page, errors} = await visit(t, '#hwcalc');
  for (let i=0; i<5; i++) {
    await page.locator(`.calc-switch [data-calc="${i}"]`).click();
    const panel = page.locator(`#calc-panel-${i}`);
    const image = panel.locator('.homework-question img').first();
    await image.waitFor();
    await image.evaluate(img => img.decode());
    assert.equal(await image.evaluate(img => img.naturalWidth >= 1400), true);
    assert.ok(await panel.locator('.homework-question figcaption').innerText());
  }
  await page.locator('.calc-switch [data-calc="0"]').click();
  await page.locator('#calc-panel-0 .homework-edit summary').click();
  await page.getByRole('spinbutton', {name:'Burst ของ P1',exact:true}).fill('8');
  assert.match(await page.locator('#hw-procs').inputValue(), /^P1,8,2/);
  assert.equal(await page.locator('#calc-panel-0 .homework-custom').isVisible(), true);
  await page.locator('#calc-panel-0 .homework-reset').click();
  assert.match(await page.locator('#hw-procs').inputValue(), /^P1,5,2/);
  assert.equal(await page.locator('#calc-panel-0 .homework-custom').isVisible(), false);
  await page.setViewportSize({width:390,height:844});
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  assert.deepEqual(errors, []);
});

test('Paging presents one task and one action at a time with no empty results', async t => {
  const {page, errors} = await visit(t, '#hwcalc');
  await page.locator('.calc-switch [data-calc="1"]').click();
  const panel = page.locator('#calc-panel-1');
  assert.equal(await panel.locator('#hw-translate').isVisible(), true);
  assert.equal(await panel.locator('#hw-run-pages').isVisible(), false);
  assert.equal(await panel.locator('.result-area').isVisible(), false);
  assert.match(await panel.locator('.homework-question img').getAttribute('src'), /hw3-address/);
  await panel.locator('.homework-pages button').nth(1).click();
  assert.match(await panel.locator('.homework-question img').getAttribute('src'), /hw3-replacement/);
  assert.equal(await panel.locator('#hw-translate').isVisible(), false);
  assert.equal(await panel.locator('#hw-run-pages').isVisible(), true);
  assert.equal(await panel.locator('.homework-tasks button').count(), 4);
  assert.equal(await panel.locator('#hw-page-algo').isVisible(), false);
  await panel.locator('.homework-edit summary').click();
  assert.equal(await panel.locator('#hw-va').isVisible(), false);
  assert.equal(await panel.locator('#hw-refs').isVisible(), true);
  await panel.locator('#hw-run-pages').click();
  await panel.locator('[data-guide]').waitFor();
  assert.equal(await panel.locator('.homework-question').isVisible(), false);
  await panel.locator('[data-guide-action="focus"]').click();
  assert.equal(await panel.locator('.homework-question').isVisible(), true);
  assert.equal(await panel.locator('#hw-translate').isVisible(), false);
  assert.equal(await panel.locator('#hw-run-pages').isVisible(), true);
  assert.equal(await panel.locator('.result-area').isVisible(), false);
  await panel.locator('.homework-pages button').nth(0).click();
  await panel.locator('.homework-tasks button').nth(3).click();
  assert.equal(await panel.locator('#hw-va').isVisible(), true);
  assert.equal(await panel.locator('#hw-refs').isVisible(), false);
  await panel.locator('#hw-translate').click();
  await panel.locator('#hw-va-out [data-guide]').waitFor();
  assert.deepEqual(errors, []);
});

test('source zoom is keyboard dismissible and random practice keeps its own problem', async t => {
  const {page, errors} = await visit(t, '#hwcalc');
  await page.locator('#calc-panel-0 .homework-zoom').click();
  const dialog = page.getByRole('dialog', {name:'รูปโจทย์ขนาดเต็ม'});
  await dialog.waitFor();
  assert.equal(await dialog.locator('img').evaluate(img => img.naturalWidth), 1920);
  await page.keyboard.press('Escape');
  assert.equal(await dialog.count(), 0);
  assert.equal(await page.locator('#calc-panel-0 .homework-zoom').evaluate(button => button === document.activeElement), true);
  await page.locator('.practice-mode-switch [data-mode="practice"]').click();
  assert.equal(await page.locator('#calc-panel-0 .homework-question').isVisible(), false);
  assert.equal(await page.locator('#calc-panel-0 .practice-card').isVisible(), true);
  assert.equal(await page.locator('#calc-panel-0 .calc-layout').isVisible(), false);
  await page.locator('.practice-mode-switch [data-mode="learn"]').click();
  assert.equal(await page.locator('#calc-panel-0 .homework-question').isVisible(), true);
  assert.equal(await page.locator('#calc-panel-0 .result-area').isVisible(), false);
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
