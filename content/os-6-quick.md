# L6 · สรุปก่อนสอบ

## จำให้ได้
- Disk access time = seek + rotational latency + transfer
- FCFS ทำตามคิว; SSF เลือกใกล้สุดและอาจทำให้ไกล ๆ รอนาน; Elevator วิ่งตามทิศแล้วกลับ
- Arm movement = รวมระยะระหว่างตำแหน่งติดกัน
- Bitmap ใช้ 1 bit ต่อ 1 block
- Programmed I/O = CPU polling; interrupt-driven = device แจ้ง; DMA = controller โอน block

## สูตรจากการบ้าน
- จำนวน disk blocks = disk size ÷ block size
- Bitmap blocks = `ceil(ceil(total blocks / 8) ÷ block size)`
- Linked-list entries ต่อ list block = `floor(block size ÷ pointer size) − 1` เมื่อใช้หนึ่ง pointer เชื่อม list block ถัดไป

## ระวัง
ระบุทิศเริ่มต้นของ Elevator และตรวจว่าโจทย์ให้นับการเคลื่อนถึงขอบ disk หรือหยุดที่ request สุดท้าย

> อ้างอิง: ComArc_Lec6; ComArc_HW5
