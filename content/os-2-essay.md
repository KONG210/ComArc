# ฝึกข้อเขียน · Lecture 2

## ข้อ 1
อธิบาย Ready, Running และ Blocked พร้อมยกตัวอย่างการเปลี่ยนสถานะ

<textarea rows="5" placeholder="ร่างคำตอบของคุณ"></textarea>
<details><summary>ดูแนวคำตอบ</summary>
Ready คือพร้อมแต่รอ CPU; Running คือกำลังใช้ CPU; Blocked คือรอ event เช่น I/O เมื่อ event เสร็จจะกลับ Ready และเมื่อ scheduler เลือกจึงเป็น Running
</details>

## ข้อ 2
อธิบาย fork(), exec() และ wait() และความเกี่ยวข้องกับ parent/child

<textarea rows="5" placeholder="ร่างคำตอบของคุณ"></textarea>
<details><summary>ดูแนวคำตอบ</summary>
fork() สร้าง child process; child อาจเรียก exec() เพื่อแทน program image ด้วยโปรแกรมใหม่; parent เรียก wait() เพื่อรอ child และเก็บ exit status
</details>

## ข้อ 3 · Homework 1
อธิบายสถานะ Linux process R, D, S, T, Z และเปรียบเทียบ D กับ S

<textarea rows="5" placeholder="ร่างคำตอบของคุณ"></textarea>
<details><summary>ดูแนวคำตอบ</summary>
R คือ running/runnable; D คือ uninterruptible sleep ระหว่างรอ I/O; S คือ interruptible sleep ที่รอ event; T คือ stopped; Z คือจบแล้วแต่ parent ยังไม่อ่าน exit status. D ต่างจาก S ที่การรอ I/O แบบ D ขัดจังหวะไม่ได้ตามนิยามในเอกสาร ส่วน S ถูกปลุกได้
</details>

**เช็กคำตอบ:** แยกสถานะที่กำลังทำงาน/รอ/หยุด/จบ และอธิบายว่า zombie ไม่ใช่ process ที่ยัง execute
