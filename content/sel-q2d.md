# Quiz 2 · Unit Test (Lab 10 + Lab 12)

> 📌 เรื่องที่ 4 จาก 4 ของ Quiz 2 SE Lab · กลับไป [ภาพรวม Quiz 2](#sel-q2) · ทวนแล็บเต็มที่ [Lab 10 Testing](#sel-10) · ทฤษฎีที่ [L12 Testing Techniques](#se-12)

> 🎯 **สอบจำลองเรื่องนี้:** [ข้อสอบจำลอง · Unit Test](#exam:sel-q2d) · **สอนทำทีละขั้น:** [BVA](#bvalearn:lab12) · **ฝึกโจทย์สุ่มแบบ Lab:** [ฝึก Unit Test (BVA + White-box)](#utest) · [White-box แบบ Lab 10](#wblab) กรอกตารางแล้วตรวจทันที

## 1. ภาพรวม: ออกแบบ test case 2 แบบ

**Unit test** = ทดสอบหน่วยที่เล็กที่สุดของโค้ด (function / method) ทีละตัว · คำถามสำคัญคือ **จะเลือก input อะไรมาทดสอบ** ซึ่งแล็บสอนไว้ 2 วิธี

| | **Black-box** (Lab 12) | **White-box** (Lab 10) |
|---|---|---|
| ดูจากอะไร | **spec / requirement** (ไม่ดูโค้ด) | **source code** (control structure) |
| เทคนิค | **ECP** (แบ่งกลุ่ม) + **BVA** (ทดสอบที่ขอบ) | **Path analysis**: flow chart → นับ independent paths → linearly independent set |
| เป้าหมาย | ครอบคลุมทุกกลุ่มค่า input และทุกขอบ | ทุก path / ทุก decision ทั้ง True และ False ถูกรันอย่างน้อย 1 ครั้ง |
| หาอะไรเจอ | function ผิด/ขาด, ค่าขอบผิด, ไม่ตรวจ input | path ที่ไม่เคยถูกรัน, logic ผิดในเงื่อนไข |

> ⭐ ใช้ **ร่วมกัน**: white-box รู้ว่าทุก path ถูกรัน · black-box หาค่าขอบและ input แปลกๆ ที่ path ไม่บอก

## 2. Black-box: ECP + BVA (Lab 12)

**ขั้นตอน**
1. **ECP:** แบ่ง input เป็น class ตาม spec ทั้ง **valid** และ **invalid** (ต่ำกว่าช่วง / สูงกว่าช่วง)
2. **BVA:** ทุกขอบของแต่ละ class เขียน **ขอบ −1, ขอบ, ขอบ +1** (All Cases) · class invalid มีขอบเดียว เขียนแค่ **ขอบ −1, ขอบ**
3. เก็บเฉพาะค่าที่ **อยู่ใน class นั้นจริง** (Belonging Cases)
4. **Reduced:** เหลือแค่ **ค่าขอบล่างกับขอบบน** ของแต่ละ class (class invalid เหลือค่าขอบค่าเดียว)
5. ใส่ **Expected Result** ทุกค่า

### 🔹 เฉลยอาจารย์: Answer to Exercise 7 (ส่วนลดตามยอดซื้อ)

> 📌 จากภาพสไลด์ที่อาจารย์สอนในห้อง · **ใช้รูปแบบนี้เป็นหลักตอนสอบ**

**โจทย์:** Purchase amount < 500 baht: no discount · between 500 and 999: 5% discount · between 1,000 and 4,999: 10% discount · > 5,000: 20% discount · > 100,000: invalid input

| Class | All Cases | Belonging Cases | Reduced Class | Expected Result |
|---|---|---|---|---|
| **<= 0** | −1, 0 | 0 | **0** | Error: Invalid input |
| **1 – 499** | 0, 1, 2 · 498, 499, 500 | 1, 2 · 498, 499 | **1, 499** | No discount |
| **500 – 999** | 499, 500, 501 · 998, 999, 1000 | 500, 501 · 998, 999 | **500, 999** | 5% discount |
| **1,000 – 4,999** | 999, 1000, 1001 · 4998, 4999, 5000 | 1000, 1001 · 4998, 4999 | **1000, 4999** | 10% discount |
| **5,000 – 100,000** | 4999, 5000, 5001 · 99999, 100000, 100001 | 5000, 5001 · 99999, 100000 | **5000, 100000** | 20% discount |
| **> 100,000** | 100000, 100001 | 100001 | **100001** | Error: Invalid input |

**สิ่งที่ต้องทำตามแบบอาจารย์**
- class invalid ด้านต่ำเขียนเป็น **<= ค่า** (เช่น <= 0) · All Cases = **ขอบ −1, ขอบ** (−1, 0) · Belonging/Reduced = **ค่าขอบ** (0)
- class invalid ด้านสูงเขียนเป็น **> ค่า** · All Cases = 100000, 100001 · Belonging/Reduced = 100001
- Expected ของ class invalid เขียน **Error: Invalid input**
- ⚠️ บนสไลด์เขียนเงื่อนไข "> 5,000" แต่ในตารางเฉลยนับ **5,000 อยู่ใน class 20%** (5,000 – 100,000)

> ✍️ **ฝึกโจทย์นี้:** [กรอกตาราง Exercise 7](#utest:ex7) · [สอนทำทีละขั้น (Exercise 7)](#bvalearn:ex7)

### 🔹 Lab 12: ค่าตั๋วตามอายุ (คำตอบของคุณ)

> ⚠️ ในไฟล์มีแค่ตารางคำตอบ ไม่มีตัวโจทย์ · ช่วงราคาด้านล่างอ่านจากตาราง: อายุ **0–11 ฟรี · 12–17 = 100 · 18–60 = 200 · 61–200 = 100** · ต่ำกว่า 0 หรือเกิน 200 = ไม่รู้จัก (invalid)

| Class | All Cases | Belonging Cases | Reduced Class | Expected Result |
|---|---|---|---|---|
| **<= −1** | −2, −1 | −1 | **−1** | Error: Invalid input |
| **0 – 11** | −1, 0, 1 / 10, 11, 12 | 0, 1 / 10, 11 | **0, 11** | Free |
| **12 – 17** | 11, 12, 13 / 16, 17, 18 | 12, 13 / 16, 17 | **12, 17** | 100 Baht |
| **18 – 60** | 17, 18, 19 / 59, 60, 61 | 18, 19 / 59, 60 | **18, 60** | 200 Baht |
| **61 – 200** | 60, 61, 62 / 199, 200, 201 | 61, 62 / 199, 200 | **61, 200** | 100 Baht |
| **> 200** | 200, 201 | 201 | **201** | Error: Invalid input |

> 📌 ปรับแถว invalid ให้ตรงแบบเฉลยอาจารย์ (Exercise 7) แล้ว: class ต่ำเขียน **<= −1** · All Cases **−2, −1** (ในไฟล์ Lab เดิมเขียน −1, 0) · Expected **Error: Invalid input** (ไฟล์เดิมเขียน "Unknow")

> 🧑‍🏫 **ยังไม่คล่อง:** [สอนทำ BVA ทีละขั้น (โจทย์ Lab 12)](#bvalearn:lab12) พาทำทีละช่อง อธิบายทุกขั้น ตารางค่อยๆ เติม

> ✍️ **ลองทำเอง:** [ทำตาราง Lab 12 ข้อนี้แบบกรอกแล้วตรวจ](#utest:lab12) · อยากได้โจทย์อื่น กด "สุ่มโจทย์ใหม่" ในหน้าเดียวกัน · เริ่มจาก **โหมดย่อ** (กรอกแค่ Reduced + Expected) แล้วค่อยทำเต็มตาราง

**Reduced test cases ทั้งหมด (10 ค่า):** −1, 0, 11, 12, 17, 18, 60, 61, 200, 201

**วิธีจำการอ่านตาราง**
- class ปกติมี **2 ขอบ** (ล่าง/บน) แต่ละขอบเขียน 3 ค่า → All Cases 6 ค่า → Belonging 4 ค่า → **Reduced 2 ค่า**
- class invalid (Low/High) มี **ขอบเดียว** → All Cases 2 ค่า (**ขอบ −1, ขอบ**) → Belonging = **Reduced = ค่าขอบ 1 ค่า**
- ค่าขอบของ class ติดกันจะ "ชนกัน" เสมอ เช่น 11 กับ 12 (11 เป็นขอบบนของ 0–11, 12 เป็นขอบล่างของ 12–17)

## 3. White-box: Path Analysis (Lab 10)

```python
def calculate_total_price(ages):
    total = 0
    for age in ages:          # C1
        if age < 12:          # C2
            price = 50
        elif age < 60:        # C3
            price = 100
        else:
            price = 70
        total += price
    return total
```

**ขั้นตอน**
1. **Flow chart:** ตั้งชื่อ statement (S1–S6) และ decision (C1–C3)
2. **นับ independent paths = จำนวน decision + 1** → 3 + 1 = **4**
3. **ไล่ path:** ให้แต่ละ path ผ่าน decision ไม่เหมือนกัน
4. **Linearly independent set:** ทุก path ต้องเพิ่ม **segment (edge) ใหม่** อย่างน้อย 1 ตัว และรวมกันครอบคลุมทุก segment
5. **เขียน test case** ให้แต่ละ path

| Path | เส้นทาง | Input | Expected |
|---|---|---|---|
| 1 | S1 – C1 – S6 (ไม่เข้า loop) | `[]` | 0 |
| 2 | … C2 (T) – S2 – S5 … | `[5]` | 50 |
| 3 | … C2 (F) – C3 (T) – S3 – S5 … | `[30]` | 100 |
| 4 | … C2 (F) – C3 (F) – S4 – S5 … | `[70]` | 70 |

> ✍️ **ฝึกแบบใบงาน Lab 10:** [ฝึก White-box แบบ Lab 10](#wblab:lab10) มี flow chart, จำนวน independent path, path ทั้งหมด, ตาราง segment และช่องโหว่ ตรวจทันที · กด "สุ่มโค้ดใหม่" ได้โจทย์อื่น

**ช่องโหว่ (คำตอบของคุณ):** ไม่ตรวจ input เช่นอายุติดลบ −5 ถูกคิด 50 บาทเพราะ −5 < 12 · ค่ามากเกินจริง · ชนิดข้อมูลผิด → ตรงนี้คือสิ่งที่ **black-box (Low class)** จะจับได้

## 4. แบบฝึก D1: BVA รหัสผ่าน

> **Spec:** รหัสผ่านต้องยาว **8–16 ตัวอักษร** (ความยาวอื่นไม่ผ่าน)

เขียนตาราง BVA (Class, All Cases, Belonging, Reduced, Expected) แล้วสรุป test cases

<details><summary>เฉลยแบบฝึก D1</summary>
<table><thead><tr><th>Class</th><th>All Cases</th><th>Belonging</th><th>Reduced</th><th>Expected</th></tr></thead><tbody>
<tr><td>Low (&lt; 8)</td><td>7, 8</td><td>7</td><td><b>7</b></td><td>Invalid</td></tr>
<tr><td>8 – 16</td><td>7, 8, 9 / 15, 16, 17</td><td>8, 9 / 15, 16</td><td><b>8, 16</b></td><td>Valid</td></tr>
<tr><td>High (&gt; 16)</td><td>16, 17</td><td>17</td><td><b>17</b></td><td>Invalid</td></tr>
</tbody></table>
<p>Test cases: ความยาว <b>7, 8, 16, 17</b></p></details>

## 5. แบบฝึก D2: BVA เกรด

> **Spec:** คะแนน **0–100** · **A = 80–100 · B = 70–79 · C = 60–69 · F = 0–59** · นอกช่วง 0–100 = Invalid

<details><summary>เฉลยแบบฝึก D2</summary>
<table><thead><tr><th>Class</th><th>All Cases</th><th>Belonging</th><th>Reduced</th><th>Expected</th></tr></thead><tbody>
<tr><td>Low (&lt; 0)</td><td>−1, 0</td><td>−1</td><td><b>−1</b></td><td>Invalid</td></tr>
<tr><td>0 – 59</td><td>−1, 0, 1 / 58, 59, 60</td><td>0, 1 / 58, 59</td><td><b>0, 59</b></td><td>F</td></tr>
<tr><td>60 – 69</td><td>59, 60, 61 / 68, 69, 70</td><td>60, 61 / 68, 69</td><td><b>60, 69</b></td><td>C</td></tr>
<tr><td>70 – 79</td><td>69, 70, 71 / 78, 79, 80</td><td>70, 71 / 78, 79</td><td><b>70, 79</b></td><td>B</td></tr>
<tr><td>80 – 100</td><td>79, 80, 81 / 99, 100, 101</td><td>80, 81 / 99, 100</td><td><b>80, 100</b></td><td>A</td></tr>
<tr><td>High (&gt; 100)</td><td>100, 101</td><td>101</td><td><b>101</b></td><td>Invalid</td></tr>
</tbody></table>
<p>Reduced test cases: <b>−1, 0, 59, 60, 69, 70, 79, 80, 100, 101</b> (10 ค่า)</p></details>

## 6. แบบฝึก D3: ECP ค่าส่ง

> **Spec:** น้ำหนัก (kg) **มากกว่า 0 ถึง 1 = 40 บาท · มากกว่า 1 ถึง 5 = 80 บาท · มากกว่า 5 = 150 บาท** · น้ำหนัก ≤ 0 = Invalid

แบ่ง equivalence class และเลือกค่าตัวแทนพร้อม expected result

<details><summary>เฉลยแบบฝึก D3</summary>
<table><thead><tr><th>Class</th><th>ช่วง</th><th>ตัวแทน (ตัวอย่าง)</th><th>Expected</th></tr></thead><tbody>
<tr><td>Invalid</td><td>≤ 0</td><td>−2</td><td>Invalid</td></tr>
<tr><td>Valid 1</td><td>0 &lt; w ≤ 1</td><td>0.5</td><td>40</td></tr>
<tr><td>Valid 2</td><td>1 &lt; w ≤ 5</td><td>3</td><td>80</td></tr>
<tr><td>Valid 3</td><td>&gt; 5</td><td>10</td><td>150</td></tr>
</tbody></table>
<p>ECP ใช้ <b>ค่าตัวแทน 1 ค่าต่อ class</b> (ค่าใดก็ได้ในช่วง) ต่างจาก BVA ที่เลือกค่าที่ขอบ</p></details>

## 7. แบบฝึก D4: White-box จากโค้ด

```python
def shipping_fee(weight, express):
    if weight <= 0:           # D1
        return -1
    fee = 40
    if weight > 5:            # D2
        fee = 150
    elif weight > 1:          # D3
        fee = 80
    if express:               # D4
        fee += 50
    return fee
```

1. มี decision กี่จุด และมี independent path กี่ path
2. ระบุ path ทั้งหมดแบบสั้นๆ (บอกผลแต่ละ decision)
3. เขียน test case (input + expected) ให้ครบทุก path

<details><summary>เฉลยแบบฝึก D4</summary>
<ol>
<li>decision <b>4</b> จุด (D1–D4) → independent paths = 4 + 1 = <b>5</b></li>
<li>Path 1: D1 = T (return −1) · Path 2: D1 F → D2 T → D4 F · Path 3: D1 F → D2 F → D3 T → D4 F · Path 4: D1 F → D2 F → D3 F → D4 F · Path 5: D1 F → D2 F → D3 F → D4 T (ทุก path เพิ่ม edge ใหม่อย่างน้อย 1 เส้น)</li>
<li><table><thead><tr><th>Path</th><th>Input</th><th>Expected</th></tr></thead><tbody>
<tr><td>1</td><td>(0, False)</td><td>−1</td></tr>
<tr><td>2</td><td>(6, False)</td><td>150</td></tr>
<tr><td>3</td><td>(3, False)</td><td>80</td></tr>
<tr><td>4</td><td>(1, False)</td><td>40</td></tr>
<tr><td>5</td><td>(1, True)</td><td>90</td></tr>
</tbody></table></li>
</ol></details>

## 8. แบบฝึก D5: White-box มี loop

```python
def count_positive(nums):
    c = 0
    for n in nums:            # D1
        if n > 0:             # D2
            c += 1
    return c
```

หาจำนวน independent paths และ test case ที่ทำให้ทุก path ถูกรัน

<details><summary>เฉลยแบบฝึก D5</summary>
<ul>
<li>decision 2 จุด → <b>3</b> paths</li>
<li>Path 1: ไม่เข้า loop → <code>[]</code> → 0</li>
<li>Path 2: เข้า loop, n &gt; 0 เป็น True → <code>[5]</code> → 1</li>
<li>Path 3: เข้า loop, n &gt; 0 เป็น False → <code>[-2]</code> → 0</li>
<li>ช่องโหว่ที่ BVA ช่วยเจอ: ค่า <b>0</b> (ขอบของ n &gt; 0) ควรทดสอบด้วย เพราะ 0 ไม่ถูกนับเป็นบวก</li>
</ul></details>

## 9. ต่อยอด: เขียน test case เป็น unit test

> 📌 ส่วนนี้ไม่อยู่ในไฟล์แล็บ เป็นตัวอย่างให้เห็นว่า test case ที่ออกแบบไว้กลายเป็นโค้ด unit test อย่างไร (L13 ใช้ JUnit ฝั่ง Java แนวคิดเดียวกัน)

```python
import unittest

class TestTotalPrice(unittest.TestCase):
    def test_empty(self):    self.assertEqual(calculate_total_price([]), 0)     # path 1
    def test_child(self):    self.assertEqual(calculate_total_price([5]), 50)   # path 2
    def test_adult(self):    self.assertEqual(calculate_total_price([30]), 100) # path 3
    def test_senior(self):   self.assertEqual(calculate_total_price([70]), 70)  # path 4
    def test_boundary(self): self.assertEqual(calculate_total_price([11, 12, 59, 60]), 50 + 100 + 100 + 70)  # BVA
```

## จุดเน้นสำหรับสอบ
- 🔥 BVA: All Cases (ขอบ −1, ขอบ, ขอบ +1) → Belonging (อยู่ใน class) → **Reduced (ขอบล่าง + ขอบบน)** → Expected
- 🔥 Lab 12: reduced = **−1, 0, 11, 12, 17, 18, 60, 61, 200, 201**
- 🔥 White-box: **independent paths = decisions + 1** · linearly independent = ทุก path เพิ่ม segment ใหม่
- 🔥 Lab 10: decision 3 → **4 paths** · test `[]`, `[5]`, `[30]`, `[70]`
- ⭐ ECP = ตัวแทน 1 ค่าต่อ class · BVA = ค่าที่ขอบ (ใช้กับค่าเรียงลำดับได้เท่านั้น)
- ⭐ black-box ดู spec · white-box ดูโค้ด · ใช้ร่วมกัน
