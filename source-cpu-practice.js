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
 function original(id){return {...get(id),random:false,unit:'ms',target:'P4',rows:rows.map(([pid,burst,priority])=>({pid,burst,priority,arrival:0}))};}
 function getQuestions(){return questions.map(q=>original(q.id));}
 function freeze(q){q.rows.forEach(Object.freeze);Object.freeze(q.rows);return Object.freeze(q);}
 function snapshot(value){
  if(typeof value==='string')return original(value);
  if(!value||typeof value!=='object')throw new TypeError('ต้องระบุโจทย์ CPU');
  const base=original(value.id);
  if(value.algorithm!==base.algorithm||value.unit!=='ms'||value.target!=='P4'||typeof value.random!=='boolean'||!Array.isArray(value.rows)||value.rows.length!==5)throw new RangeError('ข้อมูลโจทย์ CPU ไม่ถูกต้อง');
  const current=Array.from(value.rows,(r,i)=>{
   if(!r||r.pid!==`P${i+1}`||r.arrival!==0||!Number.isInteger(r.burst)||r.burst<1||r.burst>10||!Number.isInteger(r.priority)||r.priority<1||r.priority>5)throw new RangeError('ข้อมูล process ไม่ถูกต้อง');
   return {pid:r.pid,burst:r.burst,priority:r.priority,arrival:0};
  });
  if(!value.random&&current.some((r,i)=>r.burst!==base.rows[i].burst||r.priority!==base.rows[i].priority))throw new RangeError('ค่าต้นฉบับต้องตรงกับรูปโจทย์');
  return {...base,random:value.random,rows:current};
 }
 function generateQuestion(id,rng=Math.random){
  const q=original(id);if(typeof rng!=='function')throw new TypeError('RNG ต้องเป็นฟังก์ชัน');
  const draw=max=>{const n=rng();if(typeof n!=='number'||!Number.isFinite(n)||n<0||n>=1)throw new RangeError('RNG ต้องคืนค่าในช่วง 0 ถึงน้อยกว่า 1');return Math.floor(n*max)+1;};
  q.random=true;q.rows=q.rows.map(r=>({...r,burst:draw(10),priority:draw(5)}));return freeze(q);
 }
 function solveQuestion(value){const q=snapshot(value),result=T.schedule(q.rows,q.algorithm);return {result,answer:result.processes.find(p=>p.pid===q.target).turnaround,unit:'ms'};}
 function checkAnswer(id,raw){
  const answer=solveQuestion(id).answer;
  const input=String(raw??'').trim().replace(/[๐-๙]/g,d=>String(d.charCodeAt(0)-0x0e50)).replace(/\s*(ms|milliseconds|มิลลิวินาที)$/i,'').trim();
  const valid=input!==''&&Number.isFinite(Number(input));
  return {valid,correct:valid&&Number(input)===answer};
 }
 function svg(q,viewBox,marks=''){
  return `<svg xmlns="http://www.w3.org/2000/svg" class="paging-source-figure" role="img" aria-label="โจทย์ ${E(q.label)} ถาม turnaround ของ P4 หน่วยมิลลิวินาที" viewBox="${viewBox}"><image href="assets/homework/${q.file}" width="${q.width}" height="${q.height}"/>${marks}</svg>`;
 }
 function box(kind,x,y,w,h,color='#a21caf'){return `<rect data-homework-source="${kind}" x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${color}" fill-opacity=".1" stroke="${color}" stroke-width="2"/>`;}
 function callout(x,y,toX,toY){return `<path d="M${x} ${y} L${toX} ${toY}" stroke="#a21caf" stroke-width="2"/><circle cx="${x}" cy="${y}" r="10" fill="white" stroke="#a21caf" stroke-width="2"/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="12" fill="#a21caf">1</text>`;}
 function ties(q){
  const key=q.algorithm==='priority'?'priority':'burst',groups=new Map();
  q.rows.forEach(r=>{if(!groups.has(r[key]))groups.set(r[key],[]);groups.get(r[key]).push(r.pid);});
  const equal=[...groups].filter(([,pids])=>pids.length>1).sort((a,b)=>a[0]-b[0]);
  return equal.length?equal.map(([value,pids])=>`${pids.join(' → ')} มี ${key} ${N(value)}${key==='burst'?' ms':''} เท่ากัน จึงใช้ลำดับแถวเดิม`).join('; '):`ไม่มีค่า ${key} เท่ากันในชุดนี้`;
 }
 function generatedTable(q,step){
  const focus=step===2?'p4-row':q.algorithm==='priority'?'priority-column':'burst-column';
  const mark=(kind,html)=>step===undefined?html:`<strong data-homework-source="${kind}">${html} ①</strong>`;
  return `<figure class="paging-source source-cpu-generated" data-source-random="true"><table><caption>โจทย์สุ่ม · ตารางปัจจุบัน · หน่วยเวลา ms</caption><thead><tr><th scope="col">Process</th><th scope="col">${focus==='burst-column'?mark(focus,'Burst (ms)'):'Burst (ms)'}</th><th scope="col">${focus==='priority-column'?mark(focus,'Priority'):'Priority'}</th><th scope="col">Arrival (ms)</th></tr></thead><tbody>${q.rows.map(r=>`<tr data-pid="${r.pid}" data-burst="${r.burst}" data-priority="${r.priority}" data-arrival="0"><th scope="row">${step===2&&r.pid===q.target?mark('p4-row',r.pid):r.pid}</th><td>${N(r.burst)}</td><td>${N(r.priority)}</td><td>${step===0?mark('arrival-zero','0'):'0'}</td></tr>`).join('')}</tbody></table><figcaption class="paging-source-legend">${step===undefined?'ตัวเลขชุดใหม่สำหรับฝึกซ้ำ ไม่ใช่ตัวเลขในรูปต้นฉบับ':step===2?'① ใช้แถว P4 ในตารางสุ่มปัจจุบันเป็นเป้าหมาย':q.algorithm==='priority'?'① อ่าน Priority จากตารางสุ่มปัจจุบัน เลขน้อยได้ทำก่อน':'① อ่าน Burst จากตารางสุ่มปัจจุบัน เลือกเวลาสั้นก่อน'}</figcaption></figure>`;
 }
 function renderQuestion(value){const q=snapshot(value);return `${q.random?generatedTable(q):`<figure class="source-cpu-image"><button type="button" data-source-zoom aria-label="ขยายรูปโจทย์" aria-haspopup="dialog">${svg(q,`0 0 ${q.width} 240`)}</button><figcaption>รูปโจทย์ที่ให้มา · Burst ใช้หน่วย milliseconds (ms) · ทุก process มาถึงเวลา 0</figcaption></figure>`}<p>ใช้ <strong>${q.algorithm==='priority'?'Priority Scheduling':'Shortest Job First (SJF)'}</strong> หา <strong>Turnaround time ของ P4</strong> เป็นกี่ ms?</p><p class="paging-note">${q.algorithm==='priority'?'ใช้เลข priority น้อยก่อน':'SJF แบบ non-preemptive เลือก burst สั้นก่อน'} · ${E(ties(q))} · ทุกงานมาถึงเวลา 0 ms ตามลำดับ P1 → P2 → P3 → P4 → P5 · ไม่นับเวลาสลับงาน</p>`;}
 function source(q,step){
  if(q.random)return generatedTable(q,step);
  const x=step===2?15:q.algorithm==='priority'?183:87,y=step===2?q.p4Y:q.tableY,w=step===2?239:q.algorithm==='priority'?70:96,h=step===2?21:126;
  const table=`<figure class="paging-source">${svg(q,`0 ${q.tableY-14} 300 165`,box(step===2?'p4-row':q.algorithm==='priority'?'priority-column':'burst-column',x,y,w,h)+callout(280,step===2?y+10:y+18,x+w,y+(step===2?10:18)))}<figcaption class="paging-source-legend">① ${step===2?'แถว P4 คือเป้าหมายของคำถาม':q.algorithm==='priority'?'Priority คือเลขความสำคัญ ไม่มีหน่วยเวลา; เลขน้อยได้ทำก่อน':'Burst Time คือเวลาที่ต้องใช้ CPU หน่วย ms; เลือกค่าน้อยก่อน'}</figcaption></figure>`;
  if(step!==0)return table;
  const arrivalY=q.algorithm==='priority'?188:180;
  return `<div class="homework-source-stack">${table}<figure class="paging-source">${svg(q,`0 ${arrivalY} ${q.width} 27`,box('arrival-zero',475,arrivalY+2,57,21,'#0369a1'))}<figcaption class="paging-source-legend">ข้อความ “all at time 0” ให้ Arrival = 0 ms; ลำดับ P1–P5 ใช้ตัดสินเมื่อค่าเสมอกัน</figcaption></figure></div>`;
 }
 function gantt(result){return `<div class="gantt-flow" aria-label="Gantt chart หน่วย ms">${result.trace.map(t=>`<span class="gantt-item${t.pid==='P4'?' cpu-selected':''}"><strong>${t.pid}</strong><small>${N(t.start)} → ${N(t.end)} ms</small></span>`).join('')}</div>`;}
 function renderSolution(value,step){
  const q=snapshot(value);if(!Number.isInteger(step)||step<0||step>2)return '';
  const {result,answer}=solveQuestion(q),p=result.processes.find(p=>p.pid==='P4'),end=result.trace.findIndex(t=>t.pid==='P4'),before=result.trace.slice(0,end+1),key=q.algorithm==='priority'?'priority':'burst';
  const titles=[q.random?'อ่านตัวเลขและหน่วยจากตารางสุ่มปัจจุบัน':'อ่านตัวเลขและหน่วยจากรูป','เลือกกติกาแล้วเรียงงาน','อ่านเวลาจบของ P4 แล้วหา Turnaround'];
  let body;
  if(step===0)body=H.steps([
   ['แยก Burst ออกจาก Priority','Process หรือ PID คือชื่องาน เช่น P4; Burst คือเวลาที่งานต้องใช้ CPU ส่วน Priority เป็นเลขความสำคัญ ไม่ใช่ระยะเวลา'],
   ['อ่านข้อมูลชุดนี้ให้ครบ',q.rows.map(r=>`${r.pid}: burst ${N(r.burst)} ms, priority ${N(r.priority)}`).join('; ')+` · Burst ทุกค่าเป็น ms ตาม${q.random?'หัวตารางสุ่มปัจจุบัน':'ข้อความบรรทัดแรกในรูป'}`],
   ['เริ่มเวลาที่ 0','Arrival คือเวลามาถึง ทุกงานมาถึง 0 ms พร้อมกัน จึงเริ่มทำงานได้ทันที Turnaround คือเวลาทั้งหมดตั้งแต่มาถึงจนทำงานเสร็จ ไม่ใช่เฉพาะเวลาที่รัน CPU']
  ]);
  else if(step===1)body=H.steps([
   ['เลือกคอลัมน์ให้ตรงวิธี',`${q.algorithm==='priority'?'ใช้ Priority: เรียงเลขความสำคัญ':'ใช้ SJF แบบ non-preemptive: เรียง Burst'} ${result.trace.map(t=>q.rows.find(r=>r.pid===t.pid)[key]).join(' → ')}${key==='burst'?' ms จากสั้นไปยาว':' จากน้อยไปมาก'}`],
   ['แก้กรณีเสมอกัน',E(ties(q))],
   ['เขียนลำดับและต่อเวลา',`ลำดับคือ ${result.trace.map(t=>t.pid).join(' → ')} · เริ่มที่ 0; เวลาเริ่มของแต่ละงานมาจากเวลาจบของงานก่อนหน้า แล้วบวก Burst ของงานนั้นเพื่อหาเวลาจบ`]
  ])+gantt(result);
  else body=H.steps([
   ['รวมเวลาจนถึง P4',`นับเฉพาะงานที่ทำก่อน P4 และ P4 เอง: ${before.map(t=>`${t.pid} ใช้ ${N(t.duration)} ms`).join(' + ')}; งานหลัง P4 ไม่ทำให้เวลาจบของ P4 เปลี่ยน`],
   ['อ่าน Completion จากปลายช่วง P4',`Completion คือเวลาบนนาฬิกาที่งานเสร็จ: ${before.map(t=>N(t.duration)).join(' + ')} = ${N(p.completion)} ms; P4 เริ่ม ${N(result.trace[end].start)} ms และใช้ CPU ${N(p.burst)} ms จึงเสร็จที่ ${N(p.completion)} ms`],
   ['ลบเวลามาถึงเพื่อหา Turnaround',`Arrival ของ P4 = 0 ms จาก${q.random?'ตารางสุ่มปัจจุบัน':'รูป'} จึง Turnaround = Completion − Arrival = ${N(p.completion)} − 0 = ${N(answer)} ms ไม่ต้องลบ Burst เพราะการลบ Burst จะเป็น Waiting time`]
  ])+H.formula(`Turnaround ของ P4 = ${N(p.completion)} − 0 = ${N(answer)} ms`)+gantt(result);
  return H.wrap('source-cpu',step,source(q,step),titles[step],body);
 }
 function mount(root){
  const existing=root.querySelector('.source-cpu-practice');if(existing)return existing;
  const card=document.createElement('section');card.className='source-cpu-practice';card.hidden=true;card.setAttribute('aria-label','โจทย์ CPU จากรูปที่ให้มา');
  card.innerHTML=`<div class="source-cpu-heading"><div><h2>CPU Scheduling · โจทย์จากรูป</h2><p>เลือกข้อ ลองตอบ แล้วเปิดวิธีทำเมื่อพร้อม</p></div><span data-source-score role="status">ทำถูกแล้ว 0/2 ข้อ</span></div><div class="source-cpu-tabs" role="group" aria-label="เลือกโจทย์ CPU">${questions.map(q=>`<button type="button" class="btn" data-source-id="${q.id}" aria-pressed="false">${q.label}</button>`).join('')}</div><div data-source-question></div><form class="source-cpu-answer"><label>Turnaround ของ P4 (ms)<input class="cin" name="answer" inputmode="decimal" autocomplete="off" aria-label="Turnaround ของ P4 (ms)"></label><div class="source-cpu-actions"><button class="btn pri" type="submit">ตรวจคำตอบ</button><button class="btn" type="button" data-source-reveal aria-expanded="false" aria-controls="source-cpu-solution">ดูวิธีทำทีละขั้น</button></div><p data-source-feedback role="status" aria-live="polite"></p></form><section id="source-cpu-solution" data-source-solution hidden aria-label="วิธีทำโจทย์ CPU"><p data-source-step-label></p><div data-source-step></div><nav class="guide-controls" aria-label="ขั้นตอนเฉลย"><button type="button" class="btn" data-source-prev>ขั้นก่อนหน้า</button><button type="button" class="btn pri" data-source-next>ขั้นถัดไป</button></nav></section>`;
  root.querySelector('.hw-grid').before(card);
  const roundControls=document.createElement('div');roundControls.className='source-cpu-actions';roundControls.innerHTML='<button class="btn" type="button" data-source-random>สุ่มตัวเลขใหม่</button><button class="btn" type="button" data-source-reset>คืนค่าโจทย์ในรูป</button><span data-source-round role="status"></span>';card.querySelector('[data-source-question]').before(roundControls);
  let id=questions[0].id,index=0;const snapshots=new Map(getQuestions().map(q=>[q.id,q])),rounds=new Map(questions.map(q=>[q.id,0])),completed=new Set(),input=card.querySelector('input'),solution=card.querySelector('[data-source-solution]'),reveal=card.querySelector('[data-source-reveal]'),feedback=card.querySelector('[data-source-feedback]');
  function current(){return snapshots.get(id);}
  function score(){card.querySelector('[data-source-score]').textContent=`ทำถูกแล้ว ${completed.size}/2 ข้อ`;}
  function step(){card.querySelector('[data-source-step-label]').textContent=`ขั้นที่ ${index+1} จาก 3`;card.querySelector('[data-source-step]').innerHTML=renderSolution(current(),index);card.querySelector('[data-source-prev]').disabled=index===0;card.querySelector('[data-source-next]').disabled=index===2;}
  function select(next){get(next);id=next;index=0;input.value='';input.removeAttribute('aria-invalid');feedback.textContent='';delete feedback.dataset.correct;solution.hidden=true;card.querySelector('[data-source-step]').replaceChildren();card.querySelector('[data-source-step-label]').textContent='';reveal.setAttribute('aria-expanded','false');reveal.textContent='ดูวิธีทำทีละขั้น';card.querySelector('[data-source-question]').innerHTML=renderQuestion(current());card.dataset.sourceSnapshot=JSON.stringify(current());card.querySelector('[data-source-round]').textContent=current().random?`โจทย์สุ่ม · รอบที่ ${rounds.get(id)}`:'โจทย์ต้นฉบับจากรูป';card.querySelectorAll('[data-source-id]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sourceId===id)));}
  card.querySelector('[data-source-random]').onclick=()=>{
   const previous=JSON.stringify(current().rows);let next;
   // A bounded retry also handles a constant RNG without leaving the user on the old input.
   for(let attempt=0;attempt<4;attempt++){next=generateQuestion(id);if(JSON.stringify(next.rows)!==previous)break;}
   if(JSON.stringify(next.rows)===previous)next=freeze({...next,rows:next.rows.map((r,i)=>({...r,burst:i===0?r.burst%10+1:r.burst}))});
   snapshots.set(id,next);rounds.set(id,rounds.get(id)+1);completed.delete(id);score();select(id);
  };
  card.querySelector('[data-source-reset]').onclick=()=>{snapshots.set(id,original(id));completed.delete(id);score();select(id);};
  card.querySelectorAll('[data-source-id]').forEach(b=>b.onclick=()=>select(b.dataset.sourceId));
  card.querySelector('form').onsubmit=event=>{event.preventDefault();const checked=checkAnswer(current(),input.value);feedback.dataset.correct=String(checked.correct);input.setAttribute('aria-invalid',String(!checked.correct));if(checked.correct){completed.add(id);feedback.textContent=`ถูกต้อง! Turnaround ของ P4 = ${solveQuestion(current()).answer} ms`;score();}else feedback.textContent=checked.valid?'ยังไม่ถูก ลองเรียงงานตามกติกา แล้วรวมเวลาจนถึง P4 อีกครั้ง':'กรอกคำตอบเป็นตัวเลข เช่น จำนวนมิลลิวินาที';};
  input.oninput=()=>{input.removeAttribute('aria-invalid');feedback.textContent='';delete feedback.dataset.correct;};
  reveal.onclick=()=>{solution.hidden=!solution.hidden;reveal.setAttribute('aria-expanded',String(!solution.hidden));reveal.textContent=solution.hidden?'ดูวิธีทำทีละขั้น':'ซ่อนวิธีทำ';if(!solution.hidden)step();};
  card.querySelector('[data-source-prev]').onclick=()=>{index=Math.max(0,index-1);step();};card.querySelector('[data-source-next]').onclick=()=>{index=Math.min(2,index+1);step();};
  card.addEventListener('click',event=>{const trigger=event.target.closest('[data-source-zoom]');if(!trigger)return;const dialog=document.createElement('dialog');dialog.className='paging-dialog';dialog.setAttribute('aria-label','รูปโจทย์ CPU');const close=document.createElement('button');close.type='button';close.className='btn';close.textContent='ปิดภาพขยาย';const canvas=document.createElement('div');canvas.className='paging-enlarged-canvas';canvas.append(trigger.querySelector('svg').cloneNode(true));dialog.append(close,canvas);document.body.append(dialog);close.onclick=()=>dialog.close();dialog.addEventListener('close',()=>{dialog.remove();if(trigger.isConnected)trigger.focus({preventScroll:true});});dialog.showModal();close.focus();});
  select(id);return card;
 }
 return {getQuestions,generateQuestion,solveQuestion,checkAnswer,renderQuestion,renderSolution,mount};
});
