# Lecture 7 · Synchronization and Deadlocks

## 1. Race condition และ critical region
**Race condition** เกิดเมื่อผลลัพธ์ขึ้นอยู่กับลำดับเวลาที่หลาย process/thread อ่านหรือเขียนข้อมูลร่วมกัน เช่น printer spooler ที่สอง process เลือกช่องว่างเดียวกันแล้วเขียนทับชื่อไฟล์

**Critical region/section** คือส่วนที่เข้าถึงข้อมูลร่วมกัน วิธีแก้ควรรับประกันว่า (1) มีได้ไม่เกินหนึ่ง process ใน critical section (2) ไม่มีสมมติฐานเรื่องความเร็วหรือจำนวน CPU (3) process ที่อยู่นอกส่วน critical ไม่ขวางคนอื่น และ (4) ไม่มีใครต้องรอไม่สิ้นสุด

## 2. Mutual exclusion
- ปิด interrupt อาจใช้ใน kernel แต่ไม่ควรให้ user process ปิดได้
- Lock variable ที่แยกการตรวจและการตั้งค่า ไม่ atomic จึงยังเกิด race ได้
- Strict alternation ใช้ busy waiting และอาจละเมิด progress
- Peterson's solution แสดง mutual exclusion/progress/bounded waiting สำหรับ 2 process แต่ยัง busy-wait
- TSL (Test-and-Set Lock) ใช้ hardware operation แบบ atomic; spin lock ยังเสีย CPU ระหว่างรอ
- Sleep/wakeup ช่วย block process แต่ต้องระวัง lost wakeup; semaphore ทำ `down`/`up` เป็น atomic
- Binary semaphore มีค่า 0/1; counting semaphore ใช้คุม resource หลาย instance; mutex ใช้ lock/unlock เพื่อเข้าถึง critical section ทีละ thread

## 3. Deadlock
Deadlock คือกลุ่ม process ที่แต่ละตัวรอ event ซึ่งทำได้โดย process อื่นในกลุ่ม เงื่อนไข resource deadlock ต้องมีพร้อมกันทั้งสี่ข้อ:
1. **Mutual exclusion** – resource ใช้ร่วมกันพร้อมกันไม่ได้
2. **Hold-and-wait** – ถือ resource อยู่และรอเพิ่ม
3. **No-preemption** – บังคับเอา resource คืนไม่ได้
4. **Circular wait** – มีวงจรการรอ

Resource-allocation graph ใช้วงกลมแทน process และสี่เหลี่ยมแทน resource; กรณี resource มี instance เดียว วงจรแสดง deadlock ได้ ส่วนหลาย instance ใช้แบบจำลอง Available, Allocation และ Request

## 4. จัดการ deadlock
- **Detection:** ตรวจ cycle หรือใช้ matrix algorithm
- **Recovery:** preemption, rollback ไป checkpoint หรือ kill process
- **Avoidance:** ให้ request เมื่อสถานะยัง safe เช่น Banker’s algorithm ซึ่งต้องรู้ maximum resource needs ล่วงหน้า
- **Prevention:** ตัดเงื่อนไขจำเป็นอย่างน้อยหนึ่งข้อ เช่น กำหนดลำดับการขอ resource เพื่อตัด circular wait

> Safe state หมายถึงมีลำดับหนึ่งที่ทุก process ทำงานจนจบได้; unsafe state ยังไม่จำเป็นต้องเป็น deadlock
>
> อ้างอิง: ComArc_Lec7 สไลด์ 5–80
