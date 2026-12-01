const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const file=require('node:path').join(__dirname,'..','walkthrough-figures.js');
const H=fs.existsSync(file)?require(file):{};
test('shared source figure keeps the original asset and safe selectable annotations',()=>{
  assert.equal(typeof H.figure,'function');
  const html=H.wrap('cpu',1,H.figure('hw2-cpu.png','600 250 600 350',H.rect('burst',800,350,100,40,{'data-process':'P1" onclick="alert(1)'}),'ค่าจากตาราง','Burst ของ P1'),'อ่าน Burst',H.steps([['เลือกแถว','P1']])+H.formula('5 × 1 = 5 s'));
  assert.match(html,/href="assets\/homework\/hw2-cpu.png"/);
  assert.match(html,/data-homework-source="burst"/);
  assert.match(html,/data-walkthrough-kind="cpu"/);
  assert.match(html,/data-paging-zoom/);
  assert.match(html,/P1&quot; onclick=&quot;alert\(1\)/);
  assert.doesNotMatch(html,/\sonclick="/);
  assert.match(html,/role="img" aria-label="Burst ของ P1"/);
});
test('current values are identified separately from original source values',()=>{
  assert.equal(typeof H.provenance,'function');
  assert.match(H.provenance(false,'Block = 8 KB'),/data-homework-provenance="user-input"/);
  assert.match(H.provenance(true,'Block = 4 KB'),/data-homework-provenance="source-question"/);
  assert.equal(H.E('<script>'),'&lt;script&gt;');
  assert.equal(H.N(4096),'4,096');
});
