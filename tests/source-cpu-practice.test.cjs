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
