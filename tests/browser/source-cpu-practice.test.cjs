const {test,before,after}=require('node:test'),assert=require('node:assert/strict');
const {startSite}=require('./helpers.cjs');let site;
before(async()=>{site=await startSite();});after(async()=>{if(site)await site.close();});
async function open(t,phone=false){const ctx=await site.browser.newContext({viewport:phone?{width:390,height:844}:{width:1280,height:900},reducedMotion:'reduce'});t.after(()=>ctx.close());const p=await ctx.newPage();p.setDefaultTimeout(5000);await p.route('https://fonts.googleapis.com/**',r=>r.abort());await p.route('https://fonts.gstatic.com/**',r=>r.abort());await p.goto(site.url+'/#hwcalc',{waitUntil:'domcontentloaded'});await p.getByRole('button',{name:'โจทย์จากรูป',exact:true}).click();return p;}
test('both screenshot questions can be played and checked with hidden solutions and no answer-field image',async t=>{
 const p=await open(t),card=p.locator('.source-cpu-practice:not(.source-paging-practice)');await card.waitFor();
 assert.equal(await card.locator('[data-source-solution]').isVisible(),false);
 assert.match(await card.locator('[data-source-question] svg').getAttribute('viewBox'),/ 240$/);
 await card.getByLabel('Turnaround ของ P4 (ms)',{exact:true}).fill('9');await card.getByRole('button',{name:'ตรวจคำตอบ',exact:true}).click();
 assert.match(await card.locator('[data-source-feedback]').innerText(),/ยังไม่ถูก/);assert.equal(await card.locator('[data-source-solution]').isVisible(),false);
 await card.getByLabel('Turnaround ของ P4 (ms)',{exact:true}).fill('10');await card.getByRole('button',{name:'ตรวจคำตอบ',exact:true}).click();assert.match(await card.locator('[data-source-feedback]').innerText(),/ถูกต้อง/);
 await card.getByRole('button',{name:'ดูวิธีทำทีละขั้น',exact:true}).click();
 for(let i=0;i<2;i++)await card.getByRole('button',{name:'ขั้นถัดไป',exact:true}).click();
 assert.match(await card.locator('[data-source-solution]').innerText(),/10 − 0 = 10 ms/);
 await card.getByRole('button',{name:'SJF · P4',exact:true}).click();assert.equal(await card.getByLabel('Turnaround ของ P4 (ms)',{exact:true}).inputValue(),'');assert.equal(await card.locator('[data-source-solution]').isVisible(),false);
 await card.getByLabel('Turnaround ของ P4 (ms)',{exact:true}).fill('9');await card.getByRole('button',{name:'ตรวจคำตอบ',exact:true}).click();assert.match(await card.locator('[data-source-score]').innerText(),/2\/2/);
 await p.getByRole('button',{name:'โจทย์การบ้าน',exact:true}).click();assert.equal(await p.locator('.calc-switch').isVisible(),true);assert.equal(await card.isVisible(),false);
});
test('source exercise zoom preserves the cropped question and phone layout',async t=>{
 const p=await open(t,true),card=p.locator('.source-cpu-practice:not(.source-paging-practice)');await card.getByRole('button',{name:'ขยายรูปโจทย์',exact:true}).click();
 const d=p.getByRole('dialog',{name:'รูปโจทย์ CPU'});await d.waitFor();assert.match(await d.locator('svg').getAttribute('viewBox'),/ 240$/);await p.keyboard.press('Escape');assert.equal(await d.count(),0);
 await card.getByRole('button',{name:'ดูวิธีทำทีละขั้น',exact:true}).click();assert.equal(await card.locator('[data-source-solution]').isVisible(),true);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await p.reload();assert.equal(await p.locator('.source-cpu-practice:not(.source-paging-practice)').isVisible(),true);
});
