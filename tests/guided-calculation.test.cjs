const {test}=require('node:test');
const assert=require('node:assert/strict');
const T=require('../calculator-tutor.js');
test('each calculator starts with one visible teaching step and keeps the full solution available',()=>{
 const cases=[['Schedule',T.schedule([{pid:'<P>',burst:5,priority:1},{pid:'B',burst:2,priority:2}],'rr',2)],['Translation',T.translate(8193)],['Translation',T.translate(24576)],['Replacement',T.replacePages([1,2,3,1,4],'second')],['Fat',T.fat(64,4,10)],['Disk',T.disk([8,1,33],8,'sstf')],['Free',T.freeSpace(256,4)]];
 for(const [name,result] of cases){const html=T['teach'+name](result);assert.match(html,/data-guide/);assert.match(html,/data-guide-action="next"/);assert.match(html,/data-guide-action="prev" disabled/);assert.match(html,/<details class="tutor-full"/);const panels=[...html.matchAll(/<article data-guide-step[^>]*>/g)].map(x=>x[0]);assert.ok(panels.length>=3);assert.ok(!panels[0].includes('hidden'));assert.ok(panels.slice(1).every(x=>x.includes('hidden')));assert.ok(!html.includes('<P>'));}
});

test('each lesson page asks before revealing, and never exposes answers in its title',()=>{
 const html=T.teachReplacement(T.replacePages([1,2,3,1,4],'fifo'));
 const pages=html.split('<article data-guide-step').slice(1);
 for(const page of pages){assert.match(page,/data-guide-answer/);assert.match(page,/data-guide-action="check"/);assert.match(page,/data-guide-action="reveal"/);assert.match(page,/class="guide-solution" hidden/);assert.match(page,/class="guide-hint" hidden/);}
 assert.match(html,/data-guide-action="next" disabled/);
 assert.doesNotMatch(html,/<h4[^>]*>[^<]*\((Hit|Fault)\)/);
 assert.match(html,/guide-ledger/);
});

test('answer checking accepts rounding and grouping but rejects empty, invalid and materially wrong answers',()=>{
 for(const [input,expected] of [['1,024',1024],['4.33',13/3],[' hit ','Hit'],['-', '—']])assert.equal(T.checkLessonAnswer(input,expected),true);
 for(const [input,expected] of [['',0],[' ',0],['Infinity',3],['1e3',1001],['1,025',1024],['4.34',13/3],['Fault','Hit']])assert.equal(T.checkLessonAnswer(input,expected),false);
});
test('guided traces explain every CPU slice, page reference, and disk movement',()=>{
 const cpu=T.schedule([{pid:'A',burst:5,priority:1},{pid:'B',burst:2,priority:2}],'rr',2);
 assert.equal((T.teachSchedule(cpu).match(/data-guide-step/g)||[]).length,1+cpu.trace.length+cpu.processes.length+1);
 const pages=T.replacePages([1,2,3,1,4],'nru');assert.equal((T.teachReplacement(pages).match(/data-guide-step/g)||[]).length,pages.trace.length+2);
 const disk=T.disk([8,1,33],8,'sstf');assert.equal((T.teachDisk(disk).match(/data-guide-step/g)||[]).length,disk.trace.length+2);
});

test('wrong answers identify the field and offer progressively more help without giving the result',()=>{
 const coach={label:'Waiting',hints:['หักเวลาที่ใช้ CPU ออก','ใช้ turnaround − burst','แทนค่า 9 − 4 แล้วค่อยลบ'],mistakes:[{value:9,message:'ค่านี้ยังรวมเวลาที่ใช้ CPU อยู่'}]};
 const first=T.diagnoseLessonAnswer('9',5,coach,1);
 assert.equal(first.correct,false);assert.match(first.message,/Waiting/);assert.match(first.message,/รวมเวลาที่ใช้ CPU/);assert.deepEqual(first.hints,[coach.hints[0]]);
 assert.deepEqual(T.diagnoseLessonAnswer('9',5,coach,2).hints,coach.hints.slice(0,2));
 assert.deepEqual(T.diagnoseLessonAnswer('9',5,coach,99).hints,coach.hints);
 assert.equal(T.diagnoseLessonAnswer('5',5,coach,2).correct,true);
 assert.match(T.diagnoseLessonAnswer('',5,coach,1).message,/ยังไม่ได้ตอบ/);
 assert.match(T.diagnoseLessonAnswer('abc',5,coach,1).message,/ตัวเลข/);
});

test('every answer field has contextual coaching and an accessible feedback area',()=>{
 const cases=[T.teachSchedule(T.schedule([{pid:'A',burst:5,priority:2},{pid:'B',burst:2,priority:1}],'rr',2)),T.teachTranslation(T.translate(8193)),T.teachTranslation(T.translate(24576)),T.teachReplacement(T.replacePages([1,2,3,1,4],'lru')),T.teachFat(T.fat(64,4,10)),T.teachDisk(T.disk([8,1,33],8,'sstf')),T.teachFree(T.freeSpace(256,4))];
 for(const html of cases){const inputs=[...html.matchAll(/<input[^>]*data-guide-answer[^>]*>/g)];assert.ok(inputs.length);for(const [input] of inputs){assert.match(input,/data-coach=/);assert.match(input,/aria-describedby=/);}assert.equal((html.match(/class="guide-field-feedback"/g)||[]).length,inputs.length);}
});

test('actual lesson coaching recognizes unit, rounding, movement and waiting mistakes',()=>{
 const decode=s=>s.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const fields=html=>[...html.matchAll(/data-expected="([^"]*)" data-coach="([^"]*)"/g)].map(m=>({expected:JSON.parse(decode(m[1])),coach:JSON.parse(decode(m[2]))}));
 const fat=fields(T.teachFat(T.fat(64,4,10)));
 assert.match(T.diagnoseLessonAnswer('32',fat[2].expected,fat[2].coach).message,/bits/);
 assert.match(T.diagnoseLessonAnswer('4000',fat[1].expected,fat[1].coach).message,/ฐาน 10/);
 const free=fields(T.teachFree(T.freeSpace(256,4)));
 assert.match(T.diagnoseLessonAnswer('1024',free[1].expected,free[1].coach).message,/next pointer/);
 assert.match(T.diagnoseLessonAnswer('65600',free[2].expected,free[2].coach).message,/ปัดลง/);
 const disk=fields(T.teachDisk(T.disk([1],8,'fcfs')));
 assert.match(T.diagnoseLessonAnswer('-7',disk[1].expected,disk[1].coach).message,/ค่าสัมบูรณ์/);
 const cpu=fields(T.teachSchedule(T.schedule([{pid:'A',burst:5,priority:1},{pid:'B',burst:2,priority:2}],'fcfs')));
 assert.match(T.diagnoseLessonAnswer('5',cpu[8].expected,cpu[8].coach).message,/รวมเวลาที่ใช้ CPU/);
 const dependent=T.diagnoseLessonAnswer('1',99,{label:'เวลาสิ้นสุด',hints:['บวกเวลาเริ่ม'],mistakes:[]},1,['เวลาที่รัน']);
 assert.match(dependent.message,/เริ่มเช็กช่อง “เวลาที่รัน”/);
});
