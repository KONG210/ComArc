const {test,before,after}=require('node:test');
const assert=require('node:assert/strict');
const {startSite}=require('./helpers.cjs');
let site;
before(async()=>{site=await startSite();});after(async()=>{if(site)await site.close();});
async function start(t,part=1,missingVisuals=false){
  const context=await site.browser.newContext({reducedMotion:'reduce'});t.after(()=>context.close());
  const page=await context.newPage();page.setDefaultTimeout(5000);
  await page.route('https://fonts.googleapis.com/**',r=>r.abort());await page.route('https://fonts.gstatic.com/**',r=>r.abort());
  if(missingVisuals)await page.route('**/paging-walkthrough.js*',r=>r.abort());
  await page.goto(site.url+'/#hwcalc',{waitUntil:'domcontentloaded'});
  await page.locator('.calc-switch [data-calc="1"]').click();
  const panel=page.locator('#calc-panel-1');await panel.locator('.homework-tasks button').nth(part-1).click();
  return {page,panel};
}
async function next(panel,n=1){for(let i=0;i<n;i++)await panel.locator('.lesson-output [data-guide-action="next"]').click();}

test('Paging shows the original figure with an offset pointer and beginner terminology',async t=>{
  const {panel}=await start(t);await panel.locator('#hw-translate').click();
  const step=panel.locator('[data-guide-step]:visible');
  await step.locator('.paging-source-figure').waitFor();
  assert.equal(await step.locator('.paging-source-figure image').getAttribute('href'),'assets/homework/hw3-address.png');
  assert.ok(await step.locator('[data-paging-source="offset"]').count()>0);
  const primer=await step.locator('.paging-copy').textContent();
  for(const word of ['Page','Frame','Offset','bit'])assert.ok(primer.toLowerCase().includes(word.toLowerCase()),word+' explained');
  await next(panel);
  assert.match(await panel.locator('[data-guide-step]:visible .paging-copy').innerText(),/4,096/);
  assert.ok(await panel.locator('[data-guide-step]:visible [data-paging-source="offset"]').count()>0);
});

test('source pointers follow the selected table row for each actual address',async t=>{
  const {page,panel}=await start(t,4);
  await panel.locator('#hw-translate').click();await next(panel,3);
  let step=panel.locator('[data-guide-step]:visible');
  assert.equal(await step.locator('[data-paging-source="table-row"]').getAttribute('data-page'),'0');
  assert.ok(await step.locator('[data-paging-source="present"]').count()>0);
  assert.match(await step.locator('.paging-copy').innerText(),/010/);
  await panel.locator('.lesson-output [data-guide-action="focus"]').click();
  await panel.locator('.homework-edit summary').click();await panel.locator('#hw-va').fill('8192');
  await panel.locator('#hw-translate').click();await next(panel,3);
  step=panel.locator('[data-guide-step]:visible');
  assert.equal(await step.locator('[data-paging-source="table-row"]').getAttribute('data-page'),'2');
  await panel.locator('.lesson-output [data-guide-action="focus"]').click();
  await panel.locator('.homework-tasks button').nth(4).click();await panel.locator('#hw-translate').click();await next(panel,3);
  step=panel.locator('[data-guide-step]:visible');
  assert.equal(await step.locator('[data-paging-source="table-row"]').getAttribute('data-page'),'7');
  await next(panel);assert.match(await panel.locator('[data-guide-step]:visible .paging-copy').innerText(),/fault|ไม่ได้/i);
  assert.equal(await page.locator('.tutor-error').count(),0);
});

test('annotated figure can be enlarged and dismissed by keyboard on a phone',async t=>{
  const {page,panel}=await start(t,2);await page.setViewportSize({width:390,height:844});await panel.locator('#hw-translate').click();
  await panel.locator('[data-guide-step]:visible button[data-paging-zoom]').click();
  const dialog=page.getByRole('dialog',{name:'ขยายภาพอธิบาย Paging'});await dialog.waitFor();
  assert.equal(await dialog.locator('.paging-source-figure').count(),1);
  await page.keyboard.press('Escape');assert.equal(await dialog.count(),0);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
});

test('replacement explains the source sequence and keeps the current frame visible on a phone',async t=>{
  const {page,panel}=await start(t);await page.setViewportSize({width:390,height:844});
  await panel.locator('.homework-pages button').nth(1).click();
  await panel.locator('#hw-run-pages').click();
  const step=panel.locator('[data-guide-step]:visible');
  assert.ok(await step.locator('[data-homework-source="reference-string"]').count()>0);
  assert.match(await step.locator('.paging-copy').innerText(),/hit|fault/i);
  await next(panel,12);
  const diagram=panel.locator('[data-guide-step]:visible .replacement-frame-diagram');
  assert.equal(await diagram.locator('thead [data-current-reference]').textContent(),'3');
  assert.equal(await diagram.locator('[data-active-frame]').count(),1);
  const alignment=await diagram.evaluate(d=>{
    const head=d.querySelector('thead [data-current-reference]').getBoundingClientRect();
    return [...d.querySelectorAll('tbody [data-current-reference]')].every(cell=>Math.abs(cell.getBoundingClientRect().left-head.left)<2);
  });
  assert.equal(alignment,true,'current reference, frame cells and Hit/Fault must share a table column');
  await page.waitForFunction(()=>{
    const d=document.querySelector('[data-guide-step]:not([hidden]) .replacement-frame-diagram');
    const c=d?.querySelector('thead [data-current-reference]');if(!c)return false;
    const a=d.getBoundingClientRect(),b=c.getBoundingClientRect();return b.left>=a.left&&b.right<=a.right;
  });
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
});

test('a failed visual asset script preserves the calculation lesson and offers a reload message',async t=>{
  const {panel}=await start(t,4,true);await panel.locator('#hw-translate').click();
  assert.match(await panel.locator('[data-guide-step]:visible .paging-note[role=status]').innerText(),/รีเฟรช/);
  await next(panel,4);
  assert.match(await panel.locator('[data-guide-step]:visible .guide-solution').innerText(),/9,192/);
  assert.equal(await panel.locator('.tutor-error').count(),0);
});
