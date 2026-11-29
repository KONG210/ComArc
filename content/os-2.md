# OS Lecture 2 · Process

> 🎯 **ฝึกบทนี้:** [ฝึกตอบข้อเขียน](#os-2-essay) · [ฝึกข้อเขียนทุกบท](#essay) · [สรุปย่อก่อนสอบ](#os-2-quick)

> 📌 ITDS211 · ส่วน OS · 10 Sep 2026 · อ้างอิงหลักตามหนังสือ OSTEP
> 🖼️ สไลด์ที่เป็นรูป/โค้ดในรูป (Process Execution, top command, ตัวอย่าง process states, โครงสร้าง PCB, โค้ด fork/wait, system call & standard library, ขั้นตอน context switch) ยังไม่มีรูปประกอบ ตัวอย่างโค้ดที่ใส่ไว้เป็น **ตัวอย่างมาตรฐานจาก OSTEP** (ไม่ใช่ภาพจากสไลด์) จะเทียบกับรูปจริงอีกทีเมื่อได้รูป

## ภาพรวมของบท

**Agenda:** Processes (Program vs Process · Process APIs & Creation · Process States · Process lists & PCB · Process Scheduling) → UNIX Process APIs (fork, wait, exec) → System Calls (Limited Direct Execution, dual mode, trap) → Context Switching (timer interrupt)

บทนี้ตอบ **3 คำถาม "Diving into detail"**
1. **Process API หน้าตาเป็นอย่างไร?** → fork(), wait(), exec()
2. **Process เข้าถึงทรัพยากรได้อย่างไร?** → System calls (trap เข้า kernel mode)
3. **OS สลับระหว่าง process อย่างไร?** → Timer interrupt + context switch

> 🔗 ภาพใหญ่: **Process = โปรแกรมที่กำลังรัน** (abstraction ที่สำคัญที่สุด) → มี **address space + registers + I/O** → OS จด**สถานะ**ไว้ใน **PCB** → สร้าง/จัดการด้วย **fork/wait/exec** → ขอใช้ของสงวนผ่าน **system call** (user → kernel mode) → OS ยึด CPU คืนด้วย **timer interrupt** แล้ว **context switch** ไป process อื่น

---

## 1. The Abstraction: The Process

### 🔹 The Process

**คืออะไร?** **Process คือโปรแกรมที่กำลังทำงานอยู่ (a running program)** เป็น abstraction พื้นฐานที่สุดที่ OS ให้

**ทำไมต้องมี?**
- การรันโปรแกรมด้วยมือยากมาก: ต้องทำหลายขั้นตอนและใช้ข้อมูลเยอะ
- ต้องรองรับ **multiprogramming และ virtualization**
- ผู้ใช้รันหลายโปรแกรมได้ **โดยไม่ต้องสนใจว่า CPU ว่างหรือไม่**

### 🔹 Program vs Process

**เปรียบเทียบการอบขนม (Baking) จากสไลด์**

| ในครัว | ในคอมพิวเตอร์ |
|---|---|
| **สูตรอาหาร (Recipe)** | **Program** |
| **วัตถุดิบ (Ingredient)** | **Input** |
| **เตาอบ (Oven)** | **Resources** (CPU, memory, …) |
| **คนทำขนม (Baker)** | **OS** |
| **การอบขนม (Baking)** | **Process** |

- **Program** = ลำดับคำสั่งพร้อมข้อมูล (sequence of instructions with data) เป็นไฟล์เฉยๆ บนดิสก์
- **OS เป็นตัวรันโปรแกรม** → เมื่อรัน โปรแกรมกลายเป็น process

> ⭐ Program = **passive** (สูตรบนกระดาษ) · Process = **active** (กำลังอบอยู่) · โปรแกรมเดียวรันเป็นหลาย process ได้ (เปิด Chrome 2 หน้าต่าง)

### 🔹 Under the Abstraction: Address Space of a Process

Address space ของ process แบ่งเป็นส่วนๆ (จากบนลงล่าง)

| ส่วน | เก็บอะไร |
|---|---|
| **Stack** | ข้อมูลชั่วคราว: **return address, ค่า parameter ของ function call, local variables** |
| **Heap** | หน่วยความจำที่ **จองแบบ dynamic ระหว่างรัน** (เช่น `malloc`) |
| **Data** | **Global variables** |
| **Code (Text)** | **Instructions** ของโปรแกรม |

> stack กับ heap โตเข้าหากันได้ (รายละเอียดใน Lecture 4 เรื่อง growing segments)

### 🔹 Machine State ที่ process ซ่อนไว้

Process ซ่อนรายละเอียดของ **machine state** ขณะรันโปรแกรม ส่วนที่เกี่ยวข้องได้แก่
- **Memory (address space):** คำสั่งและข้อมูลอยู่ในนี้
- **Registers:** คำสั่งหลายตัวอ่าน/แก้ register
  - general purpose registers (eax, ebx, …)
  - **program counter (PC)**: คำสั่งถัดไปอยู่ที่ไหน
  - **stack pointer**
  - **frame pointer**
- **I/O devices:** เช่นไฟล์ที่เปิดอยู่

### 🔹 Process Execution / Processes in OS

- **CPU สลับการทำงานระหว่าง process** (สไลด์เป็นรูป timeline)
- ดู process ใน Linux ได้ด้วยคำสั่ง **`top`** (แสดง PID, ผู้ใช้, %CPU, %MEM ของแต่ละ process)

---

## 2. Process APIs and Process Creation

### 🔹 Process API (ภาพรวม)

| API | ทำอะไร |
|---|---|
| **Create** | สตาร์ตโปรแกรม → สร้าง process |
| **Destroy** | ส่วนใหญ่ process จบเอง แต่สั่ง **kill** ได้ |
| **Wait** | process หนึ่ง **รอ** process อื่น |
| **Miscellaneous Control** | เช่น **suspend / resume** |
| **Status** | ดูสถานะ เช่นเวลาที่รันไป, state |

### 🔹 Process Creation (4 ขั้น)

1. OS **โหลด code และ static data** จากดิสก์เข้า memory (จัด **code, data, heap, stack**)
2. OS **ตั้งค่า I/O เริ่มต้น** ใน Unix คือ (a) **standard input** (b) **standard output** (c) **standard error**
3. OS **ตั้งคำสั่งแรก** ที่จะรัน (เช่น `main()`)
4. OS **ส่งการควบคุม CPU** ให้ process

> ⭐ ลำดับ: **Load → I/O (stdin/stdout/stderr) → set entry (main) → give CPU**

---

## 3. Process States

| State | ความหมาย |
|---|---|
| **Running** | CPU **กำลัง execute** คำสั่งของ process นี้ |
| **Ready** | process **พร้อมรัน** แต่ OS **ยังไม่เลือก** |
| **Blocked** | process **รอเหตุการณ์** บางอย่าง ส่วนใหญ่คือรอ **I/O เสร็จ** |

**การเปลี่ยนสถานะ (ตามแผนภาพใน OSTEP)**
```
          Scheduled
 Ready  ───────────▶  Running
   ▲     ◀───────────     │
   │      Descheduled     │ I/O: initiate
   │                      ▼
   └──── I/O: done ──── Blocked
```
- Ready → Running: ถูก **schedule**
- Running → Ready: ถูก **deschedule** (เช่นหมดเวลา)
- Running → Blocked: เริ่ม I/O
- Blocked → Ready: I/O เสร็จ (⚠️ **ไม่กลับไป Running ทันที** ต้องรอถูกเลือกอีกครั้ง)

**ตัวอย่าง (Example of Process States)** แบบ OSTEP: Process0 กับ Process1 ใช้ CPU อย่างเดียว
| Time | Process0 | Process1 | หมายเหตุ |
|---|---|---|---|
| 1–4 | Running | Ready | P0 รันจนจบ |
| 5–8 | – | Running | P1 รัน |

ถ้า P0 ทำ I/O: P0 Running → **Blocked** (รอ I/O) → OS ให้ P1 Running แทน → I/O เสร็จ P0 → Ready → ได้รันต่อเมื่อ P1 จบ/ถูกสลับ
> ตัวเลขในตารางเป็นตัวอย่างจาก OSTEP สไลด์จริงเป็นรูป รอเทียบเมื่อได้รูป

---

## 4. Process Lists and Process Control Blocks (PCB)

**คืออะไร?**
- OS ต้องจดข้อมูลหลายอย่างของ process เช่นต้องรู้ **state** เพื่อ schedule ให้ถูก
- OS ใช้ **structure (ในภาษา C)** เก็บข้อมูล
- โครงสร้างของ process หนึ่งตัวเรียกว่า **Process Control Block (PCB)**
- OS เก็บ PCB ของทุก process ไว้ใน **process list**

**ข้อมูลใน PCB (ตามที่มักมีในรูปโครงสร้าง PCB)**
- **Process state** (running/ready/blocked)
- **Process ID (PID)**
- **Program counter** และ **registers** (ไว้ใช้ตอน context switch)
- ข้อมูล **memory management** (address space, base/limit, page table)
- **Accounting info** (เวลา CPU ที่ใช้)
- **I/O status / open files**
- ข้อมูล **scheduling** (priority)

**ตัวอย่าง PCB ในภาษา C (โครงสร้างแบบ xv6 ใน OSTEP)**
```c
struct context { int eip, esp, ebx, ecx, edx, esi, edi, ebp; }; // registers ที่ต้อง save/restore
enum proc_state { UNUSED, EMBRYO, SLEEPING, RUNNABLE, RUNNING, ZOMBIE };
struct proc {
  char *mem;                  // จุดเริ่มของ memory ของ process
  uint sz;                    // ขนาด memory
  char *kstack;               // kernel stack ของ process นี้
  enum proc_state state;      // สถานะ
  int pid;                    // Process ID
  struct proc *parent;        // process แม่
  struct context context;     // registers ที่ save ไว้ (ใช้ตอนสลับ process)
  struct file *ofile[NOFILE]; // ไฟล์ที่เปิดอยู่
  struct inode *cwd;          // current directory
};
```
> RUNNABLE = Ready · SLEEPING = Blocked · ZOMBIE = จบแล้วแต่แม่ยังไม่ `wait()` เก็บ

---

## 5. UNIX Process API

### 🔹 fork()

- **fork() ใช้สร้าง process ใหม่**
- process ที่เรียก fork() = **parent** · process ที่ถูกสร้าง = **child**
- child เริ่มต้นเป็น **สำเนาเหมือน parent ทุกอย่าง (exact copy)**
- **PID (Process Identifier)** = ชื่อ/เลขประจำ process
- **ค่าที่ fork() คืน**
  - ให้ **parent** → **PID ของ child**
  - ให้ **child** → **0**
  - (ถ้าล้มเหลวคืนค่าติดลบ)

**ตัวอย่างโค้ด (p1.c จาก OSTEP)**
```c
#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>
int main(int argc, char *argv[]) {
    printf("hello world (pid:%d)\n", (int) getpid());
    int rc = fork();
    if (rc < 0) {            // fork ไม่สำเร็จ
        fprintf(stderr, "fork failed\n"); exit(1);
    } else if (rc == 0) {    // child: fork คืน 0
        printf("hello, I am child (pid:%d)\n", (int) getpid());
    } else {                 // parent: fork คืน PID ของ child
        printf("hello, I am parent of %d (pid:%d)\n", rc, (int) getpid());
    }
    return 0;
}
```
ผลลัพธ์ที่เป็นไปได้
```
hello world (pid:29146)
hello, I am parent of 29147 (pid:29146)
hello, I am child (pid:29147)
```
> ⚠️ บรรทัด parent กับ child **สลับลำดับกันได้** ขึ้นกับ scheduler ไม่แน่นอน (non-deterministic) · "hello world" พิมพ์ครั้งเดียว เพราะ child เริ่มรันต่อจากจุด fork() ไม่ได้เริ่มจาก main ใหม่

### 🔹 wait()

- **wait() ทำให้ process หนึ่งรอ process อื่น**
- ใช้เมื่อต้องการให้ **parent รอ child** จบก่อน
- เช่นบังคับให้ **child พิมพ์ก่อนเสมอ**

**ตัวอย่าง (p2.c จาก OSTEP)**
```c
} else {                       // parent
    int rc_wait = wait(NULL);  // รอ child จบก่อน
    printf("hello, I am parent of %d (rc_wait:%d) (pid:%d)\n", rc, rc_wait, (int) getpid());
}
```
> สไลด์หมายเหตุ: **ถ้าใช้ไม่ได้ ให้ใช้ `exit(0)` แทน** (ให้ child จบด้วย exit(0))

ผลลัพธ์ตอนนี้ **แน่นอน**: child พิมพ์ก่อน แล้ว parent ค่อยพิมพ์

### 🔹 Address Space of Parent and Child

- เมื่อ fork แล้ว **child มี address space และ PCB ของตัวเอง** (แยกจาก parent)
- แก้ตัวแปรใน child **ไม่กระทบ** parent

**ตัวอย่าง:** `int x = 1; if (fork() == 0) x = 2; else { wait(NULL); printf("%d", x); }` → parent พิมพ์ **1** เพราะ x ของ child อยู่คนละ address space

### 🔹 exec()

- exec() เป็น **กลุ่ม system call ที่เปลี่ยน process ให้กลายเป็นโปรแกรมอื่น**
- **exec() ไม่สร้าง process ใหม่** (PID เดิม แต่โค้ด/ข้อมูลถูกแทนที่)
- ถ้า **เรียกสำเร็จจะไม่ return** กลับมา (เพราะโค้ดเดิมหายไปแล้ว)

**6 รูปแบบของ exec**
| ฟังก์ชัน | ส่ง argument แบบ | หา path | environment |
|---|---|---|---|
| `execl(path, arg0, arg1, ..., NULL)` | **l = list** ทีละตัว | ต้องให้ path เต็ม | – |
| `execv(path, argv)` | **v = vector** (array) | path เต็ม | – |
| `execlp(file, arg0, arg1, ..., NULL)` | list | **p = ค้นใน PATH** | – |
| `execvp(file, argv)` | vector | ค้นใน PATH | – |
| `execle(path, arg0, arg1, ..., NULL, envp)` | list | path เต็ม | **e = ส่ง envp** |
| `execvpe(file, argv, envp)` | vector | ค้นใน PATH | ส่ง envp |

**ตัวอย่างการใช้คู่กัน (แบบที่ shell ทำ)**
```c
int rc = fork();
if (rc == 0) {                       // child
    char *args[] = {"wc", "p3.c", NULL};
    execvp(args[0], args);           // child กลายเป็นโปรแกรม wc
    printf("this shouldn't print");  // ไม่ถูกพิมพ์ถ้า exec สำเร็จ
} else {
    wait(NULL);                      // parent (shell) รอจน wc จบ
}
```
> ⭐ **fork = แตกตัว · exec = เปลี่ยนร่าง · wait = รอ** · shell ใช้ fork + exec + wait ทุกครั้งที่เราพิมพ์คำสั่ง

---

## 6. System Calls

### 🔹 Limited Direct Execution

- OS เตรียม process แล้วให้มัน **รันตรงบน CPU** (native) เรียกว่า **Direct Execution** (เร็ว)
- แต่ OS (และฮาร์ดแวร์) **ห้าม user process เข้าถึงทรัพยากรระบบตรงๆ** (เพื่อความปลอดภัย) → จึงเป็น **Limited** Direct Execution
- คำถาม: แล้ว process จะได้ทรัพยากรเพิ่ม เช่น I/O ได้อย่างไร? → **system call**

### 🔹 Dual mode Approach

| Mode | สิทธิ์ |
|---|---|
| **User mode** | **จำกัดสิทธิ์** เข้าถึงทรัพยากร (โปรแกรมทั่วไป) |
| **Kernel mode** | OS (kernel) รัน ทำ **privileged operations** ได้ |

- user process **เรียก system call** เพื่อให้ OS ทำ privileged operation แทน

### 🔹 Examples of System Calls

`open()`, `read()`, `write()`, `close()`, `kill()`, `signal()`, `fork()`, `wait()`, `exec()`, `getpid()`, `link()`, `unlink()`, `mount()`, `chdir()`, `setuid()`, `getuid()`, `chown()`

- **standard library เปิด system call ให้ใช้ในรูป C function** → เราแค่เรียกฟังก์ชันธรรมดา (procedure call) ก็เป็นการทำ system call ได้

### 🔹 System calls and Standard Library / Trap

ตัวอย่าง `read(fd, nbytes, buffer)`: โปรแกรมเรียก library function `read` → library ใส่หมายเลข system call ลง register → สั่ง **trap** → เข้า kernel → kernel ทำงาน → กลับมา

📌 **Trap คือ** สัญญาณซอฟต์แวร์ที่ **ตั้งใจ (intentional)** ให้เกิด โดยโปรแกรมผู้ใช้ เพื่อ **สลับ CPU จาก user mode เป็น kernel mode** ให้ OS ทำ system call ที่ถูกป้องกันไว้

### 🔹 Steps of a System Call

**1. Boot time**
- **Trap table** บอกฮาร์ดแวร์ว่า **trap handler** ของแต่ละเหตุการณ์อยู่ที่ไหน (เช่น system call, keyboard interrupt)
- **Trap handlers** = ฟังก์ชันพิเศษในหน่วยความจำ

**2. Call system call**
1. **Trap into OS** (ยกระดับสิทธิ์ → kernel mode)
2. **Kernel stack** บันทึกข้อมูลของ process ที่เรียก (registers, PC) เพื่อกลับได้ถูก
3. kernel ทำงานที่ขอ
4. **return-from-trap** = คำสั่งพิเศษกลับไป process เดิม (ลดสิทธิ์ → user mode)

> ⭐ ทำไมใช้ trap table? เพราะ process **ไม่ได้ระบุ address** ที่จะกระโดดเข้า kernel เอง (ถ้าระบุได้ก็กระโดดไปทำอะไรก็ได้ อันตราย) ระบุได้แค่ **หมายเลข system call** แล้วฮาร์ดแวร์ไปหาที่ trap table ที่ OS ตั้งไว้ตอนบูต

---

## 7. Context Switching

### 🔹 When will the OS get back the CPU?

เมื่อ process กำลังรัน OS **ไม่ได้รัน** แล้ว OS จะได้ CPU คืนตอนไหน? เหตุการณ์ที่ OS ต้องตัดสินใจว่าจะรัน process ไหนต่อ
- process **yield** (ยอมคืน CPU เอง)
- process ถูก **block** (รอ I/O)
- process **สร้าง child** แล้วรอ child จบ
- process **terminate**

❓ **ถ้า process วน infinite loop** ไม่เคยเรียก system call เลย OS จะไม่ได้ CPU คืน → ต้องใช้ **timer interrupt**

### 🔹 Timer Interrupt: Regaining CPU the safe way

- **timer device** ยิง **interrupt ทุกๆ กี่มิลลิวินาที**
- **interrupt handler** ของ OS ทำงาน
- **OS ได้ CPU คืน**

**ตอนบูต:** OS บอกฮาร์ดแวร์ว่า timer interrupt แล้วให้รันโค้ดไหน · OS **เริ่ม timer**

### 🔹 Saving and Restoring Context

**Context switching** = งานของ OS ตอนสลับ process ที่กำลังรัน
1. **Save context** (registers) ของ process ที่กำลังรัน
2. **Restore context** (registers) ของอีก process

**ขั้นตอนละเอียด (Limited Direct Execution with timer interrupt ตาม OSTEP)**
| OS (kernel mode) | Hardware | Program (user mode) |
|---|---|---|
| | | Process A รันอยู่ |
| | timer interrupt → save regs(A) ลง kernel stack(A) → เข้า kernel mode → กระโดดไป trap handler | |
| จัดการ trap → เรียก `switch()`: save regs(A) ลง PCB(A), restore regs(B) จาก PCB(B), สลับไปใช้ kernel stack(B) → return-from-trap (เข้าสู่ B) | | |
| | restore regs(B) จาก kernel stack(B) → กลับ user mode → กระโดดไป PC ของ B | |
| | | Process B รัน |

> ⭐ save 2 ชั้น: **ฮาร์ดแวร์** save user registers ลง kernel stack ตอน interrupt · **OS** save kernel registers ลง **PCB** ตอนสลับ

---

## คำศัพท์สำคัญ

| Term | ความหมาย | อธิบายง่ายๆ |
|---|---|---|
| Process | โปรแกรมที่กำลังรัน | การอบขนมที่กำลังเกิดขึ้น |
| Address space | ช่วง memory ของ process (code, data, heap, stack) | บ้านของ process |
| PC / stack pointer / frame pointer | register บอกคำสั่งถัดไป / ยอด stack / เฟรมฟังก์ชัน | ที่คั่นหนังสือของ CPU |
| PCB | struct เก็บข้อมูลของ process | บัตรประจำตัว process |
| PID | หมายเลขประจำ process | เลขบัตรประชาชน |
| fork / wait / exec | สร้างสำเนา / รอ / เปลี่ยนเป็นโปรแกรมอื่น | แตกตัว / รอ / เปลี่ยนร่าง |
| Limited Direct Execution | รันตรงบน CPU แต่จำกัดสิทธิ์ | รันเร็วแต่มีรั้ว |
| User / Kernel mode | โหมดจำกัดสิทธิ์ / โหมดสิทธิ์เต็ม | ลูกค้า / พนักงานหลังร้าน |
| Trap | สัญญาณซอฟต์แวร์ที่ตั้งใจเพื่อเข้า kernel mode | กดกริ่งเรียกพนักงาน |
| Trap table / handler | ตารางบอกที่อยู่ของ handler / ฟังก์ชันจัดการ | สมุดบอกว่ากริ่งไหนเรียกใคร |
| return-from-trap | คำสั่งกลับ user mode | กลับหน้าร้าน |
| Timer interrupt | interrupt จากนาฬิกาทุกช่วงเวลา | นาฬิกาปลุกให้ OS กลับมาคุม |
| Context switch | save registers ของตัวเก่า restore ของตัวใหม่ | สลับคนเล่นเกมโดย save เกมไว้ |

## จุดที่มักสับสน

| เรื่อง | A | B | จำง่ายๆ |
|---|---|---|---|
| Program vs Process | ไฟล์คำสั่ง (passive) | กำลังรัน (active) มี state | สูตร vs การอบ |
| fork vs exec | **สร้าง process ใหม่** (สำเนา) คืน 2 ครั้ง | **ไม่สร้างใหม่** เปลี่ยนโปรแกรมใน process เดิม สำเร็จแล้วไม่ return | fork แตกตัว · exec เปลี่ยนร่าง |
| ค่าคืนของ fork | parent ได้ **PID ของ child** | child ได้ **0** | ลูกได้ศูนย์ |
| Ready vs Blocked | พร้อมรัน รอแค่ CPU | รอเหตุการณ์ (I/O) ให้ CPU ก็รันไม่ได้ | Ready รอคิว · Blocked รอของ |
| Trap vs Interrupt | **ซอฟต์แวร์ตั้งใจ** เรียก (system call) | มาจาก **ฮาร์ดแวร์** (timer, keyboard) | trap = ขอเอง · interrupt = ถูกขัด |
| System call vs library function | เข้า kernel จริง (trap) | ฟังก์ชัน C ที่ห่อ system call ไว้ | library = ทางเข้าสะดวก |

## จุดเน้นสำหรับสอบ
- 🔥 **Process = running program** · Program vs Process (Baking analogy: recipe=program, baker=OS, oven=resources, ingredient=input)
- 🔥 **3 states:** Running · Ready · Blocked และการเปลี่ยนสถานะ (Blocked → **Ready** เมื่อ I/O เสร็จ)
- 🔥 **fork()** คืน PID ของ child ให้ parent, **0 ให้ child** · child มี address space + PCB ของตัวเอง · ลำดับ output ไม่แน่นอนถ้าไม่ wait
- 🔥 **exec()** ไม่สร้าง process ใหม่ · สำเร็จไม่ return · 6 แบบ (l/v/p/e)
- 🔥 **Dual mode** + **trap** + **trap table** + **return-from-trap**
- 🔥 **Timer interrupt** แก้ปัญหา infinite loop · **context switch** = save/restore registers
- ⭐ Address space: **stack** (return address, parameters, local var) · **heap** (dynamic) · **data** (global) · **code**
- ⭐ Process creation 4 ขั้น: load code+static data → stdin/stdout/stderr → set main → give CPU
- ⭐ Process API: Create · Destroy · Wait · Misc control (suspend/resume) · Status
- 📌 PCB = struct ต่อ process · process list

## ✅ Coverage Check
- [x] Process abstraction, program vs process, address space, machine state, top
- [x] Process API, creation, states, PCB
- [x] fork, wait (+ exit(0) note), parent/child address space, exec 6 forms
- [x] LDE, dual mode, system call list, trap definition, steps (boot, call)
- [x] When OS regains CPU, timer interrupt, context switch
- [ ] โค้ดและแผนภาพในสไลด์ที่เป็นรูป รอรูปประกอบเพื่อเทียบ

## Linux process states · Homework 1

| รหัส | ความหมาย |
|---|---|
| R | Running หรือ Runnable: กำลังใช้ CPU หรือพร้อมรอ scheduler |
| D | Uninterruptible sleep: รอ I/O โดยไม่ถูกขัดจังหวะตามคำอธิบายในเอกสาร |
| S | Interruptible sleep: รอ event เช่น input, timer หรือ signal และปลุกได้ |
| T | Stopped: หยุดชั่วคราวหรืออยู่ภายใต้ debugger; resume ได้ภายหลัง |
| Z | Zombie: จบแล้วแต่ยังมี process-table entry จน parent อ่าน exit status ด้วย `wait()` |

Zombie จบการทำงานแล้ว สิ่งที่เหลือคือ entry สำหรับให้ parent เก็บ exit status
