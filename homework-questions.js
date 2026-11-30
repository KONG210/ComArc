(function (host) {
  'use strict';
  const base = 'assets/homework/';
  const sources = [
    {hw:2, id:'1svyNIzNPzx5TK4GwzHbeyBZ0cZ7sMx9q', pages:[
      {file:'hw2-cpu.png', label:'CPU Scheduling', page:2,
        alt:'โจทย์ HW2: P1–P5 มี Burst Time 5, 1, 3, 4, 2 วินาที และ Priority 2, 1, 4, 5, 3 ตามลำดับ ทุก process มาถึงเวลา 0 ให้หา Gantt chart และเวลาเฉลี่ยด้วย FCFS, SJF, Priority และ Round Robin quantum 1 วินาที',
        text:'ทุก process มาถึงเวลา 0 ตามลำดับ P1–P5 โดยมี (Burst Time, Priority) คือ P1 (5,2), P2 (1,1), P3 (3,4), P4 (4,5), P5 (2,3) ให้เขียน Gantt chart แสดงวิธีคำนวณ Turnaround Time และ Waiting Time พร้อมค่าเฉลี่ย สำหรับ FCFS, SJF, Priority และ Round Robin ที่มี time slice 1 วินาที'}]},
    {hw:3, id:'1OzfhjfihoOusn6x_PVCLUxBr2F7EvjOD', pages:[
      {file:'hw3-address.png', label:'ข้อ 1 · Address translation', page:2,
        alt:'HW3 ข้อ 1: แผนภาพแปลง virtual address ผ่าน page table มี offset 12 bits ถาม page size, physical memory, virtual memory และ physical address ของ virtual address 1000 และ 30000',
        text:'จากแผนภาพที่มี virtual address 16 bits, physical address 15 bits และ offset 12 bits ให้หาขนาด page, physical memory, virtual memory และแปล virtual address 1000 กับ 30000 ตาราง page 0–15 เป็น (frame, present): (2,1), (1,1), (6,1), (0,1), (4,1), (3,1), (0,0), (0,0), (0,0), (5,1), (0,0), (7,1), (0,0), (0,0), (0,0), (0,0) ตารางเดียวกันนี้ใช้ในเครื่องคำนวณด้านล่าง'},
      {file:'hw3-replacement.png', label:'ข้อ 2 · Page replacement', page:3,
        alt:'HW3 ข้อ 2: มี 3 frames และ page references 0 1 2 3 0 4 3 7 0 1 2 3 ให้แสดง diagram ด้วย FIFO, LRU, Second Chance และ NRU รูปในโจทย์เป็นตัวอย่าง diagram ของลำดับอื่น',
        text:'มีที่ว่างใน memory 3 pages และ page references เป็น 0 1 2 3 0 4 3 7 0 1 2 3 ให้แสดง diagram เมื่อใช้ FIFO, LRU, Second Chance และ NRU รูปประกอบเป็นตัวอย่างรูปแบบ diagram ไม่ใช่คำตอบของลำดับนี้'}]},
    {hw:4, id:'14puZRB7ab8keTKMKW1hRLWl4xPhdQrU2', pages:[
      {file:'hw4-fat.png', label:'ข้อ 1 · FAT', page:2,
        alt:'HW4 ข้อ 1: Block size 4 KB, disk address 32 bits, disk 128 GB ให้หาจำนวน disk blocks และขนาด FAT',
        text:'Block size 4 KB, disk address 32 bits และ disk 128 GB จงหาจำนวน blocks ของ disk และขนาด FAT'},
      {file:'hw4-inode.png', label:'ข้อ 2 · inode', page:3,
        alt:'HW4 ข้อ 2: แผนภาพ inode ของ Unix กำหนด 10 direct blocks และใช้เฉพาะ single indirect block ให้หาขนาดไฟล์สูงสุด แม้ภาพตัวอย่างมี double และ triple indirect ให้พิจารณาเฉพาะส่วนที่โจทย์กำหนด',
        text:'จากโครงสร้าง inode ของ Unix สมมติ direct blocks 10 blocks และมีเฉพาะ single indirect block จงหาขนาด file size สูงสุด เครื่องคำนวณใช้ block size 4 KB และ pointer 32 bits ตามข้อ 1 ไม่รวม double/triple indirect ที่ปรากฏในภาพตัวอย่าง'}]},
    {hw:5, id:'1ggJcM09HJL5pUrCNPlvftkWldrgR8SFD', pages:[
      {file:'hw5-disk.png', label:'ข้อ 1 · Disk arm scheduling', page:2,
        alt:'HW5 ข้อ 1: Disk requests ตามลำดับ 8, 1, 33, 16, 28, 9, 12 หัวอ่านเริ่มที่ 8 ให้คำนวณ arm movement ด้วย FIFO, Shortest Seek First และ Elevator Algorithm',
        text:'Disk requests เป็น 8, 1, 33, 16, 28, 9, 12 และ disk arm เริ่มที่ 8 จงหา arm movement เมื่อใช้ FIFO (FCFS), Shortest Seek First และ Elevator Algorithm โจทย์ไม่ระบุทิศเริ่มต้นหรือขอบ disk เครื่องมือนี้ให้เลือกทิศและใช้ LOOK คือกลับที่ request สุดท้ายฝั่งนั้น'}]},
    {hw:5, id:'1ggJcM09HJL5pUrCNPlvftkWldrgR8SFD', pages:[
      {file:'hw5-free-space.png', label:'ข้อ 2 · Free-space management', page:3,
        alt:'HW5 ข้อ 2: Block size 4 KB, disk block number 32 bits และ disk 256 GB ให้หาจำนวน blocks ที่ใช้เก็บ free blocks ด้วย linked list และ bitmap',
        text:'Block size 4 KB, disk block number 32 bits และ disk 256 GB จงหาจำนวน blocks ที่ใช้เก็บรายการ free blocks ด้วย linked list และ bitmap เครื่องมือนี้ใช้ grouped free list จองหนึ่งช่องต่อ list block สำหรับ next pointer และสมมติจำนวน free blocks เท่าจำนวน disk blocks ก่อนหัก metadata'}]}
  ];
  const dataIds = [
    ['hw-procs','hw-q'], ['hw-va','hw-refs'],
    ['hw-diskgb','hw-blockkb','hw-direct'], ['hw-requests','hw-start'],
    ['hw-freegb','hw-freekb']
  ];

  function mount(root) {
    const panels = [...root.querySelectorAll('.hw-grid > .panel')];
    panels.forEach((panel, index) => {
      if (panel.querySelector('.homework-question')) return;
      const source = sources[index];
      if (!source) return;
      panel.classList.add('homework-ready');
      let activePage = 0, syncTask = () => {}, updateGiven = () => {};
      const question = document.createElement('section');
      question.className = 'homework-question';
      const heading = document.createElement('div'); heading.className = 'homework-sourcebar';
      const title = document.createElement('h3'); title.textContent = 'โจทย์จากการบ้านจริง';
      const original = document.createElement('a'); original.className = 'homework-original';
      original.href = `https://drive.google.com/file/d/${source.id}/view`;
      original.target = '_blank'; original.rel = 'noopener'; original.textContent = `เปิด PDF · HW${source.hw}`;
      heading.append(title, original); question.append(heading);

      const nav = document.createElement('div'); nav.className = 'homework-pages';
      nav.setAttribute('role','group'); nav.setAttribute('aria-label','เลือกข้อจากการบ้าน');
      const figure = document.createElement('figure');
      const zoom = document.createElement('button'); zoom.type = 'button'; zoom.className = 'homework-zoom';
      zoom.setAttribute('aria-haspopup','dialog');
      const img = document.createElement('img'); img.width = 1920; img.height = 1080;
      img.loading = index === 0 ? 'eager' : 'lazy'; zoom.append(img);
      const caption = document.createElement('figcaption'); figure.append(zoom, caption);
      const readable = document.createElement('details'); readable.className = 'homework-text';
      const summary = document.createElement('summary'); summary.textContent = 'อ่านโจทย์เป็นข้อความ';
      const text = document.createElement('p'); readable.append(summary,text);
      const custom = document.createElement('p'); custom.className = 'homework-custom'; custom.hidden = true;
      custom.setAttribute('role','status'); custom.textContent = 'รูปด้านบนเป็นโจทย์ต้นฉบับ · ตอนนี้กำลังคำนวณด้วยค่าที่คุณปรับ';
      question.append(nav,figure,readable,custom);

      function showPage(at) {
        activePage = at;
        const current = source.pages[at];
        img.src = base + current.file; img.alt = current.alt;
        zoom.setAttribute('aria-label',`ขยายรูป HW${source.hw} · ${current.label}`);
        caption.textContent = `HW${source.hw} · หน้า ${current.page} · ${current.label} · แตะรูปเพื่อขยาย`;
        text.textContent = current.text;
        nav.querySelectorAll('button').forEach((button,i) => button.setAttribute('aria-pressed',String(i === at)));
        syncTask(at);
      }
      source.pages.forEach((current, at) => {
        const button = document.createElement('button'); button.type = 'button'; button.className = 'btn';
        button.textContent = current.label; button.onclick = () => showPage(at); nav.append(button);
      });
      if (source.pages.length === 1) nav.hidden = true;
      showPage(0);
      panel.querySelector('.calc-card-head').after(question);
      const intro = panel.querySelector('.tutor-intro');
      if (intro) {
        intro.open = false; intro.querySelector('.tutor-pill').textContent = 'ทบทวนหลักการ';
        panel.querySelector('.calc-layout').append(intro);
      }

      const fields = panel.querySelector('.calc-fields');
      const defaults = new Map(dataIds[index].map(id => [id,root.querySelector('#' + id).value]));
      const edit = document.createElement('details'); edit.className = 'homework-edit';
      const editSummary = document.createElement('summary'); editSummary.textContent = 'ปรับข้อมูลจากโจทย์'; edit.append(editSummary);
      fields.prepend(edit);
      const activeIds = () => index === 1 ? [activePage === 0 ? 'hw-va' : 'hw-refs'] : dataIds[index];
      const update = () => {
        custom.hidden = activeIds().every(id => root.querySelector('#'+id).value === defaults.get(id));
        updateGiven();
      };
      const notify = field => field.dispatchEvent(new Event('input', {bubbles:true}));
      let drawProcesses = () => {};
      dataIds[index].forEach(id => {
        const field = root.querySelector('#'+id);
        field.addEventListener('input',update);
        // Quantum belongs next to the algorithm selector; it is already hidden unless RR is selected.
        if (id !== 'hw-q') edit.append(field.closest('.fld'));
      });
      if (index === 0) {
        const raw = root.querySelector('#hw-procs'); raw.closest('.fld').hidden = true;
        let rows = [];
        const tableWrap = document.createElement('div'); tableWrap.className = 'homework-processes';
        const table = document.createElement('table');
        table.innerHTML = '<caption>ข้อมูล Process จากโจทย์ · ทุก process มาถึงเวลา 0</caption><thead><tr><th scope="col">Process</th><th scope="col">Burst (s)</th><th scope="col">Priority</th><th scope="col"><span class="sr-only">จัดการแถว</span></th></tr></thead><tbody></tbody>';
        tableWrap.append(table); edit.append(tableWrap);
        const body = table.querySelector('tbody');
        function sync() { raw.value = rows.map(row => row.join(',')).join('\n'); notify(raw); }
        function paint() {
          body.replaceChildren();
          rows.forEach((row, at) => {
            const tr = document.createElement('tr');
            row.forEach((value, column) => {
              const td = document.createElement('td'), input = document.createElement('input');
              input.type = column ? 'number' : 'text'; input.value = value;
              input.className = 'cin'; input.setAttribute('aria-label',column ? `${column===1?'Burst':'Priority'} ของ ${row[0]}` : `ชื่อ Process แถว ${at+1}`);
              if (column) { input.min = column === 1 ? '1' : '0'; input.step = '1'; }
              input.oninput = () => { rows[at][column] = input.value; sync(); };
              td.append(input); tr.append(td);
            });
            const td = document.createElement('td'), remove = document.createElement('button');
            remove.type = 'button'; remove.textContent = '×'; remove.className = 'homework-remove';
            remove.setAttribute('aria-label',`ลบ Process แถว ${at+1}`); remove.disabled = rows.length === 1;
            remove.onclick = () => { rows.splice(at,1); paint(); sync(); };
            td.append(remove); tr.append(td); body.append(tr);
          });
        }
        drawProcesses = () => { rows = raw.value.trim().split(/\n+/).map(line => line.trim().split(/[\s,;]+/)); paint(); };
        const add = document.createElement('button'); add.type = 'button'; add.className = 'btn homework-add'; add.textContent = '+ เพิ่ม Process';
        add.onclick = () => { let n = rows.length+1; while(rows.some(row=>row[0]===`P${n}`)) n++; rows.push([`P${n}`,'1','1']); paint(); sync(); };
        edit.append(add); drawProcesses();
      }
      const reset = document.createElement('button'); reset.type = 'button'; reset.className = 'btn homework-reset'; reset.textContent = 'ใช้ค่าจากโจทย์เดิม';
      reset.onclick = () => { activeIds().forEach(id => { const field = root.querySelector('#'+id); field.value = defaults.get(id); notify(field); }); drawProcesses(); update(); };
      edit.append(reset);

      const givens = document.createElement('div'); givens.className = 'homework-givens'; fields.prepend(givens);
      const value = id => root.querySelector('#'+id).value || '—';
      updateGiven = () => {
        const label = document.createElement('span'), content = document.createElement('strong'), note = document.createElement('small');
        if (index === 0) {
          label.textContent = 'ข้อมูลตั้งต้น'; content.textContent = `${value('hw-procs').trim().split(/\n+/).length} processes`;
          note.textContent = 'มาถึงเวลา 0 พร้อมกัน · Priority เลขน้อยมาก่อน';
        } else if (index === 1 && activePage === 0) {
          label.textContent = 'Virtual address'; content.textContent = value('hw-va');
          note.textContent = 'ใช้ page table ตามรูปโจทย์';
        } else if (index === 1) {
          label.textContent = 'Page references'; content.textContent = value('hw-refs');
          note.textContent = '3 frames · เริ่มจาก frame ว่าง';
        } else if (index === 2) {
          label.textContent = 'Disk / Block size'; content.textContent = `${value('hw-diskgb')} GB / ${value('hw-blockkb')} KB`;
          note.textContent = `Pointer 32 bits · ${value('hw-direct')} direct blocks`;
        } else if (index === 3) {
          label.textContent = 'Disk requests'; content.textContent = value('hw-requests');
          note.textContent = `หัวอ่านเริ่มที่ ${value('hw-start')}`;
        } else {
          label.textContent = 'Disk / Block size'; content.textContent = `${value('hw-freegb')} GB / ${value('hw-freekb')} KB`;
          note.textContent = 'Disk block number 32 bits';
        }
        givens.replaceChildren(label,content,note);
      };
      const actionIds = ['hw-run-sched','hw-translate','hw-run-fat','hw-run-disk','hw-run-free'];
      root.querySelector('#'+actionIds[index]).textContent = 'เริ่มฝึกทีละขั้น';
      panel.querySelectorAll('.calc-fields hr').forEach(rule => { rule.hidden = true; });
      if (index === 1) {
        const address = root.querySelector('#hw-va'), refs = root.querySelector('#hw-refs'), algorithm = root.querySelector('#hw-page-algo');
        const translate = root.querySelector('#hw-translate'), replace = root.querySelector('#hw-run-pages');
        replace.textContent = 'เริ่มฝึกทีละขั้น';
        const note = panel.querySelector('.calc-note');
        syncTask = at => {
          const isAddress = at === 0;
          address.closest('.fld').hidden = !isAddress;
          refs.closest('.fld').hidden = isAddress;
          algorithm.closest('.fld').hidden = isAddress;
          translate.hidden = !isAddress; replace.hidden = isAddress;
          if (note) note.hidden = isAddress || algorithm.value !== 'nru';
          editSummary.textContent = isAddress ? 'ปรับ Virtual address' : 'ปรับ Page references';
          update();
        };
        algorithm.addEventListener('change',() => syncTask(activePage));
      }
      syncTask(activePage); update();

      // Empty result boxes are omitted by the workbench layout. Validation errors
      // remain visible; successful calculations enter the existing paged tutor.
      panel.querySelectorAll('.tutor-placeholder').forEach(placeholder => { placeholder.textContent = ''; });

      zoom.onclick = () => {
        const dialog = document.createElement('dialog'); dialog.className = 'homework-dialog'; dialog.setAttribute('aria-label','รูปโจทย์ขนาดเต็ม');
        const close = document.createElement('button'); close.className = 'btn'; close.textContent = 'ปิดรูปขยาย';
        const scroll = document.createElement('div'); scroll.className = 'homework-dialog-scroll';
        const large = img.cloneNode(); large.removeAttribute('loading'); scroll.append(large); dialog.append(close,scroll);
        document.body.append(dialog); dialog.addEventListener('close',()=>dialog.remove());
        close.onclick = () => dialog.close(); dialog.showModal(); close.focus();
      };
    });
    const modeBar = root.querySelector('.practice-modebar');
    if (modeBar) {
      modeBar.querySelector('[data-mode="learn"]').textContent = 'โจทย์การบ้าน';
      modeBar.querySelector('[data-mode="practice"]').textContent = 'สุ่มฝึก';
      const heading = root.querySelector('.hero');
      if (heading) {
        heading.classList.add('homework-heading');
        heading.querySelector('h1').textContent = 'ฝึกทำโจทย์การบ้าน';
        heading.querySelector('p').textContent = 'เลือกโจทย์ ลองตอบ แล้วตรวจวิธีทำทีละขั้น';
        heading.append(modeBar);
      }
    }
  }
  host.ComArcHomework = {mount};
})(typeof globalThis !== 'undefined' ? globalThis : this);
