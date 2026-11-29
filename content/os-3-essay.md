# ฝึกข้อเขียน · Lecture 3

## ข้อ 1
เปรียบเทียบ FCFS, SJF, Priority และ Round Robin และอธิบาย metric ที่ใช้หาค่าเฉลี่ย turnaround/waiting

<textarea rows="5" placeholder="ร่างคำตอบของคุณ"></textarea>
<details><summary>ดูแนวคำตอบ</summary>
FCFS ทำตามลำดับมาถึง; SJF เลือก burst สั้น; Priority เลือกระดับสำคัญ; Round Robin ให้ quantum แล้วสลับคิว. Turnaround = finish − arrival และ waiting = turnaround − burst เมื่อไม่มี I/O
</details>

## ข้อ 2 · Homework 2
อธิบายขั้นตอนทำ Gantt chart สำหรับ Round Robin ที่ quantum = 1 วินาที และคำนวณ waiting time

<textarea rows="5" placeholder="ร่างคำตอบของคุณ"></textarea>
<details><summary>ดูแนวคำตอบ</summary>
วนคิวตามลำดับ process ให้แต่ละตัวใช้ CPU ไม่เกิน 1 วินาที; ถ้ายังเหลือ burst ให้นำไปท้ายคิว; บันทึกเวลาเสร็จของแต่ละตัว; หา turnaround = finish (ทุกตัวมาถึงเวลา 0) และ waiting = turnaround − burst; เฉลี่ยโดยหารจำนวน process
</details>

**เช็กคำตอบ:** ระบุ metric, วาดลำดับอย่างเป็นขั้นตอน และคำนวณค่าเฉลี่ยจาก process ทุกตัว
