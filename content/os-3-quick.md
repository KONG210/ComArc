# OS L3 · สรุปก่อนสอบ

## 🧮 สูตร
```
Turnaround = Completion − Arrival      (= CPU + Waiting)
Waiting    = Turnaround − Burst
Response   = First run − Arrival
```

## 🧠 ต้องเข้าใจ
- process = วงจร **CPU burst / I/O burst** · I/O ระหว่างนั้น CPU ว่าง → สลับ process อื่น
- **CPU-bound** (burst ยาวน้อยครั้ง) · **I/O-bound** (burst สั้นหลายครั้ง)
- จุดตัดสินใจ: yield · block · รอ child · terminate · timer interrupt

## ⭐ เป้าหมาย
| ระบบ | เป้าหมาย |
|---|---|
| ทุกระบบ | Fairness · Policy enforcement · Balance |
| Batch | Throughput · Turnaround · CPU utilization |
| Interactive | Response time · Proportionality |
| Real-time | Meeting deadlines · Predictability |

## 📊 Algorithms + ตัวเลขในสไลด์
| Algo | สรุป | ตัวอย่าง |
|---|---|---|
| **FIFO/FCFS** | มาก่อนได้ก่อน · non-preemptive · **convoy effect** | 10/10/10 → 20 · A100,B10,C10 → **110** |
| **SJF** | สั้นสุดก่อน · non-preemptive | → **50** · B,C มา T=10 → **103.3** |
| **STCF** | SJF แบบ **preemptive** (เวลาที่เหลือน้อยสุด) | → **50** |
| **Priority** | เลขน้อย = สูง · เสี่ยง **starvation** | ตาราง 5 process → turnaround เฉลี่ย **12**, waiting **8.2** |
| **RR** | quantum q วนคิว · response ดี turnaround แย่ fairness ดี | q=1: response **1**, turnaround **14** (SJF: 5, 10) |

- P1=24,P2=3,P3=3 (FIFO): waiting 0/24/**27**, turnaround 24/27/**30**
- RR: q ใหญ่ → FIFO · q เล็ก → overhead · q=10ms, switch 1ms → เสีย ~10%
- I/O: ไม่ overlap 115 → overlap (STCF) **95**

## 🪜 MLFQ (Corbató)
1. P(A) > P(B) → A รัน
2. P เท่ากัน → RR ด้วย quantum ของ queue
3. งานใหม่ → queue บนสุด
4. ใช้ **allotment** หมด (ไม่ว่าคืน CPU กี่ครั้ง) → ลง 1 queue (**กันโกง**)
5. ทุก S → ทุกงานขึ้นบนสุด (**กัน starvation**, พฤติกรรมเปลี่ยน)
- ตัวอย่าง config: Q0 RR 8ms → Q1 RR 16ms → Q2 FCFS

## 🐧 Linux / 🪟 Windows
- Linux: real-time **SCHED_FIFO, SCHED_RR** (preemptive priority) · normal **SCHED_OTHER, SCHED_BATCH** → **CFS** (vruntime ต่ำสุดก่อน, RBTree) · nice **−20 (สูงสุด) … +19 (ต่ำสุด)**
- Windows: priority-based preemptive · **32 ระดับ** (1–15 variable, 16–31 real-time, 0 = memory mgmt) · quantum หมด → ลด (ไม่ต่ำกว่า base) · wait → boost · foreground **×3**
