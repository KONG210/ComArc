(function(host,factory){
 const node=typeof module==='object'&&module.exports;
 const api=factory(node?require('./calculator-tutor.js'):host.ComArcTutor,node?require('./walkthrough-figures.js'):host.ComArcWalkthroughFigures);
 if(node)module.exports=api;else host.ComArcSourceCPU=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(T,H){
 'use strict';if(!T||!H)return {};
 const {E,N}=H;
 const rows=[['P1',5,2],['P2',1,1],['P3',3,4],['P4',4,2],['P5',1,3]];
 const questions=[{id:'priority-p4',algorithm:'priority',label:'Priority · P4',file:'source-cpu-priority.png',width:622,height:317,tableY:45,p4Y:129},{id:'sjf-p4',algorithm:'sjf',label:'SJF · P4',file:'source-cpu-sjf.png',width:632,height:308,tableY:37,p4Y:121}];
 function get(id){const q=questions.find(q=>q.id===id);if(!q)throw new RangeError('ไม่พบโจทย์ CPU จากรูป');return q;}
 function getQuestions(){return questions.map(q=>({...q,unit:'ms',target:'P4',rows:rows.map(([pid,burst,priority])=>({pid,burst,priority,arrival:0}))}));}
 function solveQuestion(id){const q=get(id),result=T.schedule(getQuestions().find(q=>q.id===id).rows,q.algorithm);return {result,answer:result.processes.find(p=>p.pid==='P4').turnaround,unit:'ms'};}
 function checkAnswer(id,raw){
  const input=String(raw??'').trim().replace(/[๐-๙]/g,d=>String(d.charCodeAt(0)-0x0e50)).replace(/\s*(ms|milliseconds|มิลลิวินาที)$/i,'').trim();
  const valid=input!==''&&Number.isFinite(Number(input));
  return {valid,correct:valid&&Number(input)===solveQuestion(id).answer};
 }
 function svg(q,viewBox,marks=''){
  return `<svg xmlns="http://www.w3.org/2000/svg" class="paging-source-figure" role="img" aria-label="โจทย์ ${E(q.label)} ถาม turnaround ของ P4 หน่วยมิลลิวินาที" viewBox="${viewBox}"><image href="assets/homework/${q.file}" width="${q.width}" height="${q.height}"/>${marks}</svg>`;
 }
 function box(kind,x,y,w,h,color='#a21caf'){return `<rect data-homework-source="${kind}" x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${color}" fill-opacity=".1" stroke="${color}" stroke-width="2"/>`;}
 function callout(x,y,toX,toY){return `<path d="M${x} ${y} L${toX} ${toY}" stroke="#a21caf" stroke-width="2"/><circle cx="${x}" cy="${y}" r="10" fill="white" stroke="#a21caf" stroke-width="2"/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="12" fill="#a21caf">1</text>`;}
 function renderQuestion(id){const q=get(id);return `<figure class="source-cpu-image"><button type="button" data-source-zoom aria-label="ขยายรูปโจทย์" aria-haspopup="dialog">${svg(q,`0 0 ${q.width} 240`)}</button><figcaption>รูปโจทย์ที่ให้มา · Burst ใช้หน่วย milliseconds (ms) · ทุก process มาถึงเวลา 0</figcaption></figure><p>ใช้ <strong>${q.algorithm==='priority'?'Priority Scheduling':'Shortest Job First (SJF)'}</strong> หา <strong>Turnaround time ของ P4</strong> เป็นกี่ ms?</p><p class="paging-note">${q.algorithm==='priority'?'ใช้เลข priority น้อยก่อน; P1 กับ P4 priority เท่ากัน จึงใช้ลำดับมาถึง P1 ก่อน P4':'SJF แบบ non-preemptive เลือก burst สั้นก่อน; burst เท่ากันใช้ลำดับมาถึงเดิม'} · ทุกงานมาถึงเวลา 0 ตามลำดับ P1 → P2 → P3 → P4 → P5 · ไม่นับเวลาสลับงาน</p>`;}
 function source(q,step){
  const x=step===2?15:q.algorithm==='priority'?183:87,y=step===2?q.p4Y:q.tableY,w=step===2?239:q.algorithm==='priority'?70:96,h=step===2?21:126;
  const table=`<figure class="paging-source">${svg(q,`0 ${q.tableY-14} 300 165`,box(step===2?'p4-row':q.algorithm==='priority'?'priority-column':'burst-column',x,y,w,h)+callout(280,step===2?y+10:y+18,x+w,y+(step===2?10:18)))}<figcaption class="paging-source-legend">① ${step===2?'แถว P4 คือเป้าหมายของคำถาม':q.algorithm==='priority'?'Priority คือเลขความสำคัญ ไม่มีหน่วยเวลา; เลขน้อยได้ทำก่อน':'Burst Time คือเวลาที่ต้องใช้ CPU หน่วย ms; เลือกค่าน้อยก่อน'}</figcaption></figure>`;
  if(step!==0)return table;
  const arrivalY=q.algorithm==='priority'?188:180;
  return `<div class="homework-source-stack">${table}<figure class="paging-source">${svg(q,`0 ${arrivalY} ${q.width} 27`,box('arrival-zero',475,arrivalY+2,57,21,'#0369a1'))}<figcaption class="paging-source-legend">ข้อความ “all at time 0” ให้ Arrival = 0 ms; ลำดับ P1–P5 ใช้ตัดสินเมื่อค่าเสมอกัน</figcaption></figure></div>`;
 }
 function gantt(result){return `<div class="gantt-flow" aria-label="Gantt chart หน่วย ms">${result.trace.map(t=>`<span class="gantt-item${t.pid==='P4'?' cpu-selected':''}"><strong>${t.pid}</strong><small>${N(t.start)} → ${N(t.end)} ms</small></span>`).join('')}</div>`;}
 function renderSolution(id,step){
  const q=get(id);if(!Number.isInteger(step)||step<0||step>2)return '';
  const {result,answer}=solveQuestion(id),p=result.processes.find(p=>p.pid==='P4'),end=result.trace.findIndex(t=>t.pid==='P4'),before=result.trace.slice(0,end+1);
  const titles=['อ่านตัวเลขและหน่วยจากรูป','เลือกกติกาแล้วเรียงงาน','อ่านเวลาจบของ P4 แล้วหา Turnaround'];
  let body;
  if(step===0)body=H.steps([
   ['แยก Burst ออกจาก Priority','Process หรือ PID คือชื่องาน เช่น P4; Burst คือเวลาที่งานต้องใช้ CPU ส่วน Priority เป็นเลขความสำคัญ ไม่ใช่ระยะเวลา'],
   ['อ่านข้อมูลชุดนี้ให้ครบ','P1: burst 5, priority 2; P2: burst 1, priority 1; P3: burst 3, priority 4; P4: burst 4, priority 2; P5: burst 1, priority 3 · Burst ทุกค่าเป็น ms ตามข้อความบรรทัดแรกในรูป'],
   ['เริ่มเวลาที่ 0','Arrival คือเวลามาถึง ทุกงานมาถึง 0 ms พร้อมกัน จึงเริ่มทำงานได้ทันที Turnaround คือเวลาทั้งหมดตั้งแต่มาถึงจนทำงานเสร็จ ไม่ใช่เฉพาะเวลาที่รัน CPU']
  ]);
  else if(step===1)body=H.steps([
   ['เลือกคอลัมน์ให้ตรงวิธี',q.algorithm==='priority'?'ใช้ Priority: เรียงเลขความสำคัญ 1 → 2 → 2 → 3 → 4; ไม่เรียงตาม Burst':'ใช้ SJF: เรียง Burst 1 → 1 → 3 → 4 → 5 ms จากสั้นไปยาว ไม่เรียงตาม Priority'],
   ['แก้กรณีเสมอกัน',q.algorithm==='priority'?'P1 และ P4 มี priority 2 เท่ากัน P1 มาก่อนตามลำดับที่โจทย์กำหนด จึงรัน P1 ก่อน P4':'P2 และ P5 มี burst 1 ms เท่ากัน P2 มาก่อนตามลำดับที่โจทย์กำหนด จึงรัน P2 ก่อน P5'],
   ['เขียนลำดับและต่อเวลา',`ลำดับคือ ${result.trace.map(t=>t.pid).join(' → ')} · เริ่มที่ 0; เวลาเริ่มของแต่ละงานมาจากเวลาจบของงานก่อนหน้า แล้วบวก Burst ของงานนั้นเพื่อหาเวลาจบ`]
  ])+gantt(result);
  else body=H.steps([
   ['รวมเวลาจนถึง P4',`นับเฉพาะงานที่ทำก่อน P4 และ P4 เอง: ${before.map(t=>`${t.pid} ใช้ ${N(t.duration)} ms`).join(' + ')}; งานหลัง P4 ไม่ทำให้เวลาจบของ P4 เปลี่ยน`],
   ['อ่าน Completion จากปลายช่วง P4',`Completion คือเวลาบนนาฬิกาที่งานเสร็จ: ${before.map(t=>N(t.duration)).join(' + ')} = ${N(p.completion)} ms; P4 เริ่ม ${N(result.trace[end].start)} และใช้ CPU ${N(p.burst)} ms จึงเสร็จที่ ${N(p.completion)} ms`],
   ['ลบเวลามาถึงเพื่อหา Turnaround',`Arrival ของ P4 = 0 ms จากรูป จึง Turnaround = Completion − Arrival = ${N(p.completion)} − 0 = ${N(answer)} ms ไม่ต้องลบ Burst เพราะการลบ Burst จะเป็น Waiting time`]
  ])+H.formula(`Turnaround ของ P4 = ${N(p.completion)} − 0 = ${N(answer)} ms`)+gantt(result);
  return H.wrap('source-cpu',step,source(q,step),titles[step],body);
 }
 function mount(root){
  const existing=root.querySelector('.source-cpu-practice');if(existing)return existing;
  const card=document.createElement('section');card.className='source-cpu-practice';card.hidden=true;card.setAttribute('aria-label','โจทย์ CPU จากรูปที่ให้มา');
  card.innerHTML=`<div class="source-cpu-heading"><div><h2>CPU Scheduling · โจทย์จากรูป</h2><p>เลือกข้อ ลองตอบ แล้วเปิดวิธีทำเมื่อพร้อม</p></div><span data-source-score role="status">ทำถูกแล้ว 0/2 ข้อ</span></div><div class="source-cpu-tabs" role="group" aria-label="เลือกโจทย์ CPU">${questions.map(q=>`<button type="button" class="btn" data-source-id="${q.id}" aria-pressed="false">${q.label}</button>`).join('')}</div><div data-source-question></div><form class="source-cpu-answer"><label>Turnaround ของ P4 (ms)<input class="cin" name="answer" inputmode="decimal" autocomplete="off" aria-label="Turnaround ของ P4 (ms)"></label><div class="source-cpu-actions"><button class="btn pri" type="submit">ตรวจคำตอบ</button><button class="btn" type="button" data-source-reveal aria-expanded="false" aria-controls="source-cpu-solution">ดูวิธีทำทีละขั้น</button></div><p data-source-feedback role="status" aria-live="polite"></p></form><section id="source-cpu-solution" data-source-solution hidden aria-label="วิธีทำโจทย์ CPU"><p data-source-step-label></p><div data-source-step></div><nav class="guide-controls" aria-label="ขั้นตอนเฉลย"><button type="button" class="btn" data-source-prev>ขั้นก่อนหน้า</button><button type="button" class="btn pri" data-source-next>ขั้นถัดไป</button></nav></section>`;
  root.querySelector('.hw-grid').before(card);
  let id=questions[0].id,index=0;const completed=new Set(),input=card.querySelector('input'),solution=card.querySelector('[data-source-solution]'),reveal=card.querySelector('[data-source-reveal]'),feedback=card.querySelector('[data-source-feedback]');
  function step(){card.querySelector('[data-source-step-label]').textContent=`ขั้นที่ ${index+1} จาก 3`;card.querySelector('[data-source-step]').innerHTML=renderSolution(id,index);card.querySelector('[data-source-prev]').disabled=index===0;card.querySelector('[data-source-next]').disabled=index===2;}
  function select(next){id=next;index=0;input.value='';input.removeAttribute('aria-invalid');feedback.textContent='';solution.hidden=true;card.querySelector('[data-source-step]').replaceChildren();reveal.setAttribute('aria-expanded','false');reveal.textContent='ดูวิธีทำทีละขั้น';card.querySelector('[data-source-question]').innerHTML=renderQuestion(id);card.querySelectorAll('[data-source-id]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sourceId===id)));}
  card.querySelectorAll('[data-source-id]').forEach(b=>b.onclick=()=>select(b.dataset.sourceId));
  card.querySelector('form').onsubmit=event=>{event.preventDefault();const checked=checkAnswer(id,input.value);feedback.dataset.correct=String(checked.correct);input.setAttribute('aria-invalid',String(!checked.correct));if(checked.correct){completed.add(id);feedback.textContent=`ถูกต้อง! Turnaround ของ P4 = ${solveQuestion(id).answer} ms`;card.querySelector('[data-source-score]').textContent=`ทำถูกแล้ว ${completed.size}/2 ข้อ`;}else feedback.textContent=checked.valid?'ยังไม่ถูก ลองเรียงงานตามกติกา แล้วรวมเวลาจนถึง P4 อีกครั้ง':'กรอกคำตอบเป็นตัวเลข เช่น จำนวนมิลลิวินาที';};
  input.oninput=()=>{input.removeAttribute('aria-invalid');feedback.textContent='';};
  reveal.onclick=()=>{solution.hidden=!solution.hidden;reveal.setAttribute('aria-expanded',String(!solution.hidden));reveal.textContent=solution.hidden?'ดูวิธีทำทีละขั้น':'ซ่อนวิธีทำ';if(!solution.hidden)step();};
  card.querySelector('[data-source-prev]').onclick=()=>{index=Math.max(0,index-1);step();};card.querySelector('[data-source-next]').onclick=()=>{index=Math.min(2,index+1);step();};
  card.addEventListener('click',event=>{const trigger=event.target.closest('[data-source-zoom]');if(!trigger)return;const dialog=document.createElement('dialog');dialog.className='paging-dialog';dialog.setAttribute('aria-label','รูปโจทย์ CPU');const close=document.createElement('button');close.type='button';close.className='btn';close.textContent='ปิดภาพขยาย';const canvas=document.createElement('div');canvas.className='paging-enlarged-canvas';canvas.append(trigger.querySelector('svg').cloneNode(true));dialog.append(close,canvas);document.body.append(dialog);close.onclick=()=>dialog.close();dialog.addEventListener('close',()=>{dialog.remove();if(trigger.isConnected)trigger.focus({preventScroll:true});});dialog.showModal();close.focus();});
  select(id);return card;
 }
 return {getQuestions,solveQuestion,checkAnswer,renderQuestion,renderSolution,mount};
});
