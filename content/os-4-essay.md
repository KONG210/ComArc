# ฝึกข้อเขียน · Lecture 4

## ข้อ 1
อธิบายการแปลง virtual address เป็น physical address ด้วย paging และเงื่อนไขเกิด page fault

<textarea rows="5" placeholder="ร่างคำตอบของคุณ"></textarea>
<details><summary>ดูแนวคำตอบ</summary>
แยก address เป็น page number กับ offset; ใช้ page number หา frame ใน page table; เมื่อ present ให้นำ frame มาต่อกับ offset เดิม; เมื่อ absent จะเกิด page fault เพื่อให้ OS โหลด page เข้ามา
</details>

## ข้อ 2 · Homework 3
เปรียบเทียบ FIFO, LRU, Second Chance และ NRU ในการแทน page

<textarea rows="5" placeholder="ร่างคำตอบของคุณ"></textarea>
<details><summary>ดูแนวคำตอบ</summary>
FIFO เอาหน้าที่เข้ามานานสุดออก; LRU เอาหน้าที่ไม่ได้ใช้มานานสุดออก; Second Chance ข้ามหน้า reference bit=1 หลังล้าง bit; NRU แบ่งกลุ่มจาก reference/modified bits และเลือกจากกลุ่มที่ไม่ถูกอ้างถึงก่อน
</details>

**เช็กคำตอบ:** บอกกติกาการเลือกหน้าออกและความหมายของ offset/reference bit
