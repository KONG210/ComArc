# Homework teaching audit

Checked against the original printed question pages in `assets/homework`. The practice page exposes **21 tasks** matching HW2–HW5 subquestions and requested algorithms. Every homework task opens a worked lesson one step at a time; randomized practice retains answer checking.

| Homework / task | Default result checked independently |
| --- | --- |
| HW2 FCFS | Average turnaround 9.6 s; waiting 6.6 s |
| HW2 SJF | Average turnaround 7 s; waiting 4 s |
| HW2 Priority | Average turnaround 8.2 s; waiting 5.2 s |
| HW2 Round Robin, quantum 1 s | Average turnaround 10.2 s; waiting 7.2 s |
| HW3 1.1 Page size | Offset 12 bits → 2^12 bytes = 4 KB |
| HW3 1.2 Physical memory | Frame number 3 bits → 8 frames × 4 KB = 32 KB |
| HW3 1.3 Virtual memory | Virtual address 16 bits → 2^16 bytes = 64 KB |
| HW3 1.4 VA = 1000 | Page 0, offset 1000, frame 2 → PA 9192 bytes |
| HW3 1.5 VA = 30000 | Page 7, offset 1328, present 0 → page fault; no PA yet |
| HW3 2 FIFO | 10 faults, 2 hits |
| HW3 2 LRU | 11 faults, 1 hit |
| HW3 2 Second Chance | 10 faults, 2 hits |
| HW3 2 NRU | 12 faults, 0 hits under the stated R/M assumptions |
| HW4 1.1 Disk blocks | 128 × 2^30 / 4096 = 33,554,432 blocks |
| HW4 1.2 FAT size | 33,554,432 × 4 = 134,217,728 bytes = 128 MiB |
| HW4 2 inode maximum file size | (10 + 1024) × 4096 = 4,235,264 bytes |
| HW5 1 FIFO / FCFS | 90 cylinders |
| HW5 1 SSTF | 57 cylinders |
| HW5 1 Elevator / LOOK | Up first: 57 cylinders; down first: 39 cylinders |
| HW5 2.1 Grouped linked list | ceil(67,108,864 / 1023) = 65,601 metadata blocks |
| HW5 2.2 Bitmap | 67,108,864 bits = 8,388,608 bytes = 2048 blocks |

CPU lessons include the Gantt chart, every process's turnaround/waiting values, and averages. Replacement lessons include three frame rows across the reference columns, Hit/Fault labels, and the per-reference selection explanation. Disk lessons explain the pending requests, the choice each round, and the LOOK reversal.

The source leaves some conventions unspecified. The page discloses these rather than presenting an assumption-dependent result as uniquely prescribed by the instructor:

- KB/GB use binary units (1024 bytes / 2^30 bytes), consistent with the lecture examples.
- NRU uses all reads (M=0), sets R=1 on every access, resets R immediately before references 5 and 9, and resolves equal classes by lowest frame number. Other reset/write/tie conventions can give different answers.
- Elevator uses LOOK, reversing at the last request, with selectable starting direction. SCAN movement to a physical disk edge needs bounds absent from the question.
- The linked list is grouped: one 32-bit next pointer is reserved per list block, leaving 1023 entries. The example counts all disk blocks before metadata subtraction.
- The inode question inherits 4 KB blocks / 32-bit pointers from HW4 question 1; its printed diagram includes pointer levels that the question explicitly excludes.

Verification: independent source/math audit; 27 unit tests and 18 real-browser tests; original question banks unchanged. Browser cases open all 21 task lessons, walk the five HW3 Q1 lessons in order, verify FAT/inode independence, and exercise teaching navigation, source selection, and the process-table editor.
