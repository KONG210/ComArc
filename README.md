# ComArc Study Website

สมุดติว Computer Architecture & Operating Systems (ITDS211)

- สรุป Lecture 1–7 และสรุปก่อนสอบ
- เครื่องคิดเลขตามการบ้าน CPU scheduling, paging, file systems และ disk scheduling
- รูปโจทย์จริง HW2–HW5 พร้อมขยายภาพ อ่านเป็นข้อความ และปรับข้อมูล CPU ผ่านตาราง
- บทสอนตรงข้อย่อยและอัลกอริทึมครบ 21 รายการ แสดงวิธีทำก่อน แล้วกดถัดไปทีละขั้น ([ผลตรวจโจทย์](docs/homework-coverage.md))
- แบบทดสอบ L1–L7 พร้อมเหตุผลทุกตัวเลือก ข้อสอบจำลอง และสมุดข้อที่ผิด
- โจทย์ฝึกตอบข้อเขียน พร้อมแนวคำตอบ
- จดโน้ตและบันทึกความคืบหน้าในเบราว์เซอร์

## เปิดใช้งาน

เปิด `index.html` ผ่าน VS Code Live Server หรือ static web server โดยวางโฟลเดอร์ `content` ไว้คู่กับไฟล์ HTML

สำหรับ GitHub Pages ให้ตั้งค่า Deploy from a branch: `main` / `(root)`

การแสดง Markdown และฟอนต์ใช้ CDN จึงต้องเชื่อมต่ออินเทอร์เน็ต

รูปโจทย์เก็บใน `assets/homework` และมีลิงก์ PDF ต้นฉบับกำกับแต่ละหน้า (PDF อาจมีลายมือเฉลย) ในเว็บแสดงเฉพาะชั้นโจทย์และภาพประกอบเดิม โดยไม่แสดงชื่อหรือลายมือเฉลยที่เขียนทับ ส่วนโจทย์สุ่มระบุแยกจากโจทย์ต้นฉบับชัดเจน

## ทดสอบ

ใช้ Node.js 20 ขึ้นไป การทดสอบสูตรคำนวณและคลังข้อสอบไม่ต้องติดตั้ง dependency:

```sh
npm test
```

การทดสอบเบราว์เซอร์ใช้ Playwright เฉพาะตอนพัฒนา ไม่จำเป็นสำหรับการเปิดเว็บ:

```sh
npm ci
npx playwright install chromium
npm run test:browser
```

หากใช้ Chrome/Edge ที่ติดตั้งไว้แล้ว กำหนด `PLAYWRIGHT_EXECUTABLE_PATH` เป็น path ของ executable ก่อนรัน `npm run test:browser` ชุดทดสอบเปิด static server ชั่วคราวเอง และไม่ใช้โน้ตหรือข้อมูลจากเบราว์เซอร์ส่วนตัว

ข้อสอบ L6–L7 เพิ่มจาก `content/os-6.md`, `os-6-quick.md`, `os-7.md` และ `os-7-quick.md` โดยระบุเงื่อนไขการนับขอบ disk และหน่วยในโจทย์คำนวณ
