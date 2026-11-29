# ฝึกข้อเขียน · Lecture 5

## ข้อ 1
เปรียบเทียบ contiguous, linked-list, FAT และ inode allocation

<textarea rows="5" placeholder="ร่างคำตอบของคุณ"></textarea>
<details><summary>ดูแนวคำตอบ</summary>
Contiguous วาง blocks ติดกันแต่อาจขยายยาก; linked-list ต่อ block ด้วย pointer แต่ random access ช้า; FAT รวม pointers ไว้ในตาราง; inode เก็บ direct/indirect block addresses ต่อไฟล์
</details>

## ข้อ 2 · Homework 4
อธิบายวิธีหาขนาดสูงสุดของไฟล์ที่มี 10 direct blocks และ single indirect block โดย block size 4 KB และ pointer 32 bits

<textarea rows="5" placeholder="ร่างคำตอบของคุณ"></textarea>
<details><summary>ดูแนวคำตอบ</summary>
Pointer 32 bits = 4 bytes; single indirect block เก็บ 4096/4 = 1024 pointers; รวม 10 direct ได้ 1034 data blocks; คูณ 4 KB เพื่อได้ขนาดไฟล์สูงสุด โดยไม่รวม pointer block เป็น data
</details>

**เช็กคำตอบ:** แปลง bit เป็น byte, หาจำนวน pointer, รวม direct และคูณ block size
