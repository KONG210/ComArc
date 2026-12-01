const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const T = require('../calculator-tutor.js');
const file = path.join(__dirname, '..', 'io-walkthrough.js');
const IO = fs.existsSync(file) ? require(file) : {};
const REQUESTS = [8,1,33,16,28,9,12];
const REFS = [0,1,2,3,0,4,3,7,0,1,2,3];
const text = html => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');

test('disk lessons preserve all movement steps, zero movement, and hand checked algorithm totals', () => {
  assert.equal(typeof IO.renderDisk, 'function', 'missing disk walkthrough');
  for (const [algorithm,direction,total] of [['fcfs','up',90],['sstf','up',57],['elevator','up',57],['elevator','down',39]]) {
    const r = T.disk(REQUESTS,8,algorithm,direction);
    for (let i=0; i<=r.trace.length+1; i++) {
      const html=IO.renderDisk(r,i);
      assert.match(html,new RegExp(`data-walkthrough-kind="disk"`));
      assert.match(html,new RegExp(`data-walkthrough-step="${i}"`));
      assert.match(html,/hw5-disk.png/);
      assert.match(html,/data-disk-path/);
      assert.doesNotMatch(html,/NaN|undefined/);
    }
    assert.match(text(IO.renderDisk(r,1)),/\|8 − 8\| = 0/);
    assert.match(text(IO.renderDisk(r,8)),new RegExp(`= ${total} cylinders`));
  }
});

test('disk source selection follows the chosen occurrence and head derives from previous movement', () => {
  assert.equal(typeof IO.renderDisk, 'function');
  const r=T.disk(REQUESTS,8,'sstf');
  const second=IO.renderDisk(r,2);
  assert.match(second,/data-request-index="5"/); // page 9, not the next printed request 1
  assert.match(text(second),/\|9 − 8\| = 1/);
  assert.match(text(second),/1.*7.*33.*25/); // candidate comparison from the current head
  assert.match(text(second),/รอบก่อน/);
  const duplicate=T.disk([8,8,1],8);
  assert.match(text(IO.renderDisk(duplicate,2)),/\|8 − 8\| = 0/);
  assert.doesNotMatch(IO.renderDisk(duplicate,2),/data-homework-source="disk-request"/);
  assert.match(IO.renderDisk(duplicate,2),/user-input/);
  assert.match(IO.renderDisk(duplicate,1),/data-homework-source="disk-start"/);
  assert.doesNotMatch(IO.renderDisk(T.disk(REQUESTS,17),1),/data-homework-source="disk-start"/);
});

test('LOOK discloses direction and reverses at a request rather than inventing a disk edge', () => {
  assert.equal(typeof IO.renderDisk, 'function');
  const r=T.disk(REQUESTS,8,'elevator','down');
  assert.match(text(IO.renderDisk(r,0)),/LOOK/);
  assert.match(text(IO.renderDisk(r,0)),/สมมติ/);
  assert.match(text(IO.renderDisk(r,3)),/กลับทิศ/);
  assert.match(text(IO.renderDisk(r,3)),/ขอบ/);
  assert.match(text(IO.renderDisk(r,3)),/\|9 − 1\| = 8/);
});

test('replacement steps mark the exact reference occurrence, use actual sequence, and retain each algorithm result', () => {
  assert.equal(typeof IO.renderReplacement, 'function', 'missing replacement walkthrough');
  for (const [algorithm,faults] of [['fifo',10],['lru',11],['second',10],['nru',12]]) {
    const r=T.replacePages(REFS,algorithm);
    assert.match(text(IO.renderReplacement(r,0)),/0 1 2 3 0 4 3 7 0 1 2 3/);
    assert.match(text(IO.renderReplacement(r,0)),/7 0 1 2/);
    assert.match(text(IO.renderReplacement(r,0)),/Fault.*0/);
    for(let i=1;i<=12;i++) {
      const html=IO.renderReplacement(r,i);
      assert.match(html,new RegExp(`data-reference-index="${i-1}"`));
      assert.match(html,new RegExp(`data-walkthrough-step="${i}"`));
      assert.match(html,/hw3-replacement.png/);
      assert.match(text(html),/ก่อน.*หลัง/);
      assert.match(text(html),new RegExp(`Fault สะสม.*= ${r.trace[i-1].faults}`));
    }
    assert.match(text(IO.renderReplacement(r,13)),new RegExp(`Fault = ${faults}`));
  }
});

