const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const file=require('node:path').join(__dirname,'..','calculator-practice.js');
const practice=fs.existsSync(file)?require(file):{};
const seeded=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32};
test('random exercises are solvable and cover every homework problem family without exposing answers',()=>{
 assert.equal(typeof practice.generateProblem,'function','random exercises are not implemented');
 const rng=seeded(17),seen=new Set();
 for(const kind of ['cpu','address','replacement','fat','disk','free']){
  for(let i=0;i<30;i++){
   const p=practice.generateProblem(kind,rng);assert.equal(p.kind,kind);assert.ok(p.prompt.length>30);assert.ok(p.assumptions.length>0);assert.ok(p.inputs);
   assert.equal('answer' in p,false);assert.equal('solution' in p,false);
   seen.add(JSON.stringify(p.inputs));assert.doesNotThrow(()=>practice.solveProblem(p));
  }
 }
 assert.ok(seen.size>150,'random button must change question values');
});
test('focused algorithm choices and parameter ranges are preserved',()=>{
 assert.equal(typeof practice.generateProblem,'function');
 for(const alg of ['fcfs','sjf','priority','rr']){
  const p=practice.generateProblem('cpu',seeded(11),{algorithm:alg});assert.equal(p.inputs.algorithm,alg);assert.ok(p.inputs.rows.length>=3);assert.ok(p.inputs.rows.every(x=>x.burst>=1&&x.burst<=10));
 }
 for(const alg of ['fifo','lru','second','nru']){const p=practice.generateProblem('replacement',seeded(22),{algorithm:alg});assert.equal(p.inputs.algorithm,alg);assert.equal(p.inputs.frames,3);assert.ok(p.inputs.refs.length>=8);assert.ok(new Set(p.inputs.refs).size>=4);}
 for(const v of [0,0.999999])for(const kind of ['cpu','address','replacement','fat','disk','free'])assert.doesNotThrow(()=>practice.solveProblem(practice.generateProblem(kind,()=>v)));
});
test('revealed solutions are derived from the exercise snapshot rather than the ordinary calculator',()=>{
 assert.equal(typeof practice.solveProblem,'function');
 const address={kind:'address',inputs:{virtual:1000}};
 const solved=practice.solveProblem(address);assert.equal(solved.result.physical,9192);assert.ok(solved.html.includes('9,192'));
 const cpu=practice.solveProblem({kind:'cpu',inputs:{rows:[{pid:'A',burst:2,priority:1},{pid:'B',burst:4,priority:2}],algorithm:'fcfs',quantum:1}});assert.equal(cpu.result.averageTurnaround,4);assert.equal(cpu.result.averageWaiting,1);
 assert.throws(()=>practice.generateProblem('unknown'));assert.throws(()=>practice.solveProblem({kind:'address',inputs:{virtual:65536}}));
});
