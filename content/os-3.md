# OS Lecture 3 · CPU (Process) Scheduling

> 🎯 **ฝึกบทนี้:** [ฝึกตอบข้อเขียน](#os-3-essay) · [ฝึกข้อเขียนทุกบท](#essay) · [สรุปย่อก่อนสอบ](#os-3-quick)

> 📌 ITDS211 · ส่วน OS · 24 Sep 2026 · ตัวอย่างตัวเลขทั้งหมดมาจากสไลด์ ส่วน Gantt chart วาดใหม่ให้ตรงกับตัวเลข
> 🖼️ สไลด์ที่เป็นรูป (CPU/I/O burst, CPU-bound vs I/O-bound, ภาพ MLFQ, Windows priority classes) ยังไม่มีรูปประกอบ

## ภาพรวมของบท

**Outline:** Introduction to Scheduling → Scheduling algorithms (**FIFO, SJF, STCF, Priority, Round Robin**) → Incorporating I/O → **Multi-level Feedback Queue (MLFQ)** → Examples of scheduling (Linux, Windows)

> 🔗 ภาพใหญ่: process สลับ **CPU burst / I/O burst** → ตอน I/O CPU ว่าง → OS **สลับไป process อื่น** (multiprogramming) → ต้องมี **scheduling policy** เลือกตัวถัดไป → วัดด้วย **metrics** (turnaround, response, waiting…) → FIFO ง่ายแต่ convoy → **SJF/STCF** ดีที่ turnaround แต่ต้องรู้ความยาวงาน → **RR** ดีที่ response → **MLFQ** รวมข้อดีโดย **เรียนรู้จากพฤติกรรม** → OS จริงใช้ priority + แนวคิดคล้ายกัน

---

## 1. Introduction to CPU Scheduling

### 🔹 Maximizing CPU Utilization

- การทำงานของ process เป็น **วงจร CPU burst และ I/O burst** สลับกัน
- ระหว่าง **I/O burst CPU ว่าง → BAD**
- OS **สลับไป process อื่นที่ต้องการ CPU → GOOD**

### 🔹 CPU-bound vs I/O-bound

| ประเภท | ลักษณะ | ตัวอย่าง |
|---|---|---|
| **CPU-bound** | ใช้เวลาคำนวณมาก · **CPU burst น้อยครั้งแต่ยาวมาก** | render วิดีโอ, คำนวณวิทยาศาสตร์ |
| **I/O-bound** | ใช้เวลาทำ I/O มากกว่าคำนวณ · **CPU burst สั้นๆ หลายครั้ง** | text editor, เว็บเบราว์เซอร์รอผู้ใช้/เน็ต |

### 🔹 Multiprogramming

สร้าง **ภาพลวงว่ามีหลาย CPU (virtual CPUs)** โดย OS สลับ process
- **Descheduling** process ที่รันอยู่ออกจาก CPU
- **Scheduling** process ที่ ready เข้ามาแทน

### 🔹 CPU (Process) Scheduling: เมื่อไหร่ต้องเลือก

OS ต้องตัดสินใจว่า CPU จะรัน process ไหนต่อเมื่อ
- process **yield**
- process ถูก **block** (I/O)
- process **สร้าง child แล้วรอ child จบ**
- process **terminate**
- process ถูก **timer interrupt** ขัด

ในเหตุการณ์เหล่านี้ OS ทำตาม **scheduling policy** เพื่อเลือก process ถัดไป · คำถามคือ **มี algorithm พื้นฐานอะไรบ้าง** และ **ใช้ metric อะไรเปรียบเทียบ**

### 🔹 Goal of Scheduling

| ระบบ | เป้าหมาย |
|---|---|
| **All systems** | **Fairness** (แบ่ง CPU ยุติธรรม) · **Policy enforcement** (ทำตาม policy จริง) · **Balance** (ให้ทุกส่วนของระบบไม่ว่าง) |
| **Batch systems** | **Throughput** (งานต่อชั่วโมงมากสุด) · **Turnaround time** (ส่ง→จบ น้อยสุด) · **CPU utilization** (CPU ไม่ว่าง) |
| **Interactive systems** | **Response time** (ตอบเร็ว) · **Proportionality** (ตรงกับความคาดหวังผู้ใช้) |
| **Real-time systems** | **Meeting deadlines** (ไม่เสียข้อมูล) · **Predictability** (คุณภาพไม่ตก) |

### 🔹 Scheduling Metrics

| Metric | ความหมาย |
|---|---|
| **CPU utilization** | เวลาที่ CPU ทำงาน (busy) |
| **Throughput** | จำนวน process ที่ทำเสร็จต่อหน่วยเวลา |
| **Turnaround time** | เวลาทั้งหมดในการ execute process หนึ่ง (ตั้งแต่มาถึงจนเสร็จ) |
| **Waiting time** | เวลาที่ process รอใน **ready queue** |
| **Response time** | เวลาตั้งแต่ส่ง request จนได้ **response แรก (รันครั้งแรก)** ไม่ใช่ output ทั้งหมด |

🧮 **สูตร**
```
Turnaround time = Completion time − Arrival time   (= CPU time + Waiting time ถ้าไม่มี I/O)
Waiting time    = Turnaround time − CPU (burst) time
Response time   = Time first run − Time arrived
```

### 🔹 Example (สไลด์ 14)

ทุก process มาถึง T = 0 · P1 = 24, P2 = 3, P3 = 3 (รันตามลำดับ P1 → P2 → P3)
```
| P1                      | P2 | P3 |
0                         24   27   30
```
| Process | Waiting | Turnaround |
|---|---|---|
| P1 | 0 | 24 |
| P2 | 24 | 27 |
| P3 | **27** | **30** |
| เฉลี่ย | (0+24+27)/3 = **17** | (24+27+30)/3 = **27** |

### 🔹 Good Scheduling Algorithms

**Max** CPU utilization · **Max** throughput · **Min** turnaround time · **Min** waiting time · **Min** response time

---

## 2. Scheduling Algorithms

ได้แก่ **FIFO · SJF · STCF · Priority · Round Robin (RR) · MLFQ**

### 🔹 First In, First Out (FIFO)

- หรือ **First Come, First Served (FCFS)** มาก่อนได้ก่อน
- A, B, C มาถึง T = 0 ใช้เวลาคนละ 10s
```
| A        | B        | C        |
0          10         20         30
```
Average Turnaround = (10 + 20 + 30) / 3 = **20**

**ทำไม FIFO ไม่ดี:** A ใช้ 100s, B และ C ใช้แค่ 10s
```
| A                                  | B    | C    |
0                                    100    110    120
```
Average Turnaround = (100 + 110 + 120) / 3 = **110**

📌 **Convoy Effect** = process สั้นต้องรอต่อท้าย process ยาว (เหมือนต่อคิวจ่ายเงินซูเปอร์ หลังคนรถเข็นเต็มคัน ทั้งที่เราถือของชิ้นเดียว)

### 🔹 Shortest Job First (SJF)

- เลือก **งานที่สั้นที่สุดก่อน**
- A, B, C มาถึง T = 0 · A = 100s, B, C = 10s
```
| B    | C    | A                                  |
0      10     20                                   120
```
Average Turnaround = (10 + 20 + 120) / 3 = **50** (ดีกว่า FIFO มาก)

**SJF: Late Arrival** ถ้า B และ C มาถึง T = 10 (A มาก่อนที่ T = 0)
```
| A                                  | B    | C    |
0                                    100    110    120
        ↑ B, C มาถึงตอน 10 แต่ต้องรอเพราะ A ได้ CPU ไปแล้ว
```
Average Turnaround = (100 + (110 − 10) + (120 − 10)) / 3 = **103.3**
→ ต้อง **preempt** (แย่ง CPU) process ที่กำลังรันได้ จึงจะแก้ปัญหานี้

### 🔹 Non-preemptive vs Preemptive

| | Non-preemptive | Preemptive |
|---|---|---|
| ความหมาย | ได้ CPU แล้ว **ถือไว้จนกว่าจะปล่อยเอง** (จบ หรือไป waiting state) | process ที่รันอยู่ **ถูกแย่ง CPU ได้** จาก process อื่นหรือเหตุการณ์ เช่น clock หรือ process priority สูงกว่ามาถึง |
| ตัวอย่าง | **FIFO, SJF** | **STCF, RR**, priority แบบ preemptive |

### 🔹 Shortest Time-to-Completion First (STCF)

- = **SJF แบบ preemptive** (บางที่เรียก Preemptive SJF / SRTF)
- เมื่อมี process ใหม่มาถึง เทียบ **เวลาที่เหลือ** ของทุกตัว แล้วให้ตัวที่ **เหลือน้อยสุด** รัน
- ใช้ตัวอย่างเดิม: A (100s) มา T = 0, B, C (10s) มา T = 10
```
| A    | B    | C    | A                            |
0      10     20     30                             120
```
- T = 10: A เหลือ 90 แต่ B ต้องการแค่ 10 → **preempt A** ให้ B รัน
Average Turnaround = ((120 − 0) + (20 − 10) + (30 − 10)) / 3 = **50**

### 🔹 Priority

- ใช้ **priority ของ process** แทนความยาว burst
- **เลขน้อย = priority สูง** (smaller integer → higher priority)
- ⚠️ ทำให้ process priority ต่ำเกิด **starvation** (อดตาย ไม่เคยได้รัน)

**ตัวอย่าง (สไลด์ 25)** ทุก process มาถึง T = 0

| Process | Burst | Priority |
|---|---|---|
| P1 | 10 | 3 |
| P2 | 1 | 1 |
| P3 | 2 | 4 |
| P4 | 1 | 5 |
| P5 | 5 | 2 |

ลำดับตาม priority: P2(1) → P5(2) → P1(3) → P3(4) → P4(5)
```
| P2 | P5        | P1                  | P3  | P4 |
0    1           6                     16    18   19
```
| Process | Turnaround | Waiting |
|---|---|---|
| P1 | 16 | 6 |
| P2 | 1 | 0 |
| P3 | 18 | 16 |
| P4 | 19 | 18 |
| P5 | 6 | 1 |
| **เฉลี่ย** | 60/5 = **12** | 41/5 = **8.2** |

> สไลด์ให้หาเอง ("Average Turnaround time = … ?") ตัวเลขด้านบนคำนวณจากตารางในสไลด์

### 🔹 Round Robin (RR)

- รันแต่ละงาน **ช่วงเวลาหนึ่ง (time slice = scheduling quantum, q)** แล้ว **สลับไปงานถัดไป** วนเป็นวงกลม
- **Performance**
  - **q ใหญ่เกินไป → กลายเป็น FIFO**
  - **q เล็กเกินไป → overhead ของ context switch สูง**
- **ดีต่อ response time**: `Response time = Time first run − Time arrived`
- **แย่ต่อ turnaround time แต่ยุติธรรมมาก (excellent fairness)**

**RR: Example** A, B, C มาพร้อมกัน, q = 1s
```
|A|B|C|A|B|C|A|B|C|A|B|C|A|B|C|
0 1 2 3 4 5 6 7 8 9 ...    13 14 15
```
- Average Response = (0 + 1 + 2) / 3 = **1**
- Average Turnaround = (13 + 14 + 15) / 3 = **14**

> ⚠️ สไลด์เขียนว่า "each needs **15s**" แต่ตัวเลข turnaround 13, 14, 15 และตัวอย่าง SJF เปรียบเทียบ (จบที่ 5, 10, 15) ตรงกับงาน **คนละ 5s** (ตามตัวอย่างใน OSTEP) ถ้าแต่ละงาน 15s จริง จะจบที่ 43, 44, 45 · ตอนสอบให้ดูตัวเลขในโจทย์ให้ดี

**Comparing to SJF** (งานเดียวกัน)
```
| A        | B        | C        |
0          5          10         15
```
- Average Response = (0 + 5 + 10) / 3 = **5**
- Average Turnaround = (5 + 10 + 15) / 3 = **10**

> ⭐ RR: response ดี (1) turnaround แย่ (14) · SJF: response แย่ (5) turnaround ดี (10) → **trade-off**

### 🔹 Context Switching Overhead

- **q ควรใหญ่กว่าเวลา context switch มากๆ**
- ตัวอย่าง: time slice = 10 ms, context switch = 1 ms → ประมาณ **10% ของเวลาเสียไปกับการสลับ**

---

## 3. Incorporating I/O

- เมื่อ process **ถูก block** (I/O) scheduler เลือก process อื่นมารันได้
- เมื่อ **I/O เสร็จ** scheduler ตัดสินใจได้ว่าจะรัน process ที่ขอ I/O นั้นทันทีหรือไม่
- แนวคิด: **overlap** การใช้ CPU ของ process หนึ่งกับ I/O ของอีก process

**Bad Example: No Overlapping**
- A และ B มาพร้อมกัน ต้องใช้ CPU คนละ 50 (หน่วย ms ตามตัวอย่าง OSTEP; สไลด์เขียน 50s)
- ทุกๆ 10ms ของ CPU, **A ต้องใช้ดิสก์ (I/O) 10ms**
```
CPU | A |   | A |   | A |   | A |   | A | B B B B B |
Disk|   | A |   | A |   | A |   | A |   |
    0   10  20  30  40  50  60  70  80  90         140
```
- ช่วงที่ A ทำ I/O CPU **ว่างเปล่า** · A จบที่ 90 แล้ว B ค่อยรัน จบที่ 140
- Average Turnaround = (90 + 140) / 2 = **115**

**STCF Example (Overlap)**
- มอง A เป็น **sub-job ย่อยละ 10ms** (เวลาที่คาดว่าจะรันก่อน I/O)
- ขณะ A ทำ I/O → B รัน · เมื่อ A กลับมา ready → **B ถูก preempt** (เพราะ sub-job ของ A สั้นกว่า)
```
CPU | A | B | A | B | A | B | A | B | A | B |
Disk|   | A |   | A |   | A |   | A |   |
    0   10  20  30  40  50  60  70  80  90  100
```
- A จบ 90 · B ได้รันช่วง I/O ของ A 4 ครั้ง (40ms) เหลือ 10ms จบที่ 100
- Average Turnaround = (90 + 100) / 2 = **95**

> ⭐ overlap CPU กับ I/O → CPU ไม่ว่าง → turnaround ดีขึ้น (115 → 95)

---

## 4. Multi-level Feedback Queue (MLFQ)

### 🔹 Motivation

- **SJF/STCF ดีที่สุดสำหรับ turnaround** แต่ OS **ไม่รู้ล่วงหน้า** ว่างานยาวเท่าไร
- **RR ดีที่สุดสำหรับ response** แต่ turnaround แย่มาก
- ต้องการ scheduler ที่
  - **response time ต่ำ** สำหรับงาน interactive
  - **turnaround ต่ำ โดยไม่ต้องรู้ความยาวงาน**

### 🔹 MLFQ คืออะไร

- algorithm ที่รู้จักกันดีของ **Corbató et al.**
- มี **หลาย queue** แต่ละ queue มี **priority ต่างกัน**
- **แต่ละ queue ใช้ RR**
- process **เริ่มที่ priority สูงสุด** แล้ว **ค่อยๆ ลดลงเมื่อใช้ time slice หมด**

**แนวคิด:** "feedback" = ดูพฤติกรรมที่ผ่านมาเพื่อเดาอนาคต · ปล่อย CPU บ่อย (I/O, interactive) → อยู่สูง · ใช้ CPU นาน → ตกลงล่าง → **ประมาณ SJF โดยไม่ต้องรู้ความยาวงาน**

### 🔹 MLFQ Rules (ต้องจำ)

| Rule | เนื้อหา |
|---|---|
| **1** | ถ้า Priority(A) > Priority(B) → **A รัน** (B ไม่รัน) |
| **2** | ถ้า Priority(A) = Priority(B) → A กับ B รันแบบ **round-robin** ด้วย quantum ของ queue นั้น |
| **3** | งานเข้าระบบใหม่ → อยู่ **priority สูงสุด (queue บนสุด)** |
| **4** | เมื่องานใช้ **time allotment** ที่ระดับนั้นหมด (**ไม่ว่าจะคืน CPU กี่ครั้ง**) → **ลด priority ลงหนึ่ง queue** |
| **5** | ทุกช่วงเวลา **S** → ย้ายทุกงานกลับขึ้น **queue บนสุด** (priority boost) |

### 🔹 MLFQ Simple Example

- สีดำ: **งานยาว** · สีเทา: **งานสั้น** มาถึง T = 100
- งานยาวตกลงไปอยู่ queue ล่าง · งานสั้นมาใหม่เข้า queue บนสุด → **ได้รันทันที** และจบเร็วก่อนตกถึงล่าง
- MLFQ **สมมติว่างานใหม่เป็นงานสั้นก่อน** (ให้ priority สูงสุด) ถ้าจริงๆ ยาวก็จะค่อยๆ ตกลงเอง

### 🔹 MLFQ Intensive I/O Example

- สีดำ: งานยาว · สีเทา: **งาน interactive (I/O หนักมาก)**
- งาน interactive ใช้ CPU สั้นๆ แล้วไปทำ I/O → ยังไม่ใช้ allotment หมด → **อยู่ priority สูงตลอด** → response ดี
- = ประมาณ priority (ความ interactive) จาก **ความยาวงาน**

### 🔹 MLFQ Accounting (Rule 4): ป้องกันการโกง

- ทุก process มี **เวลารวมคงที่ (allotment) ในแต่ละ queue** (ยกเว้น queue ล่างสุด)
- ป้องกัน **gaming the scheduler**: ถ้านับแค่ "ใช้ time slice หมดไหม" โปรแกรมโกงจะ **ทำ I/O หลอกๆ ก่อนหมด slice เล็กน้อย** เพื่ออยู่ priority สูงตลอดแล้วยึด CPU (Cheater!)
- Rule 4 แบบใหม่นับ **เวลาสะสม** → ทำ I/O ถี่แค่ไหนก็ตก queue เมื่อใช้ครบ allotment
- (รูป: ซ้าย = ไม่มี gaming tolerance โดนโกงได้ · ขวา = มี)

### 🔹 MLFQ Priority Boost (Rule 5)

- **รีเซ็ต priority ของทุก process เป็นระยะ**
  - **ป้องกัน starvation** (งานยาวที่อยู่ล่างจะได้รันบ้าง ถ้ามีงาน interactive เยอะ)
  - **ประมาณได้ดีขึ้น** เมื่อ process **เปลี่ยนพฤติกรรม** (เช่นงาน CPU-bound กลายเป็น interactive)
- (รูป: ซ้าย = ไม่มี boost งานยาวอดตาย · ขวา = มี boost)

### 🔹 Example of a different Configuration

3 queues:
- **Q0** – RR, quantum **8 ms**
- **Q1** – RR, quantum **16 ms**
- **Q2** – **FCFS**

การทำงาน
1. งานใหม่เข้า **Q0** ได้ CPU **8 ms**
2. ถ้าไม่จบใน 8 ms → ย้ายไป **Q1**
3. ที่ Q1 ได้เพิ่มอีก **16 ms** · ถ้ายังไม่จบ → ถูก preempt ย้ายไป **Q2** (FCFS)

**ตัวอย่าง:** งานต้องการ 30 ms → Q0 รัน 8 (เหลือ 22) → Q1 รัน 16 (เหลือ 6) → Q2 รันอีก 6 จบ · งานที่ต้องการแค่ 5 ms จบใน Q0 เลย

---

## 5. Examples of Scheduler in Common OS

### 🔹 Linux 2.6+

- **2 กลุ่ม policy**
  - **Real-time:** `SCHED_FIFO`, `SCHED_RR`
  - **Normal:** `SCHED_OTHER`, `SCHED_BATCH`
- Real-time ใช้ **preemptive priority scheduler** · **priority สูงกว่า** กลุ่ม Normal
- Normal ใช้ **Completely Fair Scheduler (CFS)**

**Nice values / CFS**
- CFS เก็บ **virtual runtime** ของแต่ละ task
- เลือก task ที่ **virtual runtime ต่ำสุด** รันต่อ
- รัน task หนึ่ง time slice แล้วใส่กลับ runqueue
- แต่ละ task (thread) มี **nice value**: **−20 (priority สูงสุด) ถึง +19 (ต่ำสุด)**
  - nice = 0: physical runtime **=** virtual runtime
  - nice **ต่ำ** (priority สูง): physical runtime **>** virtual runtime → vruntime โตช้า → ได้รันบ่อย
  - nice **สูง** (priority ต่ำ): physical runtime **<** virtual runtime → vruntime โตเร็ว
- ใช้ **Red-Black Tree (RBTree)** เพื่อหา task vruntime ต่ำสุดได้เร็ว

> จำง่าย: nice สูง = "ใจดี" ยอมให้คนอื่นก่อน → priority ต่ำ

### 🔹 Windows Scheduling

- **priority-based preemptive scheduling**
- thread priority สูงสุดได้รันต่อ
- thread รันจนกว่า (1) **block** (2) **ใช้ time slice หมด** (3) **ถูก preempt** โดย thread priority สูงกว่า
- thread real-time **preempt** thread ที่ไม่ใช่ real-time ได้
- **32 ระดับ priority**: **variable class 1–15**, **real-time class 16–31**, **priority 0 = memory-management thread**
- **queue แยกต่อ priority**
- (Windows Priority Classes: ตาราง thread × process priority เป็นรูป รอรูปประกอบ)
- **quantum หมด → priority ลดลง แต่ไม่ต่ำกว่า base**
- **รอ (wait) แล้วกลับมา → priority ถูก boost** ตามสิ่งที่รอ
- **หน้าต่าง foreground ได้ boost priority 3 เท่า**

---

## คำศัพท์สำคัญ

| Term | ความหมาย | อธิบายง่ายๆ |
|---|---|---|
| CPU burst / I/O burst | ช่วงคำนวณ / ช่วงทำ I/O | ทำงาน / รอของ |
| CPU-bound / I/O-bound | burst ยาวน้อยครั้ง / burst สั้นหลายครั้ง | คนคิดเลข / คนรอส่งของ |
| Turnaround | เสร็จ − มาถึง | ตั้งแต่มาจนกลับบ้าน |
| Waiting | เวลารอใน ready queue | ยืนต่อคิว |
| Response | รันครั้งแรก − มาถึง | ได้รับการตอบครั้งแรก |
| Throughput | งานเสร็จต่อหน่วยเวลา | ร้านขายได้กี่จานต่อชั่วโมง |
| Convoy effect | งานสั้นติดหลังงานยาว | คิวซูเปอร์ |
| Preemptive | แย่ง CPU ได้ | แซงคิวได้ |
| Quantum / time slice | เวลาต่อรอบใน RR | เวลาคนละกี่นาที |
| Starvation | ไม่เคยได้รัน | อดตาย |
| MLFQ | หลาย queue หลาย priority เรียนรู้จากพฤติกรรม | ย้ายชั้นตามนิสัย |
| Priority boost | ยกทุกงานขึ้นบนสุดทุก S | ล้างกระดานเป็นระยะ |
| CFS / vruntime / nice | scheduler ของ Linux / เวลาเสมือน / ค่าความใจดี | ใครได้น้อยสุดได้ก่อน |

## จุดที่มักสับสน

| เรื่อง | A | B | จำง่ายๆ |
|---|---|---|---|
| SJF vs STCF | **non-preemptive** ได้ CPU แล้วรันจนจบ | **preemptive** งานใหม่ที่สั้นกว่า (เวลาที่เหลือ) แย่งได้ | STCF = SJF ที่แซงได้ |
| Turnaround vs Response | มาถึง → **เสร็จ** | มาถึง → **รันครั้งแรก** | จบ vs เริ่ม |
| Turnaround vs Waiting | รวมเวลาทำงาน | เฉพาะเวลารอ | waiting = turnaround − burst |
| RR q ใหญ่ vs เล็ก | ใหญ่ → เหมือน FIFO | เล็ก → overhead context switch สูง | พอดีๆ ต้องใหญ่กว่า switch time มาก |
| Priority number | **เลขน้อย = สำคัญ** (สไลด์นี้) | Linux nice −20 = สูงสุด | Windows: เลขมาก = สูง (31) ระวัง! |
| Rule 4 vs Rule 5 MLFQ | กันโกง (นับเวลาสะสม) | กัน starvation + รับมือพฤติกรรมเปลี่ยน | 4 ลง · 5 ขึ้น |

## จุดเน้นสำหรับสอบ
- 🔥 **คำนวณ** turnaround / waiting / response เฉลี่ย ของ **FIFO, SJF, STCF, Priority, RR** จาก Gantt chart
- 🔥 **Convoy effect** (FIFO) · **SJF late arrival** → ต้อง preempt → **STCF**
- 🔥 **Preemptive vs Non-preemptive** (FIFO, SJF = non-preemptive)
- 🔥 **RR:** q ใหญ่ → FIFO, q เล็ก → overhead · response ดี turnaround แย่ fairness ดี
- 🔥 **MLFQ 5 rules** + เหตุผล (accounting กันโกง, boost กัน starvation)
- ⭐ Metrics + เป้าหมายตามประเภทระบบ (batch / interactive / real-time)
- ⭐ CPU-bound vs I/O-bound · overlap I/O (115 → 95)
- ⭐ Linux: SCHED_FIFO/RR (real-time), SCHED_OTHER/BATCH (CFS), nice −20..+19, RBTree
- ⭐ Windows: 32 levels (1–15 variable, 16–31 real-time, 0 memory mgmt), quantum หมด priority ลด (ไม่ต่ำกว่า base), foreground ×3
- 🧮 Turnaround = Completion − Arrival · Waiting = Turnaround − Burst · Response = First run − Arrival

## ✅ Coverage Check
- [x] Introduction: utilization, CPU/I/O-bound, multiprogramming, when to schedule, goals, metrics, example, good algorithms
- [x] FIFO (+convoy), SJF (+late arrival), preemptive vs non, STCF, Priority (+ตัวอย่างคำนวณ), RR (+example, vs SJF, overhead)
- [x] Incorporating I/O (no overlap 115, STCF 95)
- [x] MLFQ: motivation, concept, 5 rules, examples, accounting, boost, 3-queue config
- [x] Linux CFS/nice, Windows priority
- [ ] รูป CPU/I/O burst, MLFQ diagrams, Windows priority classes รอรูปประกอบ
