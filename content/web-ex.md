# แนวข้อสอบอาจารย์ · Web (L9–L13)

> 🎯 **ฝึกเลย:** [แบบฝึก 32 ข้อแนวอาจารย์](#web-ex-quiz) · [ข้อสอบจำลอง (สุ่ม จับเวลา เฉลยทันที)](#exam:web-ex)
> ℹ️ ข้อสอบในหน้านี้ผมแต่งตาม**รูปแบบ**ที่บอกว่าอาจารย์ชอบออก (ไม่ใช่ข้อสอบจริง) เนื้อหาอิงจากสไลด์ L9–L13 · เน้น L12–L13

## รูปแบบคำถาม 5 แบบ และวิธีทำ

| แบบ | ตัวอย่าง | วิธีคิด |
|---|---|---|
| **[ต่างกันไง]** | 400 vs 401 · PUT vs POST · cookie vs session · localStorage vs sessionStorage | ตอบ 2 แกน: **ความหมาย** และ **ใช้เมื่อไร** + ยกตัวอย่าง 1 อัน |
| **[Output]** | `console.log` อะไร · route ตอบอะไร | ไล่โค้ดทีละบรรทัด ระวัง **async** (setTimeout, readFile, fetch), **ลำดับ middleware/route** และ **params / query / body** |
| **[Error ตรงไหน]** | req.body undefined · request ค้าง · ส่ง response 2 ครั้ง | เช็ก 6 จุดที่พลาดบ่อยด้านล่าง |
| **[นี่คืออะไร]** | `(req, res, next)` · `xxx.yyy.zzz` · `Access-Control-Allow-Origin` | จำ "หน้าตา" ของแต่ละอย่าง |
| **[เติมโค้ด]** | `res.____("tokenID", …)` · `split(" ")[1]` · `[student, id]` | ดูว่าช่องว่างต้องเป็น **ชนิดอะไร** (ฟังก์ชัน / array / object) แล้วเลือก |

## 6 จุดที่ Error บ่อย (ตรวจก่อนตอบ)
1. **ลืม `app.use(express.json())`** หรือใส่ **หลัง** `app.use("/", router)` → `req.body` เป็น undefined
2. **middleware ไม่เรียก `next()`** → request ค้าง
3. **อ่านผิดที่:** `/student/:id` → `req.params.id` · `?id=` → `req.query.id` · JSON/ฟอร์ม POST → `req.body`
4. **ส่ง response 2 ครั้ง** → "Cannot set headers after they are sent"
5. **404 handler (`router.use`) อยู่ก่อน route อื่น** → ทุก path ตอบ 404
6. **`dotenv.config()` เรียกหลังใช้ `process.env`** → ได้ undefined

## หน้าตาที่ต้องจำ ("นี่คืออะไร")
| เห็นแบบนี้ | คือ |
|---|---|
| `(req, res, next) => { …; next(); }` | **Middleware** |
| `xxxxx.yyyyy.zzzzz` | **JWT** (Header.Payload.Signature) |
| `Authorization: Bearer eyJ…` | ส่ง **token** แบบ stateless |
| `Access-Control-Allow-Origin: *` | **CORS** อนุญาตทุก origin |
| `{ "error": false, "data": …, "message": … }` | รูปแบบ response ของ **Student WS** |
| `INSERT INTO student SET ?` | SQL แบบ **placeholder** ของ mysql2 |
| `res.data` | ผลลัพธ์จาก **axios** (fetch ต้อง `res.json()`) |

## ต่างกันไง (สรุปคู่ที่ออกบ่อย)
| คู่ | A | B |
|---|---|---|
| 400 vs 401 | ข้อมูลไม่ครบ/ผิด | ยืนยันตัวตนไม่ผ่าน (token) |
| PUT vs POST | idempotent · Update | ไม่ idempotent · Create |
| Stateful vs Stateless | server จำ client (session) | ทุก request พกข้อมูลครบ (JWT) |
| Cookie vs Session | เก็บที่ client | เก็บที่ server |
| localStorage vs sessionStorage | อยู่จนกว่าจะลบ | หายเมื่อปิดแท็บ |
| fetch vs axios | ต้อง `res.json()` · 404 ไม่ reject | แปลง JSON ให้ใน `res.data` · ใช้ใน Node ได้ |
| `results.length` vs `affectedRows` | SELECT | INSERT / UPDATE / DELETE |
| `res.send` vs `res.end` | Express (ตั้ง header ให้) | http module (แค่ปิด response) |
| `readFile` vs `readFileSync` | async ไม่บล็อก | sync รอจนเสร็จ |
