(function (host, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else host.ComArcPagingWalkthrough = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const E = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const N = value => Number(value).toLocaleString('en-US');
  const PAGE_TABLE = [[2,1],[1,1],[6,1],[0,1],[4,1],[3,1],[0,0],[0,0],[0,0],[5,1],[0,0],[7,1],[0,0],[0,0],[0,0],[0,0]];
  const REFS = [0,1,2,3,0,4,3,7,0,1,2,3];
  const COUNTS = [0,3,4,5,5,5];
  const formula = text => `<p class="paging-formula">${text}</p>`;
  const note = text => `<p class="paging-note">${text}</p>`;
  const steps = items => `<ol class="paging-steps">${items.map(([title, text])=>`<li><strong>${title}</strong><p>${text}</p></li>`).join('')}</ol>`;
  const power = n => `2<sup>${n}</sup>`;
  const derived = text => `<p class="paging-provenance" data-paging-provenance="derived"><strong>ค่าที่คำนวณได้:</strong> ${text}</p>`;

  function primer() {
    return '<details class="paging-terms"><summary>เริ่มจากศูนย์: bit, byte, address, page และ frame คืออะไร?</summary>' +
      '<p><strong>bit</strong> คือช่องที่ใส่ได้แค่ 0 หรือ 1; <strong>8 bits = 1 byte</strong> ในโจทย์นี้แต่ละ address ชี้ข้อมูล 1 byte ดังนั้น address คือเลขตำแหน่งของ byte เริ่มนับจาก 0 เช่น address 0 คือ byte แรก และ address 1 คือ byte ถัดไป</p>' +
      '<p><strong>Virtual address (VA)</strong> คือเลขที่อยู่ที่โปรแกรมใช้ ส่วน <strong>physical address (PA)</strong> คือเลขที่อยู่จริงใน RAM ตัวเลขเดียวกันในสองระบบไม่จำเป็นต้องชี้ที่เดียวกัน</p>' +
      '<p><strong>Page</strong> คือก้อนขนาดคงที่ใน virtual memory; <strong>frame</strong> คือช่องขนาดเท่ากันใน RAM ที่ใส่ page ได้ 1 ก้อน ตาราง page table บอกว่า page ไหนอยู่ frame ไหน เลข page กับเลข frame จึงไม่จำเป็นต้องเท่ากัน</p>' +
      '<p><strong>Offset</strong> คือระยะจากต้น page หน่วย bytes เช่น offset 0 คือ byte แรก เมื่อย้ายทั้ง page ไป frame ที่ขนาดเท่ากัน ตำแหน่งภายในก้อนยังเท่าเดิม จึงคง offset เดิม</p>' +
      '<p>เลขฐานสอง n bits มีได้ 2<sup>n</sup> รูปแบบ เพราะแต่ละช่องเลือกได้ 2 แบบ เช่น 2 bits มี 00, 01, 10, 11 รวม 4 แบบ เลขยกกำลัง 2<sup>n</sup> คือคูณ 2 ซ้ำ n ตัว ไม่ใช่ 2 × n</p>' +
      '<p>บทนี้ใช้ <strong>1 KB = 1,024 bytes = 2<sup>10</sup> bytes</strong> ตามข้อตกลงในแบบฝึกหัด ดังนั้นหาร bytes ด้วย 1,024 เมื่อต้องการคำตอบเป็น KB</p></details>';
  }

  // Every rectangle uses pixels in the untouched 1920 × 1080 homework image.
  // The crop changes the viewport only; it never redraws the source diagram.
  function rect(kind, x, y, width, height, meta = '', color = '#a21caf') {
    return `<rect data-paging-source="${kind}"${meta} x="${x}" y="${y}" width="${width}" height="${height}" rx="3" fill="${color}" fill-opacity="0.10" stroke="${color}" stroke-width="4"/>`;
  }
  function pointer(number, fromX, fromY, toX, toY, color = '#a21caf') {
    const angle = Math.atan2(toY-fromY, toX-fromX), wing = 9;
    const x1=toX-wing*Math.cos(angle-0.45), y1=toY-wing*Math.sin(angle-0.45);
    const x2=toX-wing*Math.cos(angle+0.45), y2=toY-wing*Math.sin(angle+0.45);
    return `<path d="M ${fromX} ${fromY} L ${toX} ${toY} M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${toX} ${toY} L ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${color}" stroke-width="4"/><circle cx="${fromX}" cy="${fromY}" r="17" fill="white" stroke="${color}" stroke-width="3"/><text x="${fromX}" y="${fromY+6}" text-anchor="middle" fill="${color}" font-size="19" font-weight="700">${number}</text>`;
  }
  function figure(viewBox, marks, caption, label, replacement = false) {
    return `<figure class="paging-source"><svg xmlns="http://www.w3.org/2000/svg" class="paging-source-figure" role="img" aria-label="${E(label)}" viewBox="${viewBox}"><image href="assets/homework/hw3-${replacement?'replacement':'address'}.png" x="0" y="0" width="1920" height="1080"/>${marks}</svg><figcaption class="paging-source-legend">${caption}</figcaption><button type="button" data-paging-zoom>ขยายภาพที่ชี้</button></figure>`;
  }
  function offsetFigure() {
    return figure('1195 430 540 465',
      rect('offset',1558,461,155,91) + rect('offset',1322,837,300,33,'','#0369a1') +
      pointer(1,1498,484,1555,484) + pointer(2,1657,795,1590,834,'#0369a1'),
      '<strong>① อ่านจากรูป:</strong> “12-bit offset” บอกจำนวนบิตโดยตรง <strong>② ตรวจตำแหน่ง:</strong> 12 ช่องด้านขวาของแถบ Incoming virtual address คือ offset ไม่ใช่ทั้ง 16 ช่อง',
      'ภาพต้นฉบับ ชี้ข้อความ 12-bit offset และ 12 ช่อง offset ที่ท้าย virtual address');
  }
  function frameFigure() {
    return figure('1195 150 500 230',
      rect('frame-bits',1247,188,75,32) + rect('frame-bits',1308,271,79,29,'','#0369a1') +
      pointer(1,1218,244,1268,222) + pointer(2,1490,286,1390,286,'#0369a1'),
      '<strong>① อ่านจากรูป:</strong> ส่วนต้นของ physical address มี 3 ช่องสำหรับ frame <strong>② ตรวจซ้ำ:</strong> ช่อง frame ใน page table เขียนเลขฐานสอง 3 หลัก เช่น 000 ส่วนช่องขวาสุดเป็น Present bit จึงไม่นับรวม',
      'ภาพต้นฉบับ ชี้ frame number สามบิตของ physical address และช่อง frame สามหลักใน page table');
  }
  function virtualFigure(showPage) {
    return figure('1195 745 690 165',
      rect('virtual-bits',1222,837,400,32,'','#0369a1') +
      (showPage ? rect('page-bits',1222,837,100,32) + pointer(1,1248,786,1260,833) : pointer(1,1420,786,1420,833)) +
      (showPage ? rect('offset',1322,837,300,32,'','#0369a1') : ''),
      showPage ? '<strong>① ที่เหลือให้ page:</strong> 4 ช่องซ้ายคือหมายเลข page ส่วน 12 ช่องขวาคือ offset จำนวน 4 มาจาก 16 − 12 ไม่ใช่การอ่านค่า 0010 แล้วตอบ 2 bits' : '<strong>① นับช่องจากภาพต้นฉบับ:</strong> แถบ Incoming virtual address ด้านล่างมี 16 ช่อง รวมศูนย์นำหน้าด้วย ค่า 0 ในช่องก็ใช้ 1 bit เท่ากับค่า 1',
      showPage ? 'ภาพต้นฉบับ แบ่ง virtual address สิบหกบิตเป็น page สี่บิตและ offset สิบสองบิต' : 'ภาพต้นฉบับ ชี้ virtual address ที่มีทั้งหมดสิบหกช่องบิต');
  }
  function rowFigure(r) {
    const y = Math.round(697 - r.page * (425 / 15));
    return figure('1200 240 435 515',
      rect('table-row',1275,y,151,28,` data-page="${r.page}"`) +
      rect('frame-bits',1308,y,79,28,` data-frame="${r.present?r.frame:'invalid'}"`,'#0369a1') +
      rect('present',1388,y,37,28,` data-present="${r.present}"`,'#b45309') +
      pointer(1,1515,y+14,1430,y+14) + pointer(2,1574,Math.max(320,Math.min(650,y-45)),1406,y+14,'#b45309'),
      `<strong>① ใช้แถว page ${r.page} ที่กรอบสีม่วงชี้:</strong> ช่องกลางสีฟ้า = frame (3 bits) <strong>② อ่านช่องขวาสีส้ม:</strong> Present = ${r.present} (1 bit) ก่อนใช้ frame ระวังเส้นลูกศรสีดำที่พิมพ์อยู่เดิมชี้ page 2 เพื่อสาธิต VA 8,196 จึงไม่ใช่คำสั่งให้ทุกข้อใช้แถว 2`,
      `ภาพต้นฉบับ ชี้แถว page ${r.page} ช่อง frame และ Present ${r.present} โดยแยกจากลูกศรเดิมที่ชี้ page 2`);
  }
  function questionFigure(part, r) {
    const original = (part === 4 && r.virtual === 1000) || (part === 5 && r.virtual === 30000);
    if (!original) return virtualFigure(true);
    const y = part === 4 ? 545 : 704;
    return figure('110 525 1020 295', rect('question-address',580,y,part===4?90:120,45) + pointer(1,790,y+22,part===4?675:705,y+22),
      `<strong>① อ่านตัวตั้งจากคำถามข้อ ${part}:</strong> VA = ${N(r.virtual)} คือเลขฐานสิบที่โจทย์ให้ ไม่ใช่จำนวนบิต และไม่ใช่ VA 8,196 ในตัวอย่างลูกศรด้านขวา`,
      `ข้อความโจทย์ต้นฉบับข้อ ${part} ชี้ virtual address ${N(r.virtual)}`);
  }
  function wrap(part, stepIndex, visual, title, body) {
    return `<section class="paging-explainer" data-paging-part="${part}" data-paging-step="${stepIndex}">${visual}<div class="paging-copy"><h4>${title}</h4>${body}</div></section>`;
  }

  function geometry(part, step) {
    const source = '<strong>อ่านจากภาพต้นฉบับ:</strong> ';
    if (part === 1) {
      const content = [
        ['หา offset ให้เจอ ก่อนหาขนาด page', steps([
          ['มองข้อความที่กรอบ ①', 'รูปเขียน “12-bit offset” จึงรู้ว่า offset ใช้ 12 bits ตัวเลข 12 เป็นข้อมูลจากภาพ ไม่ต้องเดาจากเลข address'],
          ['มองช่องที่กรอบ ②', 'Offset คือ 12 ช่องท้าย ใช้บอกตำแหน่ง byte ภายใน page หนึ่งก้อน ค่า 0 และ 1 ในช่องเป็นค่าบิต ส่วนจำนวนช่องคือความกว้างของ field'],
          ['สิ่งที่รู้ตอนนี้', 'จำนวน offset bits = 12 bits ยังไม่ใช่ page size 12 bytes ต้องนับก่อนว่า 12 bits เขียนตำแหน่งได้กี่ค่า']
        ]) + '<p class="paging-provenance" data-paging-provenance="source-diagram"><strong>อ่านตรงจากภาพ:</strong> offset ใช้ 12 bits → ขั้นถัดไปนับจำนวนตำแหน่งด้วย 2<sup>12</sup></p>' + primer()],
        ['ทำไม 12 bits จึงเป็น 4,096 bytes?', steps([
          ['เริ่มจากข้อมูลในกรอบ ①', 'Offset มี 12 bits แต่ละ bit เลือกได้ 2 แบบ คือ 0 หรือ 1 จำนวนรูปแบบจึงเท่ากับนำ 2 มาคูณกัน 12 ตัว'],
          ['นับทุกตำแหน่งที่เลือกได้', '2<sup>12</sup> = 2 × 2 × 2 × 2 × 2 × 2 × 2 × 2 × 2 × 2 × 2 × 2 = 4,096 ค่า ไม่ใช่ 2 × 12 = 24'],
          ['เปลี่ยนจำนวนตำแหน่งเป็นขนาด', 'โจทย์นี้ใช้ byte addressing: 1 ตำแหน่งเก็บ 1 byte ดังนั้น page หนึ่งมี 4,096 bytes และ offset วิ่งจาก 0 ถึง 4,095 รวม 4,096 ค่า']
        ]) + formula('page size = '+power(12)+' = 4,096 bytes') + derived('4,096 bytes มาจาก 12 offset bits ในภาพ ไม่ใช่ตัวเลข page size ที่พิมพ์ไว้โดยตรง')],
        ['แปลง 4,096 bytes เป็น KB', steps([
          ['ทวนที่มาของตัวตั้ง', 'กรอบ ① ให้ offset 12 bits → 2<sup>12</sup> ตำแหน่ง → page size 4,096 bytes'],
          ['เลือกหน่วยให้ตรงคำตอบ', 'ใช้ข้อตกลง 1 KB = 1,024 bytes เมื่อต้องเปลี่ยน bytes เป็น KB ให้หารด้วย 1,024 หน่วย bytes จึงตัดกัน'],
          ['แทนค่า', '4,096 bytes ÷ (1,024 bytes/KB) = 4 KB']
        ]) + formula('4,096 ÷ 1,024 = 4 KB') + derived('<strong>Page size = 4 KB</strong> และ frame มีขนาดเท่ากันคือ 4 KB')]
      ];
      return wrap(part,step,offsetFigure(),content[step][0],content[step][1]);
    }
    if (part === 2) {
      const content = [
        ['จำนวน frame bits อ่านจากตรงไหน?', steps([
          ['ดูกรอบ ① ที่ physical address', 'แถบด้านบนคือที่อยู่จริงใน RAM แบ่งเป็นส่วน frame ทางซ้าย 3 ช่อง และ offset ทางขวา 12 ช่อง รวม 15 bits'],
          ['ตรวจด้วยช่อง frame ในตาราง', 'กรอบ ② ชี้ช่องที่เขียน 000 เป็นตัวเลขฐานสอง 3 หลัก แถวอื่นก็เป็น 010, 110 เป็นต้น จึงใช้ frame number 3 bits ช่อง 0/1 แคบด้านขวาเป็น Present bit ไม่ใช่ frame bit'],
          ['แปลความหมาย', '3 bits บอกหมายเลขช่อง frame ได้หลายค่า ไม่ได้แปลว่ามีเพียง 3 frames ต้องคำนวณ 2<sup>3</sup> ก่อน']
        ]) + note(source+'frame number 3 bits; จากข้อ 1 เรารู้แล้วว่า 1 frame = 4,096 bytes') + primer()],
        ['3 bits ระบุได้ทั้งหมดกี่ frames?', steps([
          ['ใช้จำนวนบิตจากกรอบ ①', '3 ช่อง แต่ละช่องมี 2 ทางเลือก จึงได้ 2 × 2 × 2 = 8 รูปแบบ'],
          ['นับตั้งแต่ศูนย์', '000, 001, 010, 011, 100, 101, 110, 111 แทน frame 0, 1, 2, 3, 4, 5, 6, 7 รวม 8 frames เลขสูงสุด 7 ไม่ใช่จำนวนทั้งหมด'],
          ['ยังไม่ต้องนับ Present = 1', 'ข้อนี้ถามความจุ RAM ที่ระบุที่อยู่ได้ ไม่ใช่จำนวน page ที่กำลังอยู่ใน RAM จึงใช้ความกว้าง frame bits ไม่ใช่นับแถว Present ในตาราง']
        ]) + formula('จำนวน frames = '+power(3)+' = 8 frames') + derived('8 frames มาจาก frame number 3 bits ในภาพ')],
        ['รวมขนาดของทั้ง 8 frames', steps([
          ['รู้จำนวนช่องจริง', 'จากกรอบ ①: frame number 3 bits → 2<sup>3</sup> = 8 frames'],
          ['รู้ขนาดต่อช่อง', '12 offset bits → 2<sup>12</sup> = 4,096 bytes ต่อ page และต่อ frame เพราะ page ต้องใส่ใน frame ได้พอดี'],
          ['คูณจำนวนก้อนกับขนาดต่อก้อน', '8 frames × 4,096 bytes/frame = 32,768 bytes หน่วย frame ตัดกัน เหลือ bytes']
        ]) + formula('Physical memory = 8 × 4,096 = 32,768 bytes') + derived('ตรวจได้อีกทาง: physical address 3 + 12 = 15 bits → 2<sup>15</sup> = 32,768 bytes')],
        ['ตอบความจุ physical memory เป็น KB', steps([
          ['ทวนสายที่มาของตัวเลข', '3 frame bits ในรูป → 8 frames; 12 offset bits → 4,096 bytes/frame; รวม 32,768 bytes'],
          ['แปลงหน่วย', '1 KB = 1,024 bytes จึงหาร 32,768 ด้วย 1,024'],
          ['ตอบพร้อมช่วง address', 'Physical memory = 32 KB มี byte address ตั้งแต่ 0 ถึง 32,767 รวม 32,768 ตำแหน่ง']
        ]) + formula('32,768 ÷ 1,024 = 32 KB') + derived('<strong>Physical memory = 32 KB</strong>')]
      ];
      return wrap(part,step,frameFigure(),content[step][0],content[step][1]);
    }
    const content = [
      ['อ่านความกว้าง virtual address จากแถบล่าง', steps([
        ['มองแถบ Incoming virtual address', 'แถบด้านล่างมีช่องบิต 16 ช่อง นับทุกช่องตั้งแต่ซ้ายถึงขวา รวมช่องที่เป็น 0 ด้วย ค่า address ตัวอย่าง 8,196 เป็นค่าที่เก็บอยู่ในแถบ ไม่ใช่จำนวนช่อง'],
        ['แยกชนิดของที่อยู่', 'แถบล่างเป็น virtual address 16 bits ส่วนแถบบนเป็น physical address 15 bits ข้อนี้ถาม virtual memory จึงเริ่มที่แถบล่าง'],
        ['จดข้อมูลจากภาพ', 'Virtual address = 16 bits โดยมี offset 12 bits ตามป้าย 12-bit offset']
      ]) + note(source+'16 ช่องบิตของ virtual address ไม่ใช่ค่าสูงสุด 16 bytes') + primer()],
      ['หาจำนวนบิตที่ใช้เป็น page number', steps([
        ['เริ่มจากทั้งแถบ', 'Virtual address ยาว 16 bits ประกอบด้วย page number + offset'],
        ['กันส่วน offset ออก', 'Offset ใช้ 12 bits ตามป้ายในรูป จึงเหลือให้หมายเลข page เท่ากับ 16 − 12 = 4 bits ซึ่งตรงกับ 4 ช่องซ้ายในกรอบ ①'],
        ['อย่าสับสนจำนวนบิตกับค่าข้างใน', 'ภาพพิมพ์ 0010 ไว้ใน 4 ช่องซ้าย ซึ่งมีค่าเป็น 2 แต่ field นี้ยังยาว 4 bits เหมือนเดิม']
      ]) + formula('page bits = 16 − 12 = 4 bits') + derived('4 page bits มาจากผลต่าง ไม่ใช่ค่าที่เดาจากจำนวนแถว')],
      ['4 page bits ทำให้มีได้ 16 pages', steps([
        ['ใช้จำนวน page bits', 'กรอบ ① มี 4 ช่อง แต่ละช่องเลือก 0 หรือ 1 จึงมี 2 × 2 × 2 × 2 = 16 รูปแบบ'],
        ['ตรวจเลขแถวในตาราง', 'Page number เริ่ม 0000 = 0 ถึง 1111 = 15 รวม 16 pages ตารางในรูปจึงมีแถว 0–15 ไม่ใช่ 15 pages'],
        ['นับพื้นที่ virtual ทั้งหมด', 'Page ที่ Present = 0 ก็ยังอยู่ใน virtual address space เพียงแต่ยังไม่มีใน RAM จึงนับทุก page เพื่อหาขนาด virtual memory']
      ]) + formula('จำนวน pages = '+power(4)+' = 16 pages') + derived('16 pages คือจำนวนก้อน ส่วน 16 bits คือความกว้างที่อยู่ เป็นคนละหน่วย')],
      ['คูณจำนวน page ด้วยขนาดต่อ page', steps([
        ['จำนวนก้อน', '16 virtual bits − 12 offset bits = 4 page bits → 2<sup>4</sup> = 16 pages'],
        ['ขนาดต่อก้อน', '12 offset bits → 2<sup>12</sup> = 4,096 bytes/page'],
        ['แทนสูตร', '16 pages × 4,096 bytes/page = 65,536 bytes หน่วย page ตัดกัน เหลือ bytes']
      ]) + formula('Virtual memory = 16 × 4,096 = 65,536 bytes') + derived('ตรวจอีกทาง: virtual address 16 bits → 2<sup>16</sup> = 65,536 byte addresses')],
      ['ตอบขนาด virtual memory เป็น KB', steps([
        ['ทวนค่าที่ได้', '16 pages × 4,096 bytes/page = 65,536 bytes โดยทั้งจำนวนก้อนและขนาดก้อนคำนวณจากจำนวนบิตในภาพ'],
        ['ใช้หน่วย KB ตามบทเรียน', '1 KB = 1,024 bytes จึงคำนวณ 65,536 ÷ 1,024'],
        ['ตอบและตรวจช่วง', 'Virtual memory = 64 KB ช่วง VA คือ 0–65,535 รวม 65,536 ตำแหน่ง แม้ RAM จะมี 32 KB ก็มี virtual memory 64 KB ได้ เพราะบาง page อยู่บนดิสก์']
      ]) + formula('65,536 ÷ 1,024 = 64 KB') + derived('<strong>Virtual memory = 64 KB</strong>')]
    ];
    return wrap(part,step,virtualFigure(step>0),content[step][0],content[step][1]);
  }

  function translationResult(part, supplied) {
    const fallbackVA = part === 5 ? 30000 : 1000;
    const virtual = supplied && Number.isSafeInteger(supplied.virtual) && supplied.virtual >= 0 && supplied.virtual < 65536 ? supplied.virtual : fallbackVA;
    const page = Math.floor(virtual/4096), offset = virtual % 4096, [frame,present] = PAGE_TABLE[page];
    return {virtual,page,offset,frame:present?frame:null,present,fault:!present,physical:present?frame*4096+offset:null};
  }
  function provenance(part, r) {
    const original = (part === 4 && r.virtual === 1000) || (part === 5 && r.virtual === 30000);
    return `<p class="paging-provenance" data-paging-provenance="${original?'source-question':'user-input'}"><strong>${original?'อ่านจากโจทย์ต้นฉบับ':'ค่าที่คุณแก้ในช่องฝึก'}:</strong> VA = ${N(r.virtual)} (${original?'เลขฐานสิบในข้อ '+part:'ค่าปัจจุบัน ไม่ใช่ตัวเลขที่พิมพ์ไว้ในรูปต้นฉบับ'}) หน่วยตำแหน่ง byte</p>`;
  }
  function originalExample() {
    return note('<strong>แยกตัวอย่างในรูปออกจากคำถาม:</strong> ลูกศรสีดำเดิมสาธิต VA 8,196 → page 2, offset 4 → frame 6 (110₂) → PA 24,580 เราใช้โครงสร้างบิตและตารางเดียวกัน แต่ต้องเลือกแถวจาก VA ของข้อที่กำลังทำเอง');
  }
  function translation(part, step, supplied) {
    const r=translationResult(part,supplied), base=r.page*4096, binary=r.present?r.frame.toString(2).padStart(3,'0'):'000';
    const frameExplanation=r.present?`${binary}₂ = ${binary[0]} × 4 + ${binary[1]} × 2 + ${binary[2]} × 1 = ${r.frame} ฐานสิบ`: '000 ที่พิมพ์ในช่อง frame ใช้แปลที่อยู่ไม่ได้ เพราะ Present = 0 ไม่ได้หมายความว่า page นี้อยู่ frame 0';
    const common=provenance(part,r);
    const content=[
      ['ก่อนแยก VA ต้องรู้ขนาด page ในหน่วย bytes', steps([
        ['อ่านข้อมูลโครงสร้างจากรูป', 'กรอบ ① ชี้ 12-bit offset: 12 bits เลือกตำแหน่งใน page ได้ 2<sup>12</sup> = 4,096 ตำแหน่ง โดยแต่ละตำแหน่งเป็น 1 byte'],
        ['ได้ขนาดก้อน', 'Page size = 4,096 bytes = 4 KB และ frame size เท่ากัน เลข VA ที่โจทย์ให้เป็นตำแหน่ง byte จึงต้องหารด้วย 4,096 bytes/page ไม่ใช่หารด้วยเลข 4 KB ตรง ๆ'],
        ['เตรียมแยก address', `เราจะหา page ว่า VA ${N(r.virtual)} อยู่ในก้อนที่เท่าไร แล้วหา offset ว่าอยู่ห่างจากต้นก้อนกี่ bytes`]
      ])+formula('page size = '+power(12)+' = 4,096 bytes')+originalExample()+primer(),offsetFigure()],
      ['หารเอาจำนวนเต็ม เพื่อหา page number', steps([
        ['เอาตัวตั้งจากโจทย์หรือช่องฝึก', `VA = ${N(r.virtual)} คือเลขตำแหน่ง byte ขนาด page = 4,096 bytes มาจาก 12 offset bits ในรูป`],
        ['เหตุผลที่ต้องหารแล้วปัดลง', 'Page 0 ครอบคลุม VA 0–4,095; page 1 คือ 4,096–8,191 แต่ละช่วงมี 4,096 ตำแหน่ง จำนวนก้อนเต็มที่ผ่านมาคือ page number จึงใช้ floor (ปัดลง)'],
        ['แทนค่า', `${N(r.virtual)} ÷ 4,096 = ${(r.virtual/4096).toLocaleString('en-US',{maximumFractionDigits:8})}; ปัดลงได้ page ${r.page} เลข page เป็นหมายเลขก้อน ไม่มีหน่วย bytes`],
        ['ตรวจด้วยช่วงของ page', `Page ${r.page} เริ่มที่ VA ${N(base)} และสิ้นสุดที่ ${N(base+4095)} ซึ่งครอบ VA ${N(r.virtual)}`]
      ])+formula(`page = floor(${N(r.virtual)} ÷ 4,096) = ${r.page}`)+derived(`page number = ${r.page} ต้องไปเปิดแถวหมายเลข ${r.page} ใน page table`),questionFigure(part,r)],
      ['หาตำแหน่งภายใน page ด้วยเศษที่เหลือ', steps([
        ['หาต้น page ของเรา', `ได้ page ${r.page} จากการหาร VA ด้วย 4,096 ตำแหน่งเริ่มของ page จึงเป็น ${r.page} × 4,096 = ${N(base)} bytes`],
        ['ลบระยะที่ผ่าน page เต็มไปแล้ว', `Offset คือระยะจากต้นก้อนถึง byte ที่ต้องการ จึงเอา VA ${N(r.virtual)} ลบต้น page ${N(base)} ไม่ได้ลบด้วย page number ${r.page} ตรง ๆ`],
        ['แทนค่าและตรวจช่วง', `Offset = ${N(r.virtual)} − ${N(base)} = ${N(r.offset)} bytes ต้องอยู่ระหว่าง 0–4,095 เพราะ page มี 4,096 bytes`],
        ['ประกอบกลับเพื่อตรวจ', `${r.page} × 4,096 + ${N(r.offset)} = ${N(r.virtual)} ได้ VA เดิม ดังนั้น page และ offset สอดคล้องกัน`]
      ])+formula(`offset = ${N(r.virtual)} − ${N(base)} = ${N(r.offset)} bytes`)+note(`วิธีเดียวกันคือหาเศษ: ${N(r.virtual)} mod 4,096 = ${N(r.offset)} bytes ค่านี้จะคงเดิมเมื่อย้าย page ไปอยู่ frame`),questionFigure(part,r)],
      ['เลือกแถวจาก page แล้วอ่าน Present ก่อนใช้ frame', steps([
        ['หาแถวที่ถูกต้อง', `จาก VA ${N(r.virtual)} ได้ page ${r.page} จึงดูเลข ${r.page} ทางซ้ายของ page table ที่กรอบ ① ชี้ ไม่ดูแถวตามค่า offset และไม่ตามลูกศรสีดำเดิมโดยอัตโนมัติ`],
        ['อ่านช่องขวาสุดก่อน', `Present = ${r.present}: ${r.present?'1 หมายถึง page นี้อยู่ใน RAM จึงใช้ frame จากแถวเดียวกันต่อได้':'0 หมายถึง page นี้ไม่อยู่ใน RAM ตอนนี้ จึงเกิด page fault ต้องหยุดการแปลและให้ OS จัดการ'}`],
        [r.present?'อ่าน frame 3 bits จากช่องกลาง':'อย่านำเลขในช่อง frame ไปคำนวณ',frameExplanation],
        ['Page กับ frame มีหน้าที่ต่างกัน', `Page ${r.page} คือก้อนใน virtual memory; ${r.present?'frame '+r.frame+' คือช่องจริงใน RAM ที่เก็บก้อนนั้น เลขสองตัวไม่จำเป็นต้องเท่ากัน':'ตอนนี้ยังไม่มี frame ที่ใช้งานได้สำหรับ page นี้'}`]
      ])+formula(r.present?`page ${r.page} → Present 1 → frame ${binary}₂ = ${r.frame}`:`page ${r.page} → Present 0 → page fault`)+originalExample(),rowFigure(r)],
      [r.fault?'Present = 0: หยุดที่ page fault':'ย้ายไปต้น frame แล้วบวก offset เดิม',r.fault?steps([
        ['ทวนการแยก address', `VA ${N(r.virtual)} → page ${r.page}, offset ${N(r.offset)} bytes โดย page size = 4,096 bytes`],
        ['ใช้สถานะจากแถวที่ชี้', `แถว page ${r.page} มี Present = 0 หน้าไม่ได้อยู่ใน RAM ช่อง frame 000 จึงไม่มี mapping ที่ใช้ได้ ห้ามอ่านเป็น frame 0 แล้วบวก offset`],
        ['สรุปผล', 'เกิด page fault จึงยังระบุ physical address ไม่ได้ ต้องให้ OS หา frame, โหลด page จากดิสก์ และปรับ page table ก่อน แล้วจึงแปล address ใหม่']
      ])+formula('Present = 0 → page fault → ยังไม่มี PA ที่ใช้ได้'):steps([
        ['อ่าน frame จากแถวที่ชี้', `Page ${r.page} มี Present = 1 และ frame field = ${binary}₂ = ${r.frame} ฐานสิบ จึงเริ่มคำนวณที่อยู่จริงได้`],
        ['หาจุดเริ่ม frame', `หนึ่ง frame มี 4,096 bytes และนับ frame จาก 0 จุดเริ่ม frame ${r.frame} จึงเท่ากับ ${r.frame} × 4,096 = ${N(r.frame*4096)} bytes`],
        ['คง offset เดิม', `Byte ที่ต้องการอยู่ห่างต้น page ${N(r.offset)} bytes เมื่อทั้ง page ย้ายมา frame ขนาดเท่ากัน จึงอยู่ห่างต้น frame ${N(r.offset)} bytes เช่นเดิม`],
        ['รวมเป็นตำแหน่งจริง', `${N(r.frame*4096)} + ${N(r.offset)} = ${N(r.physical)} คือ physical address หน่วยตำแหน่ง byte ใน RAM ไม่ใช่ขนาด page`]
      ])+formula(`PA = ${r.frame} × 4,096 + ${N(r.offset)} = ${N(r.physical)} bytes`)+note(`ตรวจช่วง frame ${r.frame}: PA ${N(r.frame*4096)}–${N(r.frame*4096+4095)} คำตอบ ${N(r.physical)} อยู่ในช่วง และ offset ยังเป็น ${N(r.offset)} bytes`),rowFigure(r)]
    ];
    return wrap(part,step,content[step][2],content[step][0],common+content[step][1]);
  }

  function render(part, stepIndex, result) {
    const normalized=typeof part==='string'?Number(part.replace(/^part/i,'')):part;
    if (!Number.isInteger(normalized) || normalized < 1 || normalized > 5 || !Number.isInteger(stepIndex) || stepIndex < 0 || stepIndex >= COUNTS[normalized]) return '';
    return normalized<4?geometry(normalized,stepIndex):translation(normalized,stepIndex,result);
  }
  function renderReplacementIntro(result) {
    const supplied = result && (result.refs || result.references || (Array.isArray(result.trace) ? result.trace.map(t=>t.page) : null));
    const refs = Array.isArray(supplied) && supplied.length ? supplied : REFS;
    const original=refs.length===REFS.length && refs.every((v,i)=>v===REFS[i]);
    const visual=figure('110 205 1180 240',rect('frame-count',1086,234,147,49)+rect('reference-string',140,381,381,48,'','#0369a1')+pointer(1,1260,333,1200,287)+pointer(2,610,407,528,407,'#0369a1'),
      '<strong>① อ่านจำนวนช่อง:</strong> โจทย์ให้ memory เก็บได้ 3 pages หรือ 3 frames <strong>② อ่านลำดับที่ต้องจำลอง:</strong> 0 1 2 3 0 4 3 7 0 1 2 3 จากบรรทัดโจทย์',
      'ภาพโจทย์ต้นฉบับ ชี้จำนวนสาม frames และ reference string ที่ใช้ทำการบ้าน',true);
    const body=`<p class="paging-provenance" data-paging-provenance="${original?'source-question':'user-input'}"><strong>${original?'ลำดับจากโจทย์ต้นฉบับ':'ค่าที่คุณแก้ในช่องฝึก'}:</strong> <code>${refs.map(E).join(' ')}</code>${original?'':' (เป็นลำดับปัจจุบัน ไม่ใช่ลำดับที่พิมพ์ในรูป)'}</p>`+
      steps([
        ['3 frames หมายถึงอะไร?', 'RAM มีช่องเก็บ page ได้พร้อมกัน 3 ก้อน แต่ละช่องเรียกว่า frame ไม่ได้แปลว่า reference string จะมีตัวเลขเพียง 3 ตัว หรือใช้ได้แค่ page 0–2'],
        ['อ่าน reference string จากซ้ายไปขวา', 'แต่ละตัวคือหมายเลข page ที่โปรแกรมขอใช้ในครั้งนั้น เช่น 0 แล้ว 1 แล้ว 2 แต่ละ reference จึงเป็นหนึ่งจังหวะของการจำลอง ไม่ใช่จำนวน bytes หรือ virtual address'],
        ['เริ่มด้วย frames ว่าง', 'เมื่อ page ที่ขอยังไม่มีใน 3 ช่อง เกิด page fault และต้องโหลดเข้า แม้ยังมีช่องว่างก็นับ fault; ถ้ามีอยู่แล้วคือ hit และไม่โหลดซ้ำ'],
        ['เมื่อครบ 3 ช่องแล้วจึงเลือกตัวออก', 'FIFO ดูว่าใครเข้าก่อน, LRU ดูว่าใครไม่ได้ใช้มานานที่สุด, Second Chance ตรวจ R bit, NRU ใช้กลุ่ม R/M ตามกติกาที่เครื่องจำลองระบุ ต้องอ่านสถานะก่อนและหลังแต่ละ reference']
      ])+note('<strong>ภาพตัวอย่างเล็กด้านล่างขวาเป็นคนละลำดับ:</strong> เริ่ม 7 0 1 2 0 3 … ใช้สาธิตวิธีวาด diagram เท่านั้น ห้ามคัดช่องหรือผล hit/fault จากภาพเล็กมาเป็นคำตอบของลำดับ 0 1 2 3 0 4 3 7 0 1 2 3 ให้ใช้ตารางจำลองด้านล่างที่คำนวณจากค่าปัจจุบัน');
    return `<section class="paging-explainer" data-paging-part="replacement" data-paging-step="intro">${visual}<div class="paging-copy"><h4>อ่านโจทย์ replacement ก่อนเริ่มจำลอง</h4>${body}</div></section>`;
  }
  return {render, renderReplacementIntro};
});
