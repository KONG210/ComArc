const {test,before,after} = require('node:test');
const assert = require('node:assert/strict');
const {startSite} = require('./helpers.cjs');
let site;
before(async()=>{site=await startSite();});
after(async()=>{if(site)await site.close();});
async function open(t) {
  const context = await site.browser.newContext({reducedMotion:'reduce'}); t.after(()=>context.close());
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  await page.route('https://fonts.googleapis.com/**',r=>r.abort()); await page.route('https://fonts.gstatic.com/**',r=>r.abort());
  await page.goto(site.url+'/#hwcalc',{waitUntil:'domcontentloaded'}); return page;
}

test('all five HW3 diagram questions teach before asking and continue to the next subquestion',async t=>{
  const page=await open(t);
  await page.locator('.calc-switch [data-calc="1"]').click();
  const panel=page.locator('#calc-panel-1');
  assert.equal(await panel.locator('.homework-tasks button').count(),5);
  await panel.locator('#hw-translate').click();
  const cases=[[12,4096,4],[3,8,32768,32],[16,4,16,65536,64],[4096,0,1000,1,9192],[4096,7,1328,0,'ไม่ได้']];
  for(let q=0;q<cases.length;q++) {
    const guide=panel.locator('#hw-va-out [data-guide]');
    assert.match(await guide.locator('header h3').innerText(),new RegExp('1\\.'+(q+1)));
    for(let step=0;step<cases[q].length;step++) {
      const article=guide.locator('[data-guide-step]:visible');
      assert.equal(await article.locator('.guide-solution').isVisible(),true,'instruction must be visible immediately');
      assert.equal(await article.locator('.guide-inputs').isVisible(),false,'homework teaching should not force guessing');
      assert.deepEqual(await article.locator('[data-guide-answer]').evaluateAll(inputs=>inputs.map(input=>JSON.parse(input.dataset.expected))),[cases[q][step]]);
      if(step<cases[q].length-1) {assert.equal(await guide.locator('[data-guide-action="next"]').isEnabled(),true);await guide.locator('[data-guide-action="next"]').click();}
    }
    await panel.locator('#hw-va-out .tutor-full:not([hidden])').waitFor();
    if(q<4) await panel.locator('#hw-va-out [data-homework-next]').click();
  }
  await panel.locator('#hw-va-out [data-guide-action="focus"]').click();
  assert.match(await panel.locator('.homework-tasks [aria-pressed="true"]').innerText(),/30,000/);
});

test('every printed homework subpart or requested algorithm launches its matching worked lesson',async t=>{
  const page=await open(t);
  const groups=[
    [0,0,['FCFS','SJF','Priority','Round Robin']],
    [1,0,['1.1','1.2','1.3','1.4','1.5']],
    [1,1,['FIFO','LRU','Second Chance','NRU']],
    [2,0,['1.1','1.2']], [2,1,['inode']],
    [3,0,['FIFO','SSTF','Elevator']], [4,0,['Linked list','Bitmap']]
  ];
  let count=0;
  for(const [index,source,labels] of groups) {
    await page.locator(`.calc-switch [data-calc="${index}"]`).click();
    const panel=page.locator(`#calc-panel-${index}`);
    if(await panel.locator('.homework-pages').isVisible()) await panel.locator('.homework-pages button').nth(source).click();
    assert.equal(await panel.locator('.homework-tasks button').count(),labels.length);
    for(let at=0;at<labels.length;at++) {
      await panel.locator('.homework-tasks button').nth(at).click();
      assert.equal(await panel.locator('.calc-fields>.btn.pri:visible').count(),1);
      await panel.locator('.calc-fields>.btn.pri:visible').click();
      const guide=panel.locator('.lesson-output [data-guide]');
      assert.ok((await guide.locator('header h3').innerText()).includes(labels[at]));
      assert.equal(await guide.locator('[data-guide-step]:visible .guide-solution').isVisible(),true);
      if(index===2&&source===1) assert.ok((await guide.locator('[data-guide-step] h4').allTextContents()).every(title=>!/FAT|Disk blocks/.test(title)));
      await guide.locator('[data-guide-action="focus"]').click(); count++;
    }
  }
  assert.equal(count,21);
});

test('replacement lesson includes the requested three-frame diagram and complete reference-bit rules',async t=>{
  const page=await open(t);
  await page.locator('.calc-switch [data-calc="1"]').click();
  const panel=page.locator('#calc-panel-1');
  await panel.locator('.homework-pages button').nth(1).click();
  await panel.locator('.homework-tasks button').filter({hasText:'NRU'}).click();
  await panel.locator('#hw-run-pages').click();
  assert.match(await panel.locator('[data-guide-step]:visible .guide-solution').innerText(),/R.*1/);
  const diagram=panel.locator('.tutor-full .replacement-frame-diagram');
  assert.equal(await diagram.locator('thead th').count(),13);
  assert.deepEqual(await diagram.locator('tbody th').allTextContents(),['F0','F1','F2','ผล']);
});

test('HW4 lessons do not depend on hidden parameters from another subquestion',async t=>{
  const page=await open(t);
  await page.locator('.calc-switch [data-calc="2"]').click();
  const panel=page.locator('#calc-panel-2');
  await panel.locator('.homework-edit summary').click();
  await panel.locator('#hw-diskgb').fill('');
  await panel.locator('.homework-pages button').nth(1).click();
  await panel.locator('#hw-run-fat').click();
  await panel.locator('.lesson-output [data-guide]').waitFor();
  assert.equal(await panel.locator('.tutor-error').count(),0);
  await panel.locator('[data-guide-action="focus"]').click();
  await panel.locator('#hw-direct').fill('');
  await panel.locator('.homework-pages button').nth(0).click();
  await panel.locator('#hw-diskgb').fill('128');
  await panel.locator('#hw-run-fat').click();
  await panel.locator('.lesson-output [data-guide]').waitFor();
  assert.equal(await panel.locator('.tutor-error').count(),0);
});

test('CPU editing stays table-only and preserves edited data when selecting another method',async t=>{
  const page=await open(t),panel=page.locator('#calc-panel-0');
  await panel.locator('.homework-edit summary').click();
  assert.equal(await panel.locator('#hw-procs').isVisible(),false,'backing textarea must not compete with the process table');
  await page.getByRole('spinbutton',{name:'Burst ของ P1',exact:true}).fill('8');
  await panel.locator('.homework-tasks button').filter({hasText:'SJF'}).click();
  assert.equal(await panel.locator('#hw-procs').isVisible(),false);
  assert.match(await panel.locator('#hw-procs').inputValue(),/^P1,8,2/);
  assert.equal(await page.getByRole('spinbutton',{name:'Burst ของ P1',exact:true}).inputValue(),'8');
});
