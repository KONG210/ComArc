(function (host, factory) {
  const api = factory(typeof module === 'object' && module.exports ? require('./walkthrough-figures.js') : host.ComArcWalkthroughFigures);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else host.ComArcCPUWalkthrough = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (H) {
  'use strict';
  if (!H) return {};
  const E = value => H.E(value), N = value => H.N(value);
  const ORIGINAL = [['P1',5,2],['P2',1,1],['P3',3,4],['P4',4,5],['P5',2,3]];
  const names = {fcfs:'FCFS',sjf:'Shortest Job First (SJF)',priority:'Priority',rr:'Round Robin (RR)'};
  const list = values => values.length ? values.map(E).join(' → ') : 'ว่าง';
  const sameRows = r => r.processes.length === 5 && r.processes.every((p,i) => p.pid === ORIGINAL[i][0] && p.burst === ORIGINAL[i][1] && p.priority === ORIGINAL[i][2]);
  const original = r => sameRows(r) && (r.algorithm !== 'rr' || r.quantum === 1);
  const table = (headers, rows) => `<div class="table-scroll"><table><thead><tr>${headers.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

  function rule(r) {
    const tie = ' ถ้าค่าเสมอกัน ใช้ลำดับแถวเดิมจากบนลงล่าง';
    if (r.algorithm === 'fcfs') return 'FCFS (First Come, First Served) ให้ CPU ตามลำดับแถว เพราะทุกงานมาถึงเวลาเดียวกัน งานหน้าคิวรันจนเสร็จก่อนส่งต่อ';
    if (r.algorithm === 'sjf') return 'SJF เรียง Burst จากน้อยไปมาก เลือกงานที่ใช้ CPU สั้นที่สุดก่อน เป็น non-preemptive คือได้ CPU แล้วรันจนเสร็จ'+tie;
    if (r.algorithm === 'priority') return 'Priority เรียงเลข Priority จากน้อยไปมาก บทเรียนนี้กำหนดให้เลขน้อยสำคัญกว่า (ภาพไม่ได้ระบุทิศทางเลข) เป็น non-preemptive คือรันจนเสร็จ'+tie;
    return `RR วนตามคิว ให้แต่ละงานรันได้ไม่เกิน quantum (q) = ${N(r.quantum)} วินาทีต่อครั้ง งานที่ยังไม่เสร็จย้ายไปท้ายคิว งานที่เสร็จออกจากคิว`;
  }

  function provenance(r) {
    return H.provenance(original(r), original(r)
      ? 'ข้อมูลปัจจุบันตรงกับภาพต้นฉบับ: P1–P5 มี Burst 5, 1, 3, 4, 2 วินาที และ Priority 2, 1, 4, 5, 3 ตามลำดับ ทุกงานมาถึงเวลา 0'+(r.algorithm==='rr'?' และ q = 1 วินาที':'')+'; แผนเวลาและผลลัพธ์ด้านล่างคำนวณเพิ่มจากข้อมูลนี้'
      : 'ข้อมูลปัจจุบันใช้ค่าที่แก้ในแบบฟอร์มตามตาราง/แผนเวลาด้านล่าง ภาพต้นฉบับใช้บอกตำแหน่งและความหมายของคอลัมน์เท่านั้น ชื่อและค่าที่แก้ไม่ได้พิมพ์อยู่ในภาพ; ยังคงเงื่อนไขทุกงานมาถึงเวลา 0'+(r.algorithm==='rr'?` โดย q ปัจจุบัน = ${N(r.quantum)} วินาที ส่วนภาพกำหนด q = 1 วินาที`:''));
  }

  // Coordinates refer to the untouched 1920 x 1080 source; custom rows only highlight its column headings.
  function source(r, p, average) {
    const matched = sameRows(r), row = matched && p ? r.processes.indexOf(p) : -1;
    const y = row < 0 ? 312 : 351 + row * 39.8, height = row < 0 ? 39 : 39.8;
    let marks = H.rect('cpu-burst',824,y,184,height,{'data-process':row<0?'column':p.pid}) + H.pointer(1,1210,y+18,1007,y+18);
    let caption = `<strong>① Burst Time:</strong> ${row<0?'หัวคอลัมน์ในภาพบอกเวลาที่แต่ละ process ต้องใช้ CPU; ค่าปัจจุบันอยู่ในตารางด้านข้าง':`${E(p.pid)} แถวที่ ${row+1} มี Burst = ${N(p.burst)} วินาที`}`;
    if(r.algorithm === 'priority' || !p) {
      marks += H.rect('cpu-priority',1008,y,134,height,{},'#b45309') + H.pointer(3,1290,y+65,1138,y+25,'#b45309');
      caption += ` <strong>③ Priority:</strong> ${row<0?'คอลัมน์เลขความสำคัญ ไม่ใช่เวลาที่ใช้':`เลข ${N(p.priority)} ของ ${E(p.pid)} เป็นระดับความสำคัญ ไม่ใช่ ${N(p.priority)} วินาที`}`;
    }
    const figures = [H.figure('hw2-cpu.png','665 285 650 325',marks,caption,'ภาพตาราง CPU ต้นฉบับ ชี้ Burst และ Priority ที่ใช้ในขั้นนี้')];
    figures.push(H.figure('hw2-cpu.png','488 200 1060 75',
      H.rect('cpu-arrival-order',499,217,950,43,{},'#0369a1') + H.pointer(2,1500,242,1449,242,'#0369a1'),
      '<strong>② Arrival:</strong> ข้อความภาพต้นฉบับบอกว่าทุก process มาถึงเวลา 0; หน่วย Burst เป็น seconds = วินาทีตามประโยคก่อนหน้า ลำดับตั้งต้น P1 → P2 → P3 → P4 → P5 พิมพ์ต่อในภาพเต็ม หากแก้แบบฟอร์มให้ใช้ลำดับแถวปัจจุบัน',
      'ข้อความโจทย์ CPU ต้นฉบับ ระบุทุก process มาถึงที่เวลา 0'));
    if(r.algorithm === 'rr') {
      figures.push(H.figure('hw2-cpu.png','150 885 1140 80',
        H.rect('cpu-quantum',158,895,960,54,{},'#0369a1') + H.pointer(4,1210,920,1117,920,'#0369a1'),
        '<strong>④ กติกา RR ในภาพ:</strong> time slice of 1 second คือ q = 1 วินาทีต่อรอบ'+(r.quantum!==1?` แต่ข้อมูลปัจจุบันแก้เป็น ${N(r.quantum)} วินาที`:''),
        'ข้อความโจทย์ CPU ต้นฉบับ ระบุ Round Robin time slice หนึ่งวินาที'));
    }
    if(average) {
      figures.push(H.figure('hw2-cpu.png','115 590 1650 80',
        H.rect('cpu-average-request',125,600,1510,49,{},'#b45309') + H.pointer(5,1720,625,1635,625,'#b45309'),
        '<strong>⑤ สิ่งที่โจทย์ถาม:</strong> average turnaround และ average waiting ของแต่ละ process จึงเฉลี่ยตามจำนวน process',
        'ข้อความโจทย์ CPU ต้นฉบับ ให้หา average turnaround และ waiting time'));
    }
    return '<div class="homework-source-stack">'+figures.join('')+'</div>';
  }

  function inputTable(r) {
    return '<p><strong>ข้อมูลปัจจุบันที่จะใช้คำนวณ</strong> · s = seconds = วินาที</p>'+table(['PID / Process','Burst (s)','Priority','Arrival (s)'],r.processes.map(p=>[E(p.pid),N(p.burst),N(p.priority),'0']));
  }

  function timeline(r, upto, selectedPid, mode='context') {
    // Retain real trace indices before filtering/windowing. All omitted slices remain separate guide pages.
    const eligible = r.trace.slice(0,upto).map((t,i)=>({...t,step:i+1})).filter(t=>mode!=='process'||t.pid===selectedPid);
    const shown = eligible.length<=26 ? eligible : eligible.slice(0,3).concat(eligible.slice(-20));
    const omitted = eligible.length-shown.length;
    const scope = mode==='process' ? `เฉพาะ ${E(selectedPid)}; กล่องอื่นเป็นของงานอื่นจึงไม่แสดงในแผนนี้` : 'ตามลำดับเวลาของทุกงาน';
    let previous=0;
    const boxes=shown.map(t=>{
      const gap=previous && t.step>previous+1 ? `<span class="cpu-timeline-gap" role="listitem">… ข้ามไปช่วง ${t.step}</span>` : '';
      previous=t.step;
      return gap+`<span role="listitem" class="gantt-item${selectedPid===t.pid?' cpu-selected':''}" data-cpu-slice="${t.step}" data-cpu-pid="${E(t.pid)}"><strong>${E(t.pid)}</strong><small>${N(t.start)} → ${N(t.end)} s</small><small>ช่วง ${t.step} · ใช้ ${N(t.duration)} s${selectedPid===t.pid?' · งานที่ติดตาม':''}</small></span>`;
    }).join('');
    return `<div class="cpu-derived-timeline"><p><strong>แผนเวลา Gantt ที่คำนวณจากข้อมูลปัจจุบัน</strong> ${scope} อ่านซ้ายไปขวา แต่ละกล่องเป็นการได้ใช้ CPU หนึ่งช่วง ตัวเลขใต้ชื่อคือเวลาเริ่ม → เวลาจบ (วินาที)</p>${omitted?H.note(`แสดงช่วงแรก 3 ช่วงและล่าสุด 20 ช่วง ย่อไว้ ${N(omitted)} ช่วงจากทั้งหมด ${N(eligible.length)} ช่วง${mode==='process'?'ของงานนี้':''} หมายเลขช่วงคงเลขเดิม; ใช้ปุ่มเปลี่ยนขั้นไปดูวิธีทำของทุกช่วงที่ย่อไว้ได้ รวมถึงคิวและเวลาที่เหลือ ไม่มีการตัดช่วงเหล่านั้นออกจากการคำนวณ`):''}<div class="gantt-flow" role="list" aria-label="แผนเวลา CPU ที่คำนวณได้">${boxes}</div></div>`;
  }

  function glossary() {
    return H.terms('<p>Process คืองาน/โปรแกรมหนึ่งงานที่รอประมวลผล; PID คือชื่อระบุงาน เช่น P1 ไม่ใช่ระยะเวลา CPU ทำงานได้ครั้งละหนึ่ง process ในแบบฝึกหัดนี้</p><p>Burst คือเวลารวมที่งานต้องใช้ CPU; Arrival คือเวลาที่งานเข้าระบบ; Priority คือเลขลำดับความสำคัญ; quantum หรือ q คือเพดานเวลาต่อหนึ่งรอบของ RR</p><p>Completion คือเวลาบนนาฬิกาที่งานเสร็จ; Turnaround คือระยะเวลาตั้งแต่มาถึงจนเสร็จ; Waiting คือเวลารวมที่รอคิวโดยไม่ได้ใช้ CPU; min(a,b) หมายถึงเลือกค่าน้อยกว่าระหว่างสองค่า</p>');
  }

  function intro(r) {
    return H.steps([
      ['อ่านชื่องานและเวลาที่ต้องใช้ CPU', '① Process คือหนึ่งงาน; PID เช่น P1 คือชื่อของงาน ตัวเลขใน Burst Time คือเวลารวมที่งานต้องใช้ CPU เช่น P1 เดิมต้องใช้ 5 วินาที ไม่ใช่เวลาเริ่มงาน กรอบสีในภาพชี้แหล่งข้อมูล ส่วนตารางข้อมูลปัจจุบันคือค่าที่นำมาคำนวณจริง'],
      ['เริ่มนาฬิกาที่ 0', '② Arrival คือเวลาที่งานเข้ามารอ โจทย์ระบุทุกงานมาถึงเวลา 0 และลำดับ P1–P5 ถ้าแก้ชื่อหรือจำนวนแถว จะใช้ลำดับแถวปัจจุบันแทน ทุกงานพร้อมรอตั้งแต่ต้น จึงไม่ต้องมีช่วง CPU ว่าง'],
      ['เลือกกติกาที่ใช้ในทุกช่วงถัดไป', E(rule(r))],
      ['ตั้งขอบเขตการคิดเวลา', 'หน่วยเวลาทั้งหมดเป็นวินาที (s) ตาม “seconds” ในภาพ แบบจำลองนี้ไม่มี I/O และไม่นับเวลา context switch (เวลาที่ใช้สลับงาน) จึงต่อแต่ละช่วงได้ทันทีที่ช่วงก่อนหน้าจบ']
    ])+inputTable(r)+(r.algorithm==='rr'?H.formula(`q ปัจจุบัน = ${N(r.quantum)} s; แต่ละรอบรัน = min(q, Burst ที่ยังเหลือ)`):'')+glossary();
  }

  function slice(r, index) {
    const t=r.trace[index], p=r.processes.find(p=>p.pid===t.pid), prev=index ? r.trace[index-1] : null;
    const earlier=r.trace.slice(0,index).map((s,i)=>({...s,step:i+1})).filter(s=>s.pid===p.pid);
    const used=earlier.reduce((sum,s)=>sum+s.duration,0);
    const recent=earlier.slice(-4);
    const history=recent.map(s=>`<span data-cpu-history-slice="${s.step}">${s.step} (${N(s.start)} → ${N(s.end)} s ใช้ ${N(s.duration)} s)</span>`).join(', ');
    const remainingOrigin=earlier.length
      ? `งาน ${E(p.pid)} เคยรันในช่วง ${history}${earlier.length>recent.length?` (แสดง 4 ช่วงล่าสุด ย่ออีก ${N(earlier.length-recent.length)} ช่วง ใช้ปุ่มเปลี่ยนขั้นดูแต่ละช่วงได้)`:''} รวมทุกช่วงก่อนหน้านี้ ${N(used)} วินาที จึงเหลือ Burst เดิม − เวลาที่ใช้ไป = ${N(p.burst)} − ${N(used)} = ${N(t.remainingBefore)} s`
      : `งาน ${E(p.pid)} ยังไม่เคยได้ CPU จึงเหลือเต็ม Burst = ${N(p.burst)} s จาก${sameRows(r)?'กรอบ ①':'แถวข้อมูลปัจจุบัน'} ไม่ใช่นำเวลารอไปลบ Burst`;
    const duration=r.algorithm==='rr'?`min(${N(r.quantum)}, ${N(t.remainingBefore)}) = ${N(t.duration)} s`:`${N(t.remainingBefore)} s เพราะรันจนเสร็จ`;
    const selection=r.algorithm==='sjf'||r.algorithm==='priority'
      ? `<br>ค่าที่ใช้เปรียบเทียบของคิวนี้: ${t.queueBefore.map(pid=>{const row=r.processes.find(p=>p.pid===pid);return `${E(pid)} = ${N(r.algorithm==='sjf'?row.burst:row.priority)}`;}).join(' · ')} → หัวคิวคือ ${E(t.pid)}` : '';
    return inputTable(r)+H.steps([
      ['ตามคิวมาจากขั้นก่อน',`คิวก่อนเลือก = ${list(t.queueBefore)}${prev?` ซึ่งคือคิวหลังจบช่วง ${index}`:' เริ่มจากข้อมูลปัจจุบันและจัดตามกติกา'}; เลือกหัวคิว ${E(t.pid)} ให้ใช้ CPU<br>${E(rule(r))}${selection}`],
      ['หาเวลาเริ่มและงานที่เหลือ',`${prev?`เวลาเริ่ม ${N(t.start)} s มาจากเวลาจบ ${N(prev.end)} s ของ ${E(prev.pid)} ในช่วง ${index}`:'เวลาเริ่ม 0 s มาจาก Arrival = 0 ในกรอบ ② เพราะยังไม่มีช่วงก่อนหน้า'}<br>${remainingOrigin}`],
      ['คำนวณระยะเวลารอบนี้',r.algorithm==='rr'?`q = ${N(r.quantum)} s คือเพดานต่อรอบ; min คือเลือกค่าน้อยกว่า เพื่อไม่ใช้เกิน q และไม่รันเกินงานที่เหลือ<br>เวลาที่รัน = ${duration}`:`ไม่มีการตัดสลับกลางงานในกติกานี้ เวลาที่รัน = ${duration}`],
      ['ขยับนาฬิกาและหักงานที่ทำแล้ว',`เวลาจบช่วง = เวลาเริ่ม + เวลาที่รัน = ${N(t.start)} + ${N(t.duration)} = ${N(t.end)} s<br>งานที่เหลือหลังช่วง = ${N(t.remainingBefore)} − ${N(t.duration)} = ${N(t.remaining)} s`],
      ['สร้างคิวสำหรับหน้าถัดไป',`${t.remaining>0?`${E(t.pid)} เหลือ ${N(t.remaining)} s จึงกลับไปต่อท้ายคิว Completion ยังไม่ใช่ ${N(t.end)} s เพราะงานยังไม่เสร็จ`:`${E(t.pid)} เหลือ 0 s จึงออกจากคิว จด Completion = ${N(t.end)} s`}; คิวหลังช่วง = ${list(t.queueAfter)}`]
    ])+timeline(r,index+1,t.pid);
  }

  function process(r, index) {
    const p=r.processes[index], occurrences=r.trace.map((t,i)=>({...t,step:i+1})).filter(t=>t.pid===p.pid);
    const last=occurrences[occurrences.length-1];
    return `<div data-cpu-completion="${N(p.completion)}">`+H.steps([
      ['ตามชื่องานไปจนถึงช่วงสุดท้าย',`${E(p.pid)} คือ process ที่กำลังหาเวลา ในแผนเวลาที่คำนวณด้านล่าง งานนี้อยู่ในช่วง ${occurrences.map(t=>`${t.step} (${N(t.start)} → ${N(t.end)} s)`).join(', ')} เลือกช่วงสุดท้าย ${last.step} ซึ่งจบที่ ${N(last.end)} s และเหลืองาน 0; Completion = ${N(p.completion)} s คือเวลาบนนาฬิกาที่งานเสร็จ${r.algorithm==='rr'?' ต้องใช้ปลายช่วงสุดท้าย เพราะรอบแรกอาจยังมีงานเหลือ':''}`],
      ['นับตั้งแต่มาถึงจนเสร็จ',`Arrival = 0 s จากข้อความกรอบ ②; Turnaround คือระยะเวลาทั้งหมดที่งานอยู่ในระบบ จึงเอาเวลาจบลบเวลามาถึง<br>Turnaround = Completion − Arrival = ${N(p.completion)} − 0 = ${N(p.turnaround)} s`],
      ['แยกเวลาทำงานจริงออกจากเวลารวม',`Burst = ${N(p.burst)} s มาจาก${sameRows(r)?`แถว ${E(p.pid)} ในกรอบ ①`:'แถวข้อมูลปัจจุบันด้านล่าง'} คือเวลาใช้ CPU จริงรวมทุกช่วง ไม่ใช่ q; Waiting คือเวลาที่รอโดยไม่ได้ใช้ CPU<br>Waiting = Turnaround − Burst = ${N(p.turnaround)} − ${N(p.burst)} = ${N(p.waiting)} s เพราะโจทย์ไม่มี I/O จึงแยกเวลาทั้งหมดได้เป็นเวลารอ + เวลารัน`]
    ])+inputTable(r)+timeline(r,r.trace.length,p.pid,'process')+'</div>';
  }

  function average(r) {
    const count=r.processes.length, tat=r.processes.reduce((s,p)=>s+p.turnaround,0), wait=r.processes.reduce((s,p)=>s+p.waiting,0);
    return H.steps([
      ['รวบรวมจากหน้าของแต่ละ process',`แต่ละแถวด้านล่างเป็นคำตอบที่หาจากช่วงสุดท้ายของงานนั้นแล้ว มี ${count} process จึงมี Turnaround ${count} ค่า และ Waiting ${count} ค่า`],
      ['เฉลี่ยเวลาทั้งหมดในระบบ',`Average turnaround = ผลรวม Turnaround ÷ จำนวน process<br>= (${r.processes.map(p=>N(p.turnaround)).join(' + ')}) ÷ ${count}<br>= ${N(tat)} ÷ ${count} = <strong>${N(r.averageTurnaround)} s</strong>`],
      ['เฉลี่ยเวลารอ',`Average waiting = ผลรวม Waiting ÷ จำนวน process<br>= (${r.processes.map(p=>N(p.waiting)).join(' + ')}) ÷ ${count}<br>= ${N(wait)} ÷ ${count} = <strong>${N(r.averageWaiting)} s</strong>`],
      ['ตรวจตัวหาร',`หารด้วย ${count} เพราะมี ${count} process; จำนวนช่วงบน Gantt มี ${r.trace.length} ช่วง แต่หนึ่งงานอาจได้ CPU หลายครั้งใน RR จึงไม่ใช้จำนวนช่วงเป็นตัวหาร ค่าเฉลี่ยยังมีหน่วยวินาที เพราะเป็นผลรวมวินาทีหารด้วยจำนวนงาน`]
    ])+table(['Process','Completion (s)','Turnaround (s)','Waiting (s)'],r.processes.map(p=>[E(p.pid),N(p.completion),N(p.turnaround),N(p.waiting)]))+timeline(r,r.trace.length);
  }

  function render(r, stepIndex) {
    if(!r || !Array.isArray(r.trace) || !Array.isArray(r.processes) || !r.processes.length || !Number.isInteger(stepIndex) || stepIndex<0 || stepIndex>r.trace.length+r.processes.length+1) return '';
    const end=r.trace.length+r.processes.length+1;
    let body, title, p;
    if(stepIndex===0) {title=`อ่านโจทย์ CPU และกติกา ${names[r.algorithm]}`;body=intro(r);}
    else if(stepIndex<=r.trace.length) {const t=r.trace[stepIndex-1];p=r.processes.find(p=>p.pid===t.pid);title=`ช่วง ${stepIndex}: ให้ CPU กับ ${t.pid}`;body=slice(r,stepIndex-1);}
    else if(stepIndex<end) {const i=stepIndex-r.trace.length-1;p=r.processes[i];title=`หา Turnaround และ Waiting ของ ${p.pid}`;body=process(r,i);}
    else {title='หาค่าเฉลี่ยจากคำตอบของทุก process';body=average(r);}
    return H.wrap('cpu',stepIndex,source(r,p,stepIndex===end),title,provenance(r)+body);
  }
  return {render};
});