test('replacement decision explains FIFO order, LRU last access, second chance scanning, and NRU reset convention', () => {
  assert.equal(typeof IO.renderReplacement, 'function');
  const fifo=T.replacePages(REFS,'fifo');
  assert.match(text(IO.renderReplacement(fifo,4)),/คิว.*0.*1.*2/);
  assert.match(text(IO.renderReplacement(fifo,7)),/Hit.*ไม่เพิ่ม/);
  assert.match(text(IO.renderReplacement(T.replacePages(REFS,'lru'),5)),/ล่าสุด.*ลำดับ/);
  const second=IO.renderReplacement(T.replacePages(REFS,'second'),4);
  assert.match(text(second),/R=1.*0.*ท้ายคิว/);
  assert.match(text(second),/R=0/);
  const nru=IO.renderReplacement(T.replacePages(REFS,'nru'),5);
  assert.match(text(nru),/2.*R.*M/);
  assert.match(text(nru),/reset R.*0/);
  assert.match(text(nru),/M=0/);
  assert.match(text(nru),/สมมติ/);
});

test('custom references show current trace and escaped input without claiming printed reference coordinates', () => {
  assert.equal(typeof IO.renderReplacement, 'function');
  const r=T.replacePages([4,4,2]);
  const html=IO.renderReplacement(r,2);
  assert.doesNotMatch(html,/data-homework-source="reference"/);
  assert.match(html,/user-input/);
  assert.match(text(html),/page 4/);
  assert.match(text(html),/Hit/);
  assert.match(text(html),/Fault สะสม.*1.*0.*= 1/);
  const malicious={...r,refs:['<img src=x onerror=alert(1)>',4,2]};
  assert.match(IO.renderReplacement(malicious,0),/&lt;img/);
  assert.doesNotMatch(IO.renderReplacement(malicious,0),/<img|<[^>]*\sonerror=/);
});

test('original source rectangles stay inside visible source bounds and exact reference occurrences advance', () => {
  assert.equal(typeof IO.renderReplacement, 'function');
  const samples=[];
  for(const r of [T.disk(REQUESTS,8),T.disk(REQUESTS,8,'sstf')]) for(let i=0;i<9;i++) samples.push(IO.renderDisk(r,i));
  for(let i=0;i<14;i++) samples.push(IO.renderReplacement(T.replacePages(REFS),i));
  for(const html of samples) {
    for(const [source] of html.matchAll(/<svg[^>]*class="paging-source-figure"[\s\S]*?<\/svg>/g)) {
      const [bx,by,bw,bh]=source.match(/viewBox="([\d. ]+)"/)[1].split(' ').map(Number);
      for(const [tag] of source.matchAll(/<rect[^>]*data-homework-source[^>]*>/g)) {
        const get=k=>Number(tag.match(new RegExp(` ${k}="([\\d.]+)"`))[1]);
        const x=get('x'),y=get('y'),w=get('width'),h=get('height');
        assert.ok(x>=bx && y>=by && x+w<=bx+bw && y+h<=by+bh,tag);
        assert.ok(x>=0 && y>=0 && x+w<=1920 && y+h<=1080,tag);
      }
    }
  }
  const a=IO.renderReplacement(T.replacePages(REFS),1).match(/<rect[^>]*data-homework-source="reference"[^>]*>/)[0];
  const b=IO.renderReplacement(T.replacePages(REFS),5).match(/<rect[^>]*data-homework-source="reference"[^>]*>/)[0];
  assert.notEqual(a.match(/ x="([^"]+)"/)[1],b.match(/ x="([^"]+)"/)[1]);
});

test('UMD browser export uses the shared figure helper and rejects invalid step bounds', () => {
  assert.equal(typeof IO.renderDisk, 'function');
  const context={ComArcWalkthroughFigures:require('../walkthrough-figures.js')};
  vm.runInNewContext(fs.readFileSync(file,'utf8'),context);
  assert.equal(typeof context.ComArcIOWalkthrough.renderDisk,'function');
  const unavailable={};
  vm.runInNewContext(fs.readFileSync(file,'utf8'),unavailable);
  assert.equal(typeof unavailable.ComArcIOWalkthrough.renderDisk,'undefined');
  assert.throws(()=>IO.renderDisk(T.disk(REQUESTS,8),-1),/step/i);
  assert.throws(()=>IO.renderReplacement(T.replacePages(REFS),14),/step/i);
});
