const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const file=path.join(__dirname,'..','source-paging-practice.js');
const P=fs.existsSync(file)?require(file):{};
const ids=['physical-bits','frame-count','process-pages'];
function seeded(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
test('source Paging questions preserve all original unselected choices and independent clones',()=>{
 assert.equal(typeof P.getQuestions,'function');
 const qs=P.getQuestions();assert.deepEqual(qs.map(q=>q.id),ids);
 assert.deepEqual(qs.map(q=>q.options.map(o=>o.value)),[[10,20,27,32],[65536,131072,128,1024],[4096,8192,1024,16384]]);
 assert.deepEqual(qs.map(q=>q.unit),['bits','frames','pages']);
 for(const q of qs){assert.equal(q.pageKB,8);assert.equal('answer' in q,false);for(const o of q.options)assert.equal('correct' in o,false);}
 qs[0].options[0].value=999;assert.equal(P.getQuestions()[0].options[0].value,10);
});
test('default solves distinguish physical address bits, RAM frames and process pages',()=>{
 assert.equal(typeof P.solveQuestion,'function');
 const answers=[27,131072,16384];
 ids.forEach((id,i)=>{assert.equal(P.solveQuestion(id).answer,answers[i]);assert.deepEqual(P.checkAnswer(id,String(answers[i])),{valid:true,correct:true});assert.equal(P.checkAnswer(id,answers[i]+1).correct,false);});
 assert.equal(P.checkAnswer('physical-bits','๒๗').correct,true);
 for(const raw of ['',null,' ','Infinity','abc','0x1b','27 bits','27foo'])assert.equal(P.checkAnswer('physical-bits',raw).valid,false);
 assert.equal(P.checkAnswer('physical-bits','27.5').correct,false);
 assert.throws(()=>P.solveQuestion('unknown'));
});
test('random snapshots have unique choices and independently calculated derivations for all subjects',()=>{
 assert.equal(typeof P.generateQuestion,'function');const rng=seeded(20261201);
 for(const id of ids)for(let round=0;round<50;round++){
  const q=P.generateQuestion(id,rng),answer=id==='physical-bits'?Math.log2(q.memoryMB)+20:q.memoryMB*1024/q.pageKB;
  assert.equal(q.random,true);assert.ok(Object.isFrozen(q));assert.ok(Object.isFrozen(q.options));assert.ok(q.options.every(Object.isFrozen));assert.equal('answer' in q,false);
  assert.ok([2,4,8,16,32].includes(q.pageKB));assert.ok(Number.isInteger(answer));
  assert.equal(P.solveQuestion(q).answer,answer);assert.equal(P.checkAnswer(q,answer).correct,true);
  assert.equal(q.options.length,4);assert.equal(new Set(q.options.map(o=>o.value)).size,4);assert.equal(q.options.filter(o=>o.value===answer).length,1);
  const html=P.renderQuestion(q);assert.match(html,/source-paging-generated/);assert.match(html,/โจทย์สุ่ม/);assert.doesNotMatch(html,/<image/);
  assert.ok(html.includes(`data-memory-mb="${q.memoryMB}"`));assert.ok(html.includes(`data-page-kb="${q.pageKB}"`));
  for(let step=0;step<3;step++){const worked=P.renderSolution(q,step);assert.match(worked,/data-homework-source=/);assert.match(worked,/source-paging-generated/);assert.doesNotMatch(worked,/<image|NaN|undefined/);if(step===2)assert.ok(worked.includes(answer.toLocaleString('en-US')));}
 }
 for(const id of ids)assert.deepEqual(P.generateQuestion(id,seeded(42)),P.generateQuestion(id,seeded(42)));
});
test('bounded repeat protection changes both numerical fields even with a constant RNG',()=>{
 assert.equal(typeof P.generateQuestion,'function');
 for(const id of ids){const first=P.generateQuestion(id,()=>0),next=P.generateQuestion(first,()=>0);assert.notEqual(next.memoryMB,first.memoryMB);assert.notEqual(next.pageKB,first.pageKB);assert.equal(P.solveQuestion(next).unit,first.unit);}
});
test('worked steps label actual original numbers and clarify byte addressing and binary units',()=>{
 assert.equal(typeof P.renderQuestion,'function');
 for(const q of P.getQuestions()){
  const question=P.renderQuestion(q);assert.match(question,/<image/);assert.match(question,/viewBox="0 0 (638|644|641) (63|67)"/);assert.doesNotMatch(question,/checked|ถูกต้อง/);
  for(let step=0;step<3;step++){const html=P.renderSolution(q,step);assert.match(html,/data-homework-source=/);assert.match(html,/source-paging-(bits|frames|pages)\.png/);assert.match(html,/paging-steps/);assert.doesNotMatch(html,/NaN|undefined/);}
 }
 const bits=[0,1,2].map(i=>P.renderSolution('physical-bits',i)).join('');assert.match(bits,/1 address/);assert.match(bits,/1 byte/);assert.match(bits,/ไม่ขึ้นกับ/);assert.match(bits,/2<sup>20<\/sup>/);
 const pages=P.renderSolution('process-pages',2);assert.match(pages,/virtual/);assert.match(pages,/physical/);assert.match(pages,/1K = 1024/);
});
test('rendering validates snapshots and ignores untrusted metadata instead of interpolating it',()=>{
 assert.equal(typeof P.generateQuestion,'function');const q=P.generateQuestion('frame-count',()=>0);
 for(const rng of [null,1,()=>NaN,()=>Infinity,()=>-1,()=>1,()=> '0.5'])assert.throws(()=>P.generateQuestion('frame-count',rng));
 const bads=[{...q,id:'<script>'},{...q,unit:'bits'},{...q,memoryMB:-1},{...q,pageKB:3},{...q,options:[{label:'<script>',value:1}]},{...q,options:q.options.map((o,i)=>i?o:{...o,value:'<script>'})}];
 for(const bad of bads)for(const fn of [P.solveQuestion,P.renderQuestion,x=>P.renderSolution(x,0),x=>P.checkAnswer(x,1)])assert.throws(()=>fn(bad));
 const unsafe={...q,label:'<img onerror=alert(1)>',file:'evil.svg',options:q.options.map(o=>({...o,label:'<script>alert(1)</script>'}))};
 assert.doesNotMatch(P.renderQuestion(unsafe),/<script|onerror|evil\.svg/);
 assert.equal(P.renderSolution(q,3),'');
 const sandbox={};vm.runInNewContext(fs.readFileSync(file,'utf8'),sandbox);assert.equal(Object.keys(sandbox.ComArcSourcePaging).length,0);
});
test('sparse option lists cannot become incomplete exercises',()=>{
 const q=P.generateQuestion('frame-count',()=>0),options=q.options.map(o=>({...o}));delete options[options.findIndex(o=>o.value!==P.solveQuestion(q).answer)];
 assert.throws(()=>P.solveQuestion({...q,options}));assert.throws(()=>P.renderQuestion({...q,options}));
});
