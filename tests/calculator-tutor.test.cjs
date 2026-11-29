const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const file = path.join(__dirname, '..', 'calculator-tutor.js');
const api = fs.existsSync(file) ? require(file) : {};
const rows = [{pid:'P1',burst:5,priority:2},{pid:'P2',burst:1,priority:1},{pid:'P3',burst:3,priority:4},{pid:'P4',burst:4,priority:5},{pid:'P5',burst:2,priority:3}];
test('scheduling derives per-process arithmetic from the execution trace',()=>{
 assert.equal(typeof api.schedule,'function','step-by-step scheduling engine is missing');
 for(const [algo,tat,wait] of [['fcfs',9.6,6.6],['sjf',7,4],['priority',8.2,5.2],['rr',10.2,7.2]]){
  const r=api.schedule(rows,algo,1);assert.equal(r.averageTurnaround,tat);assert.equal(r.averageWaiting,wait);
  assert.equal(r.trace[0].start,0);assert.equal(r.trace.at(-1).end,15);
  for(const p of r.processes){assert.equal(p.turnaround,p.completion-p.arrival);assert.equal(p.waiting,p.turnaround-p.burst)}
 }
 const rr=api.schedule(rows,'rr',1);assert.deepEqual(rr.trace[0].queueBefore,['P1','P2','P3','P4','P5']);assert.equal(rr.trace[0].remaining,4);assert.equal(rr.trace[0].queueAfter.at(-1),'P1');
});
test('address translation preserves offset and never produces an address on page fault',()=>{
 assert.equal(typeof api.translate,'function','address calculation with working is missing');
 const r=api.translate(1000);assert.equal(r.page,0);assert.equal(r.offset,1000);assert.equal(r.frame,2);assert.equal(r.physical,9192);
 assert.equal(api.translate(4095).offset,4095);assert.equal(api.translate(4096).physical,4096);
 const missing=api.translate(6*4096+10);assert.equal(missing.fault,true);assert.equal(missing.physical,null);
 assert.throws(()=>api.translate(65536));assert.throws(()=>api.translate(''));
});
test('replacement records frames before and after and counts empty-frame loads as faults',()=>{
 assert.equal(typeof api.replacePages,'function','page-by-page trace is missing');
 const r=api.replacePages([1,2,3,1,4],'fifo');assert.equal(r.faults,4);assert.equal(r.hits,1);assert.equal(r.trace[3].hit,true);assert.deepEqual(r.trace[4].before,[1,2,3]);assert.deepEqual(r.trace[4].after,[4,2,3]);
 assert.deepEqual(api.replacePages([1,2,3,1,4],'lru').trace.at(-1).after,[1,4,3]);
 const second=api.replacePages([1,2,3,4],'second');assert.equal(second.trace[3].scanned.length,4);assert.deepEqual(second.trace[3].after,[4,2,3]);
 const nru=api.replacePages([1,2,3,1,4],'nru');assert.equal(nru.trace[4].reset,true);assert.equal(nru.trace[4].victim,1);assert.ok(nru.trace[4].reason.length>0);
 assert.equal(api.replacePages([1,1,1],'lru').faults,1);assert.throws(()=>api.replacePages([1,NaN],'fifo'));
});
test('FAT and inode expose exact byte values rather than rounded display values',()=>{
 assert.equal(typeof api.fat,'function','file-system working is missing');
 const r=api.fat(128,4,10);assert.equal(r.blocks,33554432);assert.equal(r.fatBytes,134217728);assert.equal(r.entries,1024);assert.equal(r.maxFileBytes,4235264);
 assert.throws(()=>api.fat(Infinity,4,10));assert.throws(()=>api.fat(128,0,10));
});
test('disk trace explains every movement and LOOK reversal convention',()=>{
 assert.equal(typeof api.disk,'function','disk movement trace is missing');
 const req=[8,1,33,16,28,9,12];assert.equal(api.disk(req,8,'fcfs','up').total,90);
 const r=api.disk(req,8,'sstf','up');assert.deepEqual(r.order,[8,9,12,16,28,33,1]);assert.equal(r.total,0+1+3+4+12+5+32);assert.equal(r.trace.reduce((s,x)=>s+x.distance,0),r.total);
 const look=api.disk(req,8,'elevator','up');assert.deepEqual(look.order,[8,9,12,16,28,33,1]);assert.equal(look.total,57);assert.equal(look.variant,'LOOK');
 assert.throws(()=>api.disk([1.5],0,'fcfs','up'));
});
test('free-space calculations use bit-to-byte and ceiling at block boundaries',()=>{
 assert.equal(typeof api.freeSpace,'function','free-space formulas are missing');
 const r=api.freeSpace(256,4);assert.equal(r.blocks,67108864);assert.equal(r.entriesPerBlock,1023);assert.equal(r.listBlocks,65601);assert.equal(r.bitmapBytes,8388608);assert.equal(r.bitmapBlocks,2048);
 assert.throws(()=>api.freeSpace(256,0));assert.throws(()=>api.freeSpace(256,0.001));
});

test('worked explanations follow changed inputs and escape identifiers',()=>{
 const r=api.schedule([{pid:'<script>alert(1)</script>',burst:2,priority:1},{pid:'B',burst:4,priority:2}],'fcfs');
 const html=api.teachSchedule(r);assert.ok(html.includes('4.00'));assert.ok(html.includes('1.00'));assert.ok(html.includes('&lt;script&gt;'));assert.ok(!html.includes('<script>'));
 const address=api.teachTranslation(api.translate(8192));assert.ok(address.includes('24,576'));assert.ok(address.includes('2 × 4,096'));
 const fault=api.teachTranslation(api.translate(24576));assert.ok(fault.includes('page fault'));assert.ok(!fault.includes('= null bytes'));
 assert.ok(api.teachFat(api.fat(64,4,10)).includes('67,108,864'));
 assert.ok(api.teachFree(api.freeSpace(128,4)).includes('1,024'));
 const model=api.teachDisk(api.disk([10,4],5,'fcfs','up'));assert.ok(model.includes('11 cylinders'));assert.ok(model.includes('<details class="tutor-model">'));
});
test('replacement traces preserve hit semantics and exactly one copy of the requested page',()=>{
 const refs=[0,1,2,3,0,4,3,7,0,1,2,3];
 for(const algo of ['fifo','lru','second','nru']){
  const r=api.replacePages(refs,algo);
  assert.equal(r.faults,r.trace.filter(x=>!x.hit).length);assert.equal(r.hits+r.faults,refs.length);
  for(const t of r.trace){assert.equal(t.hit,t.before.includes(t.page));assert.equal(t.after.filter(x=>x===t.page).length,1);assert.ok(t.reason.length>0);if(t.hit)assert.deepEqual(t.before,t.after);}
 }
});

test('32-bit block references reject a disk outside their addressable range',()=>{
 assert.throws(()=>api.fat(32768,4,10),/32-bit/);assert.throws(()=>api.freeSpace(32768,4),/32-bit/);
});
