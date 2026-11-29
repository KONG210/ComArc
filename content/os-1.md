# OS Lecture 1 · Introduction to Operating Systems

> 🎯 **ฝึกบทนี้:** [ฝึกตอบข้อเขียน](#os-1-essay) · [ฝึกข้อเขียนทุกบท](#essay) · [สรุปย่อก่อนสอบ](#os-1-quick)

> 📌 ITDS211 Computer Architecture and Operating Systems · ส่วน OS · รศ.ดร.สุดสงวน งามสุริยโรจน์ · 3 Sep 2026
> 🖼️ สไลด์ที่เป็นรูปล้วน (Class Schedule, Simplified Computer Architecture, How an instruction is run, OS as an interface, ประวัติ PC/มือถือ, OS Zoo) ยังไม่มีรูปประกอบในหน้านี้ จะเติมเมื่อได้รูปเพิ่ม

## ภาพรวมของบท

**Outline:** Course Logistics → Computer Architecture Overview (review) → Operating Systems → History of OS

**จะได้เรียนอะไร**
- ทำไมต้องเรียน OS และ 3 คำถามหลักของวิชา
- ส่วนประกอบของระบบคอมพิวเตอร์ และวงจร **Fetch–Decode–Execute**
- **บทบาท 3 อย่างของ OS:** Virtualization, APIs, Resource manager และ **Design goals**
- **ประวัติ OS 5 ยุค:** Human OS → Batch → Multiprogramming/Spooling → PC → Mobile และประเภทของ OS (OS Zoo)

> 🔗 ภาพใหญ่: CPU แค่ **fetch–decode–execute** ไปเรื่อยๆ → แต่การใช้งานจริงต้องรันหลายโปรแกรม แบ่งหน่วยความจำ คุม I/O → **OS** ทำให้ระบบ "ใช้ง่าย ถูกต้อง มีประสิทธิภาพ" ด้วย **virtualization + APIs + resource management** → แนวคิดเหล่านี้ค่อยๆ เกิดขึ้นตามยุคฮาร์ดแวร์ (ประวัติ OS)

---

## 1. Course Logistics

### 🔹 Why study Operating Systems

**คืออะไร?** เหตุผลที่ต้องเรียน OS

**หลักการสำคัญ**
- OS เป็น **ซอฟต์แวร์ที่ใหญ่และซับซ้อนที่สุด** แต่เราใช้มันทุกวัน
- แนวคิดของ OS **เอาไปใช้ที่อื่นได้**: **Abstraction** (ซ่อนรายละเอียด), **Performance tuning** (ปรับจูนความเร็ว), **Resource coordination** (จัดสรรทรัพยากรร่วมกัน)
- เป็นพื้นฐานของวิชาขั้นสูง: **Computer Security**, **Parallel computing**

### 🔹 Principles of OS

วิชานี้สอนแนวคิดสำคัญของ OS 4 เรื่อง: **Process, Memory, Files, I/O**

**3 คำถามหลักของวิชา**

| คำถาม | ความหมาย | เรื่องที่เกี่ยว |
|---|---|---|
| **How to virtualize resources** (a machine) | ทำให้ทรัพยากรที่มีจำกัดดูเหมือนมีให้ทุกโปรแกรม | Process, Scheduling, Memory |
| **How to build correct concurrent programs** | เขียนโปรแกรมที่ทำงานพร้อมกันให้ถูกต้อง | Synchronization, Deadlock |
| **How to store data persistently** | เก็บข้อมูลให้อยู่ถาวร (ปิดเครื่องไม่หาย) | File Systems, Disk & I/O |

> ⭐ จำ 3 คำ: **Virtualization · Concurrency · Persistence** (ตรงกับหนังสือ *Three Easy Pieces*)

### 🔹 Course Materials

- สไลด์ทั้งหมดอยู่ใน **ICT MyCourses**
- หนังสือ:
  - *Operating Systems: Three Easy Pieces* (OSTEP), Remzi H. A. & Andrea C. A. อ่านฟรีที่ pages.cs.wisc.edu/~remzi/OSTEP/
  - *Modern Operating Systems*, A. Tanenbaum & H. Bos
  - *Operating System Principles*, A. Silberschatz et al.

### 🔹 Outline ของส่วน OS (Tentative)

| Class | หัวข้อ |
|---|---|
| OS#1 | Introduction to OS |
| OS#2 | Process and Process Scheduling |
| OS#3 | Synchronization |
| OS#4 | Memory Management |
| OS#5 | File Systems |
| OS#6 | Disk and I/O Management |
| OS#7 | Deadlock |

### 🔹 Grading Policy (ส่วน OS)

| Item | Percentage |
|---|---|
| Quizzes | 10% |
| Homework | 10% |
| Final Exam | 30% |

- ⚠️ **ลอกงานหรือโปรเจกต์ = ได้ 0 ทุกคนที่เกี่ยวข้อง**
- ผลสุดท้าย **รวมกับส่วน Computer Architecture**

---

## 2. Computer Architecture Review

### 🔹 Components of Computer Systems

**คืออะไร?** ระบบคอมพิวเตอร์แบ่งเป็น 4 ส่วน ซ้อนกันเป็นชั้น

| ส่วน | หน้าที่ |
|---|---|
| 1. **Hardware** | ให้ทรัพยากรพื้นฐานในการคำนวณ: **CPU, memory, I/O devices** |
| 2. **Operating system** | **ควบคุมและประสานงาน** การใช้ฮาร์ดแวร์ระหว่างโปรแกรมต่างๆ ของผู้ใช้หลายคน |
| 3. **Application programs** | กำหนดวิธีใช้ทรัพยากรเพื่อแก้ปัญหา (เช่น เบราว์เซอร์, Word, เกม) |
| 4. **Users** | คน, เครื่องจักร หรือคอมพิวเตอร์เครื่องอื่น |

**ตัวอย่าง:** เราเปิด Chrome (application) → Chrome ขอให้ OS อ่านไฟล์และส่งข้อมูลผ่านเน็ต → OS สั่ง hardware (ดิสก์, การ์ดแลน) ให้ทำ → เราไม่ต้องรู้ว่าการ์ดแลนรุ่นไหน

> ⭐ OS อยู่ **ตรงกลาง** ระหว่าง application กับ hardware

### 🔹 Simplified Computer Architecture / How an instruction is run

สไลด์เป็นรูปผัง CPU–memory–I/O และวิดีโอ (youtube.com/watch?v=XM4lGflQFvA) อธิบายว่าคำสั่งหนึ่งถูกรันอย่างไร (จะเติมรายละเอียดเมื่อได้รูป)

### 🔹 Fetch–Decode–Execute

สำหรับ **ทุกคำสั่ง** ในโปรแกรม โปรเซสเซอร์จะ
1. **Fetch** ดึงคำสั่งจากหน่วยความจำ
2. **Decode** ถอดรหัสว่าต้องทำอะไร
3. **Execute** ทำงานนั้น เช่นบวกเลขสองตัว

ทำซ้ำไปเรื่อยๆ จนโปรแกรมจบ

**ตัวอย่าง:** คำสั่ง `x = a + b` → fetch คำสั่ง ADD จาก RAM → decode รู้ว่าต้องบวก a กับ b → execute ใน ALU แล้วเก็บผลลง x → ไปคำสั่งถัดไป (PC เพิ่มขึ้น)

> ⭐ ดูง่าย แต่ OS ต้องทำอีกหลายอย่างเพื่อให้วงจรนี้ทำงานได้ราบรื่นเมื่อมีหลายโปรแกรม

---

## 3. Operating Systems

### 🔹 Ultimate Goal: Easy-to-use System

Fetch–Decode–Execute ดูง่าย แต่ต้องมีอีกหลายอย่างเพื่อให้โปรแกรมผู้ใช้ทำงานราบรื่น เช่น
- รัน **หลายโปรแกรมพร้อมกัน** (ของผู้ใช้หลายคน)
- **แบ่งหน่วยความจำ** ระหว่างโปรแกรม
- **ควบคุมการเข้าถึง I/O devices**

**OS มีหน้าที่ทำให้ระบบทำงาน ถูกต้อง (correctly) มีประสิทธิภาพ (efficiently) และใช้ง่าย (easy-to-use)**

### 🔹 Roles of OS (3 บทบาทหลัก)

1. **Virtualization** of physical resources
2. **APIs** (standard library)
3. **Resource manager**

### 🔹 1) Virtualization of hardware

**คืออะไร?** ทรัพยากรจริงมีจำกัด
- CPU รันคำสั่งได้ทีละไม่กี่คำสั่ง
- หน่วยความจำต้องแบ่งกันใช้หลายโปรแกรม

OS เอาทรัพยากรจริงเหล่านี้มา **ทำให้ดูเหมือนมีไม่จำกัด** เรียกเทคนิคนี้ว่า **Virtualization** · บางครั้งจึงเรียก OS ว่า **virtual machine** หรือ **extended machine**

```
Program 1   Program 2   Program 3   Program 4
Resources   Resources   Resources   Resources    ← แต่ละโปรแกรมรู้สึกว่ามีทรัพยากรของตัวเอง
───────────── Operating System ─────────────
──────────────── Hardware ──────────────────     = Extended Machine
```

**เปรียบเทียบ:** OS เหมือนพนักงานจัดคิวในร้านที่มีพ่อครัวคนเดียว ลูกค้าทุกโต๊ะรู้สึกว่ามีพ่อครัวทำให้ตัวเอง เพราะพ่อครัวสลับทำทีละนิดเร็วมาก

**ตัวอย่าง: Virtualizing CPU**
- CPU รันได้ทีละคำสั่ง แต่ OS **สลับ (switch)** ระหว่าง Program 1, 2, 3 เร็วมาก จนดูเหมือนรันพร้อมกัน
- คำถามที่ตามมา: **จะสลับระหว่างโปรแกรม (process) อย่างไร?** → Lecture 2 · **โปรแกรมไหนควรได้ CPU ก่อน?** → Lecture 3 (Scheduling)

**ตัวอย่าง: Virtualizing Memory**
- แต่ละโปรแกรมมี **address space ของตัวเอง** ทุกโปรแกรมเริ่มที่ virtual address 0x00000 ได้เหมือนกัน แต่จริงๆ อยู่คนละที่ใน physical memory (เช่นอันหนึ่งอยู่ที่ 0x32000)
- คำถามที่ตามมา: **map** address ของโปรแกรมไปยัง physical address อย่างไร? **จัดสรร** memory ให้โปรแกรมอย่างไร? ถ้า **physical memory ไม่พอ** ทำอย่างไร? → Lecture 4

> ⭐ Virtualization = ทำให้ทรัพยากรที่มีจำกัด **ดูเหมือนมีไม่จำกัด** และแต่ละโปรแกรมมีของตัวเอง

### 🔹 2) APIs

- ผู้ใช้ต้องบอก OS ได้ว่าจะให้ทำอะไร เช่น **รันโปรแกรม, เข้าถึงไฟล์, ขอหน่วยความจำ**
- OS จึงมี **APIs** (**system calls** หรือ **standard library**) ให้ผู้ใช้และแอปเรียกใช้บริการของ OS
- APIs **ซ่อนความซับซ้อนของฮาร์ดแวร์** (OS as an interface to the hardware)

**ตัวอย่าง:** ในภาษา C เรียก `fopen("a.txt", "r")` แค่บรรทัดเดียว ไม่ต้องรู้ว่าไฟล์อยู่ sector ไหนของดิสก์ OS จัดการให้ (รายละเอียด system call อยู่ใน Lecture 2)

### 🔹 3) Resource Manager

- หลายโปรแกรมที่รัน **พร้อมกัน (concurrently)** ต้องแบ่งทรัพยากร: **CPU time, Memory space, Disk และ I/O อื่นๆ**
- OS จึงเป็น **resource manager** แจกทรัพยากรให้โปรแกรมเพื่อให้ได้ **ประสิทธิภาพสูง (efficiency)** และ **ยุติธรรม (fairness)**

**ตัวอย่าง:** สองโปรแกรมสั่งพิมพ์พร้อมกัน OS ต้องจัดคิวให้พิมพ์ทีละงาน ไม่งั้นกระดาษจะปนกัน

### 🔹 Design Goals

| Goal | ความหมาย |
|---|---|
| **Abstraction** | ทำให้ระบบ **สะดวกและใช้ง่าย** |
| **Performance** | ลด **overhead** (ภาระเพิ่ม) จากการ virtualize และจัดการทรัพยากรให้น้อยที่สุด |
| **Protection** | **แยก process ออกจากกัน (isolation)** ไม่ให้ทำร้ายกัน |
| **Others** | ประหยัดพลังงาน (energy-efficient), security, mobility |

> ⭐ จำ 3 ตัวหลัก: **Abstraction · Performance · Protection**

---

## 4. History of Operating Systems

### 🔹 First generation: Human OS

- **Hardware:** Mainframes
- **OS = คน (human operators)**
  - ทำงานได้ **ทีละ job** (job = หน่วยงานประมวลผลหนึ่งงาน)
  - **เสียเวลาเครื่อง** ระหว่างที่ operator เดินไปมาในห้องเครื่อง

### 🔹 Second Generation: Batch System

- มี operator (คน) รับ **การ์ด** (โปรแกรมของผู้ใช้) มาโหลดเข้าเครื่อง
- **OS ตัวแรก: Automatic job sequencing**
  - **ส่งการควบคุมจาก job หนึ่งไป job ถัดไป** อัตโนมัติ
  - **ลดเวลา setup** ด้วยการรวม job ที่คล้ายกันเป็นชุด (batch)
- ใช้ส่วนใหญ่กับงาน **คำนวณวิทยาศาสตร์และวิศวกรรม** · ภาษา **FORTRAN และ Assembly**

**ขั้นตอน batch แบบเก่า (สไลด์ 30)**
1. นำการ์ดไปที่เครื่อง **1401**
2. อ่านการ์ดลง **เทป**
3. เอาเทปไปใส่เครื่อง **7094** ซึ่งเป็นตัวคำนวณ
4. เอาเทปผลลัพธ์กลับไปที่ **1401** เพื่อพิมพ์ output

> เหตุผล: เครื่อง 7094 แพง ให้มันทำแต่งานคำนวณ ส่วนงานช้าๆ (อ่านการ์ด/พิมพ์) ให้เครื่องถูก (1401) ทำ

### 🔹 Third generation: Multiprogramming

- **ฮาร์ดแวร์ถูกลง คนแพงขึ้น**
- **Multiprogramming:** OS **โหลดหลาย job ไว้ในหน่วยความจำ** แล้ว **สลับระหว่างกันเร็วๆ**
- ทำให้ **CPU utilization สูงขึ้น** (CPU ไม่ว่างรอ I/O)
- ตัวอย่างเครื่อง: **IBM System/360**

**ตัวอย่าง:** job A รออ่านเทป (I/O) → แทนที่ CPU จะว่าง OS สลับไปรัน job B

### 🔹 Third generation: Spooling

- **SPOOLing = Simultaneous Peripheral Operation On Line**
- **ทำ I/O ของ job หนึ่ง ซ้อนกับการคำนวณของอีก job (overlap)**
- ขณะ execute job หนึ่ง OS จะ
  - อ่าน job ถัดไปจาก card reader ไปเก็บบน **ดิสก์** (พื้นที่นี้เรียกว่า **job queue**)
  - ส่งผลพิมพ์ของ job ก่อนหน้าจากดิสก์ไปที่เครื่องพิมพ์
- **Job pool (Job queue):**
  - โครงสร้างที่ให้ OS **เลือกว่าจะรัน job ไหนต่อ** เพื่อเพิ่ม CPU utilization
  - เอา job ใส่ **buffer** ที่อุปกรณ์จะมาดึงไปเมื่อพร้อม

**ตัวอย่างใกล้ตัว:** สั่งพิมพ์ 5 ไฟล์ติดกัน งานไปต่อคิวใน print spooler แล้วเราทำงานอื่นต่อได้เลย ไม่ต้องรอเครื่องพิมพ์

### 🔹 Fourth Generation: Personal Computer

- **ฮาร์ดแวร์ถูกมาก คนแพงมาก**
- OS ให้ผู้ใช้ **ทำหลายงานพร้อมกัน**
- **Multitasking:** รัน **หลายโปรแกรม** บนเครื่องเดียวพร้อมกัน
- **Multiprocessing:** ใช้ **หลายโปรเซสเซอร์** บนเครื่องเดียว
- ใช้ **GUI (Graphic User Interface)**
- (สไลด์ History of Personal Computers เป็นรูปไทม์ไลน์)

### 🔹 Fifth Generation: Mobile Computers

- **Hardware:** อุปกรณ์ขนาดเล็ก
- ความต้องการเพิ่มของ OS: **ประหยัดพลังงาน (energy efficiency)**, **UI แบบอื่น** (จอสัมผัส), **สื่อสารไร้สาย**
- **Mobile OS เป็น OS ที่ถูกใช้มากที่สุด (ตั้งแต่ปี 2017)**
- (สไลด์ History of Mobile Computers และ Migration of OS Concepts and Features เป็นรูป: แนวคิดที่เคยมีใน mainframe ค่อยๆ ย้ายมาอยู่ใน minicomputer → PC → handheld)

### 🔹 OS Zoo

| ประเภท | ตัวอย่าง |
|---|---|
| **Mainframe** OS | OS/360 |
| **Server** OS | UNIX (Linux, FreeBSD, AIX), Windows 2012 R2 |
| **Personal computer** OS | Windows 7/10, Mac OS, Linux |
| **Real-time** OS | VxWorks, QNX |
| **Mobile** OS | Android, iOS |

---

## สูตร / Definition / คำศัพท์

| Term | ความหมาย | อธิบายง่ายๆ |
|---|---|---|
| Operating System | ซอฟต์แวร์ที่ควบคุม/ประสานการใช้ฮาร์ดแวร์ | ผู้จัดการระหว่างโปรแกรมกับเครื่อง |
| Virtualization | ทำทรัพยากรจริงให้ดูเหมือนมีไม่จำกัด | แต่ละโปรแกรมรู้สึกว่ามี CPU/RAM ของตัวเอง |
| Extended / virtual machine | ชื่อเรียก OS ในมุม virtualization | เครื่องที่ "ใช้ง่ายกว่าเครื่องจริง" |
| System call / API | ช่องทางให้โปรแกรมขอบริการจาก OS | เมนูให้สั่งงาน OS |
| Resource manager | ผู้แจกจ่าย CPU, memory, I/O | กรรมการแบ่งของให้ยุติธรรม |
| Job | หน่วยของงานประมวลผล | งานหนึ่งชิ้นที่ส่งให้เครื่อง |
| Batch system | รวม job คล้ายกันเป็นชุด รันต่อกันอัตโนมัติ | automatic job sequencing |
| Multiprogramming | โหลดหลาย job ในหน่วยความจำแล้วสลับรัน | เพิ่ม CPU utilization |
| SPOOLing | Simultaneous Peripheral Operation On Line | ทำ I/O ซ้อนกับการคำนวณ ผ่านดิสก์ |
| Multitasking | รันหลายโปรแกรมพร้อมกันบนเครื่องเดียว | ฟังเพลงไปพิมพ์งานไป |
| Multiprocessing | ใช้หลายโปรเซสเซอร์บนเครื่องเดียว | หลาย CPU/core |

## จุดที่มักสับสน

| เรื่อง | A | B | จำง่ายๆ |
|---|---|---|---|
| Multiprogramming vs Multitasking | ยุค 3: หลาย **job** ในหน่วยความจำ สลับเมื่อรอ I/O เพื่อ **CPU utilization** | ยุค 4 (PC): ผู้ใช้รัน **หลายโปรแกรม** พร้อมกันแบบโต้ตอบได้ | programming = งาน batch · tasking = ผู้ใช้ทำหลายอย่าง |
| Multitasking vs Multiprocessing | หลาย **โปรแกรม** (CPU เดียวก็ได้ สลับเร็ว) | หลาย **โปรเซสเซอร์** | task = งาน · processor = ตัวประมวลผล |
| Batch vs Spooling | รวม job เป็นชุดรันต่อกัน (ยุค 2) | **overlap** I/O กับการคำนวณผ่านดิสก์ (ยุค 3) | spool = ใช้ดิสก์เป็นที่พักคิว |
| Virtualization vs Resource manager | **ภาพลวง** ว่ามีทรัพยากรไม่จำกัด | **การแบ่ง** ทรัพยากรจริงให้ยุติธรรม/มีประสิทธิภาพ | ทำให้ดูว่ามี vs แจกของจริง |

## จุดเน้นสำหรับสอบ
- 🔥 **3 บทบาทของ OS:** Virtualization · APIs (system calls) · Resource manager
- 🔥 **Fetch → Decode → Execute** (ทำซ้ำจนโปรแกรมจบ)
- 🔥 **Design goals:** Abstraction (ใช้ง่าย) · Performance (ลด overhead) · Protection (isolation) · + energy, security, mobility
- ⭐ **4 ส่วนของระบบ:** Hardware · OS · Application programs · Users
- ⭐ **5 ยุค:** Human OS (mainframe, ทีละ job) → Batch (automatic job sequencing, FORTRAN/Assembly, 1401/7094) → Multiprogramming + Spooling (IBM System/360) → PC (multitasking, multiprocessing, GUI) → Mobile (energy, UI, wireless; ใช้มากสุดตั้งแต่ 2017)
- ⭐ **3 คำถามของวิชา:** virtualize resources · correct concurrent programs · store data persistently
- 📌 **SPOOLing** = Simultaneous Peripheral Operation On Line · job pool/job queue
- ⚠️ multiprogramming ≠ multitasking ≠ multiprocessing
- 📌 OS Zoo: mainframe OS/360 · server UNIX/Windows Server · PC · real-time VxWorks/QNX · mobile Android/iOS

## ✅ Coverage Check
- [x] Course logistics: why study, principles, materials, outline, grading
- [x] CoA review: components, simplified architecture (รูป), fetch-decode-execute
- [x] OS: goal, roles, virtualization (CPU, memory), APIs, resource manager, design goals
- [x] History: 5 generations, batch steps 1401/7094, spooling/job pool, PC, mobile, migration, OS Zoo
- [ ] รายละเอียดในสไลด์ที่เป็นรูปล้วน รอรูปประกอบ
