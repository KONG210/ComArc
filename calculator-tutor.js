(function (host, factory) {
  const node=typeof module === 'object' && module.exports;
  const api = factory(node ? require('./paging-walkthrough.js') : host.ComArcPagingWalkthrough,
    node ? require('./cpu-walkthrough.js') : host.ComArcCPUWalkthrough,
    node ? require('./storage-walkthrough.js') : host.ComArcStorageWalkthrough,
    node ? require('./io-walkthrough.js') : host.ComArcIOWalkthrough);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else host.ComArcTutor = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (Paging, CPU, Storage, IO) {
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
  function inode(blockKB,direct){
    blockKB=number(blockKB,'block size',{min:Number.MIN_VALUE});direct=number(direct,'direct blocks',{integer:true});
    const blockBytes=blockKB*KB,entries=Math.floor(blockBytes/4),dataBlocks=direct+entries,maxFileBytes=dataBlocks*blockBytes;
    if(entries<1||![blockBytes,dataBlocks,maxFileBytes].every(Number.isSafeInteger))throw Error('ขนาด block เล็กเกินไปหรือผลลัพธ์เกินขอบเขตจำนวนเต็ม');
    return {blockKB,blockBytes,direct,entries,dataBlocks,maxFileBytes};
  }
  function fat(diskGB,blockKB,direct){
    const g=geometry(diskGB,blockKB),file=inode(blockKB,direct);
    if(g.blocks>2**32)throw Error('จำนวน disk blocks เกินช่วงหมายเลขที่ 32-bit pointer รองรับ');
    const fatBytes=g.blocks*4;if(!Number.isSafeInteger(fatBytes))throw Error('ขนาด FAT เกินขอบเขตจำนวนเต็ม');
    return {...g,...file,fatBytes};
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
    return {requests:[...requests],start,algorithm,direction,variant:algorithm==='elevator'?'LOOK':null,order,trace,total};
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
  const replacementRules={fifo:'FIFO ดูลำดับที่หน้าเข้ามาใน RAM: ไล่หน้าที่เข้าก่อนออกก่อน การ hit ไม่เปลี่ยนลำดับคิว',lru:'LRU ไล่หน้าที่ไม่ได้ถูกใช้งานมานานที่สุดออก ต้องอัปเดตเวลาการใช้ล่าสุดทั้งตอน hit และตอนโหลดหน้าใหม่',second:'Second Chance ใช้คิว FIFO ร่วมกับ R bit: ทุกการอ้างอิงทั้ง hit และโหลดใหม่ให้ตั้ง R=1; ถ้าหน้าคิวมี R=1 ให้ล้างเป็น 0 และหมุนไปท้ายคิว ตรวจต่อจนพบ R=0 จึงแทนที่ การ hit ไม่ย้ายคิว และไม่มีการ reset ตามรอบเวลา',nru:'NRU ตั้ง R=1 ทุกครั้งที่อ้างอิง รวม hit และโหลดใหม่ แล้วเลือกหน้าจาก class (R,M) ที่ต่ำสุด: 0=(0,0), 1=(0,1), 2=(1,0), 3=(1,1); ภายใน class เดียวกันเลือกได้หลายคำตอบ เครื่องมือนี้เลือก frame หมายเลขต่ำสุด'};
  function frameDiagram(trace){
    const last=trace.length-1;
    const head='<thead><tr><th scope="col">Reference</th>'+trace.map((t,j)=>`<th scope="col"${j===last?' data-current-reference="true"':''}>${t.page}</th>`).join('')+'</tr></thead>';
    const frames=[0,1,2].map(i=>`<tr><th scope="row">F${i}</th>${trace.map((t,j)=>`<td${j===last?' data-current-reference="true"':''}${j===last&&t.index===i?' data-active-frame="true"':''}>${t.after[i]===null?'—':t.after[i]}</td>`).join('')}</tr>`).join('');
    const results='<tr><th scope="row">ผล</th>'+trace.map((t,j)=>`<td class="${t.hit?'tutor-hit':'tutor-fault'}"${j===last?' data-current-reference="true"':''}>${t.hit?'Hit':'Fault'}</td>`).join('')+'</tr>';
    return `<div class="result-table replacement-frame-diagram" role="region" aria-label="Diagram สถานะ 3 frames ตามลำดับ references" tabindex="0"><table>${head}<tbody>${frames}${results}</tbody></table></div>`;
  }
  function fullReplacement(r){
    const rows=r.trace.map(t=>[t.step,t.page,t.hit?'<span class="tutor-hit">Hit</span>':'<span class="tutor-fault">Fault</span>',E(t.before.map(x=>x??'—').join(' | ')),E(t.after.map(x=>x??'—').join(' | ')),`${t.reset?'<strong>ก่อนรอบนี้ reset R ทุก frame เป็น 0</strong><br>':''}${E(t.reason)}${['nru','second'].includes(r.algorithm)?`<br><small>R หลังทำ: [${t.rAfter.join(', ')}]</small>`:''}`,t.faults]);
    return `<div class="calc-metrics">${metric('Page faults',r.faults,'ครั้ง')}${metric('Page hits',r.hits,'ครั้ง')}</div>`+
      assumption(`เริ่มจาก RAM ว่าง 3 frames (F0–F2); ใช้ช่องว่างหมายเลขต่ำสุดก่อน; ทุก reference เป็นการอ่าน${r.algorithm==='nru'?'; M=0 ทุกหน้า, reset R ก่อน references ลำดับ 5, 9, 13, …; ถ้า class เท่ากันเลือก frame ต่ำสุด':''}`)+
      section('1. รู้ก่อนว่า hit กับ fault ต่างกันอย่างไร',`<p><strong>Hit:</strong> หน้าที่ขออยู่ใน frame แล้ว ไม่เพิ่ม fault <strong>Fault:</strong> ไม่พบหน้า ต้องโหลดเข้ามา เพิ่ม fault 1 ครั้ง แม้ยังมีช่องว่าง ถ้า frame เต็มค่อยเลือก victim ตาม algorithm</p><p>${E(replacementRules[r.algorithm])}</p>${['nru','second'].includes(r.algorithm)?'<p class="tutor-note"><strong>R (Referenced)</strong> เป็น 1 เมื่อมีการอ้างอิงหน้านั้น ทั้ง hit และเมื่อโหลดเข้ามาใช้; ล้างเป็น 0 ตามกติกาที่ใช้ ส่วน <strong>M (Modified)</strong> เป็น 1 เมื่อมีการเขียนแก้ไขหน้า แบบฝึกนี้เป็นการอ่านทั้งหมดจึงให้ M = 0</p>':''}${r.algorithm==='nru'?'<p class="tutor-note">การ reset R เป็นการจำลอง clock interval เพื่อให้ฝึกได้แน่นอน ไม่ใช่กฎว่าต้อง reset ทุก 4 ครั้งในทุกข้อสอบ หากโจทย์ระบุช่วงเวลา/การเขียน/ค่า R,M เริ่มต้นต่างไป ผลอาจเปลี่ยน</p>':''}`)+
      section('2. ไล่ references จากซ้ายไปขวา',`<p>อ่านจากซ้ายไปขวาตาม reference แต่ละคอลัมน์คือสถานะหลังอ้างอิง โดย “—” คือ frame ว่าง</p>${frameDiagram(r.trace)}${table(['รอบ','Page','ผล','ก่อนทำ','หลังทำ','เหตุผล / บิต','Fault สะสม'],rows)}`)+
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
  const question = (title,prompt,context,hint,fields) => ({title,prompt,context,hint,fields});
  const field = (label,answer,unit='') => ({label,answer,unit});
  function rawLessonQuestions(kind,r){
    const convert=()=>`Disk = ${N(r.diskGB)} GB; Block = ${N(r.blockKB)} KB; 1 GB = 2³⁰ bytes, 1 KB = 1,024 bytes; pointer 32 bits`;
    const cpuRules={fcfs:'FCFS: ใช้ลำดับแถวเดิม รันจนเสร็จ',sjf:'SJF: เลือก burst น้อยสุด รันจนเสร็จ',priority:'Priority: เลขน้อยสำคัญกว่า รันจนเสร็จ',rr:`Round Robin: ให้รันครั้งละไม่เกิน quantum = ${N(r.quantum)} s แล้วย้ายงานที่เหลือไปท้ายคิว`};
    if(kind==='cpu')return [
      question('อ่านโจทย์และวางแผน','Process ใดจะได้ CPU เป็นตัวแรก?',`<p>${E(cpuRules[r.algorithm])}; หากเสมอใช้ลำดับแถวเดิม</p>`+assumption('ทุกตัว arrival = 0, ไม่มี I/O, ไม่นับ context switch; SJF/Priority เป็น non-preemptive')+table(['Process','Burst (s)','Priority'],r.processes.map(p=>[E(p.pid),p.burst,p.priority])),'ใช้กติกาของ algorithm กับข้อมูลทุกแถวก่อนเลือก',[field('PID ตัวแรก',r.trace[0].pid)]),
      ...r.trace.map((t,i)=>question(`รอบ ${i+1}: คำนวณช่วงเวลาของ ${t.pid}`,'รอบนี้รันกี่วินาที สิ้นสุดเวลาใด และเหลืองานเท่าไร?',`<p>${E(cpuRules[r.algorithm])}</p><p>คิว: ${E(t.queueBefore.join(' → '))}</p><p>เลือก ${E(t.pid)}, เริ่มที่ ${N(t.start)} s, งานก่อนรันเหลือ ${N(t.remainingBefore)} s</p>`,'RR ใช้ min(quantum, งานที่เหลือ); เวลาสิ้นสุด = เวลาเริ่ม + เวลาที่รัน; งานที่เหลือใหม่ = งานเดิม − เวลาที่รัน',[field('เวลาที่รัน',t.duration,'s'),field('เวลาสิ้นสุดช่วง',t.end,'s'),field('งานที่เหลือ',t.remaining,'s')])),
      ...r.processes.map(p=>question(`หาเวลาของ ${p.pid}`,'หา Turnaround และ Waiting ของ process นี้',`<p>Completion = ${N(p.completion)} s, Arrival = 0 s, Burst = ${N(p.burst)} s</p>`,'Turnaround = Completion − Arrival; Waiting = Turnaround − Burst',[field('Turnaround',p.turnaround,'s'),field('Waiting',p.waiting,'s')])),
      question('หาค่าเฉลี่ย','หา Turnaround เฉลี่ย และ Waiting เฉลี่ย',table(['Process','Turnaround (s)','Waiting (s)'],r.processes.map(p=>[E(p.pid),N(p.turnaround),N(p.waiting)])),'รวมค่าทุก process แล้วหารด้วยจำนวน process; ตอบทศนิยมอย่างน้อย 2 ตำแหน่งได้',[field('Average turnaround',r.averageTurnaround,'s'),field('Average waiting',r.averageWaiting,'s')])
    ];
    if(kind==='address')return [
      question('แปลงหน่วย Page size','Page size 4 KB คิดเป็นกี่ bytes?',`<p>Virtual address = ${N(r.virtual)} bytes; Virtual memory 64 KB, Physical memory 32 KB; Page size 4 KB</p>`,'1 KB = 1,024 bytes ให้คูณก่อนแทนสูตร',[field('Page size',4096,'bytes')]),
      question('หา Page number','VA นี้อยู่ใน page หมายเลขใด?',`<p>VA = ${N(r.virtual)} bytes; Page size = 4,096 bytes</p>`,'Page = floor(VA / page size); เริ่มนับ page ที่ 0',[field('Page number',r.page)]),
      question('หา Offset','ตำแหน่งภายใน page เท่ากับกี่ bytes?',`<p>VA = ${N(r.virtual)} bytes; Page = ${r.page}; Page size = 4,096 bytes</p>`,'Offset คือเศษจากการหาร หรือ VA − page × page size',[field('Offset',r.offset,'bytes')]),
      question('อ่าน Page table','แถวของ page นี้มี Present bit เท่าไร?',`<p>ค้นหา page ${r.page} ในตาราง</p>`+table(['Page','Frame','Present'],pageTable.map(([frame,present],i)=>[i,present?frame:'—',present])),'Present = 1 จึงใช้ frame แปลที่อยู่ได้; Present = 0 หมายถึง page fault',[field('Present bit',r.present)]),
      r.fault?question('ตัดสินใจเมื่อ Page fault','ตอนนี้หา Physical address ได้หรือไม่?',`<p>Page ${r.page} มี present = 0</p>`,'ต้องมี mapping ที่ใช้งานได้ใน RAM ก่อนจึงแทนสูตร PA ได้',[field('ตอบ ได้ หรือ ไม่ได้','ไม่ได้')]):question('คำนวณ Physical address','ที่อยู่จริงใน RAM เป็นกี่ bytes?',`<p>Frame = ${r.frame}; Page size = 4,096 bytes; Offset = ${N(r.offset)} bytes</p>`,'PA = frame × page size + offset โดยคง offset เดิม',[field('Physical address',r.physical,'bytes')])
    ];
    if(kind==='replacement')return [
      question('อ่านกติกา Page replacement','ถ้าขอหน้าที่ยังไม่มีใน RAM แต่มีช่องว่าง นับเป็น Hit หรือ Fault?',assumption('RAM ว่าง 3 frames: F0–F2; เติม frame หมายเลขต่ำสุดก่อน; ทุก reference เป็น read'+(r.algorithm==='nru'?'; M=0, reset R ก่อนลำดับ 5, 9, …; class เสมอเลือก frame ต่ำสุด':''))+`<p>${E(replacementRules[r.algorithm])}</p><p>References: ${r.refs.join(' → ')}</p>`,'Fault เกิดเมื่อต้องโหลดหน้าใหม่ แม้ยังไม่ต้องเลือก victim',[field('Hit หรือ Fault','Fault')]),
      ...r.trace.map((t,i)=>{
        const last=t.before.map(p=>p===null?'—':r.trace.slice(0,i).map((s,j)=>s.page===p?j+1:0).reduce((a,b)=>Math.max(a,b),0));
        const context=formula(`ขอ page ${t.page}\nก่อนทำ [F0 | F1 | F2] = [${t.before.map(p=>p??'—').join(' | ')}]\nFault สะสมก่อนรอบนี้ = ${t.faults-(t.hit?0:1)}`)+(r.algorithm==='lru'?`<p>อ้างอิงล่าสุดของ F0–F2 ที่ลำดับ: [${last.join(', ')}]</p>`:'')+(['fifo','second'].includes(r.algorithm)?`<p>คิวก่อนทำ (page): ${t.queueBefore.join(' → ')||'ว่าง'}</p>`:'')+(['second','nru'].includes(r.algorithm)?`<p>R ก่อนทำ: [${t.rBefore.join(', ')}]${t.reset?'; ก่อนรอบนี้ให้ reset R ทุกตัวเป็น 0':''}</p>`:'');
        return question(`Reference ${t.step}: page ${t.page}`,'เป็น Hit หรือ Fault? เติมสถานะ frames หลังรอบนี้และ Fault สะสม',context,replacementRules[r.algorithm]+'; ช่องว่างพิมพ์ — หรือ -',[field('Hit หรือ Fault',t.hit?'Hit':'Fault'),...t.after.map((p,j)=>field('F'+j,p??'—')),field('Fault สะสม',t.faults)]);
      }),
      question('สรุป Page replacement','หา Hits และ Fault rate',`<p>References ทั้งหมด ${r.refs.length} ครั้ง; Faults ${r.faults} ครั้ง</p>`,'Hits = จำนวนครั้งทั้งหมด − faults; Fault rate = faults / references × 100',[field('Hits',r.hits,'ครั้ง'),field('Fault rate',r.rate*100,'%')])
    ];
    if(kind==='fat')return [
      question('แปลงหน่วย','แปลง Disk, Block และ Pointer เป็น bytes',`<p>${convert()}</p>`,'GB คูณ 2³⁰, KB คูณ 1,024, bits หาร 8',[field('Disk',r.diskBytes,'bytes'),field('Block',r.blockBytes,'bytes'),field('Pointer',4,'bytes')]),
      question('นับ Disk blocks','Disk นี้มีกี่ blocks?',`<p>Disk = ${N(r.diskBytes)} bytes; Block = ${N(r.blockBytes)} bytes</p>`,'จำนวน blocks = disk bytes / block bytes',[field('Disk blocks',r.blocks,'blocks')]),
      question('หาขนาด FAT','FAT ใช้กี่ bytes และกี่ MiB?',`<p>Disk มี ${N(r.blocks)} blocks; FAT หนึ่ง entry ต่อ disk block; entry ละ 4 bytes</p>`,'คูณจำนวน blocks ด้วยขนาด entry; แปลง bytes เป็น MiB โดยหาร 2²⁰',[field('FAT',r.fatBytes,'bytes'),field('FAT',r.fatBytes/2**20,'MiB')]),
      question('นับ Single indirect pointers','หนึ่ง indirect block เก็บ pointers ได้กี่ตัว?',`<p>Block = ${N(r.blockBytes)} bytes; Pointer = 4 bytes</p>`,'หาร block size ด้วย pointer size แล้วปัดลง',[field('Pointers',r.entries,'ตัว')]),
      question('หาขนาดไฟล์สูงสุด','โครงสร้าง inode นี้ชี้ข้อมูลได้มากที่สุดกี่ bytes?',`<p>${r.direct} direct pointers + 1 single indirect pointer; indirect block ชี้ได้ ${N(r.entries)} data blocks; block ละ ${N(r.blockBytes)} bytes</p>`,'(direct + จำนวน pointers ใน single indirect) × block bytes; ไม่นับ indirect block เป็นข้อมูลไฟล์',[field('ขนาดไฟล์สูงสุด',r.maxFileBytes,'bytes')])
    ];
    if(kind==='disk')return [
      question('เลือกคำขอแรก','จากตำแหน่งเริ่มต้น ต้องให้บริการ request ใดก่อน?',`<p>Requests ตามลำดับ: ${r.requests.join(', ')}; Start = ${r.start}</p><p>Algorithm: ${E(r.algorithm.toUpperCase())}${r.variant?' / LOOK เริ่ม'+(r.direction==='up'?'ขึ้น':'ลง'):''}; ทุก request พร้อมตั้งแต่ต้น</p>`,'FCFS ใช้ลำดับเดิม; SSTF เลือกระยะใกล้ที่สุด (เสมอใช้ลำดับเดิม); LOOK ไปตามทิศก่อนกลับที่ request สุดท้าย',[field('Request แรก',r.order[0])]),
      ...r.trace.map((t,i)=>question(`เคลื่อนหัวอ่านรอบ ${i+1}`,'ระยะช่วงนี้และระยะสะสมเท่ากับเท่าไร?',`<p>หัวอ่านเคลื่อนจาก ${t.from} ไป ${t.to}; ระยะสะสมก่อนรอบนี้ ${N(r.trace.slice(0,i).reduce((s,x)=>s+x.distance,0))} cylinders</p>`,'ระยะช่วงนี้ = |ตำแหน่งถัดไป − ตำแหน่งปัจจุบัน|; บวกเข้าระยะสะสม',[field('ระยะช่วงนี้',t.distance,'cylinders'),field('ระยะสะสม',r.trace.slice(0,i+1).reduce((s,x)=>s+x.distance,0),'cylinders')])),
      question('รวม Movement','ระยะเคลื่อนที่ทั้งหมดเท่ากับกี่ cylinders?',`<p>ระยะแต่ละช่วง: ${r.trace.map(t=>t.distance).join(', ')} cylinders</p>`,'บวกระยะทุกช่วง ใช้ค่าสัมบูรณ์เพื่อไม่ให้ทิศทางหักล้างกัน',[field('Movement รวม',r.total,'cylinders')])
    ];
    if(kind==='free')return [
      question('นับ Disk blocks','Disk นี้มีกี่ blocks?',`<p>${convert()}</p>`+assumption('นับรายการ free blocks เท่าจำนวน disk blocks ก่อนหัก metadata'),'แปลง Disk และ Block เป็น bytes ก่อน แล้วหาร',[field('Disk blocks',r.blocks,'blocks')]),
      question('นับช่อง Free list','หนึ่ง list block เก็บรายการว่างได้กี่รายการ?',`<p>Block = ${N(r.blockBytes)} bytes; Pointer 32 bits; จองหนึ่งช่องสำหรับ next pointer</p>`,'Pointer bytes = 32 / 8; entries = floor(block bytes / pointer bytes) − 1',[field('Entries ต่อ block',r.entriesPerBlock,'รายการ')]),
      question('หา List metadata','Free list ต้องใช้ metadata กี่ blocks?',`<p>รายการว่าง ${N(r.blocks)} รายการ; เก็บได้ ${N(r.entriesPerBlock)} รายการต่อ list block</p>`,'หารจำนวนรายการด้วย entries ต่อ block แล้ว ceil (ปัดขึ้น)',[field('List metadata',r.listBlocks,'blocks')]),
      question('หา Bitmap bytes','Bitmap ใช้กี่ bytes?',`<p>Disk มี ${N(r.blocks)} blocks; Bitmap ใช้ 1 bit ต่อ disk block</p>`,'จำนวน bits = จำนวน blocks; หาร 8 แล้วปัดขึ้นเพื่อหา bytes',[field('Bitmap',r.bitmapBytes,'bytes')]),
      question('หา Bitmap metadata','ต้องจองกี่ blocks เพื่อเก็บ bitmap?',`<p>Bitmap ${N(r.bitmapBytes)} bytes; Block ละ ${N(r.blockBytes)} bytes</p>`,'หาร bitmap bytes ด้วย block bytes แล้วปัดขึ้น',[field('Bitmap metadata',r.bitmapBlocks,'blocks')])
    ];
    throw Error('ไม่รู้จักหัวข้อบทเรียน');
  }
  const coach = (hints,mistakes=[],depends=[]) => ({hints,mistakes,depends});
  const mistake = (value,message) => ({value,message});
  function lessonCoaches(kind,r){
    if(kind==='cpu'){
      const rule={fcfs:'FCFS ให้ดูลำดับแถวเดิม ไม่เรียง burst หรือ priority ใหม่',sjf:'SJF เทียบ burst ของทุก process แล้วเลือกค่าน้อยสุด',priority:'Priority ในข้อนี้ให้เลขน้อยสำคัญกว่า',rr:'RR เริ่มจากหน้าคิวตามลำดับแถว แล้วค่อยวนรอบ'}[r.algorithm];
      return [
        [coach([rule,'คำตอบช่องนี้เป็นชื่อ PID ไม่ใช่ค่า burst หรือเลข priority','ไล่แถวของโจทย์อีกครั้ง ถ้าค่าที่ใช้จัดลำดับเท่ากัน ให้ยึดแถวที่มาก่อน'])],
        ...r.trace.map(t=>[
          coach([r.algorithm==='rr'?'RR จำกัดเวลาต่อรอบด้วย quantum':'แบบ non-preemptive ให้รันงานที่เหลือจนเสร็จ',r.algorithm==='rr'?`เทียบ quantum ${N(r.quantum)} กับงานที่เหลือ ${N(t.remainingBefore)} s`:`ก่อนรอบนี้มีงานค้าง ${N(t.remainingBefore)} s โดยไม่แบ่ง quantum`,r.algorithm==='rr'?'เลือกค่าที่น้อยกว่าระหว่างสองค่านั้น ไม่บวกเข้าด้วยกัน':'ช่องนี้ถามระยะเวลาที่ใช้ CPU ไม่ใช่เวลา ณ สิ้นสุดช่วง'],r.algorithm==='rr'?[mistake(t.remainingBefore,'คุณอาจใช้เวลางานที่เหลือทั้งหมด ลองเช็กว่ารอบนี้เกิน quantum หรือไม่'),mistake(r.quantum,'อย่าใช้ quantum เต็มเสมอ ให้เช็กว่างานที่เหลือสั้นกว่า quantum หรือไม่')]:[]),
          coach(['เวลาสิ้นสุดเป็นตำแหน่งบนเส้นเวลา ต้องรวมเวลาเริ่มด้วย',`เวลาสิ้นสุด = ${N(t.start)} + เวลาที่รันในช่องแรก`,'ใช้เวลาที่รันที่ตรวจถูกแล้ว นำไปบวกเวลาเริ่ม ไม่ใช่บวกกับงานทั้งหมด'],[mistake(t.duration,'ค่านี้เป็นเวลาที่รันในช่วงเดียว ยังไม่ได้บวกเวลาเริ่ม')],[0]),
          coach(['งานที่เหลือคือจำนวนงานก่อนรัน หักเฉพาะเวลาที่รันรอบนี้',`งานที่เหลือใหม่ = ${N(t.remainingBefore)} − เวลาที่รันในช่องแรก`,'ถ้ารันครบงานที่ค้างอยู่ งานจะเหลือศูนย์; ถ้ายังเหลือจึงนำกลับท้ายคิว'],[mistake(t.remainingBefore,'ค่านี้ยังเป็นงานก่อนรัน ต้องหักเวลาที่ใช้ไปในรอบนี้ด้วย')],[0])
        ]),
        ...r.processes.map(p=>[
          coach(['Turnaround นับตั้งแต่มาถึงจนเสร็จ ไม่ใช่เฉพาะเวลาที่ใช้ CPU',`Turnaround = Completion − Arrival = ${N(p.completion)} − 0`,'สำหรับ RR ให้อ่าน completion จากปลายช่วงสุดท้ายที่ process นี้รัน'],[mistake(p.burst,'ค่านี้คือ burst ซึ่งนับเฉพาะเวลาที่ใช้ CPU ยังไม่รวมเวลารอ')]),
          coach(['Waiting เป็นเวลาที่ไม่ได้ใช้ CPU จึงต้องหัก burst ออกจาก turnaround','Waiting = Turnaround − Burst',`ใช้ Turnaround ในช่องแรก แล้วลบ burst ${N(p.burst)} s`],[mistake(p.turnaround,'ค่านี้ยังรวมเวลาที่ใช้ CPU อยู่ ต้องหัก burst ออกก่อน')],[0])
        ]),
        [coach(['ค่าเฉลี่ยต้องรวม turnaround ของทุก process แล้วหารจำนวน process',`ผลรวม turnaround = ${r.processes.map(p=>N(p.turnaround)).join(' + ')}`,`หารผลรวมด้วย ${r.processes.length}; ตอบทศนิยมอย่างน้อย 2 ตำแหน่งได้`],[mistake(r.processes.reduce((s,p)=>s+p.turnaround,0),'นี่อาจเป็นผลรวม ยังไม่ได้หารจำนวน process')]),coach(['เฉลี่ย waiting แยกจาก turnaround อย่านำสองประเภทมารวมกัน',`ผลรวม waiting = ${r.processes.map(p=>N(p.waiting)).join(' + ')}`,`หารผลรวมด้วย ${r.processes.length}; ตอบทศนิยมอย่างน้อย 2 ตำแหน่งได้`],[mistake(r.processes.reduce((s,p)=>s+p.waiting,0),'นี่อาจเป็นผลรวม waiting ยังไม่ได้หารจำนวน process')])]
      ];
    }
    if(kind==='address')return [
      [coach(['ข้อนี้ใช้ KB แบบฐาน 2: 1 KB = 1,024 bytes','Page size เป็น 4 KB ให้ใช้ 4 × 1,024','บวก 1,024 ให้ครบ 4 ชุด หรือแยกเป็น 4 × (1,000 + 24) แล้วรวม'],[mistake(4000,'คุณอาจใช้ 1 KB = 1,000 bytes แต่บทเรียนนี้ใช้หน่วยฐาน 2 ตามรูปแบบใน Lecture')])],
      [coach(['หา page number ด้วยผลหารจำนวนเต็ม โดยเริ่มนับ page ที่ 0',`ตั้ง ${N(r.virtual)} ÷ 4,096 แล้วเก็บเฉพาะส่วนจำนวนเต็ม`,'ลองหาว่ามี page เต็ม ๆ กี่หน้า โดย page × 4,096 ต้องไม่เกิน VA และหน้าถัดไปต้องเกิน'],[mistake(r.virtual/4096,'ถ้าผลหารมีเศษ ต้อง floor (ปัดลง) ก่อนใช้เป็น page number'),mistake(r.page+1,'คุณอาจเริ่มนับหน้าเป็น 1 หรือปัดขึ้น; ข้อนี้เริ่มนับที่ 0 และปัดลง')])],
      [coach(['Offset คือเศษภายในหน้า ไม่ใช่หมายเลขหน้า',`Offset = ${N(r.virtual)} − (${r.page} × 4,096)`,'หาตำแหน่งต้นหน้าด้วย page × 4,096 ก่อน แล้วลบออกจาก VA; offset ต้องอยู่ระหว่าง 0 กับ 4,095'],[mistake(r.page,'คุณอาจใส่ page number ในช่อง offset ทั้งสองค่าใช้คนละความหมาย')])],
      [coach(['อ่านตารางจากคอลัมน์ Page ก่อน แล้วจึงมอง Present',`ค้นหาแถว Page ${r.page}; อย่าเลือกแถวจากเลข frame`,'คำตอบเป็น bit ในคอลัมน์ Present (0 หรือ 1) ไม่ใช่หมายเลข frame'])],
      [r.fault?coach(['ก่อนใช้สูตร PA ต้องมี mapping ที่ใช้ได้ใน RAM','Present = 0 หมายถึงยังใช้ frame ในแถวนี้แปลที่อยู่ไม่ได้','คิดก่อนว่า OS ต้องโหลดหน้าและปรับ page table หรือยัง; ตอบ ได้ หรือ ไม่ได้']):coach(['เปลี่ยนเฉพาะ page เป็น frame และใช้ offset เดิม','PA = frame × page size + offset',`ตั้ง ${r.frame} × 4,096 + ${N(r.offset)}; คูณก่อนแล้วจึงบวก offset`],[mistake(r.frame*4096,'คุณอาจหาตำแหน่งต้น frame แล้ว แต่ยังไม่ได้บวก offset'),mistake(r.virtual,'ค่านี้คือ virtual address ต้องใช้ frame number จาก page table เพื่อหาที่อยู่จริง')])]
    ];
    if(kind==='fat')return [
      [coach(['ขนาด Disk ต้องแปลงจาก GB เป็น bytes ด้วยฐาน 2',`Disk bytes = ${N(r.diskGB)} × 2³⁰`,'2³⁰ คือ 1,073,741,824 ให้นำไปคูณขนาด disk เป็น GB'],[mistake(r.diskGB*1e9,'คุณอาจใช้ฐาน 10 แต่บทเรียนนี้ใช้หน่วยฐาน 2 โดย GB = 2³⁰ bytes')]),coach(['ขนาด Block ใช้ 1 KB = 1,024 bytes',`Block bytes = ${N(r.blockKB)} × 1,024`,'คูณจำนวน KB ด้วย 1,024 ไม่ใช่ 1,000'],[mistake(r.blockKB*1000,'คุณอาจใช้ KB แบบฐาน 10; ข้อนี้ใช้ 1,024 bytes ต่อ KB')]),coach(['หน่วย bits กับ bytes ต่างกัน; 1 byte มี 8 bits','Pointer bytes = pointer bits / 8','นำ 32 หาร 8 ก่อน อย่านำ 32 bits ไปใช้เป็นขนาด bytes โดยตรง'],[mistake(32,'ค่านี้ยังเป็น bits ต้องแปลงเป็น bytes ก่อน')])],
      [coach(['จำนวน blocks เท่ากับพื้นที่รวม หารด้วยขนาดหนึ่ง block','ต้องให้ Disk และ Block เป็น bytes ทั้งคู่ก่อนหาร',`ตั้ง ${N(r.diskBytes)} ÷ ${N(r.blockBytes)}; หน่วย bytes หักล้าง เหลือ blocks`])],
      [coach(['FAT ใช้หนึ่ง entry ต่อ disk block ไม่ใช่หนึ่ง entry ต่อ byte',`FAT bytes = ${N(r.blocks)} × ขนาด entry เป็น bytes`,'Entry 32 bits ต้องหาร 8 ก่อน แล้วค่อยคูณจำนวน entries'],[mistake(r.blocks*32,'คุณอาจคูณด้วย 32 bits โดยยังไม่ได้แปลง entry เป็น bytes')]),coach(['ต้องหาขนาด FAT เป็น bytes ให้ถูกก่อน แล้วจึงเปลี่ยนเป็น MiB','MiB = FAT bytes / 2²⁰','นำคำตอบ bytes ในช่องแรกหาร 1,048,576; อย่าหารแค่ 1,024'],[mistake(r.fatBytes/1024,'หาร 1,024 ครั้งเดียวจะได้ KiB; ถ้าต้องการ MiB ต้องหารอีกครั้ง')],[0])],
      [coach(['Indirect block เก็บ pointers โดยแต่ละตัวใช้พื้นที่ของมัน','จำนวน pointers = floor(block bytes / pointer bytes)',`ตั้ง floor(${N(r.blockBytes)} / 4); ต้องหารเพื่อหาว่าบรรจุได้กี่ตัว`],[mistake(Math.floor(r.blockBytes/32),'คุณอาจใช้ 32 bits เป็น 32 bytes; pointer จริงใช้ 32/8 bytes')])],
      [coach(['นับ data blocks จาก direct และ single indirect ก่อน แล้วค่อยคิด bytes',`Data blocks = ${r.direct} + ${N(r.entries)}` ,`ขนาดไฟล์ = (${r.direct} + ${N(r.entries)}) × ${N(r.blockBytes)} bytes; indirect block เองเก็บ metadata ไม่นับเป็นเนื้อหาไฟล์`],[mistake(r.maxFileBytes+r.blockBytes,'คุณอาจนับ indirect block เป็นข้อมูลไฟล์ด้วย แต่ block นั้นเก็บ pointers'),mistake(r.entries*r.blockBytes,'คุณอาจนับเฉพาะ single indirect และลืม direct blocks')])]
    ];
    if(kind==='replacement')return [
      [coach(['แยกคำว่า “ต้องโหลดหน้าใหม่” ออกจาก “ต้องไล่หน้าเก่าออก”','การมี frame ว่างทำให้ไม่ต้องหา victim แต่ยังอาจต้องโหลดหน้าใหม่','เลือก Hit เมื่อพบหน้าที่ขออยู่ก่อนแล้ว; เลือก Fault เมื่อต้องโหลดหน้าเข้ามา แม้ยังมีช่องว่าง'])],
      ...r.trace.map(t=>[
        coach(['ค้นหา page ที่ขอในสถานะ frames ก่อนทำรอบนี้',`เปรียบเทียบ page ${t.page} กับ [${t.before.map(p=>p??'—').join(' | ')}] ทีละช่อง`,'พบอยู่แล้วคือ Hit; ไม่พบและต้องโหลดใหม่คือ Fault อย่าดูสถานะหลังทำแล้วมาตัดสินย้อนหลัง']),
        ...t.after.map((p,j)=>coach(['อัปเดตเฉพาะ frame ที่เกี่ยวข้อง ไม่ต้องใส่ page ใหม่ลงทุกช่อง',replacementRules[r.algorithm],`ดูว่า F${j} เป็นช่องว่างแรกหรือ victim ที่ถูกเลือกหรือไม่; ถ้าไม่ใช่ให้คงค่าเดิม ${t.before[j]??'—'}; ถ้าใช่จึงใส่หน้าที่ขอ`],[mistake(t.before[j]??'—','คุณอาจคงค่าเดิมไว้ ลองเช็กว่าช่องนี้เป็นช่องที่ต้องเติมหรือถูกเลือกแทนที่หรือไม่'),mistake(t.page,'คุณอาจใส่หน้าที่ขอในช่องที่ไม่ใช่ victim; กรณี Hit ให้คงสถานะ frames เดิม')])),
        coach(['เพิ่ม Fault เฉพาะรอบที่ต้องโหลดหน้าใหม่','Fault สะสมใหม่ = Fault ก่อนรอบนี้ + (Fault รอบนี้ ? 1 : 0)',`เริ่มจากยอดก่อนรอบนี้ ${t.faults-(t.hit?0:1)} แล้วตัดสินจาก Hit/Fault ของรอบนี้ก่อนบวก`],[],[0])
      ]),
      [coach(['Hits และ Faults ต้องรวมกันได้จำนวน references','Hits = references ทั้งหมด − faults',`ตั้ง ${r.refs.length} − ${r.faults} แล้วลบ; อย่านับเฉพาะหน้าที่ไม่ซ้ำกัน`]),coach(['Fault rate เป็นสัดส่วนของ Faults จากการอ้างอิงทั้งหมด แล้วแปลงเป็นเปอร์เซ็นต์','Fault rate (%) = faults / references × 100',`ตั้ง ${r.faults} / ${r.refs.length} × 100; อย่าลืมคูณ 100 และตอบทศนิยม 2 ตำแหน่งได้`],[mistake(r.rate,'คุณอาจตอบเป็นสัดส่วนระหว่าง 0 ถึง 1 แต่ช่องนี้ถามเป็นเปอร์เซ็นต์')])]
    ];
    if(kind==='free')return [
      [coach(['จำนวน blocks = disk bytes / block bytes','แปลง GB ด้วย 2³⁰ และ KB ด้วย 1,024 ก่อนหาร',`ตั้ง (${N(r.diskGB)} × 2³⁰) / (${N(r.blockKB)} × 1,024)`])],
      [coach(['List block ต้องเก็บทั้งรายการว่างและ next pointer','หาจำนวนช่องทั้งหมดก่อน แล้วหักช่องสำหรับ next pointer',`ตั้ง floor(${N(r.blockBytes)} / 4) − 1; เพราะ 32 bits = 4 bytes`],[mistake(r.slots,'คุณอาจนับช่องทั้งหมด แต่ยังไม่ได้จองหนึ่งช่องให้ next pointer')])],
      [coach(['จำนวน list blocks ต้องเพียงพอเก็บทุกรายการ จึงปัดขึ้น','List blocks = ceil(จำนวนรายการ / entries ต่อ block)',`ตั้ง ceil(${N(r.blocks)} / ${N(r.entriesPerBlock)}); แม้เหลือรายการไม่เต็มกลุ่ม ก็ต้องจองอีกหนึ่ง block`],[mistake(Math.floor(r.blocks/r.entriesPerBlock),'คุณอาจปัดลง ทำให้รายการท้าย ๆ ไม่มีที่เก็บ ต้องใช้ ceil')])],
      [coach(['Bitmap ใช้ 1 bit ต่อ disk block ไม่ใช่ 1 byte','Bitmap bytes = ceil(จำนวน disk blocks / 8)',`ตั้ง ceil(${N(r.blocks)} / 8); แบ่งกลุ่มละ 8 bits ให้เป็นหนึ่ง byte`],[mistake(r.blocks,'ค่านี้เป็นจำนวน bits ของ bitmap ยังไม่ได้หาร 8 เป็น bytes')])],
      [coach(['ขั้นนี้เปลี่ยนจากขนาด bitmap เป็นจำนวน blocks ที่เก็บมัน','Bitmap blocks = ceil(bitmap bytes / block bytes)',`ตั้ง ceil(${N(r.bitmapBytes)} / ${N(r.blockBytes)}); ตรวจว่าใช้ค่า bytes ของ bitmap ไม่ใช่ bits`],[mistake(Math.ceil(r.bitmapBits/r.blockBytes),'คุณอาจนำจำนวน bits มาหาร block bytes โดยยังไม่ได้หาร 8')])]
    ];
    if(kind==='disk')return [
      [coach([r.algorithm==='fcfs'?'FCFS เลือกตามลำดับคำขอเดิม':r.algorithm==='sstf'?'SSTF เลือกระยะใกล้หัวอ่านที่สุด ไม่ใช่เลข cylinder น้อยที่สุด':`LOOK เริ่มทิศ${r.direction==='up'?'ขึ้น':'ลง'} ให้พิจารณาฝั่งนั้นก่อน`,`หัวอ่านเริ่ม ${r.start}; คำขอตามลำดับคือ ${r.requests.join(', ')}`,r.algorithm==='sstf'?`เขียน |request − ${r.start}| ของทุกตัวแล้วเปรียบเทียบ; ถ้าระยะเสมอเลือกคำขอที่มาก่อน`:r.algorithm==='fcfs'?'อย่าเรียงตัวเลข request ใหม่ ให้ไล่อ่านจากซ้ายไปขวา':`เลือกคำขอฝั่ง${r.direction==='up'?'ไม่น้อยกว่า':'ไม่มากกว่า'} ${r.start} ที่ถึงก่อนตามทิศ; ถ้าฝั่งนั้นว่างจึงกลับทิศ`])],
      ...r.trace.map((t,i)=>[
        coach(['ระยะเป็นขนาดการเคลื่อนที่ จึงไม่ติดลบ','ระยะช่วงนี้ = |ตำแหน่งถัดไป − ตำแหน่งปัจจุบัน|',`ตั้ง |${t.to} − ${t.from}|; ลบก่อน แล้วทำผลลัพธ์ให้เป็นค่าสัมบูรณ์`],[mistake(t.to-t.from,'คุณอาจลืมค่าสัมบูรณ์ ระยะทางต้องไม่เป็นลบ'),mistake(t.to,'อย่าใช้หมายเลข cylinder ปลายทางเป็นระยะ ให้ลบตำแหน่งต้นทางก่อน')]),
        coach(['ระยะสะสมต้องรวมช่วงก่อนหน้าด้วย ไม่ใช่เฉพาะช่วงนี้',`ก่อนรอบนี้สะสม ${N(r.trace.slice(0,i).reduce((s,x)=>s+x.distance,0))} cylinders`,'นำระยะช่วงนี้จากช่องแรก ไปบวกยอดสะสมก่อนรอบนี้ อย่าลบเมื่อกลับทิศ'],[mistake(t.distance,'คุณอาจตอบเฉพาะระยะช่วงนี้ โดยยังไม่รวมระยะช่วงก่อนหน้า')],[0])
      ]),
      [coach(['รวมระยะที่เดินทางจริงทุกช่วง แม้จะย้อนกลับ','ระยะแต่ละช่วงคือ '+r.trace.map(t=>t.distance).join(' + '),'บวกค่าสัมบูรณ์ของทุกช่วง ไม่ใช้เพียงผลต่างระหว่างจุดเริ่มต้นกับจุดสุดท้าย'],[mistake(Math.abs(r.order.at(-1)-r.start),'คุณอาจใช้ระยะจากจุดเริ่มถึงจุดสุดท้าย ซึ่งละเลยเส้นทางที่เคลื่อนระหว่างทาง')])]
    ];
    throw Error('ไม่รู้จักหัวข้อคำใบ้');
  }
  function lessonQuestions(kind,r){
    const questions=rawLessonQuestions(kind,r),coaches=lessonCoaches(kind,r);
    return questions.map((q,i)=>({...q,fields:q.fields.map((f,j)=>({...f,coach:{...coaches[i][j],label:f.label}}))}));
  }
  function diagnoseLessonAnswer(value,expected,guidance,attempt=1,dependencies=[]){
    const label=guidance.label||'คำตอบ',raw=String(value).trim();
    if(checkLessonAnswer(raw,expected))return {correct:true,message:`${label}: ถูกต้องแล้ว`,hints:[]};
    if(!raw)return {correct:false,format:true,message:`${label}: ยังไม่ได้ตอบ ลองกรอกค่าของช่องนี้ก่อน`,hints:[]};
    if(typeof expected==='number'&&!Number.isFinite(Number(raw.replace(/,/g,''))))return {correct:false,format:true,message:`${label}: ต้องกรอกตัวเลข โดยไม่ใส่หน่วยในช่อง เช่น 1,024 หรือ 4.33`,hints:[]};
    const known=(guidance.mistakes||[]).find(x=>!checkLessonAnswer(x.value,expected)&&checkLessonAnswer(raw,x.value));
    const base=known?known.message:'คำตอบยังไม่ตรงกับกติกาหรือสูตรของขั้นนี้ ลองตรวจวิธีคิดด้านล่าง';
    const dependency=dependencies.length?` เริ่มเช็กช่อง ${dependencies.map(x=>'“'+x+'”').join(', ')} ก่อน เพราะช่องนี้ใช้ผลจากช่องนั้น` : '';
    const level=Math.max(1,Math.min(3,Number(attempt)||1));
    return {correct:false,message:`${label}: ${base}${dependency}`,hints:(guidance.hints||[]).slice(0,level)};
  }
  let guideFeedbackSerial=0;

  function checkLessonAnswer(value,expected){
    const raw=String(value).trim();if(!raw)return false;
    if(typeof expected==='number'){
      const actual=Number(raw.replace(/,/g,''));if(!Number.isFinite(actual))return false;
      return Math.abs(actual-expected)<=(Number.isInteger(expected)?Math.abs(expected)*Number.EPSILON*4:0.005000001);
    }
    const normalize=s=>String(s).trim().toLocaleLowerCase().replace(/^(-|empty|ว่าง)$/,'—');
    return normalize(raw)===normalize(expected);
  }
  function guided(items,full,questions){
    const feedbackId="guide-feedback-"+(++guideFeedbackSerial);
    if(items.length!==questions.length)throw Error('ขั้นตอนกับคำถามไม่ตรงกัน');
    return `<section class="tutor-guide" data-guide aria-label="สอนคำนวณทีละหน้า"><header><div class="guide-topline"><span class="tutor-pill">สอนทำทีละหน้า</span><button type="button" class="btn" data-guide-action="focus">แก้โจทย์ / เลือกหัวข้อ</button></div><h3>ลองตอบก่อน แล้วค่อยดูวิธีทำ</h3><p>พิมพ์คำตอบเอง → ตรวจหรือเปิดเฉลย → ไปหน้าถัดไป</p></header><div class="guide-status" role="status" aria-live="polite" aria-atomic="true">ขั้นที่ 1 จาก ${items.length}: ${E(questions[0].title)}</div><progress class="guide-progress" value="1" max="${items.length}" aria-label="ความคืบหน้าวิธีทำ"></progress><div class="guide-pages">${items.map(([title,body],i)=>{const q=questions[i];return `<article data-guide-step${i?' hidden':''}><h4 tabindex="-1">${E(q.title)}</h4><div class="guide-context">${q.context}</div><p class="guide-question">${E(q.prompt)}</p><div class="guide-inputs">${q.fields.map((f,j)=>`<label>${E(f.label)}${f.unit?` <span>(${E(f.unit)})</span>`:''}<input class="cin" data-guide-answer data-expected="${E(JSON.stringify(f.answer))}" data-coach="${E(JSON.stringify(f.coach))}" aria-describedby="${feedbackId}-${i}-${j}" aria-label="${E(f.label+(f.unit?' ('+f.unit+')':''))}" ${typeof f.answer==='number'?'inputmode="decimal"':''} autocomplete="off" placeholder="ลองตอบที่นี่"><span class="guide-field-feedback" id="${feedbackId}-${i}-${j}"></span></label>`).join('')}</div><details class="guide-working"><summary>ทดวิธีคิดของคุณ</summary><textarea rows="3" aria-label="ทดวิธีคิดขั้นที่ ${i+1}" placeholder="จดสูตรหรือวิธีคิดของขั้นนี้"></textarea></details><div class="guide-answer-actions"><button type="button" class="btn pri" data-guide-action="check">ตรวจคำตอบ</button><button type="button" class="btn" data-guide-action="hint" aria-expanded="false">คำใบ้ทีละนิด</button><button type="button" class="btn" data-guide-action="reveal" aria-expanded="false">ดูเฉลยขั้นนี้</button></div><p class="guide-feedback" role="status" aria-live="polite"></p><div class="guide-hint" hidden>${E(q.hint)}</div><div class="guide-solution" hidden><h5>เฉลยและวิธีทำขั้นนี้</h5><p>${q.fields.map(f=>`${E(f.label)} = <strong>${E(typeof f.answer==='number'?N(f.answer):f.answer)}</strong> ${E(f.unit)}`).join('<br>')}</p>${body}</div></article>`}).join('')}</div><nav class="guide-controls" aria-label="เปลี่ยนหน้าบทเรียน"><button type="button" class="btn" data-guide-action="prev" disabled>ย้อนกลับ</button><button type="button" class="btn pri" data-guide-action="next" disabled>ถัดไป</button><button type="button" class="btn" data-guide-action="reset">เริ่มใหม่</button></nav><p class="guide-gate">ลองตอบแล้วกดตรวจ หรือเปิดเฉลยขั้นนี้ เพื่อไปต่อ</p><section class="guide-ledger"><h4>ตารางคำตอบสะสม</h4><p>เติมเมื่อคุณตอบถูกหรือเปิดเฉลย · ? คือหน้าที่กำลังทำ</p>${table(['ขั้น','สิ่งที่หา','คำตอบ'],questions.map((q,i)=>[i+1,E(i?'ยังไม่ถึงขั้นนี้':q.title),`<span data-ledger-index="${i}">${i?'·':'?'}</span>`]))}</section></section><details class="tutor-full" hidden><summary>ทำครบแล้ว · ดูตารางสรุปและวิธีทำทั้งหมด</summary>${full}</details>`;
  }

  function illustrate(items,renderer){
    items.forEach((item,i)=>{
      const body=renderer?.(i);
      item[1]=body||'<p class="paging-note" role="status">โหลดภาพชี้จุดไม่สำเร็จ ลองรีเฟรชหน้าเพื่อดูคำอธิบายพร้อมรูป</p>'+item[1];
    });
    return items;
  }
  function teachSchedule(r){
    const rules={fcfs:'FCFS เลือกตามลำดับแถวและรันจนเสร็จ',sjf:'SJF เรียง burst จากน้อยไปมาก แล้วรันจนเสร็จ',priority:'Priority เรียงเลข priority จากน้อยไปมาก แล้วรันจนเสร็จ',rr:`Round Robin ให้รันครั้งละไม่เกิน ${N(r.quantum)} s แล้วนำงานที่ยังเหลือไปท้ายคิว`};
    const items=[['อ่านโจทย์และเลือกกติกา',assumption('ทุก process มาถึงเวลา 0; ไม่มี I/O และไม่นับ context switch; SJF/Priority เป็น non-preemptive; ถ้าเสมอใช้ลำดับแถวเดิม')+`<p>${E(rules[r.algorithm])}</p>`+table(['Process','Burst (s)','Priority'],r.processes.map(p=>[E(p.pid),N(p.burst),p.priority]))]];
    r.trace.forEach((t,i)=>items.push([`รอบ ${i+1}: ให้ CPU กับ ${t.pid}`,`<p>คิวก่อนเลือก: ${E(t.queueBefore.join(' → '))}</p><p>${E(rules[r.algorithm])}</p>`+formula(`เวลาที่รัน = ${r.algorithm==='rr'?`min(quantum, งานที่เหลือ) = min(${N(r.quantum)}, ${N(t.remainingBefore)})` : N(t.remainingBefore)} = ${N(t.duration)} s\nเวลาสิ้นสุดช่วง = ${N(t.start)} + ${N(t.duration)} = ${N(t.end)} s\nงานที่เหลือ = ${N(t.remainingBefore)} − ${N(t.duration)} = ${N(t.remaining)} s`)+`<p>${t.remaining?'ยังไม่เสร็จ นำกลับท้ายคิว':'เสร็จแล้ว จด completion = '+N(t.end)+' s'} · คิวถัดไป: ${E(t.queueAfter.join(' → ')||'ว่าง')}</p><div class="gantt-flow">${[t].map(s=>`<span class="gantt-item">${E(s.pid)}<small>${N(s.start)}–${N(s.end)}</small></span>`).join('')}</div>`]));
    r.processes.forEach(p=>items.push([`หา Turnaround และ Waiting ของ ${p.pid}`,`<p>อ่าน completion จากปลายช่วงสุดท้ายที่ ${E(p.pid)} ได้ CPU: ${N(p.completion)} s</p>`+formula(`Turnaround = Completion − Arrival\n= ${N(p.completion)} − 0 = ${N(p.turnaround)} s\nWaiting = Turnaround − Burst\n= ${N(p.turnaround)} − ${N(p.burst)} = ${N(p.waiting)} s`)]));
    items.push(['หาค่าเฉลี่ยและสรุป',formula(`Average turnaround = (${r.processes.map(p=>N(p.turnaround)).join(' + ')}) / ${r.processes.length} = ${fixed(r.averageTurnaround)} s\nAverage waiting = (${r.processes.map(p=>N(p.waiting)).join(' + ')}) / ${r.processes.length} = ${fixed(r.averageWaiting)} s`)]);
    illustrate(items,CPU?.render&&(i=>CPU.render(r,i)));
    return guided(items,fullSchedule(r),lessonQuestions('cpu',r));
  }
  function pagingWorking(part,step,result,fallback){
    return Paging?.render ? Paging.render(part,step,result) : '<p class="paging-note" role="status">โหลดภาพชี้จุดไม่สำเร็จ ลองรีเฟรชหน้าเพื่อดูคำอธิบายพร้อมรูป</p>'+fallback;
  }
  function teachTranslation(r,options={}){
    const items=[
      ['อ่านข้อมูลและแปลง page size',`<p>Virtual address = ${N(r.virtual)} bytes; virtual memory 64 KB, physical memory 32 KB</p>`+formula('Page size = 4 × 1,024 = 4,096 bytes')],
      ['หารปัดลงเพื่อหา page number',formula(`Page = floor(VA / page size)\n= floor(${N(r.virtual)} / 4,096) = ${r.page}`)+`<p>นับ page เริ่มที่ 0 และใช้ผลหารจำนวนเต็ม</p>`],
      ['หาเศษเพื่อหา offset',formula(`Offset = VA − (page × page size)\n= ${N(r.virtual)} − (${r.page} × 4,096)\n= ${N(r.offset)} bytes`)+`<p>ตรวจว่า offset อยู่ในช่วง 0–4,095 bytes</p>`],
      ['เปิด page table และเช็ก present',table(['Page','Frame','Present'],pageTable.map(([frame,present],i)=>[i===r.page?`<strong>${i} (แถวที่ใช้)</strong>`:i,present?frame:'—',present]))+`<p>แถว page ${r.page}: present = ${r.present}${r.fault?' จึงเกิด page fault ต้องให้ OS โหลดหน้าก่อน':' จึงใช้ frame '+r.frame+' ได้'}</p>`],
      [r.fault?'หยุดเมื่อเกิด Page fault':'คำนวณ physical address',r.fault?'<p>ยังหา physical address ไม่ได้ เพราะหน้านี้ไม่มี mapping ที่ใช้งานได้ใน RAM ห้ามนำค่า frame ของแถวที่ present = 0 มาแทนสูตร</p>':formula(`PA = frame × page size + offset\n= ${r.frame} × 4,096 + ${N(r.offset)}\n= ${N(r.physical)} bytes`)+`<p>ใช้ offset เดิม ${N(r.offset)} bytes เพราะตำแหน่งภายในหน้าไม่เปลี่ยน</p>`]
    ];
    if(options.pagingPart)items.forEach((item,i)=>{item[1]=pagingWorking(options.pagingPart,i,r,item[1]);});
    return guided(items,fullTranslation(r),lessonQuestions('address',r));
  }
  function teachPagingHomework(part,virtual){
    if(!Number.isInteger(part)||part<1||part>5)throw Error('เลือกข้อย่อย HW3 ข้อ 1 ตั้งแต่ 1–5');
    if(part>=4)return teachTranslation(translate(virtual===undefined?(part===4?1000:30000):virtual),{pagingPart:part});
    const row=(title,context,prompt,label,value,unit,working,hints)=>({
      item:[title,working],
      question:{...question(title,prompt,context,hints[0],[field(label,value,unit)]),fields:[{...field(label,value,unit),coach:{label,hints,mistakes:[]}}]}
    });
    const offsetContext='<p>ในรูปเขียนว่า <strong>12-bit offset</strong> ส่วนนี้บอกตำแหน่ง byte ภายใน page โดยไม่เปลี่ยนเมื่อแปลงเป็น physical address</p><div class="paging-bits"><span>หมายเลข Page</span><strong>Offset · 12 bits</strong></div>';
    const frameContext='<p>อ่านช่อง Frame ใน page table เช่น <strong>010</strong> หรือ <strong>110</strong> มีตัวเลขฐานสอง 3 หลัก หมายเลข frame จึงใช้ 3 bits อย่านับ present bit ที่อยู่คนละช่องรวมเข้าไป</p>';
    const virtualContext='<p>ดูแถว <strong>Incoming virtual address</strong> ด้านล่างของรูป มีเลขฐานสอง 16 หลัก (รวมศูนย์นำหน้า) แบ่งเป็นหมายเลข page กับ offset</p><div class="paging-bits"><span>0010</span><strong>0000 0000 0100</strong></div>';
    const rows=part===1?[
      row('อ่านบิต Offset จากรูป',offsetContext,'Offset ในรูปมีกี่ bits?','Offset bits',12,'bits',offsetContext+formula('Offset ใช้ 12 bits ตามลูกศรในรูป'),['อ่านป้าย 12-bit offset ในภาพ','นับเฉพาะส่วน offset ไม่รวมหมายเลข page','หน่วยข้อนี้เป็น bits ยังไม่ใช่ bytes']),
      row('หาจำนวนตำแหน่งในหนึ่ง Page',offsetContext,'Offset 12 bits บอกตำแหน่งภายใน page ได้กี่ bytes?','Page size',4096,'bytes',`<p>แต่ละ bit มี 2 ค่า คือ 0 กับ 1 จึงมีรูปแบบได้ 2 ยกกำลังจำนวน bits หนึ่ง offset ชี้หนึ่ง byte</p>${formula('Page size = 2^12 = 4,096 bytes\nOffset ตั้งแต่ 0 ถึง 4,095 รวม 4,096 ตำแหน่ง')}`,['n bits มีได้ 2^n รูปแบบ','ตั้ง 2^12 ไม่ใช่ 12 × 2','นับจำนวนทั้งหมด ไม่ใช่ค่ามากที่สุดที่เริ่มนับจาก 0']),
      row('แปลง Page size เป็น KB','<p>หนึ่ง page มี 4,096 bytes ใช้หน่วยฐาน 2: 1 KB = 1,024 bytes</p>','Page size เป็นกี่ KB?','Page size',4,'KB',formula('Page size = 4,096 / 1,024 = 4 KB'),['แปลง bytes เป็น KB ด้วยการหาร 1,024','ตั้ง 4,096 ÷ 1,024','1,024 bytes มีสี่ชุดใน 4,096 bytes'])
    ]:part===2?[
      row('อ่านขนาดหมายเลข Frame',frameContext,'หมายเลข Frame ใช้กี่ bits?','Frame bits',3,'bits',frameContext,['ดูเลขฐานสองในช่อง Frame เช่น 010','นับตัวเลขในช่อง Frame อย่างเดียว','ไม่นับ Present bit ที่อยู่ถัดไป']),
      row('นับ Physical frames','<p>หมายเลข frame ใช้ 3 bits แต่ละ bit มี 2 ค่า</p>','RAM นี้มี frame ที่ระบุหมายเลขได้กี่ frames?','Frames',8,'frames',formula('จำนวน frames = 2^3 = 8 frames\nหมายเลข Frame ตั้งแต่ 0 ถึง 7'),['หมายเลข n bits ระบุได้ 2^n ค่า','ตั้ง 2^3','จำนวนทั้งหมดมากกว่าหมายเลขสูงสุดอยู่ 1']),
      row('คำนวณ Physical memory','<p>มี 8 frames แต่ละ frame มีขนาดเท่ากับ page คือ 4,096 bytes</p>','Physical memory มีขนาดกี่ bytes?','Physical memory',32768,'bytes',formula('Physical memory = จำนวน frames × frame size\n= 8 × 4,096 = 32,768 bytes\nตรวจอีกทาง: 3 frame bits + 12 offset bits = 15 bits\n2^15 = 32,768 bytes'),['ขนาด frame เท่ากับขนาด page','คูณ 8 frames ด้วย 4,096 bytes','อย่าใช้จำนวน virtual pages มาคิด RAM']),
      row('แปลง Physical memory เป็น KB','<p>Physical memory = 32,768 bytes; ใช้ 1 KB = 1,024 bytes</p>','Physical memory เป็นกี่ KB?','Physical memory',32,'KB',formula('Physical memory = 32,768 / 1,024 = 32 KB'),['หาร bytes ด้วย 1,024','ตั้ง 32,768 ÷ 1,024','ค่านี้เป็นขนาด RAM ไม่ใช่ virtual memory'])
    ]:[
      row('อ่านความกว้าง Virtual address',virtualContext,'Virtual address ในรูปใช้ทั้งหมดกี่ bits?','Virtual address bits',16,'bits',virtualContext+formula('4 กลุ่ม กลุ่มละ 4 bits = 16 bits'),['นับทุกหลักรวมศูนย์นำหน้า','มี 4 กลุ่ม กลุ่มละ 4 bits','อย่าใช้ความกว้าง physical address ด้านบน']),
      row('แยก Page number ออกจาก Offset','<p>Virtual address 16 bits มี offset 12 bits ส่วนที่เหลือคือ page number</p>','Page number ใช้กี่ bits?','Page number bits',4,'bits',formula('Page number bits = 16 − 12 = 4 bits'),['ความกว้างรวม = page bits + offset bits','ลบ offset ออกจากความกว้าง virtual address','ตั้ง 16 − 12']),
      row('นับ Virtual pages','<p>Page number ใช้ 4 bits จึงมีหมายเลข page ได้หลายรูปแบบ</p>','Virtual memory มีได้กี่ pages?','Virtual pages',16,'pages',formula('Virtual pages = 2^4 = 16 pages\nหมายเลข Page 0 ถึง 15'),['ใช้ 2 ยกกำลังจำนวน page bits','ตั้ง 2^4','จำนวน pages ไม่ใช่หมายเลข page สูงสุด']),
      row('คำนวณ Virtual memory','<p>มี 16 virtual pages; หนึ่ง page มีขนาด 4,096 bytes</p>','Virtual memory มีขนาดกี่ bytes?','Virtual memory',65536,'bytes',formula('Virtual memory = 16 × 4,096 = 65,536 bytes\nตรวจอีกทาง: address 16 bits → 2^16 bytes\nค่าสูงสุด 65,535 แต่มีทั้งหมด 65,536 ตำแหน่ง'),['คูณจำนวน pages ด้วย page size','ตั้ง 16 × 4,096 หรือ 2^16','อย่าสับสนกับ RAM 8 frames หรือค่าสูงสุดของ address']),
      row('แปลง Virtual memory เป็น KB','<p>Virtual memory = 65,536 bytes; ใช้ 1 KB = 1,024 bytes</p>','Virtual memory เป็นกี่ KB?','Virtual memory',64,'KB',formula('Virtual memory = 65,536 / 1,024 = 64 KB\nVirtual memory 64 KB กับ Physical memory 32 KB เป็นคนละพื้นที่'),['หาร bytes ด้วย 1,024','ตั้ง 65,536 ÷ 1,024','Virtual memory ใหญ่กว่า RAM ได้ เพราะใช้ page table จัดการ mapping'])
    ];
    rows.forEach((row,i)=>{row.item[1]=pagingWorking(part,i,null,row.item[1]);});
    return guided(rows.map(r=>r.item),rows.map(r=>section(r.item[0],r.item[1])).join(''),rows.map(r=>r.question));
  }
  function teachReplacement(r){
    const items=[['ตั้งต้น RAM ว่างและอ่านกติกา',assumption('3 frames: [F0 | F1 | F2] เริ่มว่าง เติมช่องหมายเลขต่ำสุดก่อน; ทุก reference เป็น read'+(r.algorithm==='nru'?'; M=0, reset R ก่อนลำดับ 5, 9, …; class เสมอเลือก frame ต่ำสุด':''))+`<p>${E(replacementRules[r.algorithm])}</p><p>References: ${r.refs.join(' → ')} · ไม่พบหน้าให้เพิ่ม fault แม้ยังมีช่องว่าง</p>`]];
    if(Paging?.renderReplacementIntro)items[0][1]=Paging.renderReplacementIntro(r)+items[0][1];
    r.trace.forEach(t=>items.push([`อ้างอิงครั้งที่ ${t.step}: page ${t.page} (${t.hit?'Hit':'Fault'})`,`<p class="paging-reference-note">อ่านตัวที่ <strong>${t.step}</strong> ในลำดับโจทย์ คือคำขอใช้ <strong>page ${t.page}</strong> แถว F0–F2 คือช่องใน RAM ส่วนเลขในแต่ละช่องคือหมายเลข page ที่อยู่ในช่องนั้น</p>`+formula(`ก่อนทำ [F0 | F1 | F2] = [${t.before.map(x=>x??'—').join(' | ')}]`)+(t.reset?'<p>ก่อนรอบนี้ reset R ทุก frame เป็น 0 ตามเงื่อนไข</p>':'')+`<p>${E(t.reason)}</p>`+formula(`หลังทำ [F0 | F1 | F2] = [${t.after.map(x=>x??'—').join(' | ')}]\nFault สะสม = ${t.faults}${['second','nru'].includes(r.algorithm)?`\nR หลังทำ = [${t.rAfter.join(', ')}]`:''}`)+`<p>ดูคอลัมน์กรอบสีด้านขวา: เป็นสถานะหลังคำขอนี้ ช่องเน้นสีคือ frame ที่เพิ่งถูกเข้าถึง</p>`+frameDiagram(r.trace.slice(0,t.step))]));
    items.push(['รวม Hit, Fault และอัตรา Fault',formula(`Fault = ${r.faults} ครั้ง\nHit = ${r.refs.length} − ${r.faults} = ${r.hits} ครั้ง\nFault rate = ${r.faults} / ${r.refs.length} × 100 = ${fixed(r.rate*100)}%`)]);
    illustrate(items,IO?.renderReplacement&&(i=>IO.renderReplacement(r,i)+(i>0&&i<=r.trace.length?frameDiagram(r.trace.slice(0,i)):'')));
    return guided(items,fullReplacement(r),lessonQuestions('replacement',r));
  }
  function teachInode(r){
    const context=assumption(`ใช้ block ${N(r.blockKB)} KB และ pointer 32 bits ตามข้อมูลข้อ 1; ${r.direct} direct blocks และเฉพาะ single indirect ไม่รวม double/triple ในภาพ`);
    const items=[
      ['แปลง Block และ Pointer',context+formula(`Block = ${N(r.blockKB)} × 1,024 = ${N(r.blockBytes)} bytes\nPointer = 32 / 8 = 4 bytes`)],
      ['นับ Single indirect pointers',`<p>Indirect block หนึ่งก้อนเก็บหมายเลข data blocks แต่ละหมายเลขกินพื้นที่ 4 bytes</p>`+formula(`Pointers = floor(block bytes / pointer bytes)\n= floor(${N(r.blockBytes)} / 4) = ${N(r.entries)} ตัว`)],
      ['หาขนาดไฟล์สูงสุด',formula(`Data blocks = direct + single-indirect entries\n= ${r.direct} + ${N(r.entries)} = ${N(r.dataBlocks)} blocks\nMax file size = ${N(r.dataBlocks)} × ${N(r.blockBytes)}\n= ${N(r.maxFileBytes)} bytes`)+`<p>ไม่นับ indirect block เป็นเนื้อหาไฟล์ เพราะ block นั้นใช้เก็บ pointers</p>`]
    ];
    illustrate(items,Storage?.renderFat&&(i=>Storage.renderFat(r,'inode',i)));
    const questions=[
      question(items[0][0],'แปลง Block และ Pointer เป็น bytes',context,'KB คูณ 1,024; bits หาร 8',[field('Block',r.blockBytes,'bytes'),field('Pointer',4,'bytes')]),
      question(items[1][0],'หนึ่ง indirect block เก็บ pointers ได้กี่ตัว?',`<p>Block ${N(r.blockBytes)} bytes; pointer 4 bytes</p>`,'หาร block bytes ด้วย pointer bytes แล้วปัดลง',[field('Pointers',r.entries,'ตัว')]),
      question(items[2][0],'inode นี้ชี้เนื้อหาไฟล์ได้สูงสุดกี่ bytes?',context,'รวม direct กับ single indirect แล้วคูณ block size',[field('ขนาดไฟล์สูงสุด',r.maxFileBytes,'bytes')])
    ];
    const hints=[[
      ['1 KB ใช้ฐาน 2 คือ 1,024 bytes',`ตั้ง ${N(r.blockKB)} × 1,024`,'เปลี่ยนหน่วยเป็น bytes ก่อนใช้สูตร'],
      ['Pointer 32 bits ไม่ใช่ 32 bytes','1 byte มี 8 bits','ตั้ง 32 ÷ 8']
    ],[['Indirect block เก็บหลาย pointers','จำนวน pointers = floor(block bytes / pointer bytes)',`ตั้ง floor(${N(r.blockBytes)} / 4)`]],[[`มี ${r.direct} direct และ ${N(r.entries)} indirect entries`,'อย่านับ indirect block เป็นเนื้อหาไฟล์',`ตั้ง (${r.direct} + ${N(r.entries)}) × ${N(r.blockBytes)}`]]];
    const coached=questions.map((q,i)=>({...q,fields:q.fields.map((f,j)=>({...f,coach:{label:f.label,hints:hints[i][j],mistakes:[]}}))}));
    return guided(items,items.map(([title,body])=>section(title,body)).join(''),coached);
  }
  function teachFat(r,scope='all'){
    if(scope==='inode')return teachInode(r);
    const items=[
    ['แปลงหน่วยก่อนใช้สูตร',formula(`Disk = ${N(r.diskGB)} × 2³⁰ = ${N(r.diskBytes)} bytes\nBlock = ${N(r.blockKB)} × 1,024 = ${N(r.blockBytes)} bytes\nPointer / FAT entry = 32 / 8 = 4 bytes`)],
    ['หาจำนวน disk blocks',formula(`Blocks = disk bytes / block bytes\n= ${N(r.diskBytes)} / ${N(r.blockBytes)} = ${N(r.blocks)} blocks`)],
    ['หาขนาด FAT',`<p>หนึ่ง disk block ใช้หนึ่ง FAT entry</p>`+formula(`FAT = ${N(r.blocks)} × 4 = ${N(r.fatBytes)} bytes\n= ${N(r.fatBytes)} / 2²⁰ = ${N(r.fatBytes/2**20)} MiB`)],
    ['นับ pointers ใน single indirect block',`<p>Block นี้เก็บหมายเลข data blocks โดย pointer ละ 4 bytes</p>`+formula(`Pointers = floor(${N(r.blockBytes)} / 4) = ${N(r.entries)}`)],
    ['รวม data blocks และขนาดไฟล์สูงสุด',assumption('มี '+r.direct+' direct pointers และ 1 single indirect pointer; หาขีดจำกัดจาก pointer โดยไม่จำกัดด้วยพื้นที่ว่างจริง')+formula(`Data blocks = ${r.direct} + ${N(r.entries)} = ${N(r.dataBlocks)}\nMax file = ${N(r.dataBlocks)} × ${N(r.blockBytes)}\n= ${N(r.maxFileBytes)} bytes = ${N(r.maxFileBytes/2**20)} MiB`)+`<p>Indirect block เก็บ pointers จึงไม่นับเป็นเนื้อหาไฟล์</p>`]
  ];
    const questions=lessonQuestions('fat',r);
    if(scope==='all')return guided(illustrate(items,Storage?.renderFat&&(i=>Storage.renderFat(r,scope,i))),fullFat(r),questions);
    const indices={blocks:[0,1],fat:[0,1,2]}[scope];
    if(!indices)throw Error('เลือกหัวข้อ blocks, fat หรือ inode');
    if(scope==='blocks'){
      questions[0]={...questions[0],prompt:'แปลง Disk และ Block เป็น bytes',fields:[questions[0].fields[0],questions[0].fields[1]]};
      items[0]=['แปลง Disk และ Block',formula(`Disk = ${N(r.diskGB)} × 2³⁰ = ${N(r.diskBytes)} bytes\nBlock = ${N(r.blockKB)} × 1,024 = ${N(r.blockBytes)} bytes`)];
    }
    const chosen=indices.map(i=>items[i]);
    illustrate(chosen,Storage?.renderFat&&(i=>Storage.renderFat(r,scope,i)));
    return guided(chosen,chosen.map(([title,body])=>section(title,body)).join(''),indices.map(i=>questions[i]));
  }
  function teachDisk(r){
    let total=0;
    const items=[['อ่านคำขอและกติกา',assumption(`หัวอ่านเริ่ม ${r.start}; ทุก request พร้อมตั้งแต่ต้น; SSTF เสมอใช้ลำดับเดิม${r.variant?`; LOOK เริ่ม${r.direction==='up'?'ขึ้น':'ลง'}และกลับทิศที่คำขอสุดท้าย ไม่ไปขอบ disk`:''}`)+`<p>ใช้ ${E(r.algorithm==='elevator'?'Elevator / LOOK':r.algorithm.toUpperCase())} · Requests: ${r.requests.join(', ')}</p>`]];
    const pending=[...r.requests];let reversed=false;
    r.trace.forEach((t,i)=>{
      const before=total;total+=t.distance;
      const waiting=[...pending];pending.splice(pending.indexOf(t.to),1);
      const turns=r.variant&&!reversed&&(r.direction==='up'?t.to<t.from:t.to>t.from);
      if(turns)reversed=true;
      items.push([`รอบ ${i+1}: หัวอ่าน ${t.from} ไป ${t.to}`,`<p>หัวอ่านอยู่ที่ <strong>${t.from}</strong>; คำขอที่รอ: ${waiting.join(', ')}</p><p>${E(t.reason)}</p>`+(turns?`<p><strong>กลับทิศตรงนี้:</strong> ฝั่งเดิมไม่มีคำขอเหลือแล้ว จึงกลับทิศที่ request สุดท้ายตาม LOOK ไม่เดินไปขอบ disk</p>`:'')+`<p>เลือกรับคำขอ <strong>${t.to}</strong> แล้วจึงคำนวณระยะทาง</p>`+formula(`ระยะช่วงนี้ = |${t.to} − ${t.from}| = ${t.distance} cylinders\nระยะสะสม = ${N(before)} + ${t.distance} = ${N(total)} cylinders`)+`<p>ตำแหน่งหัวอ่านใหม่ = ${t.to}</p><p>เส้นทางถึงรอบนี้: ${[r.start,...r.order.slice(0,i+1)].join(' → ')}</p>`]);
    });
    items.push(['รวมระยะทุกช่วง',formula(`Movement รวม = ${r.trace.map(t=>t.distance).join(' + ')}\n= ${N(r.total)} cylinders`)+`<p>ใช้ค่าสัมบูรณ์ทุกช่วง แม้หัวอ่านเปลี่ยนทิศ ระยะจึงไม่หักล้างกัน</p>`]);
    illustrate(items,IO?.renderDisk&&(i=>IO.renderDisk(r,i)));
    return guided(items,fullDisk(r),lessonQuestions('disk',r));
  }
  function teachFree(r,scope='all'){const items=[
    ['แปลงหน่วยและนับ disk blocks',assumption('ฐาน 2; pointer 32 bits; สมมติจำนวนรายการ free blocks เท่าจำนวน disk blocks ก่อนหัก metadata')+formula(`Disk = ${N(r.diskGB)} × 2³⁰ = ${N(r.diskBytes)} bytes\nBlock = ${N(r.blockKB)} × 1,024 = ${N(r.blockBytes)} bytes\nN = ${N(r.diskBytes)} / ${N(r.blockBytes)} = ${N(r.blocks)} blocks`)],
    ['นับช่องใน grouped free-list block',formula(`Pointer = 32 / 8 = 4 bytes\nช่องทั้งหมด = floor(${N(r.blockBytes)} / 4) = ${N(r.slots)}\nช่องรายการว่าง = ${N(r.slots)} − 1 = ${N(r.entriesPerBlock)}`)+`<p>หักหนึ่งช่องเพื่อเก็บ next pointer เชื่อมไปยัง list block ถัดไป</p>`],
    ['หา metadata blocks ของ free list',formula(`List blocks = ceil(${N(r.blocks)} / ${N(r.entriesPerBlock)})\n= ceil(${N(r.blocks/r.entriesPerBlock)}) = ${N(r.listBlocks)} blocks`)+`<p>ceil คือปัดขึ้น เพราะต้องจอง block เต็ม</p>`],
    ['แปลง bitmap จาก bits เป็น bytes',`<p>Bitmap ใช้หนึ่ง bit ต่อ disk block</p>`+formula(`Bitmap bits = ${N(r.bitmapBits)}\nBitmap bytes = ceil(${N(r.bitmapBits)} / 8) = ${N(r.bitmapBytes)} bytes`)],
    ['หา bitmap blocks และเปรียบเทียบ',formula(`Bitmap blocks = ceil(${N(r.bitmapBytes)} / ${N(r.blockBytes)})\n= ${N(r.bitmapBlocks)} blocks\nFree list = ${N(r.listBlocks)} blocks; Bitmap = ${N(r.bitmapBlocks)} blocks`)]
  ];
    const questions=lessonQuestions('free',r);
    if(scope==='all')return guided(illustrate(items,Storage?.renderFree&&(i=>Storage.renderFree(r,scope,i))),fullFree(r),questions);
    const indices={list:[0,1,2],bitmap:[0,3,4]}[scope];
    if(!indices)throw Error('เลือกหัวข้อ list หรือ bitmap');
    if(scope==='bitmap')items[4]=['หา Bitmap metadata blocks',formula(`Bitmap blocks = ceil(${N(r.bitmapBytes)} / ${N(r.blockBytes)})\n= ${N(r.bitmapBlocks)} blocks`)+`<p>หารขนาด bitmap ด้วย block size แล้วปัดขึ้น เพราะพื้นที่จัดสรรเป็น block เต็ม</p>`];
    const chosen=indices.map(i=>items[i]);
    illustrate(chosen,Storage?.renderFree&&(i=>Storage.renderFree(r,scope,i)));
    return guided(chosen,chosen.map(([title,body])=>section(title,body)).join(''),indices.map(i=>questions[i]));
  }
  function prepareHomeworkGuide(target){
    if(!target.dataset.homeworkTitle)return;
    const guide=target.querySelector('[data-guide]');
    guide.dataset.mode='teach';
    guide.querySelector('header h3').textContent=target.dataset.homeworkTitle;
    guide.querySelector('header p').textContent='อ่านคำอธิบายและวิธีแทนค่าทีละขั้น แล้วกดถัดไปเมื่อเข้าใจ';
    const first=guide.querySelector('[data-guide-step]');
    first.dataset.completed='true';first.querySelector('.guide-solution').hidden=false;
    guide.querySelector('[data-guide-action="next"]').disabled=false;
    guide.querySelector('.guide-gate').textContent='อ่านขั้นนี้แล้วกดถัดไปได้ ไม่ต้องเดาคำตอบก่อน';
    const followup=document.createElement('nav');followup.className='homework-followup';
    const button=document.createElement('button');button.type='button';button.className='btn pri';
    if(target.dataset.homeworkNext){button.dataset.homeworkNext=target.dataset.homeworkNext;button.textContent='สอนข้อต่อไป · '+target.dataset.homeworkNextLabel;}
    else{button.dataset.homeworkBack='true';button.textContent='จบข้อนี้ · กลับไปเลือกโจทย์';}
    followup.append(button);target.append(followup);
  }
  const guideRoots = new WeakSet();
  function startLesson(target){
    const panel=target.closest('.panel'),root=panel?.closest('.hw-grid')?.parentElement;if(!root)return;
    root.querySelectorAll('.is-teaching').forEach(node=>node.classList.remove('is-teaching'));
    root.querySelectorAll('.lesson-output').forEach(node=>node.classList.remove('lesson-output'));
    root.classList.add('lesson-active');panel.classList.add('is-teaching');target.classList.add('lesson-output');
    target.querySelector('[data-guide-action="focus"]').textContent=target.querySelector('[data-guide]')?.dataset.mode==='teach'?'กลับไปเลือกข้อ':'แก้โจทย์ / เลือกหัวข้อ';
    target.scrollIntoView({behavior:'instant',block:'start'});
  }
  function bindGuideControls(root){
    if(guideRoots.has(root))return;guideRoots.add(root);
    root.addEventListener('click',event=>{
      const trigger=event.target.closest('button[data-paging-zoom]');if(!trigger)return;
      const svg=trigger.closest('.paging-source')?.querySelector('.paging-source-figure');if(!svg)return;
      const dialog=document.createElement('dialog');dialog.className='paging-dialog';dialog.setAttribute('aria-label',trigger.closest('.homework-explainer')?'ขยายภาพอธิบายโจทย์':'ขยายภาพอธิบาย Paging');
      const close=document.createElement('button');close.type='button';close.className='btn';close.textContent='ปิดภาพขยาย';
      const canvas=document.createElement('div');canvas.className='paging-enlarged-canvas';canvas.append(svg.cloneNode(true));dialog.append(close,canvas);
      document.body.append(dialog);dialog.addEventListener('close',()=>{dialog.remove();if(trigger.isConnected)trigger.focus({preventScroll:true});});
      close.onclick=()=>dialog.close();dialog.showModal();close.focus();
    });
    function scrollCurrentReference(target){
      target.querySelectorAll('.replacement-frame-diagram').forEach(diagram=>{
        if(!diagram.getClientRects().length)return;
        const current=diagram.querySelector('thead [data-current-reference]');
        if(current)diagram.scrollLeft=Math.max(0,current.offsetLeft-diagram.clientWidth/2+current.offsetWidth/2);
      });
    }
    function update(guide,index){
      const pages=[...guide.querySelectorAll('[data-guide-step]')],page=pages[index];
      const teaching=guide.dataset.mode==='teach';
      if(teaching){page.dataset.completed='true';page.querySelector('.guide-solution').hidden=false;}
      guide.dataset.index=index;
      pages.forEach((p,i)=>p.hidden=i!==index);
      guide.querySelector('[data-guide-action="prev"]').disabled=index===0;
      guide.querySelector('[data-guide-action="next"]').disabled=page.dataset.completed!=='true'||index===pages.length-1;
      guide.querySelector('.guide-progress').value=index+1;
      const completed=pages.filter(p=>p.dataset.completed==='true').length;
      guide.querySelector('.guide-status').textContent=`ขั้นที่ ${index+1} จาก ${pages.length}: ${page.querySelector('h4').textContent} · ${teaching?'อ่านแล้ว':'ทำแล้ว'} ${completed}/${pages.length}`;
      guide.querySelector('.guide-gate').textContent=completed===pages.length?'ทำครบทุกขั้นแล้ว เปิดดูสรุปทั้งหมดด้านล่างได้':page.dataset.completed==='true'?'ขั้นนี้ทำแล้ว กดถัดไปเมื่อพร้อม':'ลองตอบแล้วกดตรวจ หรือเปิดเฉลยขั้นนี้ เพื่อไปต่อ';
      if(teaching)guide.querySelector('.guide-gate').textContent=completed===pages.length?'สอนครบข้อนี้แล้ว เปิดสรุปหรือไปข้อถัดไปได้':'อ่านวิธีทำขั้นนี้แล้วกดถัดไปเมื่อเข้าใจ';
      pages.forEach((p,i)=>{
        const cell=guide.querySelector(`[data-ledger-index="${i}"]`);cell.closest('tr').classList.toggle('is-current',index===i);
        cell.closest('tr').children[1].textContent=(i<=index||p.dataset.completed==='true')?p.querySelector('h4').textContent:'ยังไม่ถึงขั้นนี้';
        cell.textContent=p.dataset.completed==='true'?[...p.querySelectorAll('[data-guide-answer]')].map(input=>{const expected=JSON.parse(input.dataset.expected);return input.getAttribute('aria-label')+': '+(typeof expected==='number'?N(expected):expected)}).join(' · '):i===index?'?':'·';
      });
      guide.nextElementSibling.hidden=completed!==pages.length;
      requestAnimationFrame(()=>scrollCurrentReference(page));
    }
    function explainField(input,diagnosis){
      const target=input.parentElement.querySelector('.guide-field-feedback');
      target.dataset.tone=diagnosis.correct?'correct':'retry';
      target.innerHTML='<span class="guide-field-message">'+E(diagnosis.message)+'</span>'+(diagnosis.hints.length?'<span class="guide-hint-level">คำใบ้ '+diagnosis.hints.length+'/3</span><ol>'+diagnosis.hints.map(text=>'<li>'+E(text)+'</li>').join('')+'</ol>':'');
    }
    function fieldDiagnosis(input,inputs,advance){
      const expected=JSON.parse(input.dataset.expected),guidance=JSON.parse(input.dataset.coach);
      const wrong=!checkLessonAnswer(input.value,expected),valid=String(input.value).trim()&&(typeof expected!=='number'||Number.isFinite(Number(input.value.replace(/,/g,''))));
      if(advance&&wrong&&valid)input.dataset.hintLevel=Math.min(3,Number(input.dataset.hintLevel||0)+1);
      const dependencies=(guidance.depends||[]).filter(i=>!checkLessonAnswer(inputs[i].value,JSON.parse(inputs[i].dataset.expected))).map(i=>inputs[i].getAttribute('aria-label'));
      const diagnosis=diagnoseLessonAnswer(input.value,expected,guidance,Number(input.dataset.hintLevel||1),dependencies);
      if(diagnosis.format&&input.dataset.hintLevel)diagnosis.hints=guidance.hints.slice(0,Number(input.dataset.hintLevel));
      explainField(input,diagnosis);return diagnosis;
    }
    root.addEventListener('keydown',event=>{
      if(event.key==='Enter'&&event.target.matches('[data-guide-answer]')){event.preventDefault();event.target.closest('[data-guide-step]').querySelector('[data-guide-action="check"]').click();}
    });
    root.addEventListener('input',event=>{
      if(!event.target.matches('[data-guide-answer]'))return;
      event.target.removeAttribute('aria-invalid');
      const message=event.target.parentElement.querySelector('.guide-field-message');
      if(message)message.textContent='แก้คำตอบแล้ว กดตรวจอีกครั้งได้';
      event.target.closest('[data-guide-step]').querySelector('.guide-feedback').textContent='';
    });
    root.addEventListener('click',event=>{
      const button=event.target.closest('[data-guide-action]');if(!button||!root.contains(button))return;
      const guide=button.closest('[data-guide]'),pages=[...guide.querySelectorAll('[data-guide-step]')],action=button.dataset.guideAction;
      let index=Number(guide.dataset.index||0);const page=pages[index];
      if(action==='focus'){
        if(root.classList.contains('lesson-active')){
          root.classList.remove('lesson-active');root.querySelectorAll('.is-teaching').forEach(p=>p.classList.remove('is-teaching'));
          button.textContent='เปิดบทเรียนเต็มหน้า';root.querySelector('.calc-switch')?.scrollIntoView({behavior:'instant',block:'start'});
        }else startLesson(guide.closest('.hwout,.practice-solution'));
        return;
      }
      if(action==='hint'){
        const inputs=[...page.querySelectorAll('[data-guide-answer]')],pending=inputs.filter(input=>!checkLessonAnswer(input.value,JSON.parse(input.dataset.expected)));
        const targets=pending.length?pending:inputs;
        targets.forEach(input=>{
          const guidance=JSON.parse(input.dataset.coach),level=Math.min(3,Number(input.dataset.hintLevel||0)+1);input.dataset.hintLevel=level;
          explainField(input,{correct:false,message:guidance.label+': ลองคิดตามทีละข้อ',hints:guidance.hints.slice(0,level)});
        });
        const level=Math.max(...targets.map(input=>Number(input.dataset.hintLevel||0))),hint=page.querySelector('.guide-hint');
        hint.hidden=false;hint.textContent='เพิ่มคำใบ้ใต้ช่องที่ยังต้องลองทำแล้ว ('+level+'/3) เฉลยยังซ่อนอยู่จนกว่าจะตอบถูกครบหรือกดดูเฉลย';
        button.setAttribute('aria-expanded','true');button.textContent=level<3?'ขอคำใบ้เพิ่ม':'ทบทวนคำใบ้';return;
      }
      if(action==='check'||action==='reveal'){
        const inputs=[...page.querySelectorAll('[data-guide-answer]')],feedback=page.querySelector('.guide-feedback');
        if(action==='check'){
          let firstWrong=null;const wrongLabels=[];
          inputs.forEach(input=>{const diagnosis=fieldDiagnosis(input,inputs,true);input.setAttribute('aria-invalid',String(!diagnosis.correct));if(!diagnosis.correct){wrongLabels.push(input.getAttribute('aria-label'));if(!firstWrong)firstWrong=input;}});
          if(firstWrong){
            delete page.dataset.completed;page.querySelector('.guide-solution').hidden=true;page.querySelector('[data-guide-action="reveal"]').setAttribute('aria-expanded','false');update(guide,index);
            feedback.textContent='ถูกแล้ว '+(inputs.length-wrongLabels.length)+'/'+inputs.length+' ช่อง · ลองแก้ '+wrongLabels.join(', ')+' ตามคำอธิบายใต้ช่อง';feedback.dataset.tone='retry';firstWrong.focus();return;
          }
          feedback.textContent='ถูกต้องแล้ว ดูวิธีทำเปรียบเทียบ แล้วกดถัดไปได้';feedback.dataset.tone='correct';
        }else{feedback.textContent='เปิดเฉลยแล้ว ลองเทียบกับวิธีคิดของคุณก่อนกดถัดไป';feedback.dataset.tone='revealed';}
        page.dataset.completed='true';page.querySelector('.guide-solution').hidden=false;page.querySelector('[data-guide-action="reveal"]').setAttribute('aria-expanded','true');
        update(guide,index);return;
      }
      if(action==='reset'){
        pages.forEach(p=>{delete p.dataset.completed;p.querySelectorAll('input,textarea').forEach(input=>{input.value='';input.removeAttribute('aria-invalid');delete input.dataset.hintLevel});p.querySelector('.guide-solution').hidden=true;p.querySelector('.guide-hint').hidden=true;p.querySelector('.guide-feedback').textContent='';p.querySelectorAll('.guide-field-feedback').forEach(node=>{node.replaceChildren();delete node.dataset.tone});p.querySelector('[data-guide-action="hint"]').textContent='คำใบ้ทีละนิด';p.querySelectorAll('[aria-expanded]').forEach(b=>b.setAttribute('aria-expanded','false'));});
        guide.nextElementSibling.open=false;index=0;
      }else if(action==='next'){
        if(page.dataset.completed!=='true')return;index=Math.min(pages.length-1,index+1);
      }else if(action==='prev')index=Math.max(0,index-1);else return;
      update(guide,index);
      guide.scrollIntoView({behavior:'instant',block:'start'});pages[index].querySelector('h4').focus({preventScroll:true});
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
    root.classList.remove('lesson-active');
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
      try{target.innerHTML=render();target.classList.add('has-working');bindDrafts(target,id);prepareHomeworkGuide(target);startLesson(target);status.textContent='แสดงวิธีทำทีละขั้นแล้ว';}
      catch(error){target.innerHTML=`<p class="tutor-error" role="alert">${E(error.message)}</p>`;status.textContent='ตรวจข้อมูลที่กรอกอีกครั้ง'}
      if(window.innerWidth<=800)target.scrollIntoView({behavior:'smooth',block:'start'});
    }
    const list=value=>String(value).trim().split(/[\s,;]+/).filter(Boolean).map(v=>Number(v));
    get('hw-run-sched').onclick=()=>display('hw-sched-out',()=>{
      const rows=get('hw-procs').value.trim().split(/\n+/).map(line=>{const cells=line.trim().split(/[\s,;]+/);if(cells.length!==3)throw Error('แต่ละแถวต้องมี PID, burst, priority ครบ 3 ช่อง');return {pid:cells[0],burst:cells[1],priority:cells[2]}});
      return teachSchedule(schedule(rows,get('hw-sched').value,get('hw-q').value));
    });
    get('hw-translate').onclick=()=>display('hw-va-out',()=>get('hw-translate').dataset.homeworkQuestion?teachPagingHomework(Number(get('hw-translate').dataset.homeworkQuestion),get('hw-va').value):teachTranslation(translate(get('hw-va').value)));
    get('hw-run-pages').onclick=()=>display('hw-pages-out',()=>teachReplacement(replacePages(list(get('hw-refs').value),get('hw-page-algo').value)));
    get('hw-run-fat').onclick=()=>display('hw-fat-out',()=>{
      const scope=get('hw-run-fat').dataset.homeworkScope||'all';
      const result=scope==='inode'?inode(get('hw-blockkb').value,get('hw-direct').value):fat(get('hw-diskgb').value,get('hw-blockkb').value,scope==='all'?get('hw-direct').value:10);
      return teachFat(result,scope);
    });
    get('hw-run-disk').onclick=()=>display('hw-disk-out',()=>teachDisk(disk(list(get('hw-requests').value),get('hw-start').value,get('hw-disk-algo').value,get('hw-dir').value)));
    get('hw-run-free').onclick=()=>display('hw-free-out',()=>teachFree(freeSpace(get('hw-freegb').value,get('hw-freekb').value),get('hw-run-free').dataset.homeworkScope||'all'));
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
  return {diagnoseLessonAnswer,checkLessonAnswer,startLesson,schedule,translate,replacePages,fat,inode,disk,freeSpace,mount,teachSchedule,teachTranslation,teachPagingHomework,teachReplacement,teachFat,teachDisk,teachFree,getPageTable:()=>pageTable.map(entry=>[...entry])};
});

