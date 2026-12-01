const {test,before,after}=require('node:test');
const assert=require('node:assert/strict');
const {startSite}=require('./helpers.cjs');
let site;
before(async()=>{site=await startSite();});after(async()=>{if(site)await site.close();});
async function open(t,missingAsset){
  const context=await site.browser.newContext({reducedMotion:'reduce'});t.after(()=>context.close());
  const page=await context.newPage();page.setDefaultTimeout(5000);
  await page.route('https://fonts.googleapis.com/**',r=>r.abort());await page.route('https://fonts.gstatic.com/**',r=>r.abort());
  if(missingAsset)await page.route('**/'+missingAsset+'*',r=>r.abort());
  await page.goto(site.url+'/#hwcalc',{waitUntil:'domcontentloaded'});return page;
}
test('every remaining homework task points to its actual source throughout the worked lesson',async t=>{
  const page=await open(t),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const groups=[[0,0,4,'cpu','hw2-cpu.png'],[1,1,4,'replacement','hw3-replacement.png'],[2,0,2,'fat','hw4-fat.png'],[2,1,1,'inode','hw4-inode.png'],[3,0,3,'disk','hw5-disk.png'],[4,0,2,null,'hw5-free-space.png']];
  let tasks=0,steps=0;
  for(const [index,source,count,kind,file] of groups){
    await page.locator(`.calc-switch [data-calc="${index}"]`).click();const panel=page.locator(`#calc-panel-${index}`);
    if(await panel.locator('.homework-pages').isVisible())await panel.locator('.homework-pages button').nth(source).click();
    for(let at=0;at<count;at++){
      await panel.locator('.homework-tasks button').nth(at).click();await panel.locator('.calc-fields>.btn.pri:visible').click();
      const guide=panel.locator('.lesson-output [data-guide]'),next=guide.locator('[data-guide-action="next"]');
      const pages=await guide.locator('[data-guide-step]').count();
      for(let n=0;n<pages;n++){
        const step=guide.locator('[data-guide-step]:visible'),visual=step.locator('.homework-explainer');
        await visual.waitFor();
        if(kind)assert.equal(await visual.getAttribute('data-walkthrough-kind'),kind);
        assert.ok(await visual.locator(`.paging-source-figure image[href="assets/homework/${file}"]`).count()>0,`${file} step ${n}`);
        assert.ok(await visual.locator('[data-homework-source]').count()>0);
        assert.ok((await visual.locator('.paging-copy').innerText()).length>150);
        assert.ok(await visual.locator('.paging-steps>li').count()>=2,`${file} task ${at} step ${n} needs separate reasoning steps`);
        if(n<pages-1){assert.equal(await next.isEnabled(),true);await next.click();}steps++;
      }
      await guide.locator('[data-guide-action="focus"]').click();tasks++;
    }
  }
  assert.equal(tasks,16);assert.ok(steps>100);assert.deepEqual(errors,[]);
});
test('source figures enlarge by keyboard and lessons fit a phone for every homework family',async t=>{
  const page=await open(t);await page.setViewportSize({width:390,height:844});
  for(const index of [0,2,3,4]){
    await page.locator(`.calc-switch [data-calc="${index}"]`).click();const panel=page.locator(`#calc-panel-${index}`);
    await panel.locator('.calc-fields>.btn.pri:visible').click();
    await panel.locator('[data-guide-step]:visible [data-paging-zoom]').first().click();
    const dialog=page.getByRole('dialog',{name:'ขยายภาพอธิบายโจทย์'});await dialog.waitFor();
    assert.ok(await dialog.locator('.paging-source-figure').count()>0);await page.keyboard.press('Escape');assert.equal(await dialog.count(),0);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    await panel.locator('.lesson-output [data-guide-action="focus"]').click();
  }
});
test('edited CPU values remain readable and explicitly differ from the printed question',async t=>{
  const page=await open(t);const panel=page.locator('#calc-panel-0');
  await panel.locator('.homework-edit summary').click();
  await panel.getByLabel('Burst ของ P1',{exact:true}).fill('7');
  await panel.locator('.calc-fields>.btn.pri:visible').click();
  const body=panel.locator('[data-guide-step]:visible .paging-copy');
  assert.match(await body.innerText(),/7/);
  assert.ok(await body.locator('[data-homework-provenance="user-input"]').count()>0);
  assert.match(await body.innerText(),/ปรับ|แก้|ปัจจุบัน/);
});
test('a missing shared figure script preserves every calculator lesson',async t=>{
  const page=await open(t,'walkthrough-figures.js'),errors=[];page.on('pageerror',e=>errors.push(e.message));
  for(const index of [0,2,3,4]){
    await page.locator(`.calc-switch [data-calc="${index}"]`).click();const panel=page.locator(`#calc-panel-${index}`);
    await panel.locator('.calc-fields>.btn.pri:visible').click();
    assert.match(await panel.locator('[data-guide-step]:visible .paging-note[role=status]').innerText(),/รีเฟรช/);
    const next=panel.locator('.lesson-output [data-guide-action="next"]');
    while(await next.isEnabled())await next.click();
    assert.equal(await panel.locator('.tutor-error').count(),0);
    await panel.locator('.lesson-output [data-guide-action="focus"]').click();
  }
  assert.deepEqual(errors,[]);
});
test('inode zoom opens the particular source crop selected, including inherited units',async t=>{
  const page=await open(t);await page.locator('.calc-switch [data-calc="2"]').click();const panel=page.locator('#calc-panel-2');
  await panel.locator('.homework-pages button').nth(1).click();await panel.locator('.calc-fields>.btn.pri:visible').click();
  const sources=panel.locator('[data-guide-step]:visible .paging-source');
  assert.equal(await sources.count(),2);
  await sources.nth(1).locator('[data-paging-zoom]').click();
  const dialog=page.getByRole('dialog',{name:'ขยายภาพอธิบายโจทย์'});
  assert.equal(await dialog.locator('image').getAttribute('href'),'assets/homework/hw4-fat.png');
  await page.keyboard.press('Escape');
});
