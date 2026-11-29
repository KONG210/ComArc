# OS Lecture 4 · Memory Management

> 🎯 **ฝึกบทนี้:** [ฝึกตอบข้อเขียน](#os-4-essay) · [ฝึกข้อเขียนทุกบท](#essay) · [สรุปย่อก่อนสอบ](#os-4-quick)

> 📌 ITDS211 · ส่วน OS · 10 Nov 2026 · อ้างอิงหลักตามหนังสือ Tanenbaum (Modern Operating Systems)
> 🖼️ สไลด์ที่เป็นรูป (memory hierarchy, 3 วิธีจัด memory, swapping, bitmap/list, ตัวอย่าง paging, page table, multilevel, inverted, clock, aging, working set, ตารางสรุป) ยังไม่มีรูปประกอบ ตัวเลขในตัวอย่าง paging อธิบายตามรูปมาตรฐานของ Tanenbaum ที่ตรงกับตัวเลขในสไลด์
> ➕ ส่วนที่มีป้าย **"ตัวอย่างเพิ่ม"** ไม่ได้อยู่ในสไลด์ ใส่ไว้ช่วยฝึกคำนวณ

## ภาพรวมของบท

**Outline:** Memory Hierarchy → No Memory Abstraction → A Memory Abstraction: Address Spaces (base & limit, swapping, bitmap/free list, fit algorithms) → Virtual Memory → Paging (page table, TLB, multilevel, inverted) → Page Replacement Algorithms

> 🔗 ภาพใหญ่: memory มีหลายชั้น (cache–RAM–disk) → ถ้า **ไม่มี abstraction** ทุกโปรแกรมใช้ address จริง ชนกัน/ทำ OS พัง → ให้ **address space** แต่ละ process ด้วย **base & limit** → memory ไม่พอใช้ **swapping** (เกิด hole → ต้องจัดการ free memory ด้วย bitmap/list + fit algorithms) → โปรแกรมใหญ่ขึ้น (bloatware) → **virtual memory**: แบ่งเป็น **page** ใส่แค่บางส่วนใน RAM → **MMU + page table** แปล address (เร็วขึ้นด้วย **TLB**, ตารางใหญ่แก้ด้วย **multilevel/inverted**) → เมื่อ **page fault** ต้องเลือกหน้าที่จะไล่ออก → **page replacement algorithms**

---

## 1. Memory Hierarchy

| ชั้น | ขนาด | ความเร็ว | ราคา | Volatile? |
|---|---|---|---|---|
| **Cache** | ไม่กี่ MB | เร็วมาก | แพง | volatile (ไฟดับหาย) |
| **Main memory (RAM)** | ไม่กี่ GB | ปานกลาง | ปานกลาง | volatile |
| **Magnetic disk / SSD** | ไม่กี่ TB | ช้า | ถูก | **non-volatile** (ไฟดับไม่หาย) |

### 🔹 Memory Manager

ส่วนของ OS ที่จัดการ (บางส่วนของ) memory hierarchy · สิ่งที่คาดหวัง
- **จัดการ memory อย่างมีประสิทธิภาพ**
- **ติดตามว่าส่วนไหนถูกใช้อยู่**
- **จัดสรร (allocate)** ให้ process เมื่อต้องการ
- **คืน (deallocate)** เมื่อใช้เสร็จ

> ภาพในสไลด์: OS บอก "Process 1 ใช้ address 10 ถึง 39 ได้" → process ตอบ "OK sir!"

---

## 2. No Memory Abstraction

📌 **Abstraction** = ชั้นที่อยู่ระหว่างสองระบบ คอยจัดการการสื่อสาร **ทั้งสองฝั่งไม่ต้องรู้ว่าอีกฝั่งทำงานอย่างไร**

ตัวอย่าง: โปรแกรมเมอร์เขียน `int x; x = 12;` → ผ่าน **memory abstraction ของ OS** → กลายเป็นบิตใน RAM จริง (`00100010110110010010`)

**ถ้าไม่มี memory abstraction** (มี 3 วิธีจัด OS กับ user process หนึ่งตัว เช่น OS อยู่ล่างใน RAM, OS อยู่บนใน ROM, หรือ device drivers ใน ROM + OS ใน RAM)
- มี **process เดียว** ใน memory
- มีหลาย process ได้ แต่ต้อง **สลับและ swap** (memory ⇄ disk)
- **ทุก address เป็น absolute** (address จริง)
- user program **เข้าถึงทุก byte ได้** → อาจ **ทำลาย OS** ได้ทั้งตั้งใจและไม่ตั้งใจ
- **รันหลายโปรแกรมพร้อมกันยาก**

---

## 3. A Memory Abstraction: Address Spaces

📌 **Address space** = ชุดของ memory address ที่ process ใช้ได้
- แต่ละ process มี address space ของตัวเอง **อิสระจาก process อื่น** และ **เข้าถึง address นอก address space ไม่ได้**
- คำถาม: ทำอย่างไรให้ address 28 ของโปรแกรมหนึ่ง **หมายถึงตำแหน่งจริงคนละที่** กับ address 28 ของอีกโปรแกรม

### 🔹 First: Base and Limit Registers

- ใช้ **register ฮาร์ดแวร์พิเศษ 2 ตัว**
  - **Base:** เก็บ **physical address ที่โปรแกรมเริ่มต้น**
  - **Limit:** เก็บ **ความยาวของโปรแกรม**
- ทุกครั้งที่ process อ้าง memory: **CPU บวกค่า base** เข้ากับ address ที่ process สร้างโดยอัตโนมัติ
- พร้อมกัน **CPU ตรวจว่า address ≥ limit หรือไม่** ถ้าใช่ = fault (ป้องกันการเข้าถึงนอกเขต)

```
physical address = base + virtual address     (ถ้า virtual address < limit)
```
**ตัวอย่าง:** base = 16384, limit = 16384 · โปรแกรมอ้าง address 28 → 16384 + 28 = **16412** · ถ้าอ้าง 20000 (≥ limit) → **fault**

**ข้อเสีย:** ต้อง **บวกและเปรียบเทียบทุกครั้งที่อ้าง memory** · การเปรียบเทียบเร็ว แต่ **การบวกช้า** (carry-propagation time)

### 🔹 Second: Swapping

- **Swapping** = นำ process เข้ามา **ทั้งก้อน** รันสักพัก แล้ว **เอากลับไปไว้บนดิสก์**
- process ที่ว่าง (idle) อยู่บนดิสก์เป็นส่วนใหญ่ จึง **ไม่กิน memory** ตอนไม่ได้รัน
- (รูป: memory allocation เปลี่ยนไปตามที่ process เข้า/ออก ส่วนแรเงา = ว่าง)

**ปัญหาและการจัดการ**
- swapping ทำให้เกิด **หลุมว่าง (holes)** หลายจุด → แก้ด้วย **memory compaction** = ย้าย process ทั้งหมดลงไปติดกันให้หลุมรวมเป็นก้อนเดียว
- แต่ **ไม่ค่อยทำ** เพราะ **ใช้เวลา CPU มาก**
- ถ้าขนาด process **คงที่** → OS จัดให้พอดีได้เลย
- แต่ **data segment (และ stack) โตได้** → process อาจต้องการพื้นที่เพิ่ม หรือต้อง swap process อื่นออก

**2 segment ที่โตได้**
- **Data segment** – ตัวแปรที่จองแบบ dynamic (heap)
- **Stack segment** – local variables และ return addresses
- (a) จองที่เผื่อให้ data segment โต · (b) จองที่ให้ stack (โตลง) กับ data (โตขึ้น) **โตเข้าหากันในช่องว่างเดียว**

### 🔹 จัดการ memory ที่ว่าง: Bitmap vs Linked List

memory ถูกแบ่งเป็น **allocation units**

**Bitmap**
- **1 bit ต่อ 1 unit** (0 = ว่าง, 1 = ใช้)
- ⚠️ ปัญหา: ถ้าต้องการ process ขนาด **k units** ต้อง **ค้นหา 0 ติดกัน k ตัว** ใน bitmap → **ช้า**

**Linked list of free/allocated segments**
- เก็บ list ของ segment: เป็น **process (P)** หรือ **hole (H)** พร้อมตำแหน่งเริ่มและความยาว
- ⚠️ เมื่อ process จบ ต้อง **อัปเดต list** (รวมกับ hole ข้างเคียง: **4 กรณีของเพื่อนบ้าน** ของ process X ที่จบ: P-X-P, P-X-H, H-X-P, H-X-H) และเลือก hole ให้ process ใหม่

**ตัวอย่าง:** units: `P P P H H P P H` → bitmap `11100110` · list: (P,0,3) → (H,3,2) → (P,5,2) → (H,7,1)

### 🔹 5 Algorithms เลือก hole ให้ process ใหม่

| Algorithm | วิธี | ข้อดี/ข้อเสีย |
|---|---|---|
| **First fit** | ไล่ list หา hole แรกที่ **ใหญ่พอ** แล้วแบ่ง hole เป็น 2 (ส่วนของ process + ส่วนที่เหลือ) | เร็ว |
| **Next fit** | เหมือน first fit แต่ **จำตำแหน่งที่หาเจอล่าสุด** ครั้งหน้าเริ่มค้นจากตรงนั้น | (Tanenbaum: แย่กว่า first fit เล็กน้อย) |
| **Best fit** | ค้น **ทั้ง list** เอา **hole ที่เล็กที่สุดที่ยังพอ** (ไม่ทำลาย hole ใหญ่ที่อาจต้องใช้ทีหลัง) | **ช้ากว่า first fit** เพราะค้นทั้ง list |
| **Worst fit** | ตรงข้าม best fit: เอา **hole ที่ใหญ่ที่สุด** ให้ hole ที่เหลือใหญ่พอใช้ต่อ | |
| **Quick fit** | มี **list แยกตามขนาดที่ขอบ่อย** เช่น entry 1 → list ของ hole 4 KB, entry 2 → list ของ hole 8 KB … | **หาเร็วมาก** แต่เมื่อ process จบ/ถูก swap ออก **หาเพื่อนบ้านเพื่อ merge ช้า (แพง)** |

**ตัวอย่างเพิ่ม** holes (ตามลำดับ address) = 10K, 4K, 20K, 18K, 7K · ขอ 12K
- First fit → **20K** (ตัวแรกที่พอ) · Best fit → **18K** (เล็กสุดที่พอ) · Worst fit → **20K** (ใหญ่สุด)
- Next fit → ขึ้นกับตำแหน่งที่หยุดล่าสุด

**การเร่งความเร็ว**
- 4 วิธีแรกเร็วขึ้นได้ถ้า **แยก list ของ process กับ hole**
- เรียง **hole list ตามขนาด** → best fit เร็วขึ้น
- ถ้า hole list เรียงตามขนาด **first fit กับ best fit เร็วเท่ากัน** และ **next fit ไม่มีประโยชน์**
  - ❓ ทำไม next fit ไม่มีประโยชน์? เพราะเมื่อเรียงจากเล็กไปใหญ่ hole แรกที่พอ **คือ hole ที่เล็กที่สุดที่พอ** อยู่แล้ว (first fit = best fit) การเริ่มค้นต่อจากจุดเดิมกลับทำให้ข้าม hole เล็กที่เหมาะกว่าไป
- optimization เล็กๆ: **เก็บข้อมูลไว้ในตัว hole** เอง (เช่นขนาดและ pointer ไป hole ถัดไป) แทนที่จะมีโครงสร้างข้อมูลแยก

---

## 4. Virtual Memory

- ปัญหาของ base & limit: **bloatware** (ซอฟต์แวร์ที่ติดมาโดยไม่จำเป็น ทำให้ระบบช้า) โปรแกรมใหญ่จน memory ไม่พอ
- base/limit + swapping **ไม่น่าสนใจ** (swap ทั้งก้อนช้า)
- ทางเลือก: **Virtual memory** → มี process ใน memory ได้มากขึ้นเสมอ

**แนวคิด**
- แต่ละโปรแกรมมี address space ของตัวเอง ถูกแบ่งเป็นชิ้นเรียกว่า **pages**
- แต่ละ page = **ช่วง address ที่ต่อเนื่อง**
- แต่ละ page อยู่ได้ทั้งใน **secondary memory (ดิสก์)** หรือใน **page frame ของ main memory**
- **ไม่จำเป็นต้องมีทุก page ใน physical memory พร้อมกัน**
- เมื่อโปรแกรมอ้างถึงส่วนที่
  - **อยู่ใน physical memory** → รันคำสั่งตามปกติ
  - **ไม่อยู่** → OS ถูกเตือน ไปดึงชิ้นนั้นมา แล้ว **รันคำสั่งนั้นใหม่**
- frame ไม่จำเป็นต้องเป็นพื้นที่ต่อเนื่องเดียวบน secondary storage

**MMU**
- **Virtual address** = address ที่โปรแกรมสร้าง (ระดับสูง) → รวมกันเป็น **virtual address space**
- virtual address **ไม่วิ่งไปที่ memory bus ตรงๆ** แต่ไปที่ **Memory Management Unit (MMU)**
- **MMU แปลง (map) virtual address → physical memory address**

---

## 5. Paging

### 🔹 Page และ Page frame

- **Page** = หน่วยขนาดคงที่ใน **virtual address space**
- **Page frame** = หน่วยที่คู่กันใน **physical memory**
- page กับ page frame **ขนาดเท่ากัน** (โดยทั่วไป)
- แต่ **จำนวน page ใน virtual ≠ จำนวน frame ใน physical** (virtual มักมากกว่า)

### 🔹 ตัวอย่างการแปล address (ตามรูปของ Tanenbaum: page 4 KB, virtual 64 KB = 16 pages, physical 32 KB = 8 frames)

ตาราง mapping (บางส่วน): page 0 → frame 2 · page 1 → frame 1 · page 2 → frame 6 · page 5 → frame 3 · page 8 → ไม่มี (unmapped)

🧮 **สูตร**
```
page number  = virtual address ÷ page size   (ปัดเศษทิ้ง)
offset       = virtual address mod page size
physical     = frame number × page size + offset
```

| Virtual address | page, offset | frame | Physical |
|---|---|---|---|
| 0 | page 0, 0 | 2 | 2 × 4096 = **8192** |
| **8192** | page 2, 0 | 6 | 6 × 4096 = **24576** ✓ (ตรงสไลด์) |
| **20500** | page 5 (20480–24575), offset 20 | 3 | 12288 + 20 = **12308** |
| **32780** | page 8 (32768–36863), offset 12 | ไม่มี | **page fault** |

### 🔹 Page Fault (ตัวอย่าง 32780)

1. virtual address 32780 อยู่ใน **page 8**
2. **MMU เห็นว่า page 8 ไม่ได้ map** ไว้
3. MMU ทำให้ CPU **trap เข้า OS** เรียกว่า **page fault**
4. OS **เลือก page frame ที่ใช้น้อย** แล้ว **เขียนเนื้อหากลับลงดิสก์** (ถ้าถูกแก้)
5. OS **ดึง page ที่ถูกอ้างถึง** มาใส่ frame ที่ว่าง **แก้ map**
6. **รันคำสั่งนั้นใหม่ (restart)**

### 🔹 Page Table

- การแปลจริงใช้ **page table** (ไม่ใช่ pointer หลายตัว)
- page table บอกด้วยว่า page **อยู่ใน memory หรือไม่** ผ่าน **present/absent bit**

**Page table entry มี 6 fields**

| Field | ความหมาย |
|---|---|
| **Page frame number** | frame ใน physical memory |
| **Present/absent** | 1 = อยู่ใน memory · 0 = ไม่อยู่ |
| **Protection** | 1 = read only · 0 = read and write |
| **Modified (dirty bit)** | 1 = ถูกแก้ ต้องเขียนกลับดิสก์ · 0 = ไม่ถูกแก้ |
| **Referenced** | 1 = ถูกอ้างถึง/ใช้อยู่ · 0 = ไม่มีใครใช้ |
| **Caching disabled** | 1 = ปิด cache · 0 = ไม่ปิด |

### 🔹 ขั้นตอนทำ paging (สรุป)

1. รับ **virtual address**
2. จะแปลงเป็น physical address
3. อ่าน **4 bit แรก = page number** (ในตัวอย่าง virtual address 16 bit: 4 bit page + 12 bit offset เพราะ page 4 KB = 2¹²)
4. ค้น page table ไปที่ **แถวของ page number นั้น**
5. ดู **present bit** ถ้า **0** → page fault (OS ดึง page มา) แล้ว **รันคำสั่งใหม่**
6. ถ้า **1** → เอา **page frame number** มาต่อกับ **offset** ได้ physical address

**ตัวอย่าง (ตาม Tanenbaum):** virtual address **8196** = `0010 000000000100`
- 4 bit แรก `0010` = page **2** · offset `000000000100` = **4**
- page 2 → frame **6** (`110`) present = 1
- physical = `110 000000000100` = 6 × 4096 + 4 = **24580**

### 🔹 ปัญหาใหญ่ 2 ข้อของ paging

1. **การแปล virtual → physical ต้องเร็ว** (ทำทุกครั้งที่อ้าง memory)
2. ถ้า virtual address space ใหญ่ **page table จะใหญ่มาก**

**ทางแก้**
- page table เดียวเป็น **register ฮาร์ดแวร์เร็วๆ** หนึ่ง entry ต่อ virtual page → **เร็วแต่แพงมาก**
- เก็บ page table ทั้งหมดไว้ใน **memory** → **ช้า** (อ่าน memory 2 ครั้ง: ครั้งหนึ่งอ่าน page table อีกครั้งอ่านข้อมูลจริง)
- **Translation Lookaside Buffers (TLB)**

### 🔹 Translation Lookaside Buffer (TLB)

- **อุปกรณ์ฮาร์ดแวร์เล็กๆ** แปล virtual → physical **โดยไม่ต้องผ่าน page table**
- เรียกอีกชื่อว่า **associative memory**
- มัก **อยู่ใน MMU**
- แต่ละ entry เก็บข้อมูล 1 page: **virtual page number · modified bit · protection code · physical page frame · valid/invalid bit**

**TLB ทำงานอย่างไร**
1. virtual address เข้ามาที่ MMU → ฮาร์ดแวร์ตรวจ virtual page number กับ **ทุก entry ใน TLB พร้อมกัน (parallel)**
2. **เจอ (valid match) และไม่ผิด protection** → เอา page frame จาก TLB ได้เลย (**TLB hit**)
3. **เจอแต่ผิด protection bits** → **protection fault**
4. **ไม่เจอ (TLB miss)** → MMU ไปค้น **page table** ตามปกติ แล้ว **ไล่ entry หนึ่งออกจาก TLB** และใส่ entry ที่เพิ่งค้นได้แทน

> ⭐ TLB ได้ผลเพราะโปรแกรมมักใช้ page เดิมซ้ำๆ ในช่วงสั้นๆ (locality)

### 🔹 Page Tables for Large Memories

2 วิธี: **Multilevel Page Tables** และ **Inverted Page Tables**

**Multilevel Page Tables**
- virtual address 32 bit แบ่งเป็น **PT1 (10 bit) · PT2 (10 bit) · Offset (12 bit)** → page 4 KB
- ตัวอย่าง: process ต้องการ **12 MB**: **4 MB ล่าง = program text · 4 MB ถัดไป = data · 4 MB บนสุด = stack** · memory 4 GB
- แต่ละ page table มี **K = 2¹⁰ = 1024 entries** (ไม่ขึ้นกับขนาด page)
- การทำงาน
  1. MMU ดึง **PT1** ใช้เป็น index ใน **top-level page table**
  2. entry ที่ได้ให้ **address / frame number ของ second-level page table**
     - **entry 0** → page table ของ **program text**
     - **entry 1** → page table ของ **data**
     - **entry 1023** → page table ของ **stack**
     - entry อื่น **ไม่ได้ใช้** (ไม่ต้องสร้าง table ลูก → **ประหยัด memory**)
  3. ใช้ **PT2** เป็น index ใน second-level page table ที่เลือก → ได้ **page frame number**
- แต่ละ entry ของ top-level ครอบคลุม 1024 × 4 KB = **4 MB**

**ตัวอย่าง (Tanenbaum):** virtual address `0x00403004` (= 4,206,596) → PT1 = **1**, PT2 = **3**, Offset = **4** → อยู่ในส่วน **data** (entry 1), page ที่ 3 ของ data, byte ที่ 4

**Inverted Page Tables**
- มี **1 entry ต่อ page frame ใน memory จริง** (ไม่ใช่ต่อ virtual page) → ตารางเล็กลงมากเมื่อ virtual space ใหญ่
- ⚠️ ข้อเสียร้ายแรง: **แปล virtual → physical ยากขึ้นมาก** เพราะฮาร์ดแวร์ต้อง **ค้นทั้ง inverted page table**

---

## 6. Page Replacement Algorithms

**เป้าหมาย:** ให้ **page fault rate ต่ำที่สุด**
- เมื่อเกิด page fault OS ต้องเลือก page ที่จะ **ไล่ออก (evict)** เพื่อหาที่ให้ page ใหม่
- สุ่มเลือกก็ได้ แต่ **เลือก page ที่ไม่ค่อยถูกใช้** จะเร็วกว่ามาก
- page ที่ไล่ออก **ถ้าถูกแก้ (modified)** ต้อง **เขียนกลับดิสก์**
- อีก 2 ประเด็น: ไล่ page ของ **process เดียวกัน (local)** หรือของ **process อื่น (global)**

**รายการ algorithm:** Optimal · NRU · FIFO · Second-Chance · Clock · LRU (+ NFU, Aging) · Working Set · WSClock

### 🔹 Optimal Page Replacement

- ติดป้ายแต่ละ page ด้วย **จำนวนคำสั่งที่จะถูกรันก่อน page นั้นถูกอ้างครั้งถัดไป**
- **ไล่ page ที่ป้ายมีค่ามากที่สุด** (จะถูกใช้อีกนานที่สุด)
- ⚠️ **ทำจริงไม่ได้ (not realistic)** OS ไม่รู้ว่า page ไหนจะถูกอ้างต่อไป → ใช้เป็น **มาตรฐานเปรียบเทียบ**

### 🔹 Not Recently Used (NRU)

- ชอบเก็บ page ที่ **เพิ่งถูกใช้**
- แต่ละ page มี 2 bit: **R** (ถูกอ้าง: อ่านหรือเขียน) · **M** (ถูกเขียน/แก้)
- เมื่อ page fault แบ่ง page เป็น 4 class แล้ว **ไล่ class ต่ำสุด** (สุ่มใน class นั้น)

| Class | R | M | ความหมาย |
|---|---|---|---|
| **0** | 0 | 0 | ไม่ถูกอ้าง ไม่ถูกแก้ → **ไล่ก่อน** |
| **1** | 0 | 1 | ไม่ถูกอ้าง แต่ถูกแก้ |
| **2** | 1 | 0 | ถูกอ้าง ไม่ถูกแก้ |
| **3** | 1 | 1 | ถูกอ้าง และถูกแก้ |

> ❓ class 1 (ถูกแก้แต่ไม่ถูกอ้าง) เกิดได้อย่างไร? → R ถูก **ล้างเป็น 0 ทุก clock interrupt** แต่ M ไม่ถูกล้าง (ต้องรอเขียนลงดิสก์ก่อน)

- ข้อดี: **เข้าใจง่าย** · **implement ได้ค่อนข้างมีประสิทธิภาพ** · performance **พอใช้ได้ (adequate)** แต่ **ไม่ optimal**

### 🔹 FIFO Page Replacement

- **ไล่ page ที่อยู่ใน memory นานที่สุด**
- เก็บ page ใน list: **ใหม่สุดอยู่ท้าย (tail)** เก่าสุดอยู่หัว (head)
- **ไม่ใช้ประโยชน์จากรูปแบบหรือความถี่การใช้งาน**
- ✅ **ง่ายมาก** · ❌ page ที่อยู่นานสุดอาจ **ถูกใช้บ่อย** · ไล่ออกโดยไม่สนการใช้งาน (การใช้งานช่วยบอกได้ว่าควรเก็บ page ไหน)

### 🔹 Second-Chance Page Replacement

- **ปรับปรุง FIFO** ไม่ให้ไล่ page ที่ถูกใช้บ่อย
- ดู **R bit** ของ page เก่าสุด
  - **R = 0** → ทั้งเก่าและไม่ถูกใช้ → **ไล่ทันที**
  - **R = 1** → **ล้าง R เป็น 0** ย้ายไป **ท้าย list** ถือเหมือนเพิ่งโหลด (ให้โอกาสที่สอง) แล้วดูตัวถัดไป

### 🔹 Clock Page Replacement

- **ปรับปรุง FIFO** (ทำงานเหมือน second-chance แต่ไม่ต้องย้าย page ใน list)
- เก็บ page frame ทั้งหมดใน **list วงกลมแบบหน้าปัดนาฬิกา** มี **เข็ม (hand)** ชี้
- เมื่อ page fault ดู page ที่เข็มชี้
  - **R = 0** → **ไล่ออก** ใส่ page ใหม่แทนที่ตำแหน่งนั้น **เลื่อนเข็มไป 1**
  - **R = 1** → **ล้าง R** แล้ว **เลื่อนเข็มไปตัวถัดไป**

### 🔹 Least Recently Used (LRU)

- ประมาณจากหลักว่า page ที่ **ถูกใช้หนักในไม่กี่คำสั่งล่าสุด** มักจะ **ถูกใช้อีกเร็วๆ นี้** · page ที่ **ไม่ได้ใช้นาน** มักจะ **ไม่ถูกใช้อีกนาน** → ไล่ page ที่ไม่ได้ใช้นานที่สุด
- ⚠️ **implement ยาก**: ต้องมี **linked list ของทุก page** และ **อัปเดตทุกครั้งที่อ้าง memory**
- **LRU vs NRU:** LRU ติดตามการใช้ **ตลอดช่วงสั้นๆ** · NRU ดูแค่ **clock interval ล่าสุด** (R bit)

### 🔹 Not Frequently Used (NFU) (ใช้ประมาณ LRU ด้วยซอฟต์แวร์)

1. มี **software counter** ต่อ page เริ่มที่ **0**
2. **ทุก clock interrupt** OS สแกนทุก page
3. **บวก R bit (0 หรือ 1) เข้า counter**
4. counter บอกคร่าวๆ ว่า page ถูกอ้าง **บ่อยแค่ไหน**
5. page fault → ไล่ page ที่ **counter ต่ำสุด**
- ⚠️ ปัญหา: **NFU ไม่เคยลืม** (page ที่เคยใช้หนักมากเมื่อนานมาแล้ว counter สูงค้าง ไม่ถูกไล่)

### 🔹 Aging (ปรับปรุง NFU)

2 ส่วน
1. **shift counter ไปทางขวา 1 bit ก่อน** แล้วค่อยใส่ R
2. ใส่ R ที่ **bit ซ้ายสุด** (ไม่ใช่ขวาสุด)
→ การใช้ล่าสุดมีน้ำหนักมากกว่า การใช้เก่าค่อยๆ จางหาย

**ตัวอย่างเพิ่ม** counter 8 bit, page ถูกอ้างใน tick 1, 2 แล้วไม่ถูกอ้างใน tick 3:
- tick 1 (R=1): `10000000` · tick 2 (R=1): `11000000` · tick 3 (R=0): `01100000`
- page อีกตัวที่ถูกอ้างแค่ tick 3: `10000000` → **ค่ามากกว่า** (128 > 96) → page แรกถูกไล่ก่อน (ใช้ล่าสุดนับมากกว่า)

### 🔹 Working Set Page Replacement

- **Working set** = ชุดของ page ที่ process **กำลังใช้อยู่**
- algorithm: หา working set แล้วเมื่อ page fault **ไล่ page ที่ไม่อยู่ใน working set ปัจจุบัน**
- **Demand paging** = เริ่ม process ด้วย **0 page** โหลดเฉพาะที่ต้องใช้
- **Locality of reference** = ในแต่ละช่วงการทำงาน process อ้าง page เพียง **ส่วนน้อย**
- **Thrashing** = โปรแกรมที่ **เกิด page fault ทุกไม่กี่คำสั่ง** · ถ้า working set ไม่อยู่ใน memory จะ fault หนัก
- **Working set model** = ติดตาม working set ของแต่ละ process และให้มัน **อยู่ใน memory ก่อนให้ process รัน** → ลด page fault rate
- **Prepaging** = โหลด page **ก่อน** ให้ process รัน
- ข้อมูลที่ใช้: **Time of last use · R bit · M bit**

📌 **Definition**
```
ws(k, t) = { pages p such that p was referenced in the k most recent memory references at time t }
k = working-set window size
```

**ขั้นตอน (ทุก clock interrupt สแกน page table)**
1. **R = 1** → เขียน **Current Virtual Time (CVT)** ลง **Time of Last Use**
2. **R = 0** → ถ้า **age = CVT − Time of Last Use > threshold T** → **ไล่ออก!** (ไม่อยู่ใน working set)
3. ไม่งั้นดูตัวอื่นต่อ และจำตัวที่ **เก่าที่สุด (R = 0)** ไว้
4. ถ้า **ทุก page อยู่ใน WS (R = 1 ทั้งหมด)** → สุ่ม โดยเลือก **clean page (M = 0)** ก่อน
5. ถ้ามี candidate ≥ 1 ตัว → ไล่ตัวที่ **age สูงสุด**
6. ถ้าไม่มี candidate เลย → ไล่ **page ที่เก่าที่สุดใน working set**

⚠️ ปัญหาของ WS algorithm: **ต้องสแกนทั้งตาราง** ทุกครั้ง (→ WSClock ใช้ list วงกลมแบบ clock มาช่วย)

### 🔹 Summary of Page Replacement Algorithms (ตารางสรุปตาม Tanenbaum)

| Algorithm | Comment |
|---|---|
| Optimal | ทำจริงไม่ได้ ใช้เป็น benchmark |
| NRU | ประมาณ LRU แบบหยาบมาก |
| FIFO | อาจไล่ page สำคัญออก |
| Second chance | ดีกว่า FIFO มาก |
| Clock | **ใช้งานจริง (realistic)** |
| LRU | ดีมาก แต่ implement ตรงๆ ยาก |
| NFU | ประมาณ LRU ค่อนข้างหยาบ |
| Aging | **ประมาณ LRU ได้ดีและมีประสิทธิภาพ** |
| Working set | implement ค่อนข้างแพง |
| WSClock | **มีประสิทธิภาพดี** |

### 🔹 ตัวอย่างเพิ่ม: นับ page fault (3 frames)

Reference string: `1 2 3 4 1 2 5 1 2 3 4 5`

**FIFO**
| Ref | 1 | 2 | 3 | 4 | 1 | 2 | 5 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Frames | 1 | 1 2 | 1 2 3 | 2 3 4 | 3 4 1 | 4 1 2 | 1 2 5 | 1 2 5 | 1 2 5 | 2 5 3 | 5 3 4 | 5 3 4 |
| Fault | F | F | F | F | F | F | F | – | – | F | F | – |

→ FIFO = **9 faults** · LRU = **10 faults** · Optimal = **7 faults** (ต่ำสุดเสมอ)

---

## คำศัพท์สำคัญ

| Term | ความหมาย | อธิบายง่ายๆ |
|---|---|---|
| Memory manager | ส่วนของ OS จัดการ memory | ผู้จัดที่นั่ง |
| Address space | ชุด address ที่ process ใช้ได้ | อาณาเขตของ process |
| Base / Limit | จุดเริ่มจริง / ความยาว | บ้านเริ่มเลขที่เท่าไร ยาวกี่หลัง |
| Swapping | ย้าย process ทั้งก้อนเข้า/ออกดิสก์ | ย้ายของทั้งบ้านไปโกดัง |
| Hole / compaction | ช่องว่าง / รวมช่องว่าง | ช่องว่างในชั้นวาง / จัดชั้นใหม่ |
| Virtual memory | address space แบ่ง page อยู่บน RAM บางส่วน | หนังสือเล่มหนา เปิดดูทีละหน้า |
| Page / Page frame | หน่วยใน virtual / หน่วยใน physical | หน้าในหนังสือ / ช่องบนโต๊ะ |
| MMU | ฮาร์ดแวร์แปล address | ล่ามแปลที่อยู่ |
| Page fault | อ้าง page ที่ไม่อยู่ใน RAM → trap | หน้าที่ต้องการไม่อยู่บนโต๊ะ |
| Present / dirty / referenced bit | อยู่ใน RAM / ถูกแก้ / ถูกใช้ | ป้ายสถานะของหน้า |
| TLB | cache ของการแปล address (associative memory) | โพยจดคำแปลที่ใช้บ่อย |
| Thrashing | page fault ถี่จนไม่ได้ทำงาน | เปิดปิดหนังสือจนไม่ได้อ่าน |
| Working set | page ที่ process ใช้อยู่ตอนนี้ | หน้าที่เปิดค้างไว้ |
| Demand paging / prepaging | โหลดเมื่อต้องใช้ / โหลดล่วงหน้า | สั่งเมื่อหิว / สั่งเผื่อ |

## จุดที่มักสับสน

| เรื่อง | A | B | จำง่ายๆ |
|---|---|---|---|
| Swapping vs Paging | ย้าย **ทั้ง process** | ย้าย **ทีละ page** | ทั้งบ้าน vs ทีละห้อง |
| Page vs Page frame | ใน **virtual** | ใน **physical** | frame = กรอบจริงบน RAM |
| Best fit vs Worst fit | hole **เล็กสุดที่พอ** | hole **ใหญ่สุด** | best = พอดี |
| First fit vs Next fit | เริ่มค้นจาก **ต้น list** ทุกครั้ง | เริ่มจาก **จุดที่หยุดล่าสุด** | next = ต่อจากเดิม |
| Multilevel vs Inverted | แยกเป็นหลายชั้น ไม่สร้างส่วนที่ไม่ใช้ | 1 entry ต่อ **frame จริง** แต่ค้นช้า | inverted = กลับด้าน (frame → page) |
| NRU vs LRU | ดูแค่ **R bit รอบล่าสุด** (4 class) | ติดตาม **ลำดับการใช้** ตลอดช่วงสั้น | NRU หยาบ · LRU ละเอียดแต่แพง |
| NFU vs Aging | **บวก** R เข้าขวา ไม่เคยลืม | **shift ขวาแล้วใส่ R ซ้ายสุด** ลืมของเก่า | aging = แก่แล้วจาง |
| Second chance vs Clock | ย้าย page ไป **ท้าย list** | ใช้ **เข็ม** บน list วงกลม ไม่ต้องย้าย | หลักการเดียวกัน |
| TLB miss vs Page fault | ไม่อยู่ใน **TLB** → ไปดู page table (ยังอยู่ใน RAM ได้) | ไม่อยู่ใน **RAM** → trap ไป OS โหลดจากดิสก์ | miss ช้านิด · fault ช้ามาก |

## จุดเน้นสำหรับสอบ
- 🔥 **แปล virtual → physical**: page = VA ÷ page size, offset = VA mod page size, PA = frame × size + offset (8192 → 24576, 20500 → 12308, 32780 → page fault)
- 🔥 **Page fault** ขั้นตอน · **page table entry 6 fields** (frame no., present/absent, protection, modified/dirty, referenced, caching disabled)
- 🔥 **TLB** ทำงานอย่างไร (parallel compare, hit, protection fault, miss → page table → แทน entry)
- 🔥 **Multilevel**: 32 bit = PT1 10 · PT2 10 · offset 12 · entry 0 text, 1 data, 1023 stack · **Inverted** = 1 entry/frame, ค้นช้า
- 🔥 Page replacement ทุกตัว โดยเฉพาะ **NRU 4 class**, **Second chance/Clock** (R bit), **LRU vs NRU**, **NFU vs Aging**, **Working set** (CVT, age > T)
- ⭐ Base & limit (บวก + เปรียบเทียบทุก reference, บวกช้า) · Swapping, holes, compaction (ใช้ CPU มาก) · growing data/stack
- ⭐ Bitmap (หา 0 ติดกัน k ตัวช้า) vs Linked list (4 neighbor combinations) · 5 fit algorithms
- ⭐ Thrashing · demand paging · prepaging · locality of reference
- 📌 Abstraction, address space, working set ws(k, t)

## ✅ Coverage Check
- [x] Memory hierarchy, memory manager
- [x] No memory abstraction (definition, ข้อเสีย)
- [x] Address spaces: base/limit, swapping, compaction, growing segments, bitmap/list, 5 fits, speedups
- [x] Virtual memory, MMU
- [x] Paging: page/frame, examples, page fault, page table, 6 fields, steps, 2 issues, TLB, multilevel, inverted
- [x] Page replacement: goal, Optimal, NRU, FIFO, Second chance, Clock, LRU, NFU, Aging, Working set (+steps), summary
- [ ] รูปประกอบสไลด์ (memory layouts, ตาราง page, clock, aging, WS) รอรูป
