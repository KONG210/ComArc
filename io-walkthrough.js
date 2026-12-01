(function (host, factory) {
  const api = factory(typeof module === 'object' && module.exports ? require('./walkthrough-figures.js') : host.ComArcWalkthroughFigures);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else host.ComArcIOWalkthrough = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (H) {
  'use strict';
  if(!H)return {};
  const {E,N,rect,pointer,figure,wrap,steps,formula,note,provenance,terms}=H;
  const DISK=[8,1,33,16,28,9,12];
  const REFS=[0,1,2,3,0,4,3,7,0,1,2,3];
  const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
  const list=a=>a.map(v=>E(v)).join(' → ');
  const frames=a=>a.map(v=>v===null?'ว่าง':E(v)).join(' | ');
  const diskNames={fcfs:'FIFO / FCFS',sstf:'Shortest Seek First (SSTF)',elevator:'Elevator / LOOK'};
  const replaceNames={fifo:'FIFO',lru:'LRU',second:'Second Chance',nru:'NRU'};
  function checkStep(r,i) {
    if(!Number.isInteger(i)||i<0||i>r.trace.length+1)throw new RangeError('Invalid walkthrough step');
  }
  function diskTerms() {
    return terms('<strong>Cylinder</strong> คือเลขตำแหน่งที่หัวอ่านเลื่อนไปรับข้อมูล ตัวเลขมากหรือน้อยบอกตำแหน่งบนแกนเดียวกัน; <strong>หัวอ่าน (head / disk arm)</strong> คือส่วนที่เคลื่อนที่; <strong>request</strong> คือคำขอให้ไปบริการที่ cylinder นั้น เลข 8 ในคำขอกับเลข 8 ที่เป็นจุดเริ่มต้นจึงทำหน้าที่คนละอย่าง แม้ค่าเท่ากัน<br><strong>ทิศทาง</strong> บอกว่าไปเลขมากขึ้นหรือน้อยลง แต่ <strong>ระยะทาง</strong> นับจำนวน cylinders ที่ผ่าน จึงใช้ค่าสัมบูรณ์ |ปลายทาง − ต้นทาง| เช่น |1 − 8| = |−7| = 7 cylinders ค่าสัมบูรณ์เปลี่ยนค่าติดลบให้เป็นบวก และ |0| = 0');
  }
  function diskRule(r) {
    if(r.algorithm==='fcfs')return '<strong>FIFO / FCFS:</strong> รับ request ตามลำดับที่เขียนจากซ้ายไปขวา ไม่เลือกตัวใกล้ที่สุด';
    if(r.algorithm==='sstf')return '<strong>SSTF:</strong> ดูหัวอ่านปัจจุบัน แล้วเปรียบเทียบระยะไปยังทุก request ที่ยังรอ เลือกค่าต่ำสุด ทำใหม่ทุกครั้งเพราะหัวอ่านย้ายแล้ว; ระยะเสมอกันใช้ลำดับ request เดิม';
    return `<strong>Elevator:</strong> ในบทนี้ใช้ <strong>LOOK</strong> เริ่มไปทาง${r.direction==='up'?'เลขมากขึ้น (up)':'เลขน้อยลง (down)'} รับคำขอตามทาง เมื่อฝั่งนั้นไม่มีคำขอเหลือจึงกลับทิศที่คำขอสุดท้าย <strong>สมมติฐาน:</strong> ต้นฉบับไม่ระบุทิศเริ่มต้นและขอบ disk จึงเลือกทิศจากตัวเลือก และไม่เพิ่มช่วงไปขอบแบบ SCAN; เปลี่ยนทิศเริ่มต้นอาจได้ผลรวมต่างกัน`;
  }
  // Coordinates refer to the unchanged 1920 × 1080 source PNG, not a redrawn question.
  function diskSource(r,selected) {
    const original=equal(r.requests,DISK),startOriginal=r.start===8;
    const algorithmY={fcfs:602,sstf:690,elevator:780}[r.algorithm];
    const views=[];
    if(original) {
      let marks;
      if(selected===null)marks=rect('disk-requests',262,321,548,56)+pointer(2,842,292,805,317,'#b45309');
      else {
        const x=[263,329,391,486,582,677,741][selected],w=[37,35,65,66,64,36,68][selected];
        marks=rect('disk-request',x,321,w,56,{'data-request-index':selected})+pointer(2,x+w/2,292,x+w/2,317,'#b45309');
      }
      views.push(figure('hw5-disk.png','240 270 630 125',marks,
        `<strong>② คำขอจากต้นฉบับ:</strong> ${selected===null?'แถว 8, 1, 33, 16, 28, 9, 12 คือคำขอทั้งหมด':`กรอบชี้ request ลำดับเดิมที่ ${selected+1} คือ ${E(r.requests[selected])}; เลือกตามกติกา ไม่จำเป็นต้องเป็นตัวถัดไปทางขวา`}`,
        'แถว requests ต้นฉบับ HW5 ชี้คำขอที่กำลังเลือก'));
    }
    if(startOriginal)views.push(figure('hw5-disk.png','485 402 365 85',rect('disk-start',697,425,29,40)+pointer(1,812,443,731,443),
      '<strong>① จุดเริ่ม:</strong> 8 มาจากประโยค “เริ่มต้นจาก 8” เลขนี้ใช้เป็นต้นทางของรอบแรก หลังจากนั้นต้นทางมาจากรอบก่อน',
      'ประโยคต้นฉบับที่ระบุว่าหัวอ่านเริ่มจาก 8'));
    views.push(figure('hw5-disk.png',`110 ${algorithmY-15} 535 85`,
      rect('disk-algorithm',195,algorithmY,{fcfs:110,sstf:340,elevator:370}[r.algorithm],47,{},'#0369a1'),
      `<strong>วิธีที่เลือกจากโจทย์:</strong> ${E(diskNames[r.algorithm])}${original?'':' · Requests ปัจจุบันเป็นค่าที่คุณแก้ จึงไม่ชี้เลขในภาพว่าเป็นข้อมูลชุดใหม่'}${startOriginal?'':' · จุดเริ่มปัจจุบันเป็นค่าที่คุณแก้ ไม่ใช่เลขเริ่มต้นที่พิมพ์ในภาพ'}`,
      'ชื่อวิธี disk scheduling ที่โจทย์กำหนด'));
    return `<div class="homework-source-stack">${views.join('')}</div>`;
  }
  function diskPending(r,done) {
    const pending=r.requests.map((value,index)=>({value,index}));
    for(const t of r.trace.slice(0,done)) {
      const found=pending.findIndex(p=>p.value===t.to);
      if(found>=0)pending.splice(found,1);
    }
    return pending;
  }
  function diskPath(r,count) {
    const shown=r.trace.slice(Math.max(0,count-8),count),offset=Math.max(0,count-8);
    const values=[r.start,...r.requests],min=Math.min(...values),max=Math.max(...values);
    const x=n=>96+(max===min?.5:(n-min)/(max-min))*475;
    const height=92+shown.length*42;
    let marks=`<line x1="96" y1="38" x2="571" y2="38" stroke="#64748b" stroke-width="2"/><text x="96" y="24" font-size="15">${E(N(min))}</text><text x="571" y="24" text-anchor="end" font-size="15">${E(N(max))}</text><text x="340" y="24" text-anchor="middle" font-size="15">ตำแหน่ง cylinder →</text>`;
    if(!count)marks+=`<circle cx="${x(r.start)}" cy="65" r="7" fill="#a21caf"/><text x="20" y="83" font-size="15">เริ่มที่ ${E(N(r.start))} · สะสม 0 cylinders</text>`;
    shown.forEach((t,i)=>{
      const y=68+i*42,color=offset+i===count-1?'#a21caf':'#64748b',a=x(t.from),b=x(t.to),dir=b>=a?1:-1;
      marks+=`<g data-disk-segment="${offset+i+1}"${offset+i===count-1?' data-current-segment="true"':''}><text x="4" y="${y+5}" font-size="15">รอบ ${offset+i+1}</text><line x1="${a}" y1="${y}" x2="${b}" y2="${y}" stroke="${color}" stroke-width="4"/>`+
        (a===b?`<circle cx="${a}" cy="${y}" r="10" fill="none" stroke="${color}" stroke-width="3"/>`:`<path d="M ${b-dir*9} ${y-6} L ${b} ${y} L ${b-dir*9} ${y+6}" fill="none" stroke="${color}" stroke-width="3"/>`)+
        `<circle cx="${a}" cy="${y}" r="4" fill="${color}"/><text x="602" y="${y+5}" font-size="15" fill="${color}">${E(N(t.from))} → ${E(N(t.to))} : ${E(N(t.distance))}</text></g>`;
    });
    return `<figure class="walkthrough-derived" data-disk-path role="region" aria-label="เส้นทางหัวอ่าน เลื่อนแนวนอนเพื่อดูภาพทั้งหมด" tabindex="0"><p>เส้นทางหัวอ่านที่คำนวณได้ · เลื่อนภาพแนวนอนหากจอแคบ</p><svg role="img" aria-label="เส้นทางหัวอ่านที่คำนวณจาก requests ช่วงปัจจุบันสีม่วง" viewBox="0 0 770 ${height}">${marks}</svg><figcaption>ภาพที่สร้างจากผลคำนวณ: แต่ละแถวคือการบริการหนึ่งคำขอ วงกลมซ้อนหมายถึงอยู่ที่เดิม ระยะ 0${offset?' · แสดง 8 รอบล่าสุด':''} · ระยะสะสมถึงรอบนี้ = ${E(N(r.trace.slice(0,count).reduce((sum,t)=>sum+t.distance,0)))} cylinders</figcaption></figure>`;
  }
  function renderDisk(r,stepIndex) {
    checkStep(r,stepIndex);
    const count=r.trace.length,original=equal(r.requests,DISK),isMovement=stepIndex>0&&stepIndex<=count;
    const pending=diskPending(r,isMovement?stepIndex-1:0);
    const t=isMovement?r.trace[stepIndex-1]:null;
    const chosen=t?pending.find(p=>p.value===t.to):null;
    let title,body;
    const source=provenance(original&&r.start===8,`Requests ปัจจุบัน: ${r.requests.map(v=>E(v)).join(', ')}; หัวอ่านเริ่ม ${E(N(r.start))}${original&&r.start===8?' อ่านได้จากกรอบในภาพ':' เป็นค่าที่คุณแก้หรือมีบางส่วนต่างจากโจทย์; กรอบชี้เฉพาะข้อมูลที่ยังตรงกับภาพ'}`);
    if(stepIndex===0) {
      title='เริ่มจากตัวเลขในโจทย์ แล้วเลือกกติกา';
      body=steps([
        ['แยกจุดเริ่มกับคำขอ',`หัวอ่านเริ่มที่ cylinder ${E(N(r.start))} ส่วน requests คือ ${r.requests.map(v=>E(v)).join(', ')}; ทุก request รออยู่แล้วก่อนเริ่ม`],
        ['เลือกวิธีที่โจทย์ถาม',diskRule(r)],
        ['ตั้งตัวนับที่ศูนย์','ยังไม่ได้ขยับ จึงให้ระยะสะสม = 0 cylinders หนึ่งคำขอทำหนึ่งรอบ แม้ขอที่ตำแหน่งปัจจุบันก็ต้องนับรอบนั้นด้วย'],
        ['สูตรที่จะใช้ทุกครั้ง','เลือกปลายทางก่อน แล้วหาค่าสัมบูรณ์ของปลายทางลบตำแหน่งปัจจุบัน จากนั้นนำระยะช่วงใหม่ไปบวกสะสม']
      ])+formula('ระยะช่วงนี้ = |ปลายทาง − ต้นทาง| cylinders<br>ระยะสะสมใหม่ = ระยะสะสมเดิม + ระยะช่วงนี้')+source+diskTerms();
    } else if(t) {
      const before=r.trace.slice(0,stepIndex-1).reduce((sum,x)=>sum+x.distance,0),after=before+t.distance;
      let selection;
      if(r.algorithm==='sstf')selection=`คำนวณจากหัวอ่าน ${E(N(t.from))} ไปทุกคำขอที่ยังรอ:<br>${pending.map(p=>`request #${p.index+1}: |${E(N(p.value))} − ${E(N(t.from))}| = ${E(N(Math.abs(p.value-t.from)))}`).join('<br>')}<br>ระยะต่ำสุดคือ ${E(N(t.distance))} จึงเลือก request #${chosen.index+1} ที่ cylinder ${E(N(t.to))} ถ้าเสมอกันใช้ลำดับเดิม`;
      else if(r.algorithm==='fcfs')selection=`FIFO / FCFS เลือกคำขอที่มาถึงก่อนในรายการที่ยังรอ คือ request #${chosen.index+1} = ${E(N(t.to))} โดยไม่ใช้ระยะใกล้หรือไกลมาตัดสิน`;
      else {
        const reversedBefore=r.trace.slice(0,stepIndex-1).some(x=>r.direction==='up'?x.to<x.from:x.to>x.from);
        const turns=!reversedBefore&&(r.direction==='up'?t.to<t.from:t.to>t.from);
        selection=`LOOK เริ่ม${r.direction==='up'?'ขึ้น':'ลง'}: ${turns?'<strong>กลับทิศรอบนี้</strong> เพราะฝั่งเดิมไม่มีคำขอเหลือแล้ว ย้อนจากคำขอสุดท้าย ไม่เดินไปขอบ disk':reversedBefore?'กลับทิศแล้ว จึงบริการคำขอที่พบต่อไปตามทิศย้อนกลับ':'เลือกคำขอที่พบถัดไปในทิศเริ่มต้น รวมคำขอที่ตำแหน่งเดิมด้วย'} จึงรับ request #${chosen.index+1} = ${E(N(t.to))} · ทิศเริ่มและการใช้ LOOK เป็นสมมติฐานของบทนี้`;
      }
      title=`รอบ ${stepIndex}: จาก ${E(N(t.from))} ไป ${E(N(t.to))}`;
      body=steps([
        ['หัวอ่านอยู่ไหน และเลขนี้มาจากไหน',stepIndex===1?`ต้นทาง ${E(N(t.from))} มาจากตำแหน่งเริ่มต้นที่กำหนด ก่อนรับคำขอแรก`:`ต้นทาง ${E(N(t.from))} มาจากปลายทางของรอบก่อน (รอบ ${stepIndex-1}) ไม่ใช่การหยิบ request ใหม่มาเป็นต้นทาง`],
        ['คำขอที่ยังรอ',pending.map(p=>`#${p.index+1}: ${E(N(p.value))}`).join(' · ')],
        ['ใช้กติกาเลือกปลายทาง',selection],
        ['เลือกแล้วจึงหาว่าขยับกี่ cylinders',`${E(N(t.to))} คือปลายทางที่เลือก; ${E(N(t.from))} คือต้นทาง หาค่าสัมบูรณ์เพื่อให้ระยะไม่ติดลบ${t.distance===0?' · ต้นทางเท่าปลายทาง จึงบริการคำขอได้ทันทีโดยไม่ขยับ ระยะ = 0':''}`]
      ])+formula(`ระยะช่วงนี้ = |${E(N(t.to))} − ${E(N(t.from))}| = ${E(N(t.distance))} cylinders<br>ระยะสะสม = ${E(N(before))} + ${E(N(t.distance))} = ${E(N(after))} cylinders`)+
        `<p>ตัด request #${chosen.index+1} ออกจากรายการรอเพียงหนึ่งรายการ แม้มีค่าเท่ากันซ้ำ หัวอ่านใหม่ = ${E(N(t.to))} ใช้เป็นต้นทางรอบถัดไป</p>`+source;
    } else {
      title='บวกระยะทุกช่วง ไม่หักล้างตอนกลับทิศ';
      body=steps([
        ['เส้นทางที่ได้จากกติกา',`${E(diskNames[r.algorithm])}: ${list([r.start,...r.order])}`],
        ['นำระยะทุกช่วงมาบวก','รวมค่าระยะจากแต่ละรอบ รวมช่วงที่ระยะ 0 ด้วย หน่วยคือ cylinders ไม่ใช่ผลรวมหมายเลข requests'],
        ['ตรวจคำตอบ','เมื่อกลับทิศ ระยะยังเป็นบวก เพราะนับการเคลื่อนที่ทั้งหมด ไม่ใช้ปลายทางสุดท้ายลบจุดเริ่มแล้วจบ']
      ])+formula(`Movement รวม = ${r.trace.map(x=>E(N(x.distance))).join(' + ')}<br>= ${E(N(r.total))} cylinders`)+note(diskRule(r))+source;
    }
    return wrap('disk',stepIndex,diskSource(r,chosen?chosen.index:null),title,body)+diskPath(r,stepIndex===0?0:Math.min(stepIndex,count));
  }

  function replacementSource(r,index) {
    const original=equal(r.refs,REFS);
    const views=[];
    if(original) {
      const marks=index===null?rect('reference-string',143,385,375,42)+pointer(2,562,355,523,385):
        rect('reference',144+index*31.8,385,27,42,{'data-reference-index':index})+pointer(2,157.5+index*31.8,355,157.5+index*31.8,380);
      views.push(figure('hw3-replacement.png','125 325 465 115',marks,
        `<strong>② ลำดับที่ต้องทำ:</strong> ${index===null?'0 1 2 3 0 4 3 7 0 1 2 3':`ชี้ตัวที่ ${index+1} คือ page ${E(r.refs[index])}; เลขซ้ำต้องอ่านตามตำแหน่งนี้`} · ตัวอย่างเล็กด้านขวาที่เริ่ม 7 0 1 2 … เป็นคนละลำดับ ใช้ดูรูปแบบ diagram เท่านั้น`,
        'แถว page references จริงของ HW3 ชี้ตำแหน่งที่กำลังอ่าน'));
    }
    views.push(figure('hw3-replacement.png','875 225 445 90',rect('frame-count',1090,240,140,45)+pointer(1,1288,260,1235,260,'#0369a1'),
      '<strong>① จำนวนช่องใน RAM:</strong> “memory 3 pages” บอกว่าเก็บได้ 3 pages พร้อมกัน จึงวาด 3 frames คือ F0, F1, F2',
      'ข้อความต้นฉบับที่ระบุว่า memory เก็บได้ 3 pages'));
    const y={fifo:547,lru:629,second:710,nru:790}[r.algorithm];
    views.push(figure('hw3-replacement.png',`125 ${y-15} 755 80`,
      rect('replacement-algorithm',223,y,{fifo:560,lru:550,second:605,nru:550}[r.algorithm],46,{},'#0369a1'),
      `<strong>วิธีที่โจทย์ถาม:</strong> ${E(replaceNames[r.algorithm])}${original?'':' · ลำดับปัจจุบันเป็นค่าที่คุณแก้ จึงไม่ชี้เลขนั้นในรูปว่าเป็นข้อมูลชุดใหม่'}`,
      'ชื่อวิธี page replacement ที่กำลังทำ'));
    return `<div class="homework-source-stack">${views.join('')}</div>`;
  }
  function replacementTerms() {
    return terms('<strong>Page reference</strong> คือคำขอใช้ page ตามลำดับ; ตัวเลขในลำดับเป็นหมายเลข page ไม่ใช่หมายเลข frame ส่วน <strong>frame</strong> คือช่องใน RAM ที่ใส่ได้หนึ่ง page บทนี้มี F0, F1, F2 รวม 3 ช่อง เลข 0 เป็น page ที่ใช้ได้ตามปกติ ไม่ได้แปลว่าช่องว่าง<br><strong>Hit</strong> = page ที่ขออยู่ใน RAM แล้ว ไม่โหลดซ้ำและไม่เพิ่ม fault; <strong>Page fault</strong> = ไม่พบ page ใน RAM ต้องโหลดเข้า แม้ยังมีช่องว่างก็นับ fault; <strong>victim</strong> คือ page เดิมที่ถูกนำออกเมื่อเต็มทั้ง 3 ช่อง เลขในแต่ละช่องหลังทำคือสถานะ RAM ที่ส่งต่อให้รอบหน้า');
  }
  function replacementRule(algorithm) {
    if(algorithm==='fifo')return '<strong>FIFO:</strong> จำคิว page ตามเวลาที่โหลดเข้า คิวหน้าสุดเข้ามานานที่สุดจึงเป็น victim; Hit ไม่เปลี่ยนคิว เมื่อโหลด page ใหม่ให้เข้าท้ายคิว';
    if(algorithm==='lru')return '<strong>LRU:</strong> จำลำดับที่ใช้งาน page แต่ละตัวครั้งล่าสุด เลือกตัวที่ไม่ได้ใช้นานที่สุด; ทุกครั้งที่ Hit ต้องอัปเดตเวลาใช้ล่าสุด ต่างจาก FIFO ที่ดูเวลาโหลดเข้า';
    if(algorithm==='second')return '<strong>Second Chance:</strong> ใช้คิว FIFO ร่วมกับ reference bit R ทุกครั้งที่ใช้ page ตั้ง R=1; เมื่อเต็ม ตรวจหน้าคิว ถ้า R=1 ให้โอกาสอีกครั้งโดยล้าง R เป็น 0 แล้วย้ายท้ายคิว ทำต่อจนพบ R=0 จึงแทนที่ คิวบอกว่าจะตรวจใครก่อน';
    return '<strong>NRU:</strong> R คือเพิ่งถูกใช้งานหรือไม่; M คือถูกเขียนแก้ไขหรือไม่ จัด class = 2 × R + M: (0,0) → 0, (0,1) → 1, (1,0) → 2, (1,1) → 3 เลือก class ต่ำสุดก่อน<br><strong>สมมติฐานที่ไม่ได้พิมพ์กำหนดในต้นฉบับ:</strong> ทุก reference เป็น read จึง M=0; ตั้ง R=1 หลังใช้; reset R ทุกช่องเป็น 0 ก่อนลำดับ 5, 9, 13, … (ทุก 4 references); class เสมอเลือกหมายเลข frame ต่ำสุด ผลจะเปลี่ยนได้หากเปลี่ยนกติกาเหล่านี้';
  }
  function referenceStrip(r,index) {
    return `<div class="walkthrough-reference-strip" aria-label="ลำดับ page references ค่าปัจจุบัน">${r.refs.map((page,i)=>`<span${i===index?' class="is-current" aria-current="step"':''} data-reference-position="${i+1}"><small>#${i+1}</small> ${E(page)}</span>`).join(' ')}</div>`;
  }
  function frameVisual(t) {
    return `<div class="walkthrough-frame-change" role="group" aria-label="RAM ก่อนและหลังคำขอนี้"><div><strong>ก่อน</strong><p>${t.before.map((p,i)=>`<span class="walkthrough-frame">F${i}: ${p===null?'ว่าง':E(p)}</span>`).join(' ')}</p></div><span aria-hidden="true">→</span><div><strong>หลัง</strong><p>${t.after.map((p,i)=>`<span class="walkthrough-frame${i===t.index?' is-current':''}">F${i}: ${E(p===null?'ว่าง':p)}</span>`).join(' ')}</p></div></div>`;
  }
  function policyState(r,t,index) {
    if(r.algorithm==='fifo')return formula(`คิว FIFO ก่อน (หน้า → ท้าย) = [${list(t.queueBefore)}]<br>คิว FIFO หลัง = [${list(t.queueAfter)}]`)+note(t.hit?'Hit ใช้ page ที่อยู่แล้ว จึงไม่เลื่อนคิว FIFO':'page ใหม่เข้าท้ายคิว; เมื่อมี victim ให้นำหน้าคิวออกก่อน');
    if(r.algorithm==='lru') {
      const last=page=>r.refs.slice(0,index).lastIndexOf(page)+1;
      return formula('ใช้ล่าสุดก่อนรอบนี้: '+t.before.map((p,i)=>`F${i}: ${p===null?'ว่าง':`page ${E(p)} → ลำดับ ${last(p)}`}`).join(' · '))+note(`หลังใช้ page ${E(t.page)} ให้บันทึกล่าสุดเป็นลำดับ ${index+1} แม้เป็น Hit; เลขลำดับน้อยกว่าแปลว่าใช้มานานกว่า ไม่ใช่ page หมายเลขน้อยกว่าต้องออกก่อน`);
    }
    if(r.algorithm==='second')return formula(`คิวก่อนตรวจ (หน้า → ท้าย) = [${list(t.queueBefore)}]<br>R ก่อน = [${t.rBefore.map(E).join(', ')}]<br>คิวหลัง = [${list(t.queueAfter)}]<br>R หลัง = [${t.rAfter.map(E).join(', ')}]`)+(t.scanned.length?steps(t.scanned.map((s,i)=>[`ตรวจครั้งที่ ${i+1}`,E(s)])):note(t.hit?'Hit: ตั้ง R=1 ใน frame ที่พบ คิวไม่เลื่อน':'มีช่องว่างจึงยังไม่ต้องไล่ตรวจคิว; โหลดหน้าใหม่แล้วตั้ง R=1'));
    return note(replacementRule('nru'))+(t.reset?formula(`ก่อน reference ลำดับ ${index+1}: reset R จาก [${t.rBefore.map(E).join(', ')}] → [0, 0, 0] ก่อนจัด class`):'')+
      formula('class ก่อนเลือก = 2 × R + M<br>'+t.before.map((p,i)=>`F${i}: ${p===null?'ว่าง':`page ${E(p)}, R=${t.reset?0:E(t.rBefore[i])}, M=0 → class ${E(t.classes[i])}`}`).join('<br>')+`<br>หลังใช้: R = [${t.rAfter.map(E).join(', ')}], M=0 ทุก frame`);
  }
  function renderReplacement(r,stepIndex) {
    checkStep(r,stepIndex);
    const count=r.trace.length,index=stepIndex>0&&stepIndex<=count?stepIndex-1:null;
    const original=equal(r.refs,REFS),t=index===null?null:r.trace[index];
    const source=provenance(original,original?'ใช้ลำดับ 0 1 2 3 0 4 3 7 0 1 2 3 จากข้อความโจทย์ ไม่ใช้ตัวอย่างเล็กที่เริ่ม 7 0 1 2 …':`ค่าที่คุณแก้: ${r.refs.map(E).join(' ')}; ใช้ภาพต้นฉบับอธิบาย 3 frames และชื่อวิธีเท่านั้น ลำดับที่กำลังคำนวณไม่ใช่เลขที่พิมพ์ในภาพ`);
    let title,body;
    if(stepIndex===0) {
      title=`เริ่ม RAM ว่าง แล้วใช้ ${E(replaceNames[r.algorithm])}`;
      body=steps([
        ['อ่านข้อมูลสองส่วน',`3 frames มาจาก “memory 3 pages” ส่วนลำดับที่ใช้คือ ${r.refs.map(E).join(' ')} อ่านซ้ายไปขวา ครั้งละหนึ่งตัว อย่าสลับไปใช้ตัวอย่าง diagram เล็ก`],
        ['ตั้งสถานะเริ่มต้น','F0, F1, F2 ว่างทั้งหมด เลข 0 เป็นหมายเลข page จึงใช้คำว่า “ว่าง” แทนช่องที่ยังไม่มี page · Fault เริ่ม 0, Hit เริ่ม 0'],
        ['เลือกกติกาก่อนเริ่ม',replacementRule(r.algorithm)],
        ['ทำซ้ำทุก reference','หา page ใน 3 frames ถ้าพบเป็น Hit ถ้าไม่พบเพิ่ม Fault 1 แล้วเติมช่องว่างที่หมายเลขต่ำสุดก่อน หากเต็มจึงเลือก victim ตามกติกา สถานะหลังทำใช้เป็นก่อนทำของรอบถัดไป']
      ])+formula('ก่อนเริ่ม [F0 | F1 | F2] = [ว่าง | ว่าง | ว่าง]<br>Fault = 0 · Hit = 0')+source+replacementTerms();
    } else if(t) {
      const prev=index?r.trace[index-1].faults:0;
      const decision=t.hit?`<strong>Hit:</strong> พบ page ${E(t.page)} ใน F${t.index} อยู่แล้ว ไม่โหลดซ้ำ ไม่เลือก victim และไม่เพิ่ม fault`:
        t.victim===null?`<strong>Fault:</strong> ไม่พบ page ${E(t.page)} ใน RAM แต่ยังมีช่องว่าง F${t.index} จึงโหลดลงช่องว่างหมายเลขต่ำสุด ไม่ต้องนำ page ออก ถึงไม่ไล่ใครก็เพิ่ม fault 1`:
          `<strong>Fault:</strong> ไม่พบ page ${E(t.page)} และ RAM เต็ม จึงต้องเลือก victim ตาม ${E(replaceNames[r.algorithm])}: ${E(t.reason)} · นำ page ${E(t.victim)} ออกจาก F${t.index} แล้วใส่ page ${E(t.page)} แทน`;
      title=`อ่าน reference #${index+1}: page ${E(t.page)}`;
      body=steps([
        ['หยิบตัวเลขจากลำดับที่ตำแหน่งนี้',`อ่านตัวที่ ${index+1} = page ${E(t.page)} เท่านั้น เลขซ้ำหมายถึงกลับมาใช้ page เดิมอีกครั้ง ไม่ใช่ข้าม reference ซ้ำ`],
        ['อ่าน RAM ก่อนทำ',`[F0 | F1 | F2] = [${frames(t.before)}] ${index?'มาจากสถานะหลังรอบก่อน ไม่ใช่เลขชุดใหม่จากภาพโจทย์':'เริ่มว่างตามสถานะตั้งต้นที่ใช้ในบทนี้'}; ตรวจทั้ง 3 ช่องก่อนตัดสิน Hit/Fault`],
        ['ตัดสินและอธิบายการเลือก',decision],
        ['เขียน RAM หลังทำ',`[F0 | F1 | F2] = [${frames(t.after)}] ${t.hit?'หมายเลข page ทุกช่องเหมือนเดิม แต่ข้อมูลการใช้งานตามนโยบายอาจเปลี่ยน':'เปลี่ยนเฉพาะช่องที่โหลดเข้า'} เก็บสถานะนี้ไว้ให้ reference ถัดไป`]
      ])+policyState(r,t,index)+formula(`Fault สะสม = ${prev} + ${t.hit?0:1} = ${t.faults}<br>Hit สะสม = ${index+1} − ${t.faults} = ${index+1-t.faults}`)+frameVisual(t)+source+
        note('ตาราง F0–F2 ด้านล่างบันทึกสถานะหลังแต่ละ reference; คอลัมน์ปัจจุบันตรงกับตัวเลขที่กรอบในลำดับข้างบนชี้อยู่');
    } else {
      title=`รวมผล ${E(replaceNames[r.algorithm])} จากทุก reference`;
      body=steps([
        ['นับเฉพาะรอบที่ไม่พบ page',`ป้าย Fault จาก ${count} references: ${r.trace.filter(t=>!t.hit).map(t=>`#${t.step}`).join(', ')}; เริ่มนับจาก 0 และบวกทีละ 1`],
        ['หาจำนวน Hit ที่เหลือ',`ทุก reference เป็น Hit หรือ Fault อย่างใดอย่างหนึ่ง จึงใช้จำนวน references ลบจำนวน Fault`],
        ['หาอัตรา Fault','หารจำนวน Fault ด้วยจำนวน references ทั้งหมดก่อนคูณ 100 เพื่อแปลงเป็นเปอร์เซ็นต์']
      ])+formula(`Fault = ${r.faults} ครั้ง<br>Hit = ${r.refs.length} − ${r.faults} = ${r.hits} ครั้ง<br>Fault rate = ${r.faults} / ${r.refs.length} × 100 = ${(r.rate*100).toFixed(2)}%`)+note(replacementRule(r.algorithm))+source;
    }
    return wrap('replacement',stepIndex,replacementSource(r,index),title,referenceStrip(r,index)+body);
  }
  return {renderDisk,renderReplacement};
});
