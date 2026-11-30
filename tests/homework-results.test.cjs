const {test} = require('node:test');
const assert = require('node:assert/strict');
const T = require('../calculator-tutor.js');

const decode = text => text.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
const answers = html => [...html.matchAll(/data-expected="([^"]*)"/g)].map(match=>JSON.parse(decode(match[1])));

test('HW3 question 1 teaches diagram geometry and both original addresses as five separate lessons', () => {
  assert.equal(typeof T.teachPagingHomework,'function');
  const cases = [
    [1,[12,4096,4]],
    [2,[3,8,32768,32]],
    [3,[16,4,16,65536,64]],
    [4,[4096,0,1000,1,9192]],
    [5,[4096,7,1328,0,'ไม่ได้']]
  ];
  for (const [number,expected] of cases) assert.deepEqual(answers(T.teachPagingHomework(number)),expected,`HW3 Q1.${number}`);
  assert.throws(()=>T.teachPagingHomework(0));
  assert.throws(()=>T.teachPagingHomework(6));
});

test('HW4 subquestion scopes teach only the relevant block, FAT, or inode calculation', () => {
  const result = T.fat(128,4,10);
  assert.deepEqual(answers(T.teachFat(result,'blocks')),[137438953472,4096,33554432]);
  assert.deepEqual(answers(T.teachFat(result,'fat')),[137438953472,4096,4,33554432,134217728,128]);
  assert.deepEqual(answers(T.teachFat(result,'inode')),[4096,4,1024,4235264]);
});

test('standalone inode needs only block size and direct pointers',()=>{
  assert.equal(typeof T.inode,'function');
  assert.equal(T.inode(4,10).maxFileBytes,4235264);
  const result=T.inode(6,10);
  assert.equal(result.entries,1536);assert.equal(result.maxFileBytes,9498624);
  const html=T.teachFat(result,'inode');
  assert.deepEqual(answers(html),[6144,4,1536,9498624]);
  assert.ok(!html.includes('NaN'));
});

test('HW5 free-list and bitmap lessons do not ask the other subquestion', () => {
  const result = T.freeSpace(256,4);
  assert.deepEqual(answers(T.teachFree(result,'list')),[67108864,1023,65601]);
  assert.deepEqual(answers(T.teachFree(result,'bitmap')),[67108864,8388608,2048]);
});

test('original HW3 replacement totals and HW5 movement conventions match hand-worked answers', () => {
  const refs = [0,1,2,3,0,4,3,7,0,1,2,3];
  for (const [algorithm,faults,hits] of [['fifo',10,2],['lru',11,1],['second',10,2],['nru',12,0]]) {
    const result = T.replacePages(refs,algorithm);
    assert.equal(result.faults,faults,algorithm); assert.equal(result.hits,hits,algorithm);
  }
  const requests = [8,1,33,16,28,9,12];
  for (const [algorithm,direction,total] of [['fcfs','up',90],['sstf','up',57],['elevator','up',57],['elevator','down',39]]) assert.equal(T.disk(requests,8,algorithm,direction).total,total);
});
