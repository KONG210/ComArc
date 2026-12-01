(function (host, factory) {
  const api = factory(typeof module === 'object' && module.exports ? require('./walkthrough-figures.js') : host.ComArcWalkthroughFigures);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else host.ComArcStorageWalkthrough = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (H) {
  'use strict';
  if(!H)return {};
  const {E,N,rect,pointer,figure,wrap,steps,formula,note,provenance,terms} = H;
  const blue = '#0369a1', orange = '#b45309';
  const same = (value, original) => Number(value) === original;
  const n = value => E(N(value));
  const current = (value, original, label, unit) => provenance(same(value,original), `${E(label)}: <strong>${E(value)} ${E(unit)}</strong>${same(value,original)?' อ่านจากตัวเลขที่ชี้ในโจทย์':' เป็นค่าที่คุณแก้; ภาพยังเป็นต้นฉบับ จึงไม่ชี้ตัวเลขเดิมเสมือนเป็นค่าปัจจุบัน'}`);
  function primer() {
    return terms('<p><strong>bit</strong> เก็บได้ 0 หรือ 1; <strong>8 bits = 1 byte</strong> ส่วน <strong>block</strong> คือก้อนพื้นที่ขนาดคงที่บน disk หน่วย bytes/block บอกว่าแต่ละก้อนจุได้กี่ bytes</p><p><strong>Pointer</strong> คือหมายเลขที่ใช้ชี้ไปยัง block อีกก้อน ไม่ใช่เนื้อหาไฟล์; <strong>entry</strong> คือหนึ่งรายการในตาราง ส่วน <strong>metadata</strong> คือข้อมูลที่ใช้จัดการข้อมูล เช่น ตารางหมายเลข block</p><p>ข้อตกลงหน่วยในบทนี้ใช้ฐาน 2: <strong>1 KB = 1,024 bytes = 2<sup>10</sup> bytes</strong>; <strong>1 GB = 2<sup>30</sup> bytes = 1,073,741,824 bytes</strong> ตัวคูณเหล่านี้เป็นข้อตกลงหน่วย ไม่ใช่เลขที่พิมพ์ในภาพ</p>');
  }
  // Coordinates are in the untouched 1920 × 1080 PNG, inspected directly.
  // Changed inputs never get a rectangle on the old printed numeric value.
  function sourceFigure(r, free, withPointer=true, question='') {
    let marks='', captions=[];
    const bx=free?605:580, px=free?1250:1120, dx=free?580:503, originalDisk=free?256:128;
    if(same(r.blockKB,4)) { marks+=rect('block-size',bx,237,free?105:99,48)+pointer(1,bx+50,200,bx+50,235); captions.push('① “4 KB” คือขนาดหนึ่ง block'); }
    if(withPointer) { marks+=rect('pointer-bits',px,237,free?133:128,48,{},blue)+pointer(2,px+65,200,px+65,235,blue); captions.push('② “32 bits” คือขนาดหมายเลข block หนึ่งตัว'); }
    if(r.diskGB!==undefined&&same(r.diskGB,originalDisk)) { marks+=rect('disk-size',dx,325,free?147:141,50,{},orange)+pointer(3,dx+75,400,dx+75,378,orange); captions.push(`③ “${originalDisk} GB” คือความจุ disk ทั้งลูก`); }
    if(question==='list') { marks+=rect('list-question',523,418,167,48)+pointer(4,750,390,655,416); captions.push('④ ข้อนี้ถามพื้นที่เก็บรายการแบบ linked list'); }
    if(question==='bitmap') { marks+=rect('bitmap-question',522,507,122,48)+pointer(4,700,485,647,526); captions.push('④ ข้อนี้ถามพื้นที่เก็บ bitmap'); }
    const caption=`${captions.join(' · ')}${captions.length?' · ':''}ภาพต้นฉบับ ${free?'HW5 ข้อ 2 ใช้ disk 256 GB':'HW4 ข้อ 1'}${free?' (คนละค่ากับ HW4)':''}; สูตรด้านขวาใช้ค่าปัจจุบัน`;
    return figure(free?'hw5-free-space.png':'hw4-fat.png',free?'500 175 920 400':r.diskGB===undefined?'465 175 835 130':'465 175 835 245',marks,caption,free?'ชี้ข้อมูลและคำถามพื้นที่ว่างบนภาพ HW5 ต้นฉบับ':'ชี้ขนาด block, disk และ disk address จากภาพ HW4 ต้นฉบับ');
  }
  function inodeFigure(r, part) {
    let marks='',caption='';
    if(same(r.direct,10)) { marks+=rect('direct-count',267,383,163,45)+pointer(1,248,450,300,430); caption+='① จำนวน 10 มาจากข้อความ “10 blocks” ไม่ใช่การนับกล่อง data ในภาพ · '; }
    marks+=rect('single-only',514,383,395,45,{},blue)+rect('single-only',142,449,103,46,{},blue)+pointer(2,913,448,866,431,blue);
    caption+='② ข้อความ “มีเฉพาะ single indirect block” กำหนดขอบเขต แม้ภาพขวามี double/triple ก็ไม่รวมในการคำนวณ';
    let visual=figure('hw4-inode.png','130 295 800 230',marks,caption,'ภาพ inode ต้นฉบับ ชี้จำนวน direct ในข้อความและข้อจำกัด single indirect');
    if(part>0)visual+=figure('hw4-inode.png','990 465 525 380',rect('single-indirect-block',1292,668,33,84,{},orange)+pointer(3,1372,775,1328,726,orange),'③ ก้อนแคบที่มีจุดคือ block เก็บ pointers ส่วนกล่อง “data” ที่ปลายลูกศรคือเนื้อหาไฟล์; double/triple ด้านล่างไม่ใช้ตามข้อจำกัดในข้อความ','ภาพ inode ต้นฉบับ ขยายเส้นทาง single indirect ผ่าน block เก็บ pointers ไปยัง data');
    return visual;
  }
  function geometryBody(r, includePointer, free) {
    return current(r.diskGB,free?256:128,'Disk','GB')+current(r.blockKB,4,'Block','KB')+
      steps([
        ['แปลงความจุ disk ทั้งลูก',`Disk ให้มาเป็น GB จึงคูณด้วยจำนวน bytes ใน 1 GB ตามข้อตกลงฐาน 2 หน่วย GB ตัดกัน เหลือ bytes${formula(`Disk = ${n(r.diskGB)} GB × 2<sup>30</sup> bytes/GB = <strong>${n(r.diskBytes)} bytes</strong>`)}`],
        ['แปลงความจุหนึ่ง block ให้เป็นหน่วยเดียวกัน',`หนึ่ง block ให้มาเป็น KB จึงคูณ 1,024 bytes/KB ก่อนนำไปหารความจุ disk อย่านำ GB หาร KB โดยตรง เพราะหน่วยยังต่างกัน${formula(`Block = ${n(r.blockKB)} KB/block × 1,024 bytes/KB = <strong>${n(r.blockBytes)} bytes/block</strong>`)}`],
        ...(includePointer?[['แยกขนาดหมายเลขออกจากขนาดก้อนข้อมูล',`32 bits คือที่เก็บหมายเลขหนึ่งตัว; 1 byte มี 8 bits จึงหารด้วย 8${formula('Pointer = 32 bits/pointer ÷ 8 bits/byte = <strong>4 bytes/pointer</strong>')}เลข 4 นี้เป็น bytes ต่อ pointer ต่างจากขนาด block ที่แปลงจาก KB`]]:[])
      ])+primer();
  }
  function blocksBody(r) {
    return steps([
      ['คิดว่าใส่ก้อนขนาดเท่านี้ลงใน disk ได้กี่ก้อน','ใช้ความจุ disk ทั้งลูกหารด้วยความจุหนึ่ง block เหมือนแบ่งกล่องใหญ่เป็นกล่องเล็กขนาดเท่ากัน'],
      ['แทนค่าที่แปลงเป็น bytes แล้ว',formula(`จำนวน blocks = ${n(r.diskBytes)} bytes ÷ ${n(r.blockBytes)} bytes/block<br>= <strong>${n(r.blocks)} blocks</strong>`)],
      ['ตรวจหน่วยคำตอบ','หน่วย bytes ตัดกัน เหลือ blocks จึงเป็นจำนวนก้อนบน disk ยังไม่ใช่ขนาดตาราง FAT หน่วย bytes']
    ]);
  }
  function fatBody(r) {
    return steps([
      ['หนึ่ง disk block มีหนึ่ง FAT entry','FAT คือตารางบอกการเชื่อมต่อของ blocks จึงต้องมีช่องสำหรับแต่ละ disk block จำนวน entries เท่ากับจำนวน blocks ที่หาในขั้นก่อน'],
      ['แต่ละช่องกิน 4 bytes','เลขหมายในโจทย์มีขนาด 32 bits จึงใช้ 32 ÷ 8 = 4 bytes/entry นำจำนวนช่องคูณขนาดหนึ่งช่อง'],
      ['คูณเพื่อหาพื้นที่ตาราง',formula(`${n(r.blocks)} entries × 4 bytes/entry<br>= <strong>${n(r.fatBytes)} bytes</strong><br>= ${n(r.fatBytes)} ÷ 2<sup>20</sup> = ${n(r.fatBytes/2**20)} MiB`)]
    ])+note('entries ตัดกัน เหลือ bytes: ค่านี้คือพื้นที่ metadata ของ FAT ไม่ใช่จำนวน blocks และไม่ใช่เนื้อหาไฟล์ MiB ใช้ 1,048,576 bytes ต่อหน่วย');
  }
  function inodeUnitsBody(r) {
    return current(r.blockKB,4,'Block','KB')+current(r.direct,10,'Direct','blocks')+
      note('ข้อ 2 ไม่พิมพ์ block size และ pointer size ซ้ำ เครื่องมือนี้ใช้ 4 KB และ 32 bits ต่อเนื่องจาก HW4 ข้อ 1 ตามข้อตกลงในการเฉลย ดูภาพข้อ 1 เพิ่มเติมด้านล่าง')+
      steps([
        ['แปลงขนาดหนึ่ง data block',formula(`${n(r.blockKB)} KB/block × 1,024 bytes/KB = <strong>${n(r.blockBytes)} bytes/block</strong>`) ],
        ['แปลงขนาดหนึ่ง pointer',formula('32 bits/pointer ÷ 8 bits/byte = <strong>4 bytes/pointer</strong>')+'pointer หนึ่งตัวเก็บหมายเลข data block ได้หนึ่งก้อน'],
        ['อ่านขอบเขตก่อนคำนวณ','ใช้ direct ตามข้อความ และ single indirect เท่านั้น ไม่นำ double หรือ triple indirect ในภาพตัวอย่างมารวม']
      ])+primer();
  }
  function pointersBody(r) {
    return steps([
      ['แยก block เก็บหมายเลขออกจาก block เก็บข้อมูล','Single indirect pointer ใน inode ชี้ไปยัง indirect block หนึ่งก้อน ก้อนนั้นบรรจุ pointers หลายตัว แล้วแต่ละตัวจึงชี้ไปยัง data block'],
      ['หารพื้นที่ก้อนด้วยพื้นที่หนึ่งหมายเลข',formula(`จำนวน entries = floor(${n(r.blockBytes)} bytes/block ÷ 4 bytes/entry)<br>= <strong>${n(r.entries)} entries/block</strong>`) ],
      ['เหตุผลที่ปัดลง','floor คือปัดลง เก็บได้เฉพาะ pointer ที่มีครบ 4 bytes หากเหลือเศษพื้นที่ก็ใส่ pointer เพิ่มอีกตัวไม่ได้ จำนวน entries นี้จึงเท่ากับจำนวน data blocks ที่ single indirect ชี้ได้']
    ]);
  }
  function maxBody(r) {
    return current(r.direct,10,'Direct','blocks')+steps([
      ['รวมเฉพาะก้อนที่เก็บเนื้อหาไฟล์',formula(`Data blocks = direct + single-indirect entries<br>= ${E(r.direct)} + ${n(r.entries)} = <strong>${n(r.dataBlocks)} blocks</strong>`)],
      ['เปลี่ยนจำนวนก้อนเป็นจำนวน bytes',`แต่ละก้อนจุได้ ${n(r.blockBytes)} bytes จึงคูณ ไม่ใช่หาร${formula(`Max file size = ${n(r.dataBlocks)} blocks × ${n(r.blockBytes)} bytes/block<br>= <strong>${n(r.maxFileBytes)} bytes</strong>`)}หน่วย blocks ตัดกัน เหลือ bytes ของเนื้อหาไฟล์`],
      ['ไม่นับก้อน metadata เป็นเนื้อหา','ไม่นับ indirect block ที่ใช้เก็บ pointers เป็น data block อีกหนึ่งก้อน เพราะพื้นที่นั้นเก็บหมายเลข ไม่ได้เก็บเนื้อหาไฟล์; double/triple ถูกโจทย์ตัดออกแล้ว']
    ])+note('นี่คือเพดานจากโครงสร้าง pointers โดยยังไม่จำกัดด้วยพื้นที่ว่างจริงบน disk');
  }
  function renderFat(r,scope='all',stepIndex=0) {
    const routes={blocks:[0,1],fat:[0,1,2],inode:[5,3,4],all:[0,1,2,3,4]};
    const route=Object.prototype.hasOwnProperty.call(routes,scope)?routes[scope]:null;
    if(!route||!Number.isInteger(stepIndex)||stepIndex<0||stepIndex>=route.length)return '';
    const id=route[stepIndex], isInode=id>=3;
    let visual=isInode?inodeFigure(r,id===5?0:1):sourceFigure(r,false,scope!=='blocks');
    let title,body;
    if(id===0) { title='แปลงหน่วย: อ่านค่าจากโจทย์ก่อนแทนสูตร';body=geometryBody(r,scope!=='blocks',false); }
    if(id===1) { title='จำนวน disk blocks มาจากไหน?';body=blocksBody(r); }
    if(id===2) { title='จากจำนวน blocks สู่ขนาด FAT';body=fatBody(r); }
    if(id===3) { title='หนึ่ง single indirect block เก็บได้กี่ pointers?';body=pointersBody(r); }
    if(id===4) { title='รวม data blocks แล้วหาขนาดไฟล์สูงสุด';body=maxBody(r); }
    if(id===5) { title='อ่านข้อ 2 และยืมหน่วยจากข้อ 1';body=inodeUnitsBody(r); }
    if(isInode) {
      // Source Q2 omits both inherited numbers. Keep a second genuine source
      // figure in this step instead of inventing labels on the inode diagram.
      visual='<div class="homework-source-stack">'+visual+sourceFigure({blockKB:r.blockKB},false,true)+'</div>';
      if(id!==5)body=note('ขนาด block และ pointer ใช้ต่อจาก HW4 ข้อ 1: 32 ÷ 8 = 4 bytes/pointer; ดูทั้งภาพข้อ 2 และภาพข้อ 1 ที่ชี้ไว้')+body;
    }
    return wrap(isInode?'inode':'fat',stepIndex,visual,title,body);
  }
  function freeGeometryBody(r,scope) {
    return geometryBody(r,false,true)+blocksBody(r)+
      note('โจทย์ HW5 นี้ใช้ disk 256 GB ในต้นฉบับ ต่างจาก HW4; การคำนวณนี้สมมติจำนวน free-block entries เท่ากับจำนวน disk blocks ทั้งหมดก่อนหักพื้นที่ metadata')+
      (scope==='bitmap'?'':note('สำหรับ linked list ใช้ข้อตกลงแบบ grouped free list: หนึ่ง list block เก็บหลายหมายเลข และกันหนึ่งช่องไว้เชื่อม block ถัดไป โจทย์ไม่ได้ระบุรายละเอียดนี้ไว้โดยตรง'));
  }
  function listSlotsBody(r) {
    return note('สมมติ grouped free list; แต่ละหมายเลข block และ next pointer ใช้ 32 bits เท่ากัน')+steps([
      ['หาขนาดหมายเลขหนึ่งตัว',formula('32 bits/entry ÷ 8 bits/byte = <strong>4 bytes/entry</strong>')],
      ['หาจำนวนช่องทั้งหมดในหนึ่ง list block',formula(`floor(${n(r.blockBytes)} bytes/block ÷ 4 bytes/entry) = <strong>${n(r.slots)} slots/block</strong>`) ],
      ['กันช่องเชื่อมไปก้อนถัดไป',formula(`${n(r.slots)} slots − 1 next pointer = <strong>${n(r.entriesPerBlock)} entries/block</strong>`)+`จึงเก็บหมายเลข free blocks ได้ ${n(r.entriesPerBlock)} ตัว ไม่ใช่ ${n(r.slots)} ตัว ช่องที่กันไว้เป็น metadata เพื่อเชื่อมรายการ`]
    ])+note('floor ปัดลงเพื่อให้หมายเลขทุกตัวมีพื้นที่ครบ 4 bytes; การหัก 1 เป็นข้อตกลงของรูปแบบรายการ ไม่ได้มาจากคำว่า 32 bits');
  }
  function listBlocksBody(r) {
    const before=r.listBlocks-1, capacity=before*r.entriesPerBlock;
    return steps([
      ['นำจำนวนรายการหารจำนวนช่องที่ใช้ได้ต่อก้อน',formula(`List blocks = ceil(${n(r.blocks)} entries ÷ ${n(r.entriesPerBlock)} entries/block)<br>= ceil(${n(r.blocks/r.entriesPerBlock)}) = <strong>${n(r.listBlocks)} blocks</strong>`)],
      ['ทำไมต้องปัดขึ้น?',`ceil คือปัดขึ้น เพราะ disk จองพื้นที่เป็น block เต็ม เศษรายการที่เหลือต้องมีอีกหนึ่ง block รองรับ ใช้ ${n(before)} blocks จะเก็บได้เพียง ${n(capacity)} entries ซึ่งยังไม่ครบ ${n(r.blocks)} entries`],
      ['ตอบให้ตรงสิ่งที่ถาม',`คำตอบ ${n(r.listBlocks)} blocks คือก้อน metadata ที่ใช้เก็บรายการ ไม่ใช่จำนวน free data blocks ที่มีอยู่`]
    ])+note('ยังใช้สมมติฐานนับทุก disk block ก่อนหัก metadata ถ้าเปลี่ยนรูปแบบ linked list หรือจำนวนรายการว่าง คำตอบย่อมเปลี่ยน');
  }
  function bitmapBytesBody(r) {
    return steps([
      ['หนึ่ง disk block ใช้เพียง 1 bit บอกสถานะ','Bitmap ใช้ 0/1 แทนสถานะว่างหรือใช้แล้วของแต่ละ block ตำแหน่งของ bit เป็นตัวบอกหมายเลข block อยู่แล้ว จึงไม่ต้องใช้หมายเลข 32 bits ต่อรายการ'],
      ['จำนวน bits จึงเท่าจำนวน disk blocks',formula(`${n(r.blocks)} blocks × 1 bit/block = <strong>${n(r.bitmapBits)} bits</strong>`)],
      ['แปลง bits เป็น bytes',`เพราะ 8 bits = 1 byte จึงหารด้วย 8 แล้วปัดขึ้นเพื่อเก็บ bit ที่เหลือใน byte สุดท้ายให้ครบ${formula(`Bitmap bytes = ceil(${n(r.bitmapBits)} bits ÷ 8 bits/byte)<br>= <strong>${n(r.bitmapBytes)} bytes</strong>`)}`]
    ]);
  }
  function bitmapBlocksBody(r,compare) {
    return steps([
      ['เปลี่ยนขนาด metadata เป็นจำนวนก้อนที่จองจริง',`Bitmap มีขนาด ${n(r.bitmapBytes)} bytes และหนึ่ง block จุ ${n(r.blockBytes)} bytes${formula(`Bitmap blocks = ceil(${n(r.bitmapBytes)} bytes ÷ ${n(r.blockBytes)} bytes/block)<br>= <strong>${n(r.bitmapBlocks)} blocks</strong>`)}`],
      ['ปัดขึ้นเมื่อเหลือเศษก้อน','แม้ใช้พื้นที่ก้อนสุดท้ายไม่เต็ม ก็ต้องจองทั้ง block; ถ้าหารลงตัว ceil จะให้ค่าเดิม ขั้นก่อนหาร 8 เพื่อแปลง bits → bytes ส่วนขั้นนี้หาร block size เพื่อแปลง bytes → blocks']
    ])+(compare?note(`ภายใต้สมมติฐานเดียวกัน free list ใช้ ${n(r.listBlocks)} metadata blocks ส่วน bitmap ใช้ ${n(r.bitmapBlocks)} metadata blocks`):'');
  }
  function renderFree(r,scope='all',stepIndex=0) {
    const routes={list:[0,1,2],bitmap:[0,3,4],all:[0,1,2,3,4]};
    const route=Object.prototype.hasOwnProperty.call(routes,scope)?routes[scope]:null;
    if(!route||!Number.isInteger(stepIndex)||stepIndex<0||stepIndex>=route.length)return '';
    const id=route[stepIndex],bitmap=scope==='bitmap'||id>=3;
    const titles=['อ่านหน่วยแล้วนับ disk blocks','หนึ่ง free-list block มีช่องใช้งานเท่าไร?','จอง metadata blocks ของ free list','หนึ่ง bit ต่อ block แล้วแปลงเป็น bytes','จอง bitmap เป็น block เต็ม'];
    const body=id===0?freeGeometryBody(r,scope):id===1?listSlotsBody(r):id===2?listBlocksBody(r):id===3?bitmapBytesBody(r):bitmapBlocksBody(r,scope==='all');
    return wrap(bitmap?'bitmap':'free-list',stepIndex,sourceFigure(r,true,!bitmap,bitmap?'bitmap':'list'),titles[id],body);
  }
  return {renderFat,renderFree};
});
