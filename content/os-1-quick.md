# OS L1 · สรุปก่อนสอบ

## 🧠 ต้องเข้าใจ
- CPU ทำแค่ **Fetch → Decode → Execute** ซ้ำๆ · OS ทำให้ระบบ **ถูกต้อง มีประสิทธิภาพ ใช้ง่าย** เมื่อรันหลายโปรแกรม แบ่ง memory คุม I/O
- **3 บทบาท:** **Virtualization** (ทรัพยากรจำกัด → ดูเหมือนไม่จำกัด, OS = virtual/extended machine) · **APIs** (system calls/standard library ซ่อนความซับซ้อนของ HW) · **Resource manager** (CPU time, memory, disk/I/O → efficiency + fairness)
- Virtualizing CPU → สลับ process (L2) + เลือกใครก่อน (L3) · Virtualizing memory → address space แต่ละโปรแกรม, mapping, allocate, memory ไม่พอ (L4)

## ⭐ ต้องจำ
| หัวข้อ | สาระ |
|---|---|
| 4 ส่วนของระบบ | Hardware · OS · Application programs · Users |
| Design goals | **Abstraction** · **Performance** (ลด overhead) · **Protection** (isolation) · energy, security, mobility |
| 3 คำถามของวิชา | virtualize resources · correct concurrent programs · store data persistently |
| Grading (OS) | Quiz 10% · Homework 10% · Final 30% (รวมกับ CoA) |

## 📜 ประวัติ 5 ยุค
1. **Human OS:** mainframe, operator ทำทีละ job, เสียเวลาเดิน
2. **Batch:** OS ตัวแรก = **automatic job sequencing**, batch job คล้ายกัน, FORTRAN/Assembly · การ์ด → 1401 → เทป → 7094 คำนวณ → 1401 พิมพ์
3. **Multiprogramming** (หลาย job ใน memory สลับเร็ว → CPU utilization ↑, IBM System/360) + **SPOOLing** (Simultaneous Peripheral Operation On Line: overlap I/O กับ compute ผ่านดิสก์ · job pool/queue)
4. **PC:** multitasking (หลายโปรแกรม) · multiprocessing (หลาย CPU) · GUI
5. **Mobile:** energy efficiency, UI ต่างไป, wireless · ใช้มากที่สุดตั้งแต่ 2017

## 🦁 OS Zoo
Mainframe OS/360 · Server UNIX (Linux, FreeBSD, AIX), Windows 2012 R2 · PC Windows/Mac/Linux · Real-time VxWorks, QNX · Mobile Android, iOS

## ⚠️ อย่าสับสน
- Multiprogramming (job batch, CPU utilization) ≠ Multitasking (ผู้ใช้รันหลายโปรแกรม) ≠ Multiprocessing (หลายโปรเซสเซอร์)
- Virtualization = ภาพลวงว่ามีไม่จำกัด · Resource manager = แบ่งของจริงให้ยุติธรรม
