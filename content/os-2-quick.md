# OS L2 · สรุปก่อนสอบ

## 🧠 ต้องเข้าใจ
- **Process = running program** · Program = ลำดับคำสั่ง+ข้อมูล (passive) · OS เป็นผู้รัน (Baking: recipe=program, ingredient=input, oven=resources, baker=OS)
- Address space: **stack** (return addr, params, local var) · **heap** (dynamic) · **data** (global) · **code**
- Machine state: memory · registers (general, **PC**, stack pointer, frame pointer) · I/O (open files)

## ⭐ ต้องจำ
| หัวข้อ | สาระ |
|---|---|
| Process API | Create · Destroy (kill) · Wait · Misc control (suspend/resume) · Status |
| Creation | load code+static data → stdin/stdout/stderr → set first instr (main) → give CPU |
| States | **Running** (CPU รันอยู่) · **Ready** (พร้อม แต่ไม่ถูกเลือก) · **Blocked** (รอ event/I/O) |
| PCB | struct (C) เก็บข้อมูล process ทีละตัว · รวมเป็น process list |

```
Ready ⇄ Running (scheduled / descheduled)
Running → Blocked (I/O initiate) → Ready (I/O done)
```

## 🍴 UNIX API
- **fork()** สร้าง child = สำเนา parent · parent ได้ **PID ของ child** · child ได้ **0** · child มี **address space + PCB ของตัวเอง** · ลำดับพิมพ์ไม่แน่นอน
- **wait()** parent รอ child (child พิมพ์ก่อนเสมอ) · ใช้ไม่ได้ให้ใช้ exit(0)
- **exec()** เปลี่ยน process เป็นโปรแกรมอื่น · **ไม่สร้าง process ใหม่** · สำเร็จ **ไม่ return**
- 6 แบบ: execl · execv · execlp · execvp · execle · execvpe (l=list, v=vector, p=ค้น PATH, e=env)

## 🔐 System calls
- **Limited Direct Execution:** รันตรงบน CPU แต่ห้ามแตะทรัพยากรระบบ
- **Dual mode:** user mode (จำกัด) · kernel mode (privileged)
- **Trap** = สัญญาณซอฟต์แวร์ที่ตั้งใจ เปลี่ยน user → kernel mode เพื่อทำ system call
- Boot: ตั้ง **trap table** (ที่อยู่ trap handler) · Call: trap → kernel stack save → ทำงาน → **return-from-trap**
- ตัวอย่าง: open read write close kill signal fork wait exec getpid link unlink mount chdir setuid getuid chown

## 🔁 Context switch
- OS ได้ CPU คืนเมื่อ: yield · blocked (I/O) · รอ child · terminate · **timer interrupt** (แก้ infinite loop)
- Timer: บูต → บอก HW ว่า handler อยู่ไหน + start timer · interrupt ทุกกี่ ms → OS กลับมาคุม
- **Context switch:** save registers ของตัวที่รัน → restore registers ของอีกตัว

## ⚠️ อย่าสับสน
- fork (สร้างใหม่) vs exec (เปลี่ยนร่าง ไม่สร้างใหม่)
- Ready (รอ CPU) vs Blocked (รอ I/O)
- Trap (ซอฟต์แวร์ตั้งใจ) vs Interrupt (ฮาร์ดแวร์ เช่น timer)
