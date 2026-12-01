const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const file = path.join(__dirname, '..', 'storage-walkthrough.js');
const tutor = require('../calculator-tutor.js');
// A missing implementation is represented by an empty API so RED identifies
// the absent behavior rather than failing during module loading.
const api = fs.existsSync(file) ? require(file) : {};
const fat = tutor.fat(128, 4, 10);
const free = tutor.freeSpace(256, 4);
const fatHTML = (r, scope, count) => Array.from({length:count}, (_, i) => api.renderFat(r, scope, i)).join('');
const freeHTML = (r, scope, count) => Array.from({length:count}, (_, i) => api.renderFree(r, scope, i)).join('');

test('FAT explanations trace default geometry and FAT bytes to the real source', () => {
  assert.equal(typeof api.renderFat, 'function');
  const html = fatHTML(fat, 'fat', 3);
  for (const text of ['hw4-fat.png', '33,554,432', '134,217,728', '1,024', '32', '8', '4,096']) assert.ok(html.includes(text), text);
  assert.match(html, /data-homework-source="block-size"/);
  assert.match(html, /data-homework-source="disk-size"/);
  assert.match(html, /data-homework-source="pointer-bits"/);
  assert.match(html, /entry/);
  assert.doesNotMatch(html, /hw4-inode|single indirect/);
});

test('inode points to both its own restrictions and inherited HW4 units', () => {
  assert.equal(typeof api.renderFat, 'function');
  const html = fatHTML(tutor.inode(4, 10), 'inode', 3);
  for (const text of ['hw4-fat.png', 'hw4-inode.png', '4,235,264', '1,024', '1,034', 'double', 'triple']) assert.ok(html.includes(text), text);
  assert.match(html, /data-homework-source="direct-count"/);
  assert.match(html, /data-homework-source="single-only"/);
  assert.match(html, /ไม่นับ.*indirect block/);
  assert.doesNotMatch(html, /33,554,432|134,217,728|128 GB/);
});

test('free-list explains reserved next pointer and default whole-block ceiling', () => {
  assert.equal(typeof api.renderFree, 'function');
  const html = freeHTML(free, 'list', 3);
  for (const text of ['hw5-free-space.png', '256', '67,108,864', '1,023', '65,601', 'next pointer', 'ceil']) assert.ok(html.includes(text), text);
  assert.match(html, /สมมติ|ข้อตกลง/);
  assert.match(html, /ปัดขึ้น/);
  assert.doesNotMatch(html, /128 GB|Bitmap|bitmap/);
});

test('bitmap uses one bit per block then bytes then allocation blocks without free-list contamination', () => {
  assert.equal(typeof api.renderFree, 'function');
  const html = freeHTML(free, 'bitmap', 3);
  for (const text of ['67,108,864', '8,388,608', '2,048', '1 bit', '8 bits', '4,096']) assert.ok(html.includes(text), text);
  assert.doesNotMatch(html, /1,023|65,601|next pointer|grouped/);
});

test('edited values update arithmetic, floor and ceilings and never mark changed original digits', () => {
  assert.equal(typeof api.renderFat, 'function');
  const changed = tutor.fat(1, 8, 7);
  const html = fatHTML(changed, 'all', 5);
  for (const text of ['131,072', '524,288', '2,048', '16,834,560']) assert.ok(html.includes(text), text);
  assert.match(html, /ค่าที่คุณแก้|ค่าปัจจุบัน/);
  assert.doesNotMatch(html, /data-homework-source="(?:block-size|disk-size|direct-count)"/);
  assert.match(html, /data-homework-source="pointer-bits"/);
});

test('free-space rounding changes on partial metadata blocks', () => {
  assert.equal(typeof api.renderFree, 'function');
  // 129 bytes on disk / 3-byte block is invalid for 32-bit free-list slots;
  // use 65 * 8 bytes: 65 data blocks, 2 slots, 1 usable entry, 9 bitmap bytes.
  const r = tutor.freeSpace(520 / 2 ** 30, 8 / 1024);
  const html = freeHTML(r, 'all', 5);
  for (const text of ['65', '9', '2 blocks', 'ceil']) assert.ok(html.includes(text), text);
  assert.doesNotMatch(html, /data-homework-source="(?:block-size|disk-size)"/);
});

