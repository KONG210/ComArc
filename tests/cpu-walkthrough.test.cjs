'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const file = path.join(__dirname, '..', 'cpu-walkthrough.js');
const CPU = fs.existsSync(file) ? require(file) : null;
const Tutor = require('../calculator-tutor.js');
const original = [
  {pid:'P1',burst:5,priority:2},{pid:'P2',burst:1,priority:1},
  {pid:'P3',burst:3,priority:4},{pid:'P4',burst:4,priority:5},{pid:'P5',burst:2,priority:3}
];
function render(r,i){ assert.equal(typeof CPU?.render,'function','CPU exports the pure render API'); return CPU.render(r,i); }
function text(html){return html.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ');}

test('every CPU worked step includes the actual numbered source and preserves its step index',()=>{
  for(const algorithm of ['fcfs','sjf','priority','rr']){
    const r=Tutor.schedule(original,algorithm,1);
    for(let i=0;i<r.trace.length+r.processes.length+2;i++){
      const html=render(r,i);
      assert.match(html,/assets\/homework\/hw2-cpu\.png/);
      assert.match(html,/data-homework-source=/);
      assert.match(html,/<circle\b/);
      assert.match(html,new RegExp(`data-walkthrough-step="${i}"`));
      assert.match(html,/data-walkthrough-kind="cpu"/);
    }
  }
});

test('FCFS averages use five processes and expose the completion to turnaround to waiting route',()=>{
  const r=Tutor.schedule(original,'fcfs');
  const p=render(r,6);
  assert.match(text(p),/Completion[^]*5[^]*Arrival[^]*0[^]*Turnaround[^]*5[^]*Burst[^]*5[^]*Waiting[^]*0/i);
  const html=render(r,11), plain=text(html);
  assert.match(plain,/5 \+ 6 \+ 9 \+ 13 \+ 15/);
  assert.match(plain,/0 \+ 5 \+ 6 \+ 9 \+ 13/);
  assert.match(plain,/9\.6/); assert.match(plain,/6\.6/);
  assert.match(plain,/5 process/); assert.match(plain,/จำนวนช่วง/);
});

test('RR process completion points to its final slice, not its first time on the CPU',()=>{
  const r=Tutor.schedule(original,'rr',1);
  const html=render(r,16), plain=text(html);
  assert.match(html,/data-cpu-completion="15"/);
  assert.match(plain,/ช่วงสุดท้าย/);
  assert.match(plain,/14[^]*15/);
  assert.match(html,/data-cpu-slice="15"[^>]*data-cpu-pid="P1"/);
  assert.match(text(render(r,1)),/min\(1, 5\) = 1/);
  assert.match(text(render(r,6)),/5[^]*1[^]*4/);
});

test('custom PID, rows, bursts and quantum are escaped and explicitly separate input from the printed source',()=>{
  const r=Tutor.schedule([{pid:'<img src=x onerror="bad()">',burst:2.5,priority:8},{pid:'B&\'C',burst:1,priority:8}],'rr',2);
  for(let i=0;i<7;i++){
    const html=render(r,i);
    assert.doesNotMatch(html,/<img src=x/);
    assert.doesNotMatch(html,/data-(?:cpu-pid|process)="<img/);
    assert.match(html,/&lt;img src=x onerror=&quot;bad\(\)&quot;&gt;/);
    assert.match(text(html),/ข้อมูลปัจจุบัน/);
    assert.match(text(html),/ภาพต้นฉบับ/);
  }
  assert.match(text(render(r,1)),/min\(2, 2\.5\) = 2/);
  assert.match(text(render(r,3)),/0\.5[^]*min\(2, 0\.5\) = 0\.5/);
  assert.match(text(render(r,6)),/2 process/);
});

test('SJF and priority explain their ascending selection and stable row tie rule',()=>{
  const rows=[{pid:'First',burst:2,priority:7},{pid:'Second',burst:2,priority:7}];
  for(const algorithm of ['sjf','priority']){
    const html=render(Tutor.schedule(rows,algorithm),1);
    assert.match(text(html),/First[^]*Second/);
    assert.match(text(html),/น้อยไปมาก/);
    assert.match(text(html),/เสมอ[^]*ลำดับแถว/);
    assert.match(text(html),/non-preemptive/);
  }
});

test('source highlights stay inside each focused crop and original row matches the selected process',()=>{
  const r=Tutor.schedule(original,'priority');
  for(let i=0;i<12;i++){
    const html=render(r,i);
    for(const figure of html.matchAll(/<svg\b[^>]*viewBox="([^"]+)"[^>]*>([\s\S]*?)<\/svg>/g)){
      const [vx,vy,vw,vh]=figure[1].split(' ').map(Number);
      for(const rect of figure[2].matchAll(/<rect\b[^>]*\bx="([^"]+)" y="([^"]+)" width="([^"]+)" height="([^"]+)"/g)){
        const [x,y,w,h]=rect.slice(1).map(Number);
        assert.ok(x>=vx && y>=vy && x+w<=vx+vw && y+h<=vy+vh,`source rectangle outside crop at step ${i}`);
      }
    }
  }
  assert.match(render(r,1),/data-homework-source="cpu-burst" data-process="P2"[^>]*y="390\.8"/);
});

test('browser UMD accepts the shared helper, safely falls back without it, and render does not mutate results',()=>{
  const vm=require('node:vm');
  const context={}; vm.createContext(context);
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..','walkthrough-figures.js'),'utf8'),context);
  vm.runInContext(fs.readFileSync(file,'utf8'),context);
  assert.equal(typeof context.ComArcCPUWalkthrough.render,'function');
  const r=Tutor.schedule(original,'fcfs'), snapshot=JSON.stringify(r);
  assert.match(context.ComArcCPUWalkthrough.render(r,1),/P1/);
  assert.equal(JSON.stringify(r),snapshot);
  for(const step of [-1,12,1.5,NaN]) assert.equal(context.ComArcCPUWalkthrough.render(r,step),'');
  const missing={}; vm.createContext(missing); vm.runInContext(fs.readFileSync(file,'utf8'),missing);
  assert.equal(missing.ComArcCPUWalkthrough.render,undefined);
});

test('large RR lessons bound diagram and repeated history while keeping real indices and final completion',()=>{
  const r=Tutor.schedule([{pid:'Long',burst:1205,priority:1}],'rr',1);
  const slices = html => [...html.matchAll(/data-cpu-slice="(\d+)"/g)].map(m=>Number(m[1]));
  for(const i of [600,1205,1206,1207]){
    const html=render(r,i), shown=slices(html), plain=text(html);
    assert.ok(shown.length<=30,`step ${i} emits ${shown.length} timeline spans`);
    assert.match(plain,/ย่อ/);
    assert.match(plain,/เปลี่ยนขั้น/);
    assert.ok(shown.includes(i<=1205?i:1205),'last relevant slice retains its original trace index');
    const history=[...html.matchAll(/data-cpu-history-slice="/g)];
    if(i<=1205) assert.ok(history.length>=1,'current slice shows the recent source of cumulative work');
    assert.ok(history.length<=5,'repeated process-history references stay bounded');
  }
  const completion=render(r,1206);
  assert.match(completion,/data-cpu-completion="1,205"/);
  assert.ok(slices(completion).includes(1205));
  assert.match(text(completion),/Completion = 1,205 s/);
  assert.match(text(render(r,1207)),/Average turnaround[^]*1,205/);
});


test('large per-process view shows only that process with final original slice index',()=>{
  const r=Tutor.schedule([{pid:'Long',burst:601,priority:1},{pid:'Other',burst:600,priority:2}],'rr',1);
  const html=render(r,1202);
  const spans=[...html.matchAll(/data-cpu-slice="(\d+)" data-cpu-pid="([^"]+)"/g)];
  assert.ok(spans.length<=30);
  assert.ok(spans.every(m=>m[2]==='Long'));
  assert.equal(Number(spans.at(-1)[1]),1201);
  assert.match(html,/data-cpu-completion="1,201"/);
});
