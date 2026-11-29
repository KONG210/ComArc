# ฝึกข้อเขียน · Lecture 6

## ข้อ 1
เปรียบเทียบ FCFS, Shortest Seek First และ Elevator ในการจัดลำดับ disk requests พร้อมระบุข้อดีหรือข้อจำกัด

<textarea rows="5" placeholder="ร่างคำตอบของคุณ"></textarea>
<details><summary>ดูแนวคำตอบ</summary>
FCFS ให้บริการตามลำดับมาถึง จึงยุติธรรมแต่ระยะรวมอาจมาก; Shortest Seek First เลือกตำแหน่งใกล้หัวอ่านที่สุดจึงลด movement ระยะสั้น แต่อาจทำให้คำขอไกล starvation; Elevator เคลื่อนตามทิศหนึ่งและให้บริการ request ที่ผ่าน ก่อนกลับทิศเมื่อไม่มี request ต่อ
</details>

## ข้อ 2
อธิบายความต่างของ programmed I/O, interrupt-driven I/O และ DMA โดยชี้ว่า CPU ทำอะไรระหว่างรอ

<textarea rows="5" placeholder="ร่างคำตอบของคุณ"></textarea>
<details><summary>ดูแนวคำตอบ</summary>
Programmed I/O ให้ CPU polling; interrupt-driven ให้ device แจ้ง CPU เมื่อพร้อมหรือเสร็จ ทำให้ CPU ใช้เวลารอไปทำงานอื่นได้; DMA ให้ controller โอนข้อมูลระหว่าง device กับ memory แล้วแจ้ง CPU เมื่อจบ จึงลดการคัดลอกข้อมูลโดย CPU
</details>

**เช็กคำตอบ:** พูดถึงผู้ควบคุมการโอนข้อมูล, การใช้ CPU ระหว่างรอ และข้อแตกต่างของทั้งสามวิธี
