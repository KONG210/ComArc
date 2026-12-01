(function(host,factory){
  const node=typeof module==='object'&&module.exports;
  const api=factory(node?require('./calculator-tutor.js'):host.ComArcTutor,node?require('./source-cpu-practice.js'):host.ComArcSourceCPU,node?require('./source-paging-practice.js'):host.ComArcSourcePaging);
  if(typeof module==='object'&&module.exports)module.exports=api;else host.ComArcPractice=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(T,SourceCPU,SourcePaging){
  'use strict';
  const E=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const names={fcfs:'FCFS',sjf:'SJF',priority:'Priority',rr:'Round Robin',fifo:'FIFO',lru:'LRU',second:'Second Chance',nru:'NRU',sstf:'Shortest Seek First',elevator:'Elevator / LOOK'};
  const kinds=['cpu','address','replacement','fat','disk','free'];
  function generateProblem(kind,rng=Math.random,options={}){
    if(!kinds.includes(kind))throw Error('ไม่รู้จักประเภทโจทย์');
    const roll=()=>{const v=rng();if(!Number.isFinite(v)||v<0||v>=1)throw Error('ค่าสุ่มต้องอยู่ระหว่าง 0 ถึงน้อยกว่า 1');return v};
    const integer=(a,b)=>a+Math.floor(roll()*(b-a+1));
    const pick=a=>a[integer(0,a.length-1)];
    const algorithm=allowed=>options.algorithm&&options.algorithm!=='random'?(allowed.includes(options.algorithm)?options.algorithm:(()=>{throw Error('Algorithm ไม่ตรงกับประเภทโจทย์')})()):pick(allowed);
    let inputs,prompt,assumptions,title;
    if(kind==='cpu'){
      const count=integer(3,5),rows=Array.from({length:count},(_,i)=>({pid:'P'+(i+1),burst:integer(1,10),priority:integer(1,5)}));
      inputs={rows,algorithm:algorithm(['fcfs','sjf','priority','rr']),quantum:integer(1,3)};title='CPU Scheduling';
      prompt=`ใช้ ${names[inputs.algorithm]}${inputs.algorithm==='rr'?` โดย quantum = ${inputs.quantum} วินาที`:''} จัดลำดับ process ในตาราง วาด Gantt chart หา completion, turnaround และ waiting ของแต่ละ process แล้วหาค่าเฉลี่ย turnaround และ waiting`;
      assumptions='ทุก process มาถึงเวลา 0, ไม่มี I/O, ไม่นับ context switch; Priority เลขน้อยสำคัญกว่า และกรณีเสมอใช้ลำดับแถวเดิม; SJF/Priority เป็น non-preemptive';
    }
    if(kind==='address'){
      inputs={virtual:integer(0,15)*4096+integer(0,4095)};title='Paging · Address Translation';
      prompt=`กำหนด virtual address = ${inputs.virtual.toLocaleString('en-US')} bytes จงหา page number และ offset จากนั้นใช้ page table ที่ให้ ตรวจว่าเกิด page fault หรือไม่ หากไม่เกิดให้หา physical address พร้อมแสดงวิธีทำ`;
      assumptions='Virtual memory 64 KB, physical memory 32 KB, page size 4 KB; ใช้ฐาน 2 (1 KB = 1,024 bytes) และ page table ที่ให้ในข้อนี้';
    }
    if(kind==='replacement'){
      const shift=integer(0,2),refs=[shift,shift+1,shift+2,shift,shift+3,...Array.from({length:integer(3,6)},()=>integer(0,5))];
      inputs={refs,frames:3,algorithm:algorithm(['fifo','lru','second','nru'])};title='Paging · Page Replacement';
      prompt=`ใช้ ${names[inputs.algorithm]} กับ 3 frames ไล่ references ตามลำดับที่ให้ วาดสถานะ F0–F2 หลังอ้างอิงแต่ละครั้ง ระบุ hit/fault และเหตุผลที่เลือก victim แล้วนับ page faults, hits และ fault rate`;
      assumptions='เริ่ม RAM ว่าง; เติม frame หมายเลขต่ำสุดก่อน; ทุก reference เป็น read; FIFO/Second Chance เริ่มคิวว่าง'+(inputs.algorithm==='nru'?'; NRU ให้ M=0 ทุกหน้า, reset R ก่อน reference ลำดับ 5, 9, … และเมื่อ class เสมอเลือก frame หมายเลขต่ำสุด':'');
    }
    if(kind==='fat'){
      inputs={diskGB:pick([16,32,64,128,256]),blockKB:pick([1,2,4,8]),direct:integer(6,12)};title='FAT / inode';
      prompt=`Disk ขนาด ${inputs.diskGB} GB ใช้ block ขนาด ${inputs.blockKB} KB จงหา (1) จำนวน disk blocks (2) ขนาด FAT เป็น bytes และ MiB (3) จำนวน pointers ใน single indirect block และ (4) ขนาดไฟล์สูงสุดของ inode ที่มี ${inputs.direct} direct pointers กับ 1 single indirect pointer`;
      assumptions='ใช้ฐาน 2: GB = 2³⁰ bytes, KB = 2¹⁰ bytes; FAT entry และ pointer ขนาด 32 bits; ไม่มี double/triple indirect; ถามขีดจำกัดจากโครงสร้าง pointer โดยไม่จำกัดด้วยพื้นที่ว่างจริง';
    }
    if(kind==='disk'){
      inputs={requests:Array.from({length:integer(5,8)},()=>integer(0,99)),start:integer(5,94),algorithm:algorithm(['fcfs','sstf','elevator']),direction:pick(['up','down'])};title='Disk Scheduling';
      prompt=`หัวอ่านเริ่มที่ cylinder ${inputs.start} ใช้ ${names[inputs.algorithm]}${inputs.algorithm==='elevator'?` เริ่มเคลื่อน${inputs.direction==='up'?'ขึ้น':'ลง'}`:''} ให้บริการคำขอตามข้อมูลด้านล่าง เขียนเส้นทางที่หัวอ่านผ่านและหา arm movement รวม พร้อมแสดงระยะของทุกช่วง`;
      assumptions='ทุก request มีให้เลือกตั้งแต่ต้น; SSTF ถ้าระยะเท่ากันเลือกตามลำดับที่ให้'+(inputs.algorithm==='elevator'?'; ใช้ LOOK คือกลับทิศที่ request สุดท้าย ไม่ไปสุดขอบ disk':'');
    }
    if(kind==='free'){
      inputs={diskGB:pick([16,32,64,128,256,512]),blockKB:pick([1,2,4,8])};title='Free-space Management';
      prompt=`Disk ขนาด ${inputs.diskGB} GB ใช้ block ขนาด ${inputs.blockKB} KB จงหาจำนวน blocks ที่ metadata ของ grouped free list และ bitmap ต้องใช้ แสดงการแปลงหน่วย จำนวนรายการต่อ list block และวิธีปัดเศษทุกขั้น`;
      assumptions='ใช้ฐาน 2; block number/next pointer ใช้ 32 bits; list block จอง 1 ช่องสำหรับ next pointer; จำนวนรายการ free blocks สมมติเท่าจำนวน disk blocks ก่อนหัก metadata; bitmap ใช้หนึ่ง bit ต่อ disk block ทั้งหมด';
    }
    return {version:1,kind,title,prompt,assumptions,inputs};
  }
  function solveProblem(p){
    if(!p||!p.inputs)throw Error('โจทย์ไม่สมบูรณ์');const i=p.inputs;let result,render;
    switch(p.kind){
      case 'cpu':result=T.schedule(i.rows,i.algorithm,i.quantum);render=T.teachSchedule;break;
      case 'address':result=T.translate(i.virtual);render=T.teachTranslation;break;
      case 'replacement':result=T.replacePages(i.refs,i.algorithm);render=T.teachReplacement;break;
      case 'fat':result=T.fat(i.diskGB,i.blockKB,i.direct);render=T.teachFat;break;
      case 'disk':result=T.disk(i.requests,i.start,i.algorithm,i.direction);render=T.teachDisk;break;
      case 'free':result=T.freeSpace(i.diskGB,i.blockKB);render=T.teachFree;break;
      default:throw Error('ไม่รู้จักประเภทโจทย์');
    }
    return {result,html:render(result)};
  }
  const table=(head,rows)=>`<div class="result-table"><table><thead><tr>${head.map(x=>`<th scope="col">${E(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(x=>`<td>${E(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  function givens(p){
    const i=p.inputs;
    if(p.kind==='cpu')return table(['Process','Arrival (s)','Burst (s)','Priority'],i.rows.map(x=>[x.pid,0,x.burst,x.priority]));
    if(p.kind==='address')return `<details class="practice-page-table" open><summary>Page table ของโจทย์นี้</summary>${table(['Page','Frame','Present'],T.getPageTable().map(([frame,present],page)=>[page,present?frame:'—',present]))}<small>แถวที่ present = 0 ยังไม่มี mapping ที่ใช้แปลเป็น physical address ได้</small></details>`;
    if(p.kind==='replacement')return `<div class="practice-data"><strong>Page references</strong><div>${E(i.refs.join(' → '))}</div><small>Frame เริ่มต้น: [ — | — | — ]</small></div>`;
    if(p.kind==='disk')return `<div class="practice-data"><strong>Requests ตามลำดับที่ได้รับ</strong><div>${E(i.requests.join(', '))}</div><small>Start: ${E(i.start)} · ${E(names[i.algorithm])}${i.algorithm==='elevator'?' · ทิศ'+(i.direction==='up'?'ขึ้น':'ลง'):''}</small></div>`;
    return table(['ข้อมูล','ค่าที่กำหนด'],[['Disk size',i.diskGB+' GB'],['Block size',i.blockKB+' KB'],['ขนาด pointer / entry','32 bits'],...(p.kind==='fat'?[['Direct pointers',i.direct],['Single indirect pointers',1]]:[['ช่อง next pointer ต่อ list block',1]])]);
  }
  const hints={
    cpu:'เลือกกติกาจัดคิวก่อน แล้ววาดช่วงเวลาต่อกันจนงานทุกตัวเสร็จ อ่าน completion ครั้งสุดท้ายของแต่ละตัว ใช้ turnaround = completion − arrival และ waiting = turnaround − burst ก่อนหาค่าเฉลี่ย',
    address:'แปลง page size เป็น bytes ก่อน หา page ด้วยการหารปัดลง หา offset ด้วยเศษจากการหาร เปิด page table และเช็ก present ถ้าเป็น 1 จึงคำนวณ PA = frame × page size + offset โดยคง offset เดิม',
    replacement:'ไล่จากซ้ายไปขวา เริ่ม frame ว่าง นับ fault เมื่อไม่พบหน้าแม้ยังมีช่องว่าง จากนั้นใช้กติกาของ algorithm เลือก victim เมื่อ frame เต็ม อย่าลืมอัปเดตเวลาล่าสุด/คิว/บิต R ตามที่โจทย์กำหนด',
    fat:'หา disk blocks = disk bytes / block bytes; FAT size = disk blocks × bytes ต่อ entry; single indirect entries = floor(block bytes / pointer bytes); ขนาดไฟล์ = (direct + single indirect entries) × block bytes',
    disk:'เขียนเส้นทางตาม algorithm ก่อน SSTF ต้องเทียบจากตำแหน่งหัวอ่านที่เปลี่ยนทุกครั้ง จากนั้นบวก |ตำแหน่งถัดไป − ตำแหน่งปัจจุบัน| ทุกช่วง และระบุจุดกลับทิศของ LOOK ให้ชัด',
    free:'32 bits = 4 bytes; list entries/block = floor(block bytes / 4) − 1; จำนวน list blocks ต้องปัดขึ้น ส่วน bitmap ใช้ N bits ต้องหาร 8 เป็น bytes แล้วหาร block size และปัดขึ้นอีกครั้ง'
  };
  function mount(root){
    const panels=[...root.querySelectorAll('.hw-grid>.panel')];if(!panels.length)return;
    const storageKey='comarc-practice-v1';
    const read=key=>{try{return JSON.parse(localStorage.getItem(key))}catch{return null}};
    const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}};
    const modeBar=document.createElement('div');modeBar.className='practice-modebar';
    modeBar.innerHTML='<div class="practice-mode-switch" role="group" aria-label="โหมดเครื่องคิดเลข"><button type="button" data-mode="learn" aria-pressed="true">เรียนและคำนวณ</button><button type="button" data-mode="practice" aria-pressed="false">สุ่มโจทย์ฝึก</button></div><p>อ่านโจทย์ → ลองเขียนตอบ → กดดูเฉลยและวิธีทำ</p>';
    root.querySelector('.calc-switch').before(modeBar);
    const sourceCards=[{id:'cpu',label:'CPU Scheduling',card:SourceCPU?.mount?.(root)},{id:'paging',label:'Paging',card:SourcePaging?.mount?.(root)}].filter(entry=>entry.card);
    let sourceCard=null;
    const requestedExercise=new URLSearchParams(location.search).get('exercise');
    if(sourceCards.length){
      sourceCard=document.createElement('div');sourceCard.className='source-exercise-library';sourceCard.hidden=true;
      const categories=document.createElement('nav');categories.className='source-library-tabs';categories.setAttribute('aria-label','เลือกกลุ่มโจทย์จากรูป');
      const choose=id=>{const selected=sourceCards.some(entry=>entry.id===id)?id:sourceCards[0].id;sourceCards.forEach(entry=>{entry.card.hidden=entry.id!==selected;categories.querySelector(`[data-source-category="${entry.id}"]`).setAttribute('aria-pressed',String(entry.id===selected));});write(storageKey+'-source-category',selected);};
      sourceCards.forEach(entry=>{const button=document.createElement('button');button.type='button';button.dataset.sourceCategory=entry.id;button.textContent=entry.label;button.onclick=()=>choose(entry.id);categories.append(button);});
      sourceCard.append(categories,...sourceCards.map(entry=>entry.card));root.querySelector('.hw-grid').before(sourceCard);
      choose(requestedExercise==='source-paging'?'paging':requestedExercise==='source-cpu'?'cpu':read(storageKey+'-source-category'));
      const button=document.createElement('button');button.type='button';button.dataset.mode='source';button.setAttribute('aria-pressed','false');button.textContent='โจทย์จากรูป';modeBar.querySelector('.practice-mode-switch').append(button);
    }
    const records=[],kindsByPanel=['cpu','address','fat','disk','free'];let practice=false;
    const allOptions=algs=>'<option value="random">สุ่ม algorithm</option>'+algs.map(x=>`<option value="${x}">${E(names[x])}</option>`).join('');
    panels.forEach((panel,index)=>{
      const card=document.createElement('section');card.className='practice-card';card.setAttribute('aria-label','โจทย์สุ่มสำหรับฝึกเขียนตอบ');
      const selectors=index===0?`<label>Algorithm<select data-choice="algorithm">${allOptions(['fcfs','sjf','priority','rr'])}</select></label>`:index===1?`<label>ประเภทโจทย์<select data-choice="kind"><option value="address">แปล Address</option><option value="replacement">Page Replacement</option></select></label><label data-replacement-options hidden>Algorithm<select data-choice="algorithm">${allOptions(['fifo','lru','second','nru'])}</select></label>`:index===3?`<label>Algorithm<select data-choice="algorithm">${allOptions(['fcfs','sstf','elevator'])}</select></label>`:'';
      card.innerHTML=`<div class="practice-toolbar">${selectors}<button type="button" class="btn" data-new>↻ สุ่มโจทย์ใหม่</button></div><div class="practice-question" aria-live="polite"></div><div class="practice-answer"><label class="practice-answer-label">คำตอบและวิธีทำของคุณ<textarea class="practice-writing" rows="6" placeholder="เขียนสูตร แทนค่า แสดงวิธีทำ และสรุปพร้อมหน่วย"></textarea></label><small data-save-status>บันทึกโจทย์และร่างคำตอบในเครื่องนี้อัตโนมัติ</small><div class="practice-actions"><button type="button" class="btn pri" data-reveal aria-expanded="false">เปิดบทเรียนทีละหน้า</button><span data-state>ยังไม่เปิดบทเรียน</span></div></div><section class="practice-solution" hidden aria-label="เฉลยและวิธีทำโจทย์สุ่ม"></section>`;
      panel.querySelector('.calc-card-head').after(card);
      const saved=read(storageKey+'-'+index),record={card,index,problem:null,draft:'',serial:0,revealed:false};records.push(record);
      const kindSelect=card.querySelector('[data-choice="kind"]'),algorithmSelect=card.querySelector('[data-choice="algorithm"]');
      const draft=card.querySelector('.practice-writing'),solution=card.querySelector('.practice-solution'),reveal=card.querySelector('[data-reveal]'),question=card.querySelector('.practice-question');
      reveal.setAttribute('aria-controls','practice-solution-'+index);solution.id='practice-solution-'+index;draft.setAttribute('aria-label','ร่างคำตอบโจทย์สุ่ม '+['CPU Scheduling','Paging','FAT และ inode','Disk Scheduling','Free Space'][index]);
      const persist=()=>write(storageKey+'-'+index,{problem:record.problem,draft:record.draft,serial:record.serial});
      function paint(){
        record.revealed=false;solution.hidden=true;solution.replaceChildren();reveal.textContent='เปิดบทเรียนทีละหน้า';reveal.setAttribute('aria-expanded','false');card.querySelector('[data-state]').textContent='ยังไม่เปิดบทเรียน';
        question.innerHTML=`<div class="practice-eyebrow">โจทย์ฝึกที่สุ่มใหม่ · ข้อ ${record.serial}</div><h3>${E(record.problem.title)}</h3><p class="practice-prompt">${E(record.problem.prompt)}</p>${givens(record.problem)}<p class="tutor-assumption"><strong>เงื่อนไขของข้อนี้</strong>${E(record.problem.assumptions)}</p><details class="practice-hint"><summary>ขอคำใบ้ · ยังไม่เปิดคำตอบ</summary><p>${E(hints[record.problem.kind])}</p></details>`;
        draft.value=record.draft;
      }
      function fresh(){
        const kind=kindSelect?.value||kindsByPanel[index],opts={algorithm:kind==='address'?'random':algorithmSelect?.value||'random'};let p;
        for(let attempt=0;attempt<10;attempt++){p=generateProblem(kind,Math.random,opts);if(JSON.stringify(p.inputs)!==JSON.stringify(record.problem?.inputs))break;}
        record.problem=p;record.draft='';record.serial++;paint();persist();card.querySelector('[data-save-status]').textContent='โจทย์ใหม่ · ลองเขียนคำตอบก่อนเปิดเฉลย';
      }
      record.ensure=()=>{if(!record.problem)fresh()};
      // Restore only data that belongs to this panel; never restore rendered answer HTML.
      if(saved?.problem?.version===1&&[kindsByPanel[index],...(index===1?['replacement']:[])].includes(saved.problem.kind)&&saved.problem.inputs&&typeof saved.problem.prompt==='string'){
        try{record.problem=saved.problem;record.draft=String(saved.draft||'');record.serial=Number.isSafeInteger(saved.serial)&&saved.serial>0?saved.serial:1;if(kindSelect)kindSelect.value=record.problem.kind;if(algorithmSelect)algorithmSelect.value=record.problem.inputs.algorithm||'random';paint()}catch{record.problem=null}
      }
      if(kindSelect){const update=()=>card.querySelector('[data-replacement-options]').hidden=kindSelect.value!=='replacement';kindSelect.onchange=()=>{update();fresh()};update()}
      if(algorithmSelect)algorithmSelect.onchange=fresh;
      card.querySelector('[data-new]').onclick=fresh;
      draft.oninput=()=>{record.draft=draft.value;card.querySelector('[data-save-status]').textContent=persist()?'บันทึกร่างคำตอบและโจทย์ในเครื่องนี้แล้ว':'บันทึกไม่สำเร็จ กรุณาคัดลอกคำตอบเก็บไว้'};
      reveal.onclick=()=>{
        if(!record.problem)return;
        if(!record.revealed){
          try{
            solution.innerHTML=solveProblem(record.problem).html;
            const exam=solution.querySelector('.tutor-exam');
            if(exam){exam.querySelector('.tutor-draft')?.remove();exam.querySelector('.tutor-save')?.remove();exam.querySelector('h3').textContent='ตัวอย่างการเรียบเรียงคำตอบ';exam.querySelector('p').textContent='เทียบวิธีทำข้างบนกับร่างของคุณ แล้วเปิดตัวอย่างเพื่อทบทวนการเขียนตอบ';}
            record.revealed=true;
          }catch(error){solution.innerHTML=`<p role="alert" class="tutor-error">${E(error.message)} กรุณาสุ่มโจทย์ใหม่</p>`;}
        }
        solution.hidden=!solution.hidden;reveal.setAttribute('aria-expanded',String(!solution.hidden));reveal.textContent=solution.hidden?'เปิดบทเรียนอีกครั้ง':'ซ่อนบทเรียน';card.querySelector('[data-state]').textContent=record.revealed?'เปิดบทเรียนแล้ว · ลองตอบทีละขั้น':'ยังไม่เปิดบทเรียน';
        if(!solution.hidden)T.startLesson(solution);
      };
    });
    function setMode(value){
      if(value==='source'&&!sourceCard)value='learn';
      practice=value==='practice';root.classList.toggle('random-practice',practice);root.classList.toggle('source-practice',value==='source');if(sourceCard)sourceCard.hidden=value!=='source';modeBar.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===value)));
      modeBar.querySelector('p').textContent=practice?'โจทย์และร่างจะอยู่ต่อเมื่อเปลี่ยนหัวข้อหรือรีเฟรช · สุ่มข้อใหม่เพื่อล้างร่างของข้อนั้น':'กรอกค่าของคุณเอง แล้วดูคำอธิบายพร้อมวิธีทำ';
      if(practice)records.forEach((r,i)=>{if(!panels[i].hidden)r.ensure()});write(storageKey+'-mode',value);
    }
    modeBar.querySelectorAll('button').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));
    root.querySelectorAll('.calc-switch button').forEach(button=>button.addEventListener('click',()=>{if(practice)records[Number(button.dataset.calc)]?.ensure()}));
    const savedMode=read(storageKey+'-mode');
    setMode(['source-cpu','source-paging'].includes(requestedExercise)?'source':['practice','source'].includes(savedMode)?savedMode:'learn');
  }
  return {generateProblem,solveProblem,mount};
});

