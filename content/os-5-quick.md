# OS L5 · สรุปก่อนสอบ

## 🧠 ต้องเข้าใจ
- เก็บใน address space ไม่พอ: **ความจุจำกัด · หายเมื่อจบ · แชร์ยาก** → requirement: เก็บได้มาก · อยู่รอดหลัง process จบ · หลาย process เข้าถึงพร้อมกัน
- ดิสก์ interface ต่ำ: locate · protect · allocate → OS สร้าง **File** (Process ↔ CPU · Address space ↔ RAM · **File ↔ secondary storage**)

## 📄 Files
| หัวข้อ | สาระ |
|---|---|
| Structures | **Byte sequence** (UNIX, Windows, ยืดหยุ่นสุด) · Record sequence (80 bytes, เลิกใช้) · **Tree** (key, mainframe/DB) |
| Types | Regular (ASCII / binary) · Directory · Character special (serial I/O) · Block special (disk) |
| Attributes | metadata · **FAT → directory** · **NTFS → MFT** |
| Operations | create delete **open/close (metadata ↔ memory)** read write append **seek** get/set attr rename lock |
| Open files | open-file table · file pointer (ต่อ process) · open count · disk location · access rights |
| Locking | **Shared** (readers) · **Exclusive** (writer) · **Mandatory = Windows** · **Advisory = Unix** |
| Access | Sequential (tape) · Random (DB, seek → read) |

## 📁 Directories
- Single-level (root เดียว, embedded) · Tree · **Acyclic graph** (links)
- **Absolute** `/usr/marvin/answers/fortytwo.txt` · **Relative** `answers/fortytwo.txt` · `.` current · `..` parent
- Ops: mkdir delete opendir closedir readdir rename link unlink list chdir mount
- **Mount:** `sudo mount /dev/sdb1 /media/newhd`

## 🔐 Protection
- Users: owner · group · others · Access: read write execute append delete list
- `drwxrw-r--` → **7 6 4** (owner rwx, group rw-, public r--)

## 🏗 Implementation
- Partition: **raw** (ไม่มี FS) · **cooked** (formatted) · boot block · root partition mount ตอนบูต
- **UNIX layout:** Boot block | **Superblock** | Free space | **I-nodes** | Root dir | files
- Layers: I/O control → Basic FS → File organization module → Logical FS (FCB)
- **FCB** = attributes + disk location · open → ได้ FCB (file descriptor)

## 🧱 Allocation
| วิธี | ✅ | ❌ | ใช้ที่ |
|---|---|---|---|
| Contiguous | ง่าย, อ่านเร็ว | fragmentation, ต้องรู้ขนาด | CD/DVD · **extents** (UDF 30-bit, 4×1GB) |
| Linked list | ไม่ fragment, ไม่ต้องรู้ขนาด | random ช้า, pointer ทำให้ block ไม่ใช่ 2ⁿ | – |
| **FAT** | block เต็ม, random เร็วขึ้น | กิน memory | MS-DOS, Windows |
| **I-node** | memory น้อยกว่า FAT, attr อยู่กับ block | index ขนาดคงที่, จำนวน block จำกัด | UNIX, NTFS |

- 🧮 FAT size = (disk ÷ block) × entry = (1 TB ÷ 1 KB) × 4 B = 2³⁰ × 2² = **4 GB**
- ขยาย i-node: linked scheme · multi-level index · **combined (UNIX)**
- Directory เก็บ: contiguous = start + length · linked/FAT = first block · i-node = **i-node number**
- Resolve name: linear list (ง่าย) · hash table + list (เร็ว ซับซ้อน) + caching

## 🔗 Links
| Hard | Symbolic |
|---|---|
| ชี้ **i-node** + link count | ไฟล์พิเศษเก็บ **path** |
| owner ต่างได้ · **ห้าม link directory** | **link directory ได้** · dangling ถ้าต้นทางถูกลบ |
| ลบจริงเมื่อ count = 0 | ใช้ i-node เพิ่ม + overhead resolve path |
