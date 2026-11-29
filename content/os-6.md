# Lecture 6 · Disk and I/O Management

## 1. Disk hardware
Disk จัดข้อมูลเป็น cylinders, tracks และ sectors; disk controller มี registers สำหรับรับคำสั่งและส่งสถานะ ส่วน Logical Block Addressing (LBA) แทนการระบุตำแหน่งด้วย cylinder/head/sector ด้วยหมายเลข block แบบเส้นตรง

เวลาอ่าน/เขียนประกอบด้วย **seek time** (ขยับหัวอ่าน), **rotational latency** (รอ sector หมุนมาถึง) และ **transfer time** (ส่งข้อมูล) RAID ใช้หลาย disk เพื่อเพิ่ม throughput หรือความทนทานต่อ disk เสีย

## 2. Disk arm scheduling
เมื่อมีหลายคำขอ OS เลือกลำดับให้บริการเพื่อลดการเคลื่อนหัวอ่าน

| วิธี | วิธีเลือก | ข้อควรจำ |
|---|---|---|
| FCFS | ตามลำดับที่มาถึง | ยุติธรรม เข้าใจง่าย แต่อาจเคลื่อนที่ไกล |
| Shortest Seek First (SSF/SSTF) | เลือกคำขอใกล้หัวปัจจุบันที่สุด | ลดระยะระยะสั้น แต่อาจทำให้ request ไกลรอนาน |
| Elevator / SCAN | เคลื่อนไปทิศเดียว ให้บริการคำขอที่ผ่าน แล้วค่อยกลับทิศ | ลดการแกว่งไปมา; ต้องระบุทิศเริ่มต้นและวิธีนับขอบ disk |

**Arm movement** คือผลรวม `|ตำแหน่งถัดไป − ตำแหน่งปัจจุบัน|` ของทุกช่วงในเส้นทาง

## 3. Free-space management
- **Linked list:** เชื่อม block ว่างเป็นรายการ; ถ้า block size = B bytes และหมายเลข block ใช้ P bytes จะใส่รายการได้ราว `floor(B/P)` ช่อง (หักช่อง pointer ถัดไปตามรูปแบบที่ใช้)
- **Bitmap:** ใช้หนึ่ง bit ต่อหนึ่ง disk block; จำนวน bytes = `ceil(จำนวน blocks / 8)` แล้วหารด้วย block size และปัดขึ้นเพื่อหาจำนวน blocks ที่ bitmap ใช้

## 4. I/O devices และ DMA
อุปกรณ์ I/O มีตัวอุปกรณ์และ controller; device driver ควบคุมรายละเอียดเฉพาะอุปกรณ์ CPU สื่อสารผ่าน port-mapped I/O หรือ memory-mapped I/O

| วิธี | การทำงาน |
|---|---|
| Programmed I/O | CPU polling อุปกรณ์ซ้ำ ๆ |
| Interrupt-driven I/O | อุปกรณ์แจ้ง CPU เมื่อพร้อม/เสร็จ CPU จึงไปทำงานอื่นระหว่างรอได้ |
| DMA | controller โอนข้อมูลระหว่างอุปกรณ์กับ main memory แล้วแจ้ง CPU เมื่อเสร็จ ลดภาระ CPU ที่ต้องคัดลอกข้อมูล |

I/O software แบ่งชั้นเป็น device drivers, device-independent software, buffering และ error handling เพื่อให้โปรแกรมใช้อุปกรณ์ต่างชนิดผ่าน interface ที่สม่ำเสมอ

> **อ้างอิง:** ComArc_Lec6 สไลด์ 5–63; ComArc_HW5 ข้อ 1–2
