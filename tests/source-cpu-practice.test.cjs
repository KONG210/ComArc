const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const file=require('node:path').join(__dirname,'..','source-cpu-practice.js');
const Q=fs.existsSync(file)?require(file):{};
test('the two screenshot exercises preserve the new data, target and millisecond unit',()=>{
 assert.equal(typeof Q.getQuestions,'function');
 const qs=Q.getQuestions();assert.deepEqual(qs.map(q=>q.id),['priority-p4','sjf-p4']);
 for(const q of qs){assert.equal(q.unit,'ms');assert.equal(q.target,'P4');assert.deepEqual(q.rows.map(p=>[p.pid,p.burst,p.priority]),[['P1',5,2],['P2',1,1],['P3',3,4],['P4',4,2],['P5',1,3]]);assert.equal('answer' in q,false);}
 qs[0].rows[0].burst=99;assert.equal(Q.getQuestions()[0].rows[0].burst,5);
});
test('Priority uses stable ties and SJF counts both one-millisecond jobs',()=>{
 assert.equal(typeof Q.solveQuestion,'function');
 const a=Q.solveQuestion('priority-p4'),b=Q.solveQuestion('sjf-p4');
 assert.deepEqual(a.result.trace.map(t=>t.pid),['P2','P1','P4','P5','P3']);assert.equal(a.answer,10);
 assert.deepEqual(b.result.trace.map(t=>t.pid),['P2','P5','P3','P4','P1']);assert.equal(b.answer,9);
 assert.equal(a.result.processes.find(p=>p.pid==='P4').arrival,0);
 for(const [id,answer] of [['priority-p4',10],['sjf-p4',9]]){
  const html=Q.renderSolution(id,2);assert.match(html,new RegExp(`${answer} − 0 = ${answer} ms`));assert.doesNotMatch(html,/hw2-cpu\.png|วินาที \(s\)|= 10 s|= 9 s/);
 }
});
test('grading rejects empty, non-finite and wrong answers without treating them as zero',()=>{
 assert.equal(typeof Q.checkAnswer,'function');
 for(const raw of ['10','10.0','10 ms','๑๐'])assert.equal(Q.checkAnswer('priority-p4',raw).correct,true);
 for(const raw of ['',' ','Infinity','abc','9','10.01'])assert.equal(Q.checkAnswer('priority-p4',raw).correct,false);
 assert.equal(Q.checkAnswer('sjf-p4','9').correct,true);assert.equal(Q.checkAnswer('sjf-p4','10').correct,false);
 assert.throws(()=>Q.solveQuestion('unknown'));
});
test('each worked step points into the supplied image and initial question crop hides the filled answer',()=>{
 assert.equal(typeof Q.renderQuestion,'function');
 for(const q of Q.getQuestions()){
  const initial=Q.renderQuestion(q.id);assert.match(initial,/viewBox="0 0 (622|632) 240"/);assert.doesNotMatch(initial,/value="(9|10)"|ถูกต้อง|Turnaround =/);
  for(let i=0;i<3;i++){const html=Q.renderSolution(q.id,i);assert.match(html,/data-homework-source=/);assert.match(html,/source-cpu-(priority|sjf)\.png/);assert.match(html,/class="paging-steps"/);assert.doesNotMatch(html,/NaN|undefined/);}
 }
});
function seeded(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
test('random CPU snapshots stay bounded, independent and frozen',()=>{
 assert.equal(typeof Q.generateQuestion,'function');
 for(const id of ['priority-p4','sjf-p4']){
  const a=Q.generateQuestion(id,seeded(42)),b=Q.generateQuestion(id,seeded(42));
  assert.deepEqual(a,b);assert.equal(a.random,true);assert.equal(a.target,'P4');assert.equal(a.unit,'ms');
  assert.ok(Object.isFrozen(a));assert.ok(Object.isFrozen(a.rows));
  assert.deepEqual(a.rows.map(r=>r.pid),['P1','P2','P3','P4','P5']);
  for(const r of a.rows){assert.ok(Object.isFrozen(r));assert.equal(r.arrival,0);assert.ok(r.burst>=1&&r.burst<=10);assert.ok(r.priority>=1&&r.priority<=5);}
 }
 assert.equal(Q.generateQuestion('priority-p4',()=>0).rows[0].burst,1);
 assert.equal(Q.generateQuestion('sjf-p4',()=>.999999).rows[0].burst,10);
 assert.equal(Q.getQuestions()[0].rows[0].burst,5);
});
test('50 seeded rounds per algorithm derive order, answer, grading and explanations from current rows',()=>{
 assert.equal(typeof Q.generateQuestion,'function');
 const random=seeded(20261201);
 for(const id of ['priority-p4','sjf-p4'])for(let round=0;round<50;round++){
  const q=Q.generateQuestion(id,random),key=id==='priority-p4'?'priority':'burst';
  const expected=q.rows.map((r,i)=>({...r,i})).sort((a,b)=>a[key]-b[key]||a.i-b.i);
  let elapsed=0,answer;
  for(const r of expected){elapsed+=r.burst;if(r.pid==='P4')answer=elapsed;}
  const solved=Q.solveQuestion(q);
  assert.deepEqual(solved.result.trace.map(t=>t.pid),expected.map(r=>r.pid));assert.equal(solved.answer,answer);assert.equal(solved.unit,'ms');
  assert.equal(Q.checkAnswer(q,`${answer} ms`).correct,true);assert.equal(Q.checkAnswer(q,answer+1).correct,false);
  const initial=Q.renderQuestion(q);assert.match(initial,/source-cpu-generated/);assert.match(initial,/โจทย์สุ่ม/);assert.doesNotMatch(initial,/<image|source-cpu-(priority|sjf)\.png/);
  for(const r of q.rows)assert.ok(initial.includes(`data-pid="${r.pid}" data-burst="${r.burst}" data-priority="${r.priority}"`));
  for(let step=0;step<3;step++){
   const html=Q.renderSolution(q,step);assert.match(html,/source-cpu-generated/);assert.match(html,/data-homework-source=/);assert.doesNotMatch(html,/NaN|undefined|<image/);
   if(step===0)for(const r of q.rows)assert.ok(html.includes(`${r.pid}: burst ${r.burst} ms, priority ${r.priority}`));
   if(step===1)assert.ok(html.includes(expected.map(r=>r[key]).join(' → ')));
   if(step===2)assert.ok(html.includes(`${answer} − 0 = ${answer} ms`));
  }
 }
 assert.equal(Q.solveQuestion('priority-p4').answer,10);assert.equal(Q.solveQuestion('sjf-p4').answer,9);
});
test('snapshot tie explanations describe current ties only and reject unsafe or malformed inputs',()=>{
 assert.equal(typeof Q.generateQuestion,'function');
 const all=Q.generateQuestion('priority-p4',()=>0),html=Q.renderSolution(all,1);
 assert.match(html,/P1.*P2.*P3.*P4.*P5/);assert.doesNotMatch(html,/priority 2 เท่ากัน/);
 const noTies={...Q.generateQuestion('sjf-p4',()=>0),rows:all.rows.map((r,i)=>({...r,burst:i+1}))};
 assert.match(Q.renderSolution(noTies,1),/ไม่มี.*เท่ากัน/);assert.doesNotMatch(Q.renderSolution(noTies,1),/P2 และ P5/);
 for(const rng of [null,1,()=>NaN,()=>Infinity,()=>-0.1,()=>1,()=> '0.5'])assert.throws(()=>Q.generateQuestion('priority-p4',rng));
 assert.throws(()=>Q.generateQuestion('bad'));
 const bads=[{...all,id:'<img src=x onerror=alert(1)>'},{...all,algorithm:'sjf'},{...all,target:'P1'},{...all,unit:'s'},{...all,rows:[]},...['pid','arrival','burst','priority'].map(key=>({...all,rows:all.rows.map((r,i)=>i?r:{...r,[key]:key==='pid'?'<script>':-1})}))];
 for(const bad of bads)for(const fn of [q=>Q.solveQuestion(q),q=>Q.checkAnswer(q,'1'),q=>Q.renderQuestion(q),q=>Q.renderSolution(q,0)])assert.throws(()=>fn(bad));
 const metadata={...all,label:'<img src=x onerror=alert(1)>',file:'evil.svg'};
 assert.doesNotMatch(Q.renderQuestion(metadata),/onerror|evil\.svg/);
});
test('invalid snapshots are rejected even for empty answers and sparse table data',()=>{
 const q=Q.generateQuestion('priority-p4',()=>0),bad={...q,target:'<img src=x>'};
 assert.throws(()=>Q.checkAnswer(bad,''));
 assert.throws(()=>Q.renderQuestion({...q,rows:new Array(5)}));
 assert.throws(()=>Q.renderQuestion({...q,random:false}));
});
