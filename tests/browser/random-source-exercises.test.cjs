const {test,before,after}=require('node:test'),assert=require('node:assert/strict');
const {startSite}=require('./helpers.cjs');let site;
before(async()=>{site=await startSite();});after(async()=>{if(site)await site.close();});
async function open(t,phone=false){const ctx=await site.browser.newContext({viewport:phone?{width:390,height:844}:{width:1280,height:900},reducedMotion:'reduce'});t.after(()=>ctx.close());const p=await ctx.newPage();p.setDefaultTimeout(5000);await p.route('https://fonts.googleapis.com/**',r=>r.abort());await p.route('https://fonts.gstatic.com/**',r=>r.abort());await p.goto(site.url+'/#hwcalc',{waitUntil:'domcontentloaded'});await p.getByRole('button',{name:'โจทย์จากรูป',exact:true}).click();return p;}
const cpuAnswer=q=>{const key=q.id==='priority-p4'?'priority':'burst';let sum=0;for(const r of q.rows.map((r,i)=>({...r,i})).sort((a,b)=>a[key]-b[key]||a.i-b.i)){sum+=r.burst;if(r.pid==='P4')return sum;}};
test('both CPU screenshot exercises generate fresh rounds and grade/explain the current numbers',async t=>{
 const p=await open(t),c=p.locator('.source-cpu-practice:not(.source-paging-practice)');
 for(const label of ['Priority · P4','SJF · P4']){
  await c.getByRole('button',{name:label,exact:true}).click();let previous=null;
  for(let round=0;round<3;round++){
   await c.getByRole('button',{name:'สุ่มตัวเลขใหม่',exact:true}).click();
   const q=JSON.parse(await c.getAttribute('data-source-snapshot'));assert.equal(q.random,true);assert.notEqual(JSON.stringify(q.rows),previous);previous=JSON.stringify(q.rows);
   assert.equal(await c.locator('[data-source-solution]').isVisible(),false);assert.equal(await c.getByLabel('Turnaround ของ P4 (ms)',{exact:true}).inputValue(),'');
   const answer=cpuAnswer(q);await c.getByLabel('Turnaround ของ P4 (ms)',{exact:true}).fill(String(answer));await c.getByRole('button',{name:'ตรวจคำตอบ',exact:true}).click();assert.match(await c.locator('[data-source-feedback]').innerText(),/ถูกต้อง/);
   await c.getByRole('button',{name:'ดูวิธีทำทีละขั้น',exact:true}).click();for(let s=0;s<2;s++)await c.getByRole('button',{name:'ขั้นถัดไป',exact:true}).click();
   assert.match(await c.locator('[data-source-solution]').innerText(),new RegExp(`${answer} − 0 = ${answer} ms`));
  }
  await c.getByRole('button',{name:'คืนค่าโจทย์ในรูป',exact:true}).click();assert.match(await c.locator('[data-source-question] svg').getAttribute('viewBox'),/ 240$/);assert.equal(await c.locator('[data-source-solution]').isVisible(),false);
 }
});
test('Paging original MCQs preserve all three answers and provide three annotated solution steps',async t=>{
 const p=await open(t);await p.getByRole('button',{name:'Paging',exact:true}).click();const c=p.locator('.source-paging-practice');await c.waitFor();
 for(const [label,answer] of [['บิต Physical address',27],['จำนวน Frames',131072],['จำนวน Pages',16384]]){
  await c.getByRole('button',{name:label,exact:true}).click();assert.equal(await c.locator('[data-paging-option]').count(),4);
  await c.locator(`[data-paging-option][value="${answer}"]`).check();await c.getByRole('button',{name:'ตรวจคำตอบ',exact:true}).click();assert.match(await c.locator('[data-paging-feedback]').innerText(),/ถูกต้อง/);
  await c.getByRole('button',{name:'ดูวิธีทำทีละขั้น',exact:true}).click();for(let s=0;s<3;s++){assert.ok(await c.locator('[data-paging-solution] [data-homework-source]').count()>0);if(s<2)await c.getByRole('button',{name:'ขั้นถัดไป',exact:true}).click();}
  assert.match(await c.locator('[data-paging-solution]').innerText(),new RegExp(answer.toLocaleString('en-US')));
 }
});
test('Paging random rounds clear stale answers and explanations and retain one correct choice on a phone',async t=>{
 const p=await open(t,true);await p.getByRole('button',{name:'Paging',exact:true}).click();const c=p.locator('.source-paging-practice');
 for(const label of ['บิต Physical address','จำนวน Frames','จำนวน Pages']){
  await c.getByRole('button',{name:label,exact:true}).click();let previous=null;
  for(let n=0;n<2;n++){
   await c.getByRole('button',{name:'สุ่มตัวเลขใหม่',exact:true}).click();const q=JSON.parse(await c.getAttribute('data-paging-snapshot'));
   assert.notEqual(JSON.stringify([q.memoryMB,q.pageKB]),previous);previous=JSON.stringify([q.memoryMB,q.pageKB]);assert.equal(q.random,true);
   const memoryBytes=q.memoryMB*2**20,answer=q.id==='physical-bits'?Math.log2(memoryBytes):memoryBytes/(q.pageKB*1024);
   assert.equal(await c.locator('[data-paging-option]:checked').count(),0);assert.equal(await c.locator('[data-paging-solution]').isVisible(),false);
   await c.locator(`[data-paging-option][value="${answer}"]`).check();await c.getByRole('button',{name:'ตรวจคำตอบ',exact:true}).click();assert.match(await c.locator('[data-paging-feedback]').innerText(),/ถูกต้อง/);
   await c.getByRole('button',{name:'ดูวิธีทำทีละขั้น',exact:true}).click();for(let s=0;s<2;s++)await c.getByRole('button',{name:'ขั้นถัดไป',exact:true}).click();assert.match(await c.locator('[data-paging-solution]').innerText(),new RegExp(answer.toLocaleString('en-US')));
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  }
  await c.getByRole('button',{name:'คืนค่าโจทย์ในรูป',exact:true}).click();
  assert.equal(JSON.parse(await c.getAttribute('data-paging-snapshot')).random,false);
  assert.equal(await c.locator('[data-paging-option]:checked').count(),0);assert.equal(await c.locator('[data-paging-solution]').isVisible(),false);
 }
 await p.getByRole('button',{name:'CPU Scheduling',exact:true}).click();assert.equal(await p.locator('.source-cpu-practice:not(.source-paging-practice)').isVisible(),true);
 await p.getByRole('button',{name:'สุ่มฝึก',exact:true}).click();assert.equal(await p.locator('.source-exercise-library').isVisible(),false);assert.equal(await p.locator('.calc-switch').isVisible(),true);
});
test('Paging direct entry, original zoom and a missing optional module recover without hiding all practice',async t=>{
 const p=await open(t);await p.goto(site.url+'/?exercise=source-paging#hwcalc',{waitUntil:'domcontentloaded'});
 const c=p.locator('.source-paging-practice');await c.waitFor();await c.getByRole('button',{name:'ขยายรูปโจทย์',exact:true}).click();
 const d=p.getByRole('dialog',{name:'รูปโจทย์ Paging'});await d.waitFor();await p.keyboard.press('Escape');assert.equal(await d.count(),0);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/source-paging-practice.js*',r=>r.abort());await p.reload();
 assert.equal(await p.locator('.source-cpu-practice:not(.source-paging-practice)').isVisible(),true);assert.deepEqual(errors,[]);
});
