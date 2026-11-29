# OS L4 · สรุปก่อนสอบ

## 🧮 สูตร paging
```
page   = VA ÷ page size        offset = VA mod page size
PA     = frame × page size + offset
base/limit: PA = base + VA  (fault ถ้า VA ≥ limit)
```
- page 4 KB, page2→frame6: **8192 → 24576** · page5→frame3: **20500 → 12308** · **32780** = page 8 unmapped → **page fault**
- 16-bit VA: **4 bit แรก = page #**, 12 bit = offset · 8196 → page 2, offset 4 → 24580

## 🧠 ต้องเข้าใจ
- Hierarchy: cache (MB, เร็ว, แพง, volatile) · RAM (GB) · disk/SSD (TB, ช้า, ถูก, **non-volatile**)
- No abstraction: process เดียว, address absolute, ทำลาย OS ได้, หลายโปรแกรมยาก
- **Address space** แต่ละ process อิสระ · **base & limit**: บวก base + เทียบ limit ทุก reference (บวกช้า)
- **Swapping** ทั้งก้อน → holes → **compaction** (กิน CPU, ไม่ค่อยทำ) · data/stack โตได้
- Free memory: **bitmap** (หา 0 ติด k ตัวช้า) · **linked list** (P/H, 4 neighbor cases)

## ⭐ 5 fits
First (hole แรกที่พอ) · Next (ต่อจากจุดเดิม) · Best (เล็กสุดที่พอ, ช้า) · Worst (ใหญ่สุด) · Quick (list แยกตามขนาด เร็ว แต่ merge แพง) · hole list เรียงตามขนาด → first = best, next ไร้ประโยชน์

## 📄 Virtual memory / Paging
- address space → **pages** · ไม่ต้องอยู่ RAM ทั้งหมด · VA → **MMU** → PA
- **Page fault:** MMU เห็น unmapped → trap → OS เลือก frame ใช้น้อย (เขียนกลับถ้าแก้) → โหลด page → แก้ map → รันคำสั่งใหม่
- **PTE 6 fields:** frame no. · present/absent · protection (1=RO) · modified/dirty · referenced · caching disabled
- ปัญหา: แปลต้องเร็ว + ตารางใหญ่ → HW registers (เร็วแพง) · ใน memory (ช้า อ่าน 2 ครั้ง) · **TLB**
- **TLB** (associative memory, ใน MMU): เทียบทุก entry พร้อมกัน → hit / protection fault / miss → page table → แทน entry
- **Multilevel:** 32 bit = PT1 10 · PT2 10 · offset 12 · entry 0 text · 1 data · 1023 stack · ที่เหลือไม่ใช้
- **Inverted:** 1 entry ต่อ **frame** · แปลยาก (ค้นทั้งตาราง)

## 🔁 Page replacement (เป้า: fault rate ต่ำสุด · local vs global)
| Algo | สาระ |
|---|---|
| Optimal | ไล่ page ที่จะใช้อีกนานสุด · ทำจริงไม่ได้ |
| NRU | R,M → class 0(00) 1(01) 2(10) 3(11) ไล่ class ต่ำสุด |
| FIFO | ไล่ page อยู่นานสุด · ง่าย แต่ไล่ page ที่ใช้บ่อยได้ |
| Second chance | FIFO + R: R=0 ไล่, R=1 ล้างแล้วย้ายท้าย |
| Clock | list วงกลม + เข็ม: R=0 ไล่ เลื่อนเข็ม, R=1 ล้าง เลื่อนเข็ม |
| LRU | ไล่ที่ไม่ได้ใช้นานสุด · ต้องอัปเดต list ทุก reference (ยาก) |
| NFU | counter += R ทุก clock · ไล่ counter ต่ำสุด · **ไม่เคยลืม** |
| Aging | shift ขวา แล้วใส่ R ที่ **ซ้ายสุด** |
| Working set | ws(k,t) · R=1 → เขียน CVT · R=0 & age > T → ไล่ · ทั้งหมด R=1 → สุ่ม clean (M=0) · ปัญหาสแกนทั้งตาราง |

- **Thrashing** = page fault ทุกไม่กี่คำสั่ง · **demand paging** (เริ่ม 0 page) · **prepaging** · **locality of reference**
- ตัวอย่าง 1 2 3 4 1 2 5 1 2 3 4 5 (3 frames): FIFO 9 · LRU 10 · OPT 7
