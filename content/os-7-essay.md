# ฝึกข้อเขียน · Lecture 7

## ข้อ 1
ยกตัวอย่าง race condition และอธิบายเงื่อนไขที่ critical-section solution ต้องรักษา

<textarea rows="5" placeholder="ร่างคำตอบของคุณ"></textarea>
<details><summary>ดูแนวคำตอบ</summary>
ตัวอย่าง printer spooler: process A และ B อ่าน next-free-slot เดียวกันก่อนที่ค่าจะอัปเดต จึงเขียนชื่อไฟล์ทับช่องเดียวกัน วิธีแก้ควรมี mutual exclusion, progress, ไม่ตั้งสมมติฐานเรื่องความเร็ว/จำนวน CPU และ bounded waiting
</details>

## ข้อ 2
ระบุเงื่อนไข deadlock ทั้งสี่และอธิบายวิธีป้องกันหนึ่งวิธี

<textarea rows="5" placeholder="ร่างคำตอบของคุณ"></textarea>
<details><summary>ดูแนวคำตอบ</summary>
เงื่อนไขคือ mutual exclusion, hold-and-wait, no-preemption และ circular wait ตัวอย่างป้องกันคือกำหนดลำดับ resource และบังคับให้ process ขอทรัพยากรตามลำดับ จึงตัด circular wait
</details>

## ข้อ 3
เปรียบเทียบ detection, avoidance และ prevention

<textarea rows="5" placeholder="ร่างคำตอบของคุณ"></textarea>
<details><summary>ดูแนวคำตอบ</summary>
Detection ตรวจหาหลังจากมีการจัดสรร; avoidance ตรวจว่าการให้ request ยังทำให้สถานะ safe หรือไม่; prevention ออกแบบกฎให้เงื่อนไขจำเป็นของ deadlock อย่างน้อยหนึ่งข้อเกิดไม่ได้
</details>

**เช็กคำตอบ:** นิยามให้ครบ ยกเหตุผล และระบุว่าแต่ละกลยุทธ์จัดการก่อนหรือหลัง deadlock
