const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const file = path.join(__dirname, '..', 'paging-walkthrough.js');
const api = fs.existsSync(file) ? require(file) : {};
const tutor = require('../calculator-tutor.js');

test('each existing geometry step teaches with a focused annotation on the original image', () => {
  assert.equal(typeof api.render, 'function', 'missing paging walkthrough renderer');
  for (const [part, count] of [[1,3],[2,4],[3,5],[4,5],[5,5]]) {
    for (let step = 0; step < count; step++) {
      const html = api.render(part, step);
      assert.match(html, new RegExp(`data-paging-part="${part}"`));
      assert.match(html, new RegExp(`data-paging-step="${step}"`));
      assert.match(html, /<figure class="paging-source">/);
      assert.match(html, /<div class="paging-copy">/);
      assert.match(html, /<svg[^>]+class="paging-source-figure"[^>]+role="img"/);
      assert.match(html, /<image[^>]+href="assets\/homework\/hw3-address.png"/);
      assert.match(html, /data-paging-zoom/);
      assert.match(html, /class="paging-steps"/);
      assert.doesNotMatch(html, /\sid=|<script|on\w+=|javascript:/i);
    }
  }
  const offset = api.render(1, 0);
  assert.match(offset, /data-paging-source="offset"/);
  assert.match(offset, /12-bit offset/);
  assert.match(api.render(1, 1), /2<sup>12<\/sup> = 4,096 bytes/);
  assert.match(api.render(1, 2), /4,096 ÷ 1,024 = 4 KB/);
  assert.match(api.render(2, 0), /data-paging-source="frame-bits"/);
  assert.match(api.render(2, 2), /8 × 4,096 = 32,768 bytes/);
  assert.match(api.render(3, 0), /data-paging-source="virtual-bits"/);
  assert.match(api.render(3, 1), /16 − 12 = 4 bits/);
  assert.match(api.render(3, 1), /data-paging-source="page-bits"/);
  assert.match(api.render(3, 4), /65,536 ÷ 1,024 = 64 KB/);
});

test('table lookup highlights row zero and row seven rather than the illustration arrow at row two', () => {
  assert.equal(typeof api.render, 'function');
  for (const [part, va, row, y, present] of [[4,1000,0,697,1],[5,30000,7,499,0]]) {
    const html = api.render(part, 3, tutor.translate(va));
    assert.match(html, new RegExp(`data-paging-source="table-row" data-page="${row}" x="1275" y="${y}"`));
    assert.match(html, new RegExp(`data-paging-source="present" data-present="${present}"`));
    assert.match(html, /8,196/);
    assert.match(html, /24,580/);
    assert.match(html, /ตัวอย่าง/);
  }
  const success = api.render(4, 4, tutor.translate(1000));
  assert.match(success, /2 × 4,096 \+ 1,000 = 9,192 bytes/);
  assert.match(success, /010/);
  const fault = api.render(5, 4, tutor.translate(30000));
  assert.match(fault, /page fault/);
  assert.doesNotMatch(fault, /PA = 0|= null|= 1,328 bytes|9,192/);
});

test('changed addresses teach the current arithmetic and provenance without claiming a new number is printed in the image', () => {
  assert.equal(typeof api.render, 'function');
  const changed = api.render(4, 1, tutor.translate(8193));
  assert.match(changed, /8,193 ÷ 4,096/);
  assert.match(changed, /data-paging-provenance="user-input"/);
  assert.match(changed, /ค่าที่คุณแก้/);
  assert.doesNotMatch(changed, /data-paging-source="question-address"/);
  const lookup = api.render(4, 3, tutor.translate(8193));
  assert.match(lookup, /data-page="2"/);
  assert.match(lookup, /110/);
  assert.match(api.render(4, 4, tutor.translate(8193)), /6 × 4,096 \+ 1 = 24,577 bytes/);
  assert.match(api.render(5, 2), /30,000 − 28,672 = 1,328 bytes/);
});

test('all highlight rectangles stay within the original image and their visible SVG crop', () => {
  assert.equal(typeof api.render, 'function');
  for (const [part, steps] of [[1,3],[2,4],[3,5],[4,5],[5,5]]) for (let step = 0; step < steps; step++) {
    const html = api.render(part, step);
    const bounds = html.match(/viewBox="([\d. ]+)"/)[1].split(' ').map(Number);
    for (const rect of html.matchAll(/<rect\s[^>]*data-paging-source="[^"]+"[^>]*>/g)) {
      const get = key => Number(rect[0].match(new RegExp(` ${key}="([\\d.]+)"`))[1]);
      const x = get('x'), y = get('y'), w = get('width'), h = get('height');
      assert.ok(x >= 0 && y >= 0 && x+w <= 1920 && y+h <= 1080);
      assert.ok(x >= bounds[0] && y >= bounds[1] && x+w <= bounds[0]+bounds[2] && y+h <= bounds[1]+bounds[3], rect[0]);
    }
  }
});

test('replacement introduction points at the actual homework sequence and distinguishes the small example', () => {
  assert.equal(typeof api.renderReplacementIntro, 'function');
  const html = api.renderReplacementIntro(tutor.replacePages([0,1,2,3,0,4,3,7,0,1,2,3]));
  assert.match(html, /hw3-replacement.png/);
  assert.match(html, /data-paging-source="reference-string"/);
  assert.match(html, /data-paging-source="frame-count"/);
  assert.match(html, /0 1 2 3 0 4 3 7 0 1 2 3/);
  assert.match(html, /7 0 1 2/);
  assert.match(html, /คนละ/);
  assert.match(html, /3 frames/);
  const custom = api.renderReplacementIntro({refs:['<img src=x onerror=alert(1)>',2]});
  assert.doesNotMatch(custom, /<img|<[^>]+\sonerror=/);
  assert.match(custom, /&lt;img/);
  assert.match(custom, /ค่าที่คุณแก้/);
});

test('browser global export and invalid routes remain safe', () => {
  assert.equal(typeof api.render, 'function');
  const context = {};
  vm.runInNewContext(fs.readFileSync(file,'utf8'), context);
  assert.equal(typeof context.ComArcPagingWalkthrough.render, 'function');
  assert.equal(api.render('<script>',0),'');
  assert.equal(api.render(1,99),'');
  const bad = api.render(4, 3, {virtual:'<script>',page:'<svg onload=alert(1)>',offset:'<b>',frame:'<i>',present:'<p>',physical:'<u>'});
  assert.doesNotMatch(bad, /<script|<svg onload|<b>|<i>|<u>/);
});
