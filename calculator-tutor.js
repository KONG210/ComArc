(function (host, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else host.ComArcTutor = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const KB = 1024, GB = 2 ** 30;
  const pageTable = [[2,1],[1,1],[6,1],[0,1],[4,1],[3,1],[0,0],[0,0],[0,0],[5,1],[0,0],[7,1],[0,0],[0,0],[0,0],[0,0]];
  const E = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const N = value => Number(value).toLocaleString('en-US', {maximumFractionDigits:12});
  const fixed = value => Number(value).toFixed(2);
  const number = (value, name, {min=0, integer=false}={}) => {
    if (value === '' || value === null || value === undefined || !Number.isFinite(Number(value)) || Number(value)<min || (integer&&!Number.isSafeInteger(Number(value)))) throw Error(`ตรวจ ${name}: ต้องเป็น${integer?'จำนวนเต็ม':'ตัวเลข'}${min>0?'บวก':'ไม่ติดลบ'}ที่อยู่ในช่วงคำนวณได้`);
    return Number(value);
  };
  function schedule(input, algorithm='fcfs', quantum=1) {
    if (!['fcfs','sjf','priority','rr'].includes(algorithm)) throw Error('เลือก scheduling algorithm');
    if (!Array.isArray(input)||!input.length||input.length>100) throw Error('ใส่ process 1–100 แถว');
    const rows=input.map((x,i)=>({pid:String(x.pid||'').trim(),burst:number(x.burst,'burst',{min:Number.MIN_VALUE}),priority:number(x.priority,'priority',{integer:true}),arrival:0,index:i}));
    if(rows.some(x=>!x.pid)||new Set(rows.map(x=>x.pid)).size!==rows.length) throw Error('PID ต้องไม่ว่างและไม่ซ้ำกัน');
    if(algorithm==='rr') quantum=number(quantum,'quantum',{min:1,integer:true});
    if(algorithm==='rr'&&rows.reduce((s,x)=>s+Math.ceil(x.burst/quantum),0)>3000) throw Error('มีช่วงเวลามากเกินไป กรุณาเพิ่ม quantum หรือลด burst');
    const queue=rows.map(x=>({...x,remaining:x.burst}));
    if(algorithm==='sjf')queue.sort((a,b)=>a.burst-b.burst||a.index-b.index);
    if(algorithm==='priority')queue.sort((a,b)=>a.priority-b.priority||a.index-b.index);
    const trace=[],finish=new Map();let time=0;
    while(queue.length){
      const before=queue.map(x=>x.pid),p=queue.shift(),duration=algorithm==='rr'?Math.min(quantum,p.remaining):p.remaining;
      const start=time,remainingBefore=p.remaining;time+=duration;p.remaining=Math.max(0,p.remaining-duration);
      if(algorithm==='rr'&&p.remaining>0)queue.push(p);else finish.set(p.pid,time);
      trace.push({pid:p.pid,start,end:time,duration,remainingBefore,remaining:p.remaining,queueBefore:before,queueAfter:queue.map(x=>x.pid)});
    }
    if(!Number.isFinite(time))throw Error('ผลรวม burst มากเกินไป');
    const processes=rows.map(x=>({...x,completion:finish.get(x.pid),turnaround:finish.get(x.pid)-x.arrival,waiting:finish.get(x.pid)-x.arrival-x.burst}));
    return {algorithm,quantum,trace,processes,averageTurnaround:processes.reduce((s,x)=>s+x.turnaround,0)/rows.length,averageWaiting:processes.reduce((s,x)=>s+x.waiting,0)/rows.length};
  }
  function translate(value){
    const virtual=number(value,'virtual address',{integer:true});if(virtual>=65536)throw Error('Virtual address ต้องอยู่ในช่วง 0–65,535 bytes');
    const page=Math.floor(virtual/4096),offset=virtual%4096,[frame,present]=pageTable[page];
    return {virtual,page,offset,frame:present?frame:null,present,fault:!present,physical:present?frame*4096+offset:null};
  }
  function replacePages(refs,algorithm='fifo'){
    if(!Array.isArray(refs)||!refs.length||refs.length>200)throw Error('ใส่ page references 1–200 ค่า');
    refs=refs.map(v=>number(v,'page reference',{integer:true}));
    if(!['fifo','lru','second','nru'].includes(algorithm))throw Error('เลือก page replacement algorithm');
    const frames=[null,null,null],age=[-1,-1,-1],R=[0,0,0],queue=[],trace=[];let faults=0;
    refs.forEach((page,t)=>{
      const before=[...frames],rBefore=[...R],queueBefore=queue.map(i=>frames[i]);
      const reset=algorithm==='nru'&&t>0&&t%4===0;if(reset)R.fill(0);
      const classes=frames.map((p,i)=>p===null?null:2*R[i]);
      let index=frames.indexOf(page),hit=index>=0,victim=null,reason='',scanned=[];
      if(hit)reason=`พบ page ${page} ใน F${index} อยู่แล้ว จึงเป็น hit ไม่เพิ่ม fault${algorithm==='lru'?' และอัปเดตให้เป็นหน้าที่เพิ่งใช้ล่าสุด':''}${algorithm==='fifo'?' โดยไม่เลื่อนลำดับ FIFO':''}`;
      else{
        faults++;index=frames.indexOf(null);
        if(index>=0)reason=`ยังมีช่องว่าง F${index} จึงโหลด page ${page} ลงช่องนี้ นับเป็น fault แม้ยังไม่ต้องไล่หน้าใดออก`;
        else{
          if(algorithm==='fifo'){index=queue.shift();reason=`page ${frames[index]} เข้ามาก่อนและอยู่หน้าคิว FIFO จึงถูกแทนที่`}
          if(algorithm==='lru'){index=age.indexOf(Math.min(...age));reason=`page ${frames[index]} ถูกอ้างอิงครั้งล่าสุดที่ลำดับ ${age[index]+1} ซึ่งเก่าที่สุด จึงถูกแทนที่`}
          if(algorithm==='second'){
            while(R[queue[0]]===1){const i=queue.shift();scanned.push(`F${i}: page ${frames[i]}, R=1 → ล้างเป็น 0 แล้วย้ายท้ายคิว`);R[i]=0;queue.push(i)}
            index=queue.shift();scanned.push(`F${index}: page ${frames[index]}, R=0 → เลือกแทนที่`);reason=scanned.join('; ');
          }
          if(algorithm==='nru'){const lowest=Math.min(...classes);index=classes.indexOf(lowest);reason=`class ของ F0–F2 คือ [${classes.join(', ')}] เลือก class ต่ำสุด ${lowest}; ถ้าเสมอ ใช้หมายเลข frame ต่ำสุด จึงเลือก F${index}`}
          victim=frames[index];
        }
        frames[index]=page;
        if(algorithm==='fifo'||algorithm==='second')queue.push(index);
      }
      age[index]=t;R[index]=1;
      trace.push({step:t+1,page,hit,index,victim,before,after:[...frames],rBefore,rAfter:[...R],reset,classes,reason,scanned,queueBefore,queueAfter:queue.map(i=>frames[i]),faults});
    });
    return {algorithm,refs,trace,faults,hits:refs.length-faults,rate:faults/refs.length};
  }
  function geometry(diskGB,blockKB){
    const diskBytes=number(diskGB,'disk size',{min:Number.MIN_VALUE})*GB,blockBytes=number(blockKB,'block size',{min:Number.MIN_VALUE})*KB,blocks=diskBytes/blockBytes;
    if(!Number.isSafeInteger(diskBytes)||!Number.isSafeInteger(blockBytes)||!Number.isSafeInteger(blocks)||blocks<1)throw Error('ใช้ขนาด disk/block ที่แปลงเป็น bytes และจำนวน blocks เต็มได้ โดยไม่เกินขอบเขตจำนวนเต็ม');
    return {diskGB:Number(diskGB),blockKB:Number(blockKB),diskBytes,blockBytes,blocks};
  }
  function fat(diskGB,blockKB,direct){
    const g=geometry(diskGB,blockKB);direct=number(direct,'direct blocks',{integer:true});
    if(g.blocks>2**32)throw Error('จำนวน disk blocks เกินช่วงหมายเลขที่ 32-bit pointer รองรับ');
    const entries=Math.floor(g.blockBytes/4),fatBytes=g.blocks*4,dataBlocks=direct+entries,maxFileBytes=dataBlocks*g.blockBytes;
    if(entries<1||![fatBytes,dataBlocks,maxFileBytes].every(Number.isSafeInteger))throw Error('ขนาด block เล็กเกินไปหรือผลลัพธ์เกินขอบเขตจำนวนเต็ม');
    return {...g,direct,entries,fatBytes,dataBlocks,maxFileBytes};
  }
  function disk(requests,start,algorithm='fcfs',direction='up'){
    if(!Array.isArray(requests)||!requests.length||requests.length>200)throw Error('ใส่ requests 1–200 ค่า');
    requests=requests.map(v=>number(v,'request',{integer:true}));start=number(start,'start',{integer:true});
    if(!['fcfs','sstf','elevator'].includes(algorithm)||!['up','down'].includes(direction))throw Error('เลือก disk algorithm และ direction');
    let pending=requests.map((value,index)=>({value,index})),current=start,trace=[],order=[];
    if(algorithm==='elevator'){
      const first=p=>direction==='up'?p.value>=start:p.value<=start;
      pending=[...pending.filter(first).sort((a,b)=>(direction==='up'?a.value-b.value:b.value-a.value)||a.index-b.index),...pending.filter(p=>!first(p)).sort((a,b)=>(direction==='up'?b.value-a.value:a.value-b.value)||a.index-b.index)];
    }
    while(pending.length){
      const candidates=pending.map(p=>({value:p.value,distance:Math.abs(p.value-current)}));
      if(algorithm==='sstf')pending.sort((a,b)=>Math.abs(a.value-current)-Math.abs(b.value-current)||a.index-b.index);
      const next=pending.shift().value,distance=Math.abs(next-current);
      const reason=algorithm==='fcfs'?'รับคำขอตามลำดับที่กรอก':algorithm==='sstf'?`เทียบระยะจาก ${current}: ${candidates.map(p=>`${p.value} ห่าง ${p.distance}`).join(', ')} → เลือกระยะต่ำสุด (เสมอใช้ลำดับเดิม)`:`ให้บริการตามทิศ ${direction==='up'?'ขึ้น':'ลง'} ก่อน แล้วกลับทิศที่คำขอสุดท้ายแบบ LOOK`;
      trace.push({from:current,to:next,distance,reason});order.push(next);current=next;
    }
    const total=trace.reduce((s,x)=>s+x.distance,0);if(!Number.isSafeInteger(total))throw Error('ระยะทางรวมมากเกินไป');
    return {start,algorithm,direction,variant:algorithm==='elevator'?'LOOK':null,order,trace,total};
  }
  function freeSpace(diskGB,blockKB){
    const g=geometry(diskGB,blockKB),slots=Math.floor(g.blockBytes/4),entriesPerBlock=slots-1;
    if(g.blocks>2**32)throw Error('จำนวน disk blocks เกินช่วงหมายเลขที่ 32-bit pointer รองรับ');
    if(entriesPerBlock<1)throw Error('block ต้องมีที่อย่างน้อยสำหรับ 1 รายการ และ 1 next pointer');
    const bitmapBytes=Math.ceil(g.blocks/8),listBlocks=Math.ceil(g.blocks/entriesPerBlock),bitmapBlocks=Math.ceil(bitmapBytes/g.blockBytes);
    return {...g,slots,entriesPerBlock,listBlocks,bitmapBits:g.blocks,bitmapBytes,bitmapBlocks};
  }

  const formula = text => `<div class="tutor-formula">${E(text)}</div>`;
  const table = (headers,rows) => `<div class="result-table tutor-table"><table><thead><tr>${headers.map(x=>`<th scope="col">${E(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const steps = items => `<ol class="tutor-steps">${items.map(([title,body])=>`<li><strong>${title}</strong><div>${body}</div></li>`).join('')}</ol>`;
  const metric = (label,value,unit='') => `<div class="calc-metric"><small>${E(label)}</small><strong>${E(value)}<span>${E(unit)}</span></strong></div>`;
  function answer(text,check){
    return `<section class="tutor-exam"><h3>ลองเรียบเรียงคำตอบข้อสอบ</h3><p>เขียนเป็นข้อ ๆ จากสูตร → แทนค่า → สรุปพร้อมหน่วย แล้วค่อยเปิดตัวอย่างเพื่อตรวจทาน</p><textarea class="tutor-draft" rows="4" aria-label="ฝึกเขียนคำตอบจากผลคำนวณ" placeholder="ลองเขียนอธิบายวิธีทำด้วยคำของคุณก่อนเปิดตัวอย่าง"></textarea><small class="tutor-save">ร่างคำตอบบันทึกในเบราว์เซอร์เครื่องนี้</small><details class="tutor-model"><summary>ดูตัวอย่างคำตอบจากค่าที่คำนวณ</summary><p>${E(text)}</p></details><p class="tutor-check"><strong>เช็กก่อนส่ง:</strong> ${E(check)}</p></section>`;
  }
  const assumption = text => `<p class="tutor-assumption"><strong>เงื่อนไขที่ใช้</strong> ${E(text)}</p>`;
  const section = (title,body) => `<section class="tutor-section"><h3>${title}</h3>${body}</section>`;
  function fullSchedule(r){
    const rules={fcfs:'FCFS: ใช้ลำดับแถวที่กรอก ใครมาก่อนได้ CPU ก่อนและรันจนเสร็จ',sjf:'SJF แบบ non-preemptive: เรียง burst จากน้อยไปมาก ถ้าเท่ากันใช้ลำดับแถวเดิม',priority:'Priority แบบ non-preemptive: เลข priority น้อยสำคัญกว่า ถ้าเท่ากันใช้ลำดับแถวเดิม',rr:`Round Robin: เริ่มคิวตามลำดับแถว ให้แต่ละตัวรันไม่เกิน quantum = ${r.quantum} s ถ้าเหลืองานให้นำไปท้ายคิว`};
    const p=r.processes,first=p[0];
    const timeline=`<div class="gantt-flow">${r.trace.map(t=>`<span class="gantt-item">${E(t.pid)}<small>${N(t.start)}–${N(t.end)}</small></span>`).join('')}</div>`;
    const traceRows=r.trace.map((t,i)=>[i+1,`${E(t.queueBefore.join(' → '))}`,`${E(t.pid)}: ${N(t.start)}–${N(t.end)}`,r.algorithm==='rr'?`min(${N(r.quantum)}, ${N(t.remainingBefore)}) = ${N(t.duration)}; เหลือ ${N(t.remaining)}${t.remaining?' → กลับท้ายคิว':' → เสร็จ'}`:`รันครบ burst ${N(t.duration)} s → เสร็จที่ ${N(t.end)}`]);
    const processRows=p.map(x=>[E(x.pid),N(x.burst),`${N(x.completion)} − 0 = ${N(x.turnaround)}`,`${N(x.turnaround)} − ${N(x.burst)} = ${N(x.waiting)}`]);
    const sumT=p.reduce((s,x)=>s+x.turnaround,0),sumW=p.reduce((s,x)=>s+x.waiting,0);
    return `<div class="calc-metrics">${metric('Average turnaround',fixed(r.averageTurnaround),'s')}${metric('Average waiting',fixed(r.averageWaiting),'s')}</div>`+assumption('Arrival time ทุกตัว = 0, ไม่มี I/O และไม่นับเวลา context switch; priority เลขน้อยสำคัญกว่า')+
      section('1. เลือกกติกาจัดคิว',`<p>${E(rules[r.algorithm])}</p><p class="tutor-note">Burst คือเวลาที่ต้องใช้ CPU ส่วน completion คือเวลา ณ ตอนที่ process นั้นทำงานเสร็จ ไม่ใช่เวลาที่เริ่มรัน</p>`)+
      section('2. วาด Gantt chart และไล่คิว',timeline+table(['รอบ','คิวก่อนเลือก','ช่วงเวลาที่รัน','เหตุผล / งานที่เหลือ'],traceRows))+
      section('3. คำนวณทีละ process',formula('Turnaround = Completion − Arrival\nWaiting = Turnaround − Burst')+table(['Process','Burst (s)','Turnaround (s)','Waiting (s)'],processRows)+`<p>ตัวอย่าง ${E(first.pid)}: เสร็จที่ ${N(first.completion)}, มาถึง 0 จึง turnaround = ${N(first.completion)} − 0 = ${N(first.turnaround)} s; หักเวลาที่ใช้ CPU ${N(first.burst)} s เหลือ waiting = ${N(first.waiting)} s</p>`)+
      section('4. รวมแล้วหารจำนวน process',formula(`Average turnaround = (${p.map(x=>N(x.turnaround)).join(' + ')}) / ${p.length}\n= ${N(sumT)} / ${p.length} = ${fixed(r.averageTurnaround)} s\nAverage waiting = (${p.map(x=>N(x.waiting)).join(' + ')}) / ${p.length}\n= ${N(sumW)} / ${p.length} = ${fixed(r.averageWaiting)} s`))+
      answer(`ใช้ ${r.algorithm.toUpperCase()} โดย ${rules[r.algorithm]} ลำดับช่วงเวลาคือ ${r.trace.map(t=>`${t.pid} (${N(t.start)}–${N(t.end)})`).join(' → ')} จากนั้นหา turnaround = completion − arrival และ waiting = turnaround − burst ของทุก process ได้ turnaround เฉลี่ย ${N(sumT)}/${p.length} = ${fixed(r.averageTurnaround)} s และ waiting เฉลี่ย ${N(sumW)}/${p.length} = ${fixed(r.averageWaiting)} s`,'บอกกติกา, มี Gantt chart, แทนค่าทุก process, ใช้ completion ครั้งสุดท้ายของ RR และใส่หน่วยวินาที');
  }
  function fullTranslation(r){
    const bitOffset=r.offset.toString(2).padStart(12,'0'),binary=r.virtual.toString(2).padStart(16,'0');
    const working=steps([
      ['แปลงหน่วยและแยก page กับ offset',`Page size = 4 KB = 4 × 1,024 = 4,096 bytes${formula(`page = floor(VA / page size) = floor(${N(r.virtual)} / 4,096) = ${r.page}\noffset = VA mod 4,096 = ${N(r.virtual)} − (${r.page} × 4,096) = ${N(r.offset)}`)}`],
      ['เปิด page table แล้วเช็ก present bit',`ดูแถว page ${r.page}: present = ${r.present}${r.fault?' → หน้าไม่อยู่ใน RAM จึงเกิด page fault ต้องให้ OS จัดการก่อน ยังแปลเป็น physical address ไม่ได้':` → อยู่ใน RAM ที่ frame ${r.frame}; page number กับ frame number เป็นคนละค่า`}`],
      [r.fault?'หยุดที่ page fault':'คง offset เดิมและหาตำแหน่งจริง',r.fault?`ไม่ใช้เลข frame ในแถวที่ present = 0 มาคำนวณ แม้ช่อง frame จะเขียนว่า 0 เพราะค่านั้นไม่ใช่ mapping ที่ใช้งานได้`:`เริ่มจากตำแหน่งต้น frame แล้วบวก offset ภายใน frame${formula(`PA = frame × page size + offset\n= ${r.frame} × 4,096 + ${N(r.offset)}\n= ${N(r.frame*4096)} + ${N(r.offset)}\n= ${N(r.physical)} bytes`)}`]
    ]);
    return `<div class="calc-metrics">${metric('Page number',r.page)}${metric(r.fault?'สถานะ':'Physical address',r.fault?'Page fault':N(r.physical),r.fault?'':'bytes')}</div>`+
      assumption('Virtual memory 64 KB, physical memory 32 KB, page size 4 KB; ใช้ page table ตัวอย่าง HW3 ที่แสดงด้านล่าง')+
      section('ทำความเข้าใจก่อนคำนวณ',`<p>Virtual address คือเลขที่อยู่ที่โปรแกรมมองเห็น แบ่งเป็น <strong>page number</strong> สำหรับเปิดตาราง กับ <strong>offset</strong> ที่บอกระยะจากต้นหน้า การย้ายจาก page ไป frame จะเปลี่ยนเฉพาะหมายเลขหน้า แต่ offset คงเดิม</p><p class="tutor-note"><strong>อ่านสัญลักษณ์:</strong> floor คือปัดลงให้ได้จำนวนเต็ม เช่น floor(1.8) = 1; mod คือเศษจากการหาร เช่น 10 mod 4 = 2; page เป็นเลขลำดับใน virtual memory ส่วน frame เป็นช่องจริงใน RAM</p>`)+section('วิธีทำทีละขั้น',working)+
      section('ตรวจซ้ำด้วยบิต',`<p>4,096 = 2¹² จึงใช้ offset 12 bits; virtual 64 KB = 2¹⁶ bytes จึงมี page number 16 − 12 = 4 bits ส่วน physical 32 KB = 2¹⁵ bytes ใช้ frame number 15 − 12 = 3 bits</p>${formula(`VA ${N(r.virtual)} = ${binary.slice(0,4)} | ${binary.slice(4)}\n          page (4 bits) | offset (12 bits)${r.fault?'':`\nPA = ${r.frame.toString(2).padStart(3,'0')} | ${bitOffset}\n     frame (3 bits) | offset เดิม`}`)}`)+
      `<details class="tutor-model"><summary>เปิด page table ที่ใช้ในตัวอย่างนี้</summary>${table(['Page','Frame','Present'],pageTable.map(([frame,present],i)=>[i,present?frame:'—',present]))}<p class="tutor-note">Page 12–15 ไม่ได้มี mapping ที่ใช้ได้ในตารางตัวอย่างนี้ จึงถือว่า present = 0</p></details>`+
      answer(`กำหนด page size = 4 × 1,024 = 4,096 bytes แยก VA ${N(r.virtual)} ได้ page = floor(${N(r.virtual)}/4,096) = ${r.page} และ offset = ${N(r.offset)} bytes จาก page table แถว ${r.page} พบ present = ${r.present} ${r.fault?'จึงเกิด page fault และยังระบุ physical address ไม่ได้จนกว่า OS จะโหลดหน้าและปรับตาราง':`และ frame = ${r.frame} ดังนั้น PA = ${r.frame} × 4,096 + ${N(r.offset)} = ${N(r.physical)} bytes`}`,'แปลง KB เป็น bytes, หา page/offset, ตรวจ present ก่อนใช้ frame, offset ต้องคงเดิม และใส่หน่วย bytes');
  }
  const replacementRules={fifo:'FIFO ดูลำดับที่หน้าเข้ามาใน RAM: ไล่หน้าที่เข้าก่อนออกก่อน การ hit ไม่เปลี่ยนลำดับคิว',lru:'LRU ไล่หน้าที่ไม่ได้ถูกใช้งานมานานที่สุดออก ต้องอัปเดตเวลาการใช้ล่าสุดทั้งตอน hit และตอนโหลดหน้าใหม่',second:'Second Chance ใช้คิว FIFO ร่วมกับ R bit: ถ้าหน้าคิวมี R=1 ให้ล้างเป็น 0 และหมุนไปท้ายคิว ตรวจต่อจนพบ R=0 จึงแทนที่',nru:'NRU เลือกหน้าจาก class (R,M) ที่ต่ำสุด: 0=(0,0), 1=(0,1), 2=(1,0), 3=(1,1); ภายใน class เดียวกันเลือกได้หลายคำตอบ เครื่องมือนี้เลือก frame หมายเลขต่ำสุด'};
  function fullReplacement(r){
    const rows=r.trace.map(t=>[t.step,t.page,t.hit?'<span class="tutor-hit">Hit</span>':'<span class="tutor-fault">Fault</span>',E(t.before.map(x=>x??'—').join(' | ')),E(t.after.map(x=>x??'—').join(' | ')),`${t.reset?'<strong>ก่อนรอบนี้ reset R ทุก frame เป็น 0</strong><br>':''}${E(t.reason)}${['nru','second'].includes(r.algorithm)?`<br><small>R หลังทำ: [${t.rAfter.join(', ')}]</small>`:''}`,t.faults]);
    return `<div class="calc-metrics">${metric('Page faults',r.faults,'ครั้ง')}${metric('Page hits',r.hits,'ครั้ง')}</div>`+
      assumption(`เริ่มจาก RAM ว่าง 3 frames (F0–F2); ใช้ช่องว่างหมายเลขต่ำสุดก่อน; ทุก reference เป็นการอ่าน${r.algorithm==='nru'?'; M=0 ทุกหน้า, reset R ก่อน references ลำดับ 5, 9, 13, …; ถ้า class เท่ากันเลือก frame ต่ำสุด':''}`)+
      section('1. รู้ก่อนว่า hit กับ fault ต่างกันอย่างไร',`<p><strong>Hit:</strong> หน้าที่ขออยู่ใน frame แล้ว ไม่เพิ่ม fault <strong>Fault:</strong> ไม่พบหน้า ต้องโหลดเข้ามา เพิ่ม fault 1 ครั้ง แม้ยังมีช่องว่าง ถ้า frame เต็มค่อยเลือก victim ตาม algorithm</p><p>${E(replacementRules[r.algorithm])}</p>${['nru','second'].includes(r.algorithm)?'<p class="tutor-note"><strong>R (Referenced)</strong> เป็น 1 เมื่อมีการอ้างอิงหน้านั้น ทั้ง hit และเมื่อโหลดเข้ามาใช้; ล้างเป็น 0 ตามกติกาที่ใช้ ส่วน <strong>M (Modified)</strong> เป็น 1 เมื่อมีการเขียนแก้ไขหน้า แบบฝึกนี้เป็นการอ่านทั้งหมดจึงให้ M = 0</p>':''}${r.algorithm==='nru'?'<p class="tutor-note">การ reset R เป็นการจำลอง clock interval เพื่อให้ฝึกได้แน่นอน ไม่ใช่กฎว่าต้อง reset ทุก 4 ครั้งในทุกข้อสอบ หากโจทย์ระบุช่วงเวลา/การเขียน/ค่า R,M เริ่มต้นต่างไป ผลอาจเปลี่ยน</p>':''}`)+
      section('2. ไล่ references จากซ้ายไปขวา',`<p>อ่านช่องสถานะเป็น [F0 | F1 | F2] โดย “—” คือ frame ว่าง ตารางบอกทั้งก่อนทำ หลังทำ และเหตุผลที่เลือกไล่หน้าออก</p>${table(['รอบ','Page','ผล','ก่อนทำ','หลังทำ','เหตุผล / บิต','Fault สะสม'],rows)}`)+
      section('3. สรุปจำนวนและอัตรา fault',formula(`References ทั้งหมด = ${r.refs.length}\nFault = ${r.faults}, Hit = ${r.hits}\nตรวจ: ${r.faults} + ${r.hits} = ${r.refs.length}\nFault rate = ${r.faults} / ${r.refs.length} × 100 = ${fixed(r.rate*100)}%`))+
      answer(`ใช้ ${r.algorithm==='second'?'Second Chance':r.algorithm.toUpperCase()} กับ 3 frames ซึ่งเริ่มว่าง ไล่อ้างอิงตามลำดับ ${r.refs.join(', ')} โดย ${replacementRules[r.algorithm]} ทุกครั้งที่ไม่พบหน้าให้นับ fault รวมครั้งแรกที่ใส่ช่องว่างด้วย จากตารางได้ page faults ${r.faults} ครั้ง และ hits ${r.hits} ครั้ง จากทั้งหมด ${r.refs.length} ครั้ง คิดเป็น fault rate ${r.faults}/${r.refs.length} × 100 = ${fixed(r.rate*100)}%${r.algorithm==='nru'?' ภายใต้สมมติฐาน M=0 และ reset R ทุก 4 references โดยเสมอเลือก frame หมายเลขต่ำสุด':''}`,'มีตารางสถานะทุก reference, ระบุเหยื่อเมื่อ frame เต็ม, อัปเดตคิว/บิตให้ถูกกติกา และไม่ลืมนับ fault ตอนเติม frame ว่าง');
  }
  function fullFat(r){
    return `<div class="calc-metrics">${metric('ขนาด FAT',N(r.fatBytes/2**20),'MiB')}${metric('ไฟล์สูงสุด',N(r.maxFileBytes),'bytes')}</div>`+
      assumption(`ใช้ฐาน 2: GB ในช่องกรอกคิดเป็น 2³⁰ bytes และ KB เป็น 2¹⁰ bytes; FAT entry และ block pointer ขนาด 32 bits = 4 bytes; inode มี ${r.direct} direct + 1 single indirect เท่านั้น`)+
      section('แยกโจทย์ออกเป็นสองเรื่อง',`<p><strong>FAT:</strong> มีหนึ่ง entry ต่อ disk block จึงใช้จำนวน disk blocks × ขนาด entry ส่วน <strong>inode:</strong> นับ data blocks ที่ชี้ถึงได้จาก direct และตาราง single indirect แล้วคูณ block size ทั้งสองอย่างไม่ได้ใช้จำนวนตัวคูณเดียวกัน</p>`)+
      section('วิธีทำ',steps([
        ['แปลงทุกขนาดเป็น bytes',formula(`Disk = ${N(r.diskGB)} × 2³⁰ = ${N(r.diskBytes)} bytes\nBlock = ${N(r.blockKB)} × 2¹⁰ = ${N(r.blockBytes)} bytes\nPointer / FAT entry = 32 / 8 = 4 bytes`)],
        ['หาจำนวน disk blocks และขนาด FAT',formula(`จำนวน blocks = disk bytes / block bytes\n= ${N(r.diskBytes)} / ${N(r.blockBytes)} = ${N(r.blocks)} blocks\nFAT bytes = ${N(r.blocks)} × 4 = ${N(r.fatBytes)} bytes\n= ${N(r.fatBytes)} / 2²⁰ = ${N(r.fatBytes/2**20)} MiB`)],
        ['หาจำนวน pointer ใน single indirect block',`Single indirect คือหนึ่ง block ที่เก็บ “หมายเลข data block” ไม่ได้เก็บเนื้อหาไฟล์เอง${formula(`Pointers ต่อ indirect block = floor(block bytes / pointer bytes)\n= floor(${N(r.blockBytes)} / 4) = ${N(r.entries)} pointers`)}`],
        ['รวมเฉพาะ data blocks แล้วหาขนาดไฟล์',formula(`Data blocks ที่ชี้ได้ = direct + single-indirect pointers\n= ${r.direct} + ${N(r.entries)} = ${N(r.dataBlocks)} blocks\nขนาดไฟล์สูงสุด = ${N(r.dataBlocks)} × ${N(r.blockBytes)}\n= ${N(r.maxFileBytes)} bytes\n= ${N(r.maxFileBytes/2**20)} MiB (ปัดแสดง 2 ตำแหน่ง: ${fixed(r.maxFileBytes/2**20)} MiB)`)]
      ]))+
      `<p class="tutor-note">อย่าบวก indirect block เป็นพื้นที่ข้อมูลไฟล์: block นั้นเก็บ pointers หากโจทย์ถามพื้นที่ที่จัดสรรทั้งหมดจึงค่อยนับ metadata เพิ่ม อีกทั้งขนาดไฟล์จริงยังถูกจำกัดด้วยพื้นที่ว่างและข้อจำกัดระบบไฟล์ โจทย์นี้หาขีดจำกัดจากโครงสร้าง pointer เท่านั้น</p>`+
      answer(`แปลง disk เป็น ${N(r.diskBytes)} bytes และ block เป็น ${N(r.blockBytes)} bytes ได้ ${N(r.blocks)} blocks แต่ละ FAT entry ใช้ 32/8=4 bytes ดังนั้น FAT ใช้ ${N(r.fatBytes)} bytes = ${N(r.fatBytes/2**20)} MiB สำหรับ inode นั้น single indirect block บรรจุ ${N(r.blockBytes)}/4 = ${N(r.entries)} pointers รวม data blocks ที่ชี้ถึงได้ ${r.direct}+${N(r.entries)}=${N(r.dataBlocks)} blocks ขนาดไฟล์สูงสุดตามโครงสร้างคือ ${N(r.dataBlocks)}×${N(r.blockBytes)}=${N(r.maxFileBytes)} bytes`,'32 bits ต้องหาร 8 ก่อน, FAT คิดหนึ่ง entry ต่อ disk block, inode นับ direct + pointers, ไม่เอา indirect block มารวมเป็นข้อมูลไฟล์');
  }
  function fullDisk(r){
    const names={fcfs:'FCFS',sstf:'Shortest Seek First (SSTF)',elevator:'Elevator แบบ LOOK'};
    return `<div class="calc-metrics">${metric('Arm movement รวม',N(r.total),'cylinders')}${metric('คำขอที่ให้บริการ',r.order.length,'requests')}</div>`+
      assumption(`เริ่มหัวอ่านที่ ${r.start}; ทุก request มีให้เลือกตั้งแต่ต้น; ถ้าระยะ SSTF เท่ากันใช้ลำดับที่กรอก${r.variant?`; ใช้ LOOK: เริ่ม${r.direction==='up'?'ขึ้น':'ลง'} และกลับทิศที่คำขอสุดท้าย ไม่ไปสุดขอบ disk`:''}`)+
      section('1. เลือกลำดับให้บริการ',`<p>${r.algorithm==='fcfs'?'FCFS ใช้ลำดับที่โจทย์ให้มา ไม่เรียงตัวเลขใหม่':r.algorithm==='sstf'?'SSTF ต้องเทียบระยะจาก “หัวอ่านปัจจุบัน” ใหม่ทุกครั้ง ไม่ใช่เทียบกับจุดเริ่มต้นเดิมตลอด':`แบ่งคำขอเป็นสองฝั่งจากจุดเริ่มต้น ให้บริการฝั่ง${r.direction==='up'?'มากกว่าหรือเท่า':'น้อยกว่าหรือเท่า'}ก่อนตามทิศเริ่มต้น แล้วกลับทิศ`}</p>${formula(`เส้นทาง: ${[r.start,...r.order].join(' → ')}`)}`)+
      section('2. คิดระยะเป็นค่าสัมบูรณ์ทุกช่วง',formula('Movement ต่อช่วง = |ตำแหน่งถัดไป − ตำแหน่งปัจจุบัน|')+table(['ช่วง','จาก → ไป','แทนค่า (cylinders)','เหตุผลที่เลือก'],r.trace.map((t,i)=>[i+1,`${t.from} → ${t.to}`,`|${t.to} − ${t.from}| = ${t.distance}`,E(t.reason)])))+
      section('3. รวมระยะทางทุกช่วง',formula(`Total movement = ${r.trace.map(t=>t.distance).join(' + ')}\n= ${N(r.total)} cylinders`)+`<p>ถ้ามี request ตรงกับตำแหน่งหัวอ่าน เช่น ${r.start} → ${r.start} ก็ให้บริการได้ แต่ระยะช่วงนั้นเท่ากับ 0 ไม่ใช่ 1</p>`)+
      (r.variant?`<p class="tutor-note"><strong>LOOK กับ SCAN ต้องแยกให้ชัด:</strong> เครื่องมือนี้ไม่มีขอบ disk เป็นข้อมูลเข้า จึงกลับทิศที่คำขอสุดท้ายแบบ LOOK ถ้าข้อสอบกำหนด SCAN ให้ไปถึง cylinder ขอบ disk ก่อน ต้องเติมการเคลื่อนที่ไปขอบด้วย ผลรวมจะต่างกัน</p>`:'')+
      answer(`ใช้ ${names[r.algorithm]} จากหัวอ่านเริ่มที่ ${r.start} ได้เส้นทาง ${[r.start,...r.order].join(' → ')} คำนวณระยะรวมด้วยผลบวกค่าสัมบูรณ์ของแต่ละช่วง = ${r.trace.map(t=>`|${t.to}−${t.from}|`).join('+')} = ${r.trace.map(t=>t.distance).join('+')} = ${N(r.total)} cylinders${r.variant?' โดยสมมติกลับทิศที่คำขอสุดท้ายแบบ LOOK ไม่รวมการไปถึงขอบ disk':''}`,'เขียนเส้นทางก่อน, เปลี่ยนตำแหน่งหัวอ่านหลังแต่ละ request, ใช้ค่าสัมบูรณ์, บอกทิศเริ่มต้นและกติกาขอบ disk');
  }
  function fullFree(r){
    return `<div class="calc-metrics">${metric('Free-list metadata',N(r.listBlocks),'blocks')}${metric('Bitmap metadata',N(r.bitmapBlocks),'blocks')}</div>`+
      assumption('ใช้ฐาน 2, หมายเลข block / pointer ใช้ 32 bits = 4 bytes; list block จอง 1 ช่องไว้ชี้ไป list block ถัดไป; แบบฝึกนี้นับรายการ free blocks เท่าจำนวน disk blocks ที่คำนวณได้ก่อนหัก metadata')+
      section('เข้าใจก่อนว่าเก็บอะไร',`<p><strong>Grouped free list:</strong> แต่ละรายการเก็บหมายเลข block ว่าง ใช้ 4 bytes ต่อรายการ และจองอีก 1 ช่องไว้เชื่อมกลุ่มถัดไป <strong>Bitmap:</strong> ใช้เพียง 1 bit ต่อ disk block เพื่อบอกสถานะว่าง/ไม่ว่าง จึงต้องแปลงจาก bit เป็น byte ก่อน</p>`)+
      section('วิธีทำ',steps([
        ['หาจำนวน disk blocks',formula(`Disk = ${N(r.diskGB)} × 2³⁰ = ${N(r.diskBytes)} bytes\nBlock = ${N(r.blockKB)} × 2¹⁰ = ${N(r.blockBytes)} bytes\nN = ${N(r.diskBytes)} / ${N(r.blockBytes)} = ${N(r.blocks)} blocks`)],
        ['หา entries ต่อ free-list block',formula(`Pointer bytes = 32 / 8 = 4\nช่องทั้งหมดต่อ block = floor(${N(r.blockBytes)} / 4) = ${N(r.slots)}\nช่องเก็บรายการว่าง = ${N(r.slots)} − 1 = ${N(r.entriesPerBlock)} entries\n(หัก 1 ช่องสำหรับ next pointer)`)],
        ['หารจำนวนรายการแล้วปัดขึ้น',formula(`List metadata blocks = ceil(N / entriesPerBlock)\n= ceil(${N(r.blocks)} / ${N(r.entriesPerBlock)})\n= ceil(${N(r.blocks/r.entriesPerBlock)}) = ${N(r.listBlocks)} blocks`)],
        ['คิด bitmap ทีละหน่วย: bit → byte → block',formula(`Bitmap bits = N = ${N(r.bitmapBits)} bits\nBitmap bytes = ceil(${N(r.bitmapBits)} / 8) = ${N(r.bitmapBytes)} bytes\nBitmap blocks = ceil(${N(r.bitmapBytes)} / ${N(r.blockBytes)})\n= ceil(${N(r.bitmapBytes/r.blockBytes)}) = ${N(r.bitmapBlocks)} blocks`)]
      ]))+
      `<p class="tutor-note"><strong>ทำไมต้อง ceil?</strong> พื้นที่เก็บข้อมูลจัดสรรทีละ block เต็ม ถ้าต้องใช้ 2.1 blocks ก็ต้องจอง 3 ไม่ใช่ปัดเป็น 2 สูตร free-list นี้ขึ้นกับรูปแบบที่จอง next pointer 1 ช่อง หากโจทย์ให้จำนวน free blocks จริง ต้องแทนจำนวนนั้นแทน N ฝั่ง list; bitmap ยังใช้หนึ่ง bit ต่อ disk block ทั้งหมด</p>`+
      answer(`Disk มี ${N(r.diskBytes)}/${N(r.blockBytes)}=${N(r.blocks)} blocks สำหรับ grouped free list แต่ละ pointer ใช้ 4 bytes จึงเก็บได้ ${N(r.blockBytes)}/4−1=${N(r.entriesPerBlock)} รายการต่อ block เมื่อจองหนึ่งช่องสำหรับ next pointer ต้องใช้ ceil(${N(r.blocks)}/${N(r.entriesPerBlock)})=${N(r.listBlocks)} metadata blocks ส่วน bitmap ใช้ ${N(r.blocks)} bits = ${N(r.bitmapBytes)} bytes จึงใช้ ceil(${N(r.bitmapBytes)}/${N(r.blockBytes)})=${N(r.bitmapBlocks)} blocks ทั้งสองคำตอบปัดขึ้นเพื่อจัดสรรเป็น block เต็ม`,'แปลงหน่วยครบ, list หัก next pointer, bitmap ใช้ 1 bit ไม่ใช่ 1 byte ต่อ block, จำนวน metadata blocks ต้องปัดขึ้น');
  }

  // Keep the detailed reference solution, while teaching from the same computed trace.
  function guided(items,full){
    return `<section class="tutor-guide" data-guide aria-label="สอนคำนวณทีละขั้น"><header><span class="tutor-pill">สอนทีละ step</span><h3>ค่อย ๆ คิดไปด้วยกัน</h3><p>อ่านเหตุผลและการแทนค่า แล้วกดถัดไปเมื่อเข้าใจขั้นนี้</p></header><div class="guide-status" role="status" aria-live="polite" aria-atomic="true">ขั้นที่ 1 จาก ${items.length}: ${E(items[0][0])}</div><progress class="guide-progress" value="1" max="${items.length}" aria-label="ความคืบหน้าวิธีทำ"></progress><div class="guide-pages">${items.map(([title,body],i)=>`<article data-guide-step${i?' hidden':''}><h4 tabindex="-1">${E(title)}</h4>${body}</article>`).join('')}</div><nav class="guide-controls" aria-label="ควบคุมขั้นตอน"><button type="button" class="btn" data-guide-action="prev" disabled>ย้อนกลับ</button><button type="button" class="btn pri" data-guide-action="next">ถัดไป</button><button type="button" class="btn" data-guide-action="reset">เริ่มใหม่</button><button type="button" class="btn" data-guide-action="all" aria-expanded="false">แสดงทุกขั้น</button></nav></section><details class="tutor-full"><summary>ดูตารางสรุปและวิธีทำทั้งหมด</summary>${full}</details>`;
  }
  function teachSchedule(r){
    const rules={fcfs:'FCFS เลือกตามลำดับแถวและรันจนเสร็จ',sjf:'SJF เรียง burst จากน้อยไปมาก แล้วรันจนเสร็จ',priority:'Priority เรียงเลข priority จากน้อยไปมาก แล้วรันจนเสร็จ',rr:`Round Robin ให้รันครั้งละไม่เกิน ${N(r.quantum)} s แล้วนำงานที่ยังเหลือไปท้ายคิว`};
    const items=[['อ่านโจทย์และเลือกกติกา',assumption('ทุก process มาถึงเวลา 0; ไม่มี I/O และไม่นับ context switch; SJF/Priority เป็น non-preemptive; ถ้าเสมอใช้ลำดับแถวเดิม')+`<p>${E(rules[r.algorithm])}</p>`+table(['Process','Burst (s)','Priority'],r.processes.map(p=>[E(p.pid),N(p.burst),p.priority]))]];
    r.trace.forEach((t,i)=>items.push([`รอบ ${i+1}: ให้ CPU กับ ${t.pid}`,`<p>คิวก่อนเลือก: ${E(t.queueBefore.join(' → '))}</p><p>${E(rules[r.algorithm])}</p>`+formula(`เวลาที่รัน = ${r.algorithm==='rr'?`min(quantum, งานที่เหลือ) = min(${N(r.quantum)}, ${N(t.remainingBefore)})` : N(t.remainingBefore)} = ${N(t.duration)} s\nเวลาสิ้นสุดช่วง = ${N(t.start)} + ${N(t.duration)} = ${N(t.end)} s\nงานที่เหลือ = ${N(t.remainingBefore)} − ${N(t.duration)} = ${N(t.remaining)} s`)+`<p>${t.remaining?'ยังไม่เสร็จ นำกลับท้ายคิว':'เสร็จแล้ว จด completion = '+N(t.end)+' s'} · คิวถัดไป: ${E(t.queueAfter.join(' → ')||'ว่าง')}</p><div class="gantt-flow">${[t].map(s=>`<span class="gantt-item">${E(s.pid)}<small>${N(s.start)}–${N(s.end)}</small></span>`).join('')}</div>`]));
    r.processes.forEach(p=>items.push([`หา Turnaround และ Waiting ของ ${p.pid}`,`<p>อ่าน completion จากปลายช่วงสุดท้ายที่ ${E(p.pid)} ได้ CPU: ${N(p.completion)} s</p>`+formula(`Turnaround = Completion − Arrival\n= ${N(p.completion)} − 0 = ${N(p.turnaround)} s\nWaiting = Turnaround − Burst\n= ${N(p.turnaround)} − ${N(p.burst)} = ${N(p.waiting)} s`)]));
    items.push(['หาค่าเฉลี่ยและสรุป',formula(`Average turnaround = (${r.processes.map(p=>N(p.turnaround)).join(' + ')}) / ${r.processes.length} = ${fixed(r.averageTurnaround)} s\nAverage waiting = (${r.processes.map(p=>N(p.waiting)).join(' + ')}) / ${r.processes.length} = ${fixed(r.averageWaiting)} s`)]);
    return guided(items,fullSchedule(r));
  }
  function teachTranslation(r){
    return guided([
      ['อ่านข้อมูลและแปลง page size',`<p>Virtual address = ${N(r.virtual)} bytes; virtual memory 64 KB, physical memory 32 KB</p>`+formula('Page size = 4 × 1,024 = 4,096 bytes')],
      ['หารปัดลงเพื่อหา page number',formula(`Page = floor(VA / page size)\n= floor(${N(r.virtual)} / 4,096) = ${r.page}`)+`<p>นับ page เริ่มที่ 0 และใช้ผลหารจำนวนเต็ม</p>`],
      ['หาเศษเพื่อหา offset',formula(`Offset = VA − (page × page size)\n= ${N(r.virtual)} − (${r.page} × 4,096)\n= ${N(r.offset)} bytes`)+`<p>ตรวจว่า offset อยู่ในช่วง 0–4,095 bytes</p>`],
      ['เปิด page table และเช็ก present',table(['Page','Frame','Present'],pageTable.map(([frame,present],i)=>[i===r.page?`<strong>${i} (แถวที่ใช้)</strong>`:i,present?frame:'—',present]))+`<p>แถว page ${r.page}: present = ${r.present}${r.fault?' จึงเกิด page fault ต้องให้ OS โหลดหน้าก่อน':' จึงใช้ frame '+r.frame+' ได้'}</p>`],
      [r.fault?'หยุดเมื่อเกิด Page fault':'คำนวณ physical address',r.fault?'<p>ยังหา physical address ไม่ได้ เพราะหน้านี้ไม่มี mapping ที่ใช้งานได้ใน RAM ห้ามนำค่า frame ของแถวที่ present = 0 มาแทนสูตร</p>':formula(`PA = frame × page size + offset\n= ${r.frame} × 4,096 + ${N(r.offset)}\n= ${N(r.physical)} bytes`)+`<p>ใช้ offset เดิม ${N(r.offset)} bytes เพราะตำแหน่งภายในหน้าไม่เปลี่ยน</p>`]
    ],fullTranslation(r));
  }
  function teachReplacement(r){
    const items=[['ตั้งต้น RAM ว่างและอ่านกติกา',assumption('3 frames: [F0 | F1 | F2] เริ่มว่าง เติมช่องหมายเลขต่ำสุดก่อน; ทุก reference เป็น read'+(r.algorithm==='nru'?'; M=0, reset R ก่อนลำดับ 5, 9, …; class เสมอเลือก frame ต่ำสุด':''))+`<p>${E(replacementRules[r.algorithm])}</p><p>References: ${r.refs.join(' → ')} · ไม่พบหน้าให้เพิ่ม fault แม้ยังมีช่องว่าง</p>`]];
    r.trace.forEach(t=>items.push([`อ้างอิงครั้งที่ ${t.step}: page ${t.page} (${t.hit?'Hit':'Fault'})`,formula(`ก่อนทำ [F0 | F1 | F2] = [${t.before.map(x=>x??'—').join(' | ')}]`)+(t.reset?'<p>ก่อนรอบนี้ reset R ทุก frame เป็น 0 ตามเงื่อนไข</p>':'')+`<p>${E(t.reason)}</p>`+formula(`หลังทำ [F0 | F1 | F2] = [${t.after.map(x=>x??'—').join(' | ')}]\nFault สะสม = ${t.faults}${['second','nru'].includes(r.algorithm)?`\nR หลังทำ = [${t.rAfter.join(', ')}]`:''}`)]));
    items.push(['รวม Hit, Fault และอัตรา Fault',formula(`Fault = ${r.faults} ครั้ง\nHit = ${r.refs.length} − ${r.faults} = ${r.hits} ครั้ง\nFault rate = ${r.faults} / ${r.refs.length} × 100 = ${fixed(r.rate*100)}%`)]);
    return guided(items,fullReplacement(r));
  }
  function teachFat(r){return guided([
    ['แปลงหน่วยก่อนใช้สูตร',formula(`Disk = ${N(r.diskGB)} × 2³⁰ = ${N(r.diskBytes)} bytes\nBlock = ${N(r.blockKB)} × 1,024 = ${N(r.blockBytes)} bytes\nPointer / FAT entry = 32 / 8 = 4 bytes`)],
    ['หาจำนวน disk blocks',formula(`Blocks = disk bytes / block bytes\n= ${N(r.diskBytes)} / ${N(r.blockBytes)} = ${N(r.blocks)} blocks`)],
    ['หาขนาด FAT',`<p>หนึ่ง disk block ใช้หนึ่ง FAT entry</p>`+formula(`FAT = ${N(r.blocks)} × 4 = ${N(r.fatBytes)} bytes\n= ${N(r.fatBytes)} / 2²⁰ = ${N(r.fatBytes/2**20)} MiB`)],
    ['นับ pointers ใน single indirect block',`<p>Block นี้เก็บหมายเลข data blocks โดย pointer ละ 4 bytes</p>`+formula(`Pointers = floor(${N(r.blockBytes)} / 4) = ${N(r.entries)}`)],
    ['รวม data blocks และขนาดไฟล์สูงสุด',assumption('มี '+r.direct+' direct pointers และ 1 single indirect pointer; หาขีดจำกัดจาก pointer โดยไม่จำกัดด้วยพื้นที่ว่างจริง')+formula(`Data blocks = ${r.direct} + ${N(r.entries)} = ${N(r.dataBlocks)}\nMax file = ${N(r.dataBlocks)} × ${N(r.blockBytes)}\n= ${N(r.maxFileBytes)} bytes = ${N(r.maxFileBytes/2**20)} MiB`)+`<p>Indirect block เก็บ pointers จึงไม่นับเป็นเนื้อหาไฟล์</p>`]
  ],fullFat(r));}
  function teachDisk(r){
    let total=0;
    const items=[['อ่านคำขอและกติกา',assumption(`หัวอ่านเริ่ม ${r.start}; ทุก request พร้อมตั้งแต่ต้น; SSTF เสมอใช้ลำดับเดิม${r.variant?`; LOOK เริ่ม${r.direction==='up'?'ขึ้น':'ลง'}และกลับทิศที่คำขอสุดท้าย ไม่ไปขอบ disk`:''}`)+`<p>ใช้ ${E(r.algorithm==='elevator'?'Elevator / LOOK':r.algorithm.toUpperCase())} · Requests: ${r.trace.length?r.algorithm==='fcfs'?r.order.join(', '):'ดูการเลือกแต่ละรอบด้านล่าง':'—'}</p>`]];
    r.trace.forEach((t,i)=>{const before=total;total+=t.distance;items.push([`รอบ ${i+1}: หัวอ่าน ${t.from} ไป ${t.to}`,`<p>${E(t.reason)}</p>`+formula(`ระยะช่วงนี้ = |${t.to} − ${t.from}| = ${t.distance} cylinders\nระยะสะสม = ${N(before)} + ${t.distance} = ${N(total)} cylinders`)+`<p>ตำแหน่งหัวอ่านใหม่ = ${t.to}</p><p>เส้นทางถึงรอบนี้: ${[r.start,...r.order.slice(0,i+1)].join(' → ')}</p>`]);});
    items.push(['รวมระยะทุกช่วง',formula(`Movement รวม = ${r.trace.map(t=>t.distance).join(' + ')}\n= ${N(r.total)} cylinders`)+`<p>ใช้ค่าสัมบูรณ์ทุกช่วง แม้หัวอ่านเปลี่ยนทิศ ระยะจึงไม่หักล้างกัน</p>`]);return guided(items,fullDisk(r));
  }
  function teachFree(r){return guided([
    ['แปลงหน่วยและนับ disk blocks',assumption('ฐาน 2; pointer 32 bits; สมมติจำนวนรายการ free blocks เท่าจำนวน disk blocks ก่อนหัก metadata')+formula(`Disk = ${N(r.diskGB)} × 2³⁰ = ${N(r.diskBytes)} bytes\nBlock = ${N(r.blockKB)} × 1,024 = ${N(r.blockBytes)} bytes\nN = ${N(r.diskBytes)} / ${N(r.blockBytes)} = ${N(r.blocks)} blocks`)],
    ['นับช่องใน grouped free-list block',formula(`Pointer = 32 / 8 = 4 bytes\nช่องทั้งหมด = floor(${N(r.blockBytes)} / 4) = ${N(r.slots)}\nช่องรายการว่าง = ${N(r.slots)} − 1 = ${N(r.entriesPerBlock)}`)+`<p>หักหนึ่งช่องเพื่อเก็บ next pointer เชื่อมไปยัง list block ถัดไป</p>`],
    ['หา metadata blocks ของ free list',formula(`List blocks = ceil(${N(r.blocks)} / ${N(r.entriesPerBlock)})\n= ceil(${N(r.blocks/r.entriesPerBlock)}) = ${N(r.listBlocks)} blocks`)+`<p>ceil คือปัดขึ้น เพราะต้องจอง block เต็ม</p>`],
    ['แปลง bitmap จาก bits เป็น bytes',`<p>Bitmap ใช้หนึ่ง bit ต่อ disk block</p>`+formula(`Bitmap bits = ${N(r.bitmapBits)}\nBitmap bytes = ceil(${N(r.bitmapBits)} / 8) = ${N(r.bitmapBytes)} bytes`)],
    ['หา bitmap blocks และเปรียบเทียบ',formula(`Bitmap blocks = ceil(${N(r.bitmapBytes)} / ${N(r.blockBytes)})\n= ${N(r.bitmapBlocks)} blocks\nFree list = ${N(r.listBlocks)} blocks; Bitmap = ${N(r.bitmapBlocks)} blocks`)]
  ],fullFree(r));}
  const guideRoots = new WeakSet();
  function bindGuideControls(root){
    if(guideRoots.has(root))return;
    guideRoots.add(root);
    root.addEventListener('click',event=>{
      const button=event.target.closest('[data-guide-action]');if(!button||!root.contains(button))return;
      const guide=button.closest('[data-guide]'),panels=[...guide.querySelectorAll('[data-guide-step]')],action=button.dataset.guideAction;
      let index=Number(guide.dataset.index||0),all=guide.dataset.all==='true';
      if(action==='all')all=!all;
      else {all=false;index=action==='reset'?0:Math.max(0,Math.min(panels.length-1,index+(action==='next'?1:-1)));}
      guide.dataset.index=index;guide.dataset.all=all;
      panels.forEach((panel,i)=>panel.hidden=!all&&i!==index);
      guide.querySelector('[data-guide-action="prev"]').disabled=all||index===0;
      guide.querySelector('[data-guide-action="next"]').disabled=all||index===panels.length-1;
      const toggle=guide.querySelector('[data-guide-action="all"]');toggle.textContent=all?'กลับไปทีละขั้น':'แสดงทุกขั้น';toggle.setAttribute('aria-expanded',String(all));
      guide.querySelector('.guide-progress').value=all?panels.length:index+1;
      guide.querySelector('.guide-status').textContent=all?`แสดงครบ ${panels.length} ขั้น`:`ขั้นที่ ${index+1} จาก ${panels.length}: ${panels[index].querySelector('h4').textContent}${index===panels.length-1?' · ครบทุกขั้นแล้ว':''}`;
    });
  }


  const lessons = [
    ['CPU Scheduling: เริ่มเขียนอย่างไร',`<p>อ่าน burst = เวลาที่ต้องใช้ CPU และ priority = ลำดับความสำคัญ จากนั้นเลือกกติกา → วาด Gantt chart → อ่าน completion → คิด turnaround/waiting ทีละตัว → หาค่าเฉลี่ย</p>${formula('Turnaround = Completion − Arrival\nWaiting = Turnaround − Burst\nAverage = ผลรวมค่าของทุก process / จำนวน process')}<p>FCFS ใช้ลำดับแถว, SJF เลือก burst สั้นก่อน, Priority เลขน้อยก่อน, RR ให้ทีละ quantum แล้ววนคิว ไม่รวมเวลา context switch และทุกตัว arrival = 0</p>`],
    ['Paging: แยกให้ออกว่าโจทย์ถามอะไร',`<p><strong>Address translation</strong> ถามว่าเลขที่อยู่ของโปรแกรมชี้ไปตำแหน่งใดใน RAM ส่วน <strong>Page replacement</strong> ถามว่าจะไล่หน้าใดออกเมื่อ frame เต็ม เป็นคนละขั้นตอนกัน</p>${formula('page = floor(VA / page size)\noffset = VA mod page size\nถ้า present = 1: PA = frame × page size + offset\nถ้า present = 0: page fault ยังหา PA ไม่ได้')}<p>ลอง VA = 4,095 และ 4,096 เพื่อเห็นขอบหน้า แล้วลอง page ที่ present = 0 ตารางตัวอย่างเปิดดูได้ในวิธีทำหลังแปล address</p><p>สำหรับ replacement ให้เริ่ม frame ว่าง นับ fault เมื่อต้องโหลดหน้าใหม่ทุกครั้ง รวมการเติมช่องว่างด้วย</p>`],
    ['FAT / inode: นับ pointer ให้ถูกเรื่อง',`<p>FAT ใช้หนึ่ง entry ต่อ disk block ส่วน inode นับ data blocks ที่ direct และ indirect pointers ชี้ถึง อย่านับ indirect block เป็นข้อมูลในไฟล์</p>${formula('FAT size = จำนวน disk blocks × bytes ต่อ entry\nSingle indirect entries = floor(block size / pointer size)\nMax file bytes = (direct + single indirect entries) × block size')}<p>32 bits = 4 bytes เพราะ 1 byte = 8 bits และเมื่อใช้ฐาน 2: 1 KB = 1,024 bytes, 1 GB = 2³⁰ bytes (ทางเทคนิคคือ KiB/GiB)</p>`],
    ['Disk Scheduling: เขียนเส้นทางก่อนบวก',`<p>FCFS รับตามลำดับ, SSTF เปรียบเทียบระยะจากหัวอ่านปัจจุบันทุกครั้ง, Elevator เคลื่อนไปทางเดียวก่อนกลับทิศ</p>${formula('Total movement = Σ |ตำแหน่งถัดไป − ตำแหน่งปัจจุบัน|')}<p>ต้องรู้ทิศเริ่มต้นและวิธีนับขอบ disk: ตัวเลือก Elevator ในเครื่องมือนี้ใช้ LOOK คือกลับทิศเมื่อให้บริการคำขอสุดท้ายฝั่งนั้น หากโจทย์ให้ SCAN แบบไปสุดขอบ ต้องนับช่วงไปขอบเพิ่ม</p>`],
    ['Free Space: ระวัง bit, byte และการปัดขึ้น',`<p>Grouped free list เก็บหมายเลข block ว่างเป็นรายการ ใช้ 4 bytes ต่อรายการและจอง 1 ช่องสำหรับ next pointer ส่วน bitmap ใช้เพียง 1 bit ต่อ disk block</p>${formula('List entries/block = floor(block bytes / 4) − 1\nList blocks = ceil(จำนวน free blocks / entries ต่อ block)\nBitmap bytes = ceil(จำนวน disk blocks / 8)\nBitmap blocks = ceil(bitmap bytes / block bytes)')}<p>เครื่องมือนี้สมมติจำนวนรายการว่างเท่าจำนวน disk blocks ก่อนหัก metadata ถ้าโจทย์ให้จำนวน free blocks จริง ต้องใช้จำนวนนั้นสำหรับ free list</p>`]
  ];
  function mount(root){
    bindGuideControls(root);
    const get=id=>root.querySelector('#'+id),panels=[...root.querySelectorAll('.hw-grid > .panel')];
    panels.forEach((panel,i)=>{
      const learn=document.createElement('details');learn.className='tutor-intro';learn.open=true;
      learn.innerHTML=`<summary><span class="tutor-pill">เริ่มตรงนี้</span> ${lessons[i][0]}</summary><div class="tutor-intro-body">${lessons[i][1]}<p class="tutor-source">ทบทวนต่อ: <a href="#os-${[3,4,5,6,6][i]}">Lecture ${[3,4,5,6,6][i]}</a> · การบ้าน ${[2,3,4,5,5][i]}</p></div>`;
      panel.querySelector('.calc-card-head').after(learn);
      panel.querySelectorAll('.fld').forEach(label=>{const field=label.querySelector('input,select,textarea');if(field){label.htmlFor=field.id;field.setAttribute('aria-label',label.firstChild.textContent.trim())}});
    });
    get('hw-disk-algo').querySelector('[value="elevator"]').textContent='Elevator / LOOK';
    root.querySelectorAll('.hwout').forEach(target=>{target.setAttribute('aria-live','off');target.innerHTML='<div class="tutor-placeholder">อ่านหลักการด้านบน แล้วลองคำนวณด้วยตัวเองก่อน<br>เมื่อกดปุ่ม จะแสดงผลพร้อมวิธีแทนค่าทุกขั้นและตัวอย่างคำตอบข้อสอบ</div>'});
    const status=document.createElement('p');status.className='tutor-live';status.setAttribute('role','status');status.setAttribute('aria-live','polite');root.appendChild(status);
    function display(id,render){
      const target=get(id);
      try{target.innerHTML=render();target.classList.add('has-working');bindDrafts(target,id);status.textContent='คำนวณแล้ว แสดงวิธีทำและแนวเขียนตอบด้านล่าง';}
      catch(error){target.innerHTML=`<p class="tutor-error" role="alert">${E(error.message)}</p>`;status.textContent='ตรวจข้อมูลที่กรอกอีกครั้ง'}
      if(window.innerWidth<=800)target.scrollIntoView({behavior:'smooth',block:'start'});
    }
    const list=value=>String(value).trim().split(/[\s,;]+/).filter(Boolean).map(v=>Number(v));
    get('hw-run-sched').onclick=()=>display('hw-sched-out',()=>{
      const rows=get('hw-procs').value.trim().split(/\n+/).map(line=>{const cells=line.trim().split(/[\s,;]+/);if(cells.length!==3)throw Error('แต่ละแถวต้องมี PID, burst, priority ครบ 3 ช่อง');return {pid:cells[0],burst:cells[1],priority:cells[2]}});
      return teachSchedule(schedule(rows,get('hw-sched').value,get('hw-q').value));
    });
    get('hw-translate').onclick=()=>display('hw-va-out',()=>teachTranslation(translate(get('hw-va').value)));
    get('hw-run-pages').onclick=()=>display('hw-pages-out',()=>teachReplacement(replacePages(list(get('hw-refs').value),get('hw-page-algo').value)));
    get('hw-run-fat').onclick=()=>display('hw-fat-out',()=>teachFat(fat(get('hw-diskgb').value,get('hw-blockkb').value,get('hw-direct').value)));
    get('hw-run-disk').onclick=()=>display('hw-disk-out',()=>teachDisk(disk(list(get('hw-requests').value),get('hw-start').value,get('hw-disk-algo').value,get('hw-dir').value)));
    get('hw-run-free').onclick=()=>display('hw-free-out',()=>teachFree(freeSpace(get('hw-freegb').value,get('hw-freekb').value)));
    root.querySelectorAll('.calc-fields input,.calc-fields textarea,.calc-fields select').forEach(field=>field.addEventListener('input',()=>{
      const panel=field.closest('.panel'),specific={'hw-va':'hw-va-out','hw-refs':'hw-pages-out','hw-page-algo':'hw-pages-out'}[field.id];
      const outputs=specific?[get(specific)]:[...(panel?.querySelectorAll('.hwout.has-working')||[])];
      outputs.filter(target=>target?.classList.contains('has-working')).forEach(target=>{if(!target.querySelector('.tutor-stale')){const note=document.createElement('p');note.className='tutor-stale';note.textContent='แก้ข้อมูลแล้ว: วิธีทำนี้ยังเป็นค่ารอบก่อน กรุณากดคำนวณใหม่';target.prepend(note)}});
    }));
  }
  function bindDrafts(target,id){
    target.querySelectorAll('.tutor-draft').forEach(field=>{
      const key='comarc-calculator-draft-'+id,save=field.nextElementSibling;
      try{field.value=localStorage.getItem(key)||''}catch{}
      field.oninput=()=>{try{localStorage.setItem(key,field.value);save.textContent='บันทึกร่างคำตอบในเครื่องนี้แล้ว'}catch{save.textContent='บันทึกไม่สำเร็จ กรุณาคัดลอกคำตอบเก็บไว้'}};
    });
  }
  return {schedule,translate,replacePages,fat,disk,freeSpace,mount,teachSchedule,teachTranslation,teachReplacement,teachFat,teachDisk,teachFree,getPageTable:()=>pageTable.map(entry=>[...entry])};
});

