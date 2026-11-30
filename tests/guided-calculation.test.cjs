const {test}=require('node:test');
const assert=require('node:assert/strict');
const T=require('../calculator-tutor.js');
test('each calculator starts with one visible teaching step and keeps the full solution available',()=>{
 const cases=[['Schedule',T.schedule([{pid:'<P>',burst:5,priority:1},{pid:'B',burst:2,priority:2}],'rr',2)],['Translation',T.translate(8193)],['Translation',T.translate(24576)],['Replacement',T.replacePages([1,2,3,1,4],'second')],['Fat',T.fat(64,4,10)],['Disk',T.disk([8,1,33],8,'sstf')],['Free',T.freeSpace(256,4)]];
 for(const [name,result] of cases){const html=T['teach'+name](result);assert.match(html,/data-guide/);assert.match(html,/data-guide-action="next"/);assert.match(html,/data-guide-action="prev" disabled/);assert.match(html,/<details class="tutor-full"/);const panels=[...html.matchAll(/<article data-guide-step[^>]*>/g)].map(x=>x[0]);assert.ok(panels.length>=3);assert.ok(!panels[0].includes('hidden'));assert.ok(panels.slice(1).every(x=>x.includes('hidden')));assert.ok(!html.includes('<P>'));}
});
test('guided traces explain every CPU slice, page reference, and disk movement',()=>{
 const cpu=T.schedule([{pid:'A',burst:5,priority:1},{pid:'B',burst:2,priority:2}],'rr',2);
 assert.equal((T.teachSchedule(cpu).match(/data-guide-step/g)||[]).length,1+cpu.trace.length+cpu.processes.length+1);
 const pages=T.replacePages([1,2,3,1,4],'nru');assert.equal((T.teachReplacement(pages).match(/data-guide-step/g)||[]).length,pages.trace.length+2);
 const disk=T.disk([8,1,33],8,'sstf');assert.equal((T.teachDisk(disk).match(/data-guide-step/g)||[]).length,disk.trace.length+2);
});
