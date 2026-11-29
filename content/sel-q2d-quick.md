# Unit Test · สรุปก่อนสอบ

## Black-box (Lab 12)
- **ECP:** แบ่ง class valid/invalid · ตัวแทน 1 ค่าต่อ class
- **BVA:** ขอบ −1, ขอบ, ขอบ +1 → Belonging → **Reduced = ขอบล่าง + ขอบบน** · class invalid: All = ขอบ −1, ขอบ · Reduced = ค่าขอบ 1 ค่า · Expected = **Error: Invalid input**
- เฉลยอาจารย์ Ex 7: `<= 0` → −1, 0 | 0 | 0 · `1 – 499` → 1, 499 · … · `> 100,000` → 100001

| Class | Reduced | Expected |
|---|---|---|
| <= −1 | −1 | Error: Invalid input |
| 0–11 | 0, 11 | Free |
| 12–17 | 12, 17 | 100 |
| 18–60 | 18, 60 | 200 |
| 61–200 | 61, 200 | 100 |
| > 200 | 201 | Error: Invalid input |

## White-box (Lab 10)
- **independent paths = decisions + 1** (Lab 10: C1 for, C2 age<12, C3 age<60 → **4**)
- path: `[]` → 0 · `[5]` → 50 · `[30]` → 100 · `[70]` → 70
- linearly independent: ทุก path เพิ่ม segment ใหม่ · รวมกันครอบคลุมทุก segment
- ช่องโหว่: ไม่ตรวจ input (อายุติดลบได้ 50 บาท)

## จำ
- black-box ดู spec · white-box ดูโค้ด · BVA ใช้กับค่าเรียงลำดับได้
