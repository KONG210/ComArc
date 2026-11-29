# L7 · สรุปก่อนสอบ

## จำให้ได้
- Race condition: ผลขึ้นกับ interleaving ของการเข้าถึง shared data
- Critical-section requirements: mutual exclusion, progress, independence from speed/CPU count, bounded waiting
- Semaphore: atomic `down`/`up`; mutex: `lock`/`unlock`
- Deadlock ต้องมี mutual exclusion + hold-and-wait + no-preemption + circular wait
- Safe = มีลำดับให้ทุก process จบได้; unsafe ไม่ได้แปลว่า deadlock เกิดแล้ว

## แยกกลยุทธ์
Detection ตรวจหลังมีโอกาสเกิด · Recovery เอาทรัพยากรคืน/rollback/kill · Avoidance ตรวจ safe state ก่อนจัดสรร · Prevention ตัดเงื่อนไขหนึ่งข้อ

## ระวัง
Busy waiting ใช้ CPU; Peterson ใช้ได้กับ 2 process; Banker’s algorithm ต้องรู้ maximum needs ล่วงหน้า

> อ้างอิง: ComArc_Lec7