test('inode floors incomplete pointer slots and ignores unrelated disk values', () => {
  const html = fatHTML(tutor.inode(6 / 1024, 2), 'inode', 3);
  assert.match(html, /1 entries\/block/);
  assert.match(html, /18 bytes/);
  assert.equal(fatHTML(fat,'inode',3), fatHTML({...fat,diskGB:999,diskBytes:123,blocks:17,fatBytes:15},'inode',3));
  assert.equal(fatHTML(fat,'fat',3), fatHTML({...fat,direct:99,entries:1,dataBlocks:2,maxFileBytes:999},'fat',3));
});

test('scope routes keep original step counts and reject invalid indices', () => {
  assert.equal(typeof api.renderFat, 'function');
  for (const [scope, count] of [['blocks',2],['fat',3],['inode',3],['all',5]]) {
    for (let i=0; i<count; i++) {
      const html = api.renderFat(fat, scope, i);
      assert.match(html, /data-walkthrough-step=/);
      assert.ok([...html.matchAll(/<li>/g)].length >= 2, `${scope} step ${i} should explain more than a formula`);
    }
    for (const i of [-1,count,0.5,'0']) assert.equal(api.renderFat(fat, scope, i), '');
  }
  for (const [scope, count] of [['list',3],['bitmap',3],['all',5]]) {
    for (let i=0; i<count; i++) assert.match(api.renderFree(free, scope, i), /data-walkthrough-step=/);
    assert.equal(api.renderFree(free, scope, count), '');
  }
  assert.equal(api.renderFat(fat, '<script>', 0), '');
  assert.equal(api.renderFat(fat, '__proto__', 0), '');
  assert.equal(api.renderFree(free, '<script>', 0), '');
  assert.equal(api.renderFree(free, '__proto__', 0), '');
});

test('original-image marks remain within image and each visible crop', () => {
  assert.equal(typeof api.renderFat, 'function');
  const html = fatHTML(fat, 'all', 5) + fatHTML(fat, 'inode', 3) + freeHTML(free, 'all', 5);
  for (const svg of html.matchAll(/<svg\b[^>]*viewBox="([\d. ]+)"[^>]*>([\s\S]*?)<\/svg>/g)) {
    const [left,top,width,height] = svg[1].split(' ').map(Number);
    for (const rect of svg[2].matchAll(/<rect\b[^>]*data-homework-source="[^"]+"[^>]*>/g)) {
      const n = key => Number(rect[0].match(new RegExp(` ${key}="([\\d.]+)"`))[1]);
      const x=n('x'),y=n('y'),w=n('width'),h=n('height');
      assert.ok(x>=0 && y>=0 && x+w<=1920 && y+h<=1080);
      assert.ok(x>=left && y>=top && x+w<=left+width && y+h<=top+height, rect[0]);
    }
  }
});

test('browser export and escaped user-provided current values work', () => {
  assert.equal(typeof api.renderFat, 'function');
  const context = {ComArcWalkthroughFigures:require('../walkthrough-figures.js')};
  vm.runInNewContext(fs.readFileSync(file,'utf8'), context);
  assert.equal(typeof context.ComArcStorageWalkthrough.renderFree, 'function');
  const missingHelper = {};
  vm.runInNewContext(fs.readFileSync(file,'utf8'), missingHelper);
  assert.equal(typeof missingHelper.ComArcStorageWalkthrough, 'object');
  assert.equal(missingHelper.ComArcStorageWalkthrough.renderFat, undefined);
  const html = api.renderFat({...fat, direct:'<img src=x onerror=alert(1)>'}, 'inode', 2);
  assert.doesNotMatch(html, /<img|<[^>]+\sonerror=/);
  assert.match(html, /&lt;img/);
});
