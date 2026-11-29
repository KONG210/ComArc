# OS Lecture 5 · File Systems

> 🎯 **ฝึกบทนี้:** [ฝึกตอบข้อเขียน](#os-5-essay) · [ฝึกข้อเขียนทุกบท](#essay) · [สรุปย่อก่อนสอบ](#os-5-quick)

> 📌 ITDS211 · ส่วน OS · 12 Nov 2026
> 🖼️ สไลด์ที่เป็นรูป (file extensions, file structures, binary file format, ตัวอย่าง attributes, directory trees, Windows ACL, layout, layers, open/read, allocation diagrams, i-node, links) ยังไม่มีรูปประกอบ คำอธิบายส่วนรูปเขียนตามเนื้อหามาตรฐานของ Tanenbaum/Silberschatz ที่สไลด์อ้างถึง

## ภาพรวมของบท

**Outline:** Information Storage → Files and Directories → Sharing and Protection → File-System Implementation → File-System Management & Optimization → Example File Systems

> 🔗 ภาพใหญ่: เก็บข้อมูลใน address space ไม่พอ (เล็ก, หายเมื่อจบ, แชร์ยาก) → ใช้ดิสก์ แต่ interface ต่ำเกิน → OS สร้าง abstraction ใหม่ = **File** (คู่กับ Process ↔ CPU, Address space ↔ RAM) → มุมผู้ใช้: **ไฟล์, directory, path, mounting, sharing/protection** → มุมผู้สร้าง OS: **layout บนดิสก์, FCB/i-node, การจัดสรร block (contiguous / linked / FAT / i-node), directory structure, links**

---

## 1. Information Storage

### 🔹 Long-Term Information Storage

process เก็บข้อมูลใน address space ของตัวเอง (main memory) ได้ แต่มี **ปัญหา 3 ข้อ**
1. **ความจุจำกัด** (ขนาด virtual address space)
2. **ข้อมูลหายเมื่อ process จบ**
3. **หลาย process เข้าถึงข้อมูลพร้อมกันได้ยาก**

**Storage Requirements** (ตรงข้ามกับปัญหา)
1. ต้องเก็บข้อมูล **ปริมาณมหาศาล** ได้
2. ข้อมูลต้อง **อยู่รอดหลัง process ที่ใช้มันจบ**
3. **หลาย process ต้องเข้าถึงพร้อมกันได้**

### 🔹 Secondary Storage: Disk

เก็บบนดิสก์ได้ แต่ **interface ต่ำเกินไป** งานทั่วไปไม่สะดวก เช่น
1. **Locate:** หาข้อมูลบนดิสก์ได้อย่างไร?
2. **Protect:** กันผู้ใช้หนึ่งอ่านข้อมูลของอีกคนได้อย่างไร?
3. **Allocate:** รู้ได้อย่างไรว่าส่วนไหนของดิสก์ว่าง?

### 🔹 New Abstraction! (OS ซ่อนความซับซ้อนของฮาร์ดแวร์)

| Abstraction | ซ่อนรายละเอียดของ |
|---|---|
| **Process** | processor (CPU) |
| **Address Space** | physical memory |
| **File** | **secondary storage** |

### 🔹 File Abstraction

- อุปกรณ์เก็บข้อมูลจริง → หน่วยเก็บข้อมูลเชิงตรรกะ = **File**
- File ถูกจัดการโดย **File System** ซึ่งเป็นส่วนสำคัญของ OS
- **มุมผู้ใช้:** Files, Directories, Mounting, Sharing
- **มุมผู้ออกแบบ OS:** Disk allocation, Free space, Optimization ฯลฯ

---

## 2. Files

### 🔹 File Naming

- ชื่อไฟล์ช่วยผู้ใช้ **จัดระเบียบและจำ** ข้อมูลบนดิสก์
- รูปแบบชื่อ **ต่างกันในแต่ละระบบ** เช่น ตัวอักษรที่อนุญาต, ความยาวสูงสุด
- **ชื่อ 2 ส่วน:** name + **file extension** (เช่น `report.pdf`, `prog.c`, `photo.jpg` · ตาราง Typical File Extensions เป็นรูป)

### 🔹 File Structures (3 แบบ)

**(a) Byte Sequence**
- ลำดับ byte **ไม่มีโครงสร้าง**
- โปรแกรมระดับผู้ใช้ตีความความหมายเอง
- **ยืดหยุ่นที่สุด**
- **UNIX และ Windows ใช้แบบนี้**

**(b) Record Sequence**
- ลำดับ byte ถูกแบ่งเป็น **record** (เช่น 80 bytes)
- ไฟล์ = ลำดับของ record
- **read คืนทีละ 1 record** · **write เขียนทับหรือต่อท้าย 1 record**
- **ไม่ใช้ในระบบทั่วไปแล้ว** (สมัยบัตรเจาะรู 80 คอลัมน์)

**(c) Tree**
- record จัดเป็น **ต้นไม้**
- record **ไม่ต้องขนาดเท่ากัน**
- แต่ละ record มี **key** · ต้นไม้ **เรียงตาม key** → ค้นหาเร็ว · ดึง record ตาม key
- ใช้ใน **mainframe** และ **database system**

### 🔹 File Types

| Type | ความหมาย |
|---|---|
| **Regular files** | ข้อมูลของผู้ใช้ |
| **Directories** | ดูแล **โครงสร้าง** ของ file system |
| **Character special files** | อุปกรณ์ I/O แบบ **serial** (keyboard, terminal, printer) |
| **Block special files** | อุปกรณ์ **disk** |

**Regular files มี 2 แบบ**
- **ASCII files:** บรรทัดข้อความ (เปิดอ่านด้วย text editor ได้)
- **Binary files:** มีโครงสร้างภายในที่ **รู้เฉพาะโปรแกรมที่ใช้มัน**
  - UNIX กำหนดรูปแบบ binary file ที่ตัวเองใช้ เช่น (a) **executable file** (header มี magic number, ขนาด text/data, entry point ตามด้วย text, data, relocation bits, symbol table) (b) **archive** (ไลบรารีที่คอมไพล์แล้ว: หลาย module แต่ละตัวมี header)

### 🔹 File Attributes (Metadata)

- OS เก็บข้อมูลอื่นของไฟล์ด้วย เช่น **วันเวลาสร้าง/แก้/เข้าถึงล่าสุด, ขนาด, protection, owner**
- เรียกว่า **attributes หรือ metadata**
- **มักไม่ได้เก็บในตัวไฟล์**
- ที่เก็บขึ้นกับ file system
  - **FAT** เก็บ metadata ใน **directory**
  - **NTFS** เก็บ metadata ของทุกไฟล์ใน **Master File Table (MFT)**
- (ตัวอย่าง attributes เพิ่มเติมในรูป: protection, password, creator, owner, read-only flag, hidden flag, system flag, archive flag, ASCII/binary flag, lock flags, record length, key, creation/last access/last change time, current size, max size)

### 🔹 File Operations

| Operation | ความหมาย |
|---|---|
| **Create / Delete** | สร้าง / ลบ |
| **Open / Close** | **ดึง/ล้าง metadata เข้า/ออกจาก main memory** |
| **Read / Write** | อ่าน/เขียน **ที่ตำแหน่ง pointer ปัจจุบัน** |
| **Append** | **เขียนต่อท้ายไฟล์** |
| **Seek** | **ย้ายตำแหน่ง file pointer** |
| **Get / Set attributes** | อ่าน / ตั้ง metadata |
| **Rename** | เปลี่ยนชื่อ |
| **Lock** | ล็อกไฟล์ |

### 🔹 Open Files

ข้อมูลที่ต้องใช้จัดการไฟล์ที่เปิดอยู่
- **Open-file table:** ติดตามไฟล์ที่เปิดอยู่
- **File pointer:** ตำแหน่งอ่าน/เขียนล่าสุด **แยกต่อ process** ที่เปิดไฟล์
- **File-open count:** นับว่าไฟล์ถูกเปิดกี่ครั้ง → ลบออกจาก open-file table ได้เมื่อ process สุดท้ายปิด
- **Disk location of the file:** cache ข้อมูลการเข้าถึง
- **Access rights:** โหมดการเข้าถึงต่อ process

### 🔹 File Locking

บาง OS จำกัดการเข้าถึงไฟล์ที่เปิดอยู่ได้

**2 Modes**
- **Shared Lock:** หลาย process เปิดพร้อมกันได้ (สำหรับ **ผู้อ่าน**)
- **Exclusive Lock:** เปิดได้ **process เดียว** (สำหรับ **ผู้เขียน**)

**พฤติกรรมการล็อก**
- **Mandatory Locking:** ระบบ **ปฏิเสธการเข้าถึง** ตาม lock ที่ถืออยู่และที่ขอ → **Windows**
- **Advisory Locking:** process **ดูสถานะ lock แล้วตัดสินใจเอง** → **Unix**

### 🔹 File Access

**Sequential access** (OS ยุคแรก)
- อ่านทุก byte/record **ตั้งแต่ต้น**
- **กระโดดไม่ได้** ย้อน (rewind) หรือถอยได้
- เหมาะกับ **เทปแม่เหล็ก**

**Random access**
- อ่าน byte/record **ลำดับใดก็ได้**
- **จำเป็นสำหรับ database**
- อ่านได้ 2 แบบ: **seek ย้าย pointer แล้ว read** (Windows และ UNIX) หรือ **read โดยระบุตำแหน่ง**

---

## 3. Directories

- ใช้ **Directory หรือ Folder** จัดระเบียบและติดตามไฟล์
- **Directory ก็เป็นไฟล์ชนิดหนึ่ง** ที่เก็บกลุ่มของไฟล์
- 2 แนวทาง: **Single-Level** และ **Hierarchical** (Tree-Structured, Acyclic-Graph)

### 🔹 Single-Level Directory Systems

- **directory เดียว** เก็บทุกไฟล์ เรียกว่า **root directory**
- **ง่าย แต่ไม่ scale** (ชื่อชนกัน, หาไฟล์ยาก)
- ยังใช้ในอุปกรณ์ **embedded** ง่ายๆ (เช่นกล้องดิจิทัล)

### 🔹 Tree-Structured Directories

- ไฟล์จัดเป็น **ต้นไม้ของ directory**
- ให้ผู้ใช้ **จัดกลุ่มไฟล์ที่เกี่ยวข้องกัน**

### 🔹 Acyclic-Graph Directories

- ให้ **หลาย directory มีไฟล์เดียวกันได้** ผ่าน **links**
- **Symbolic Links (Shortcuts):** แค่ **ชี้ไปที่ไฟล์** · ถ้าไฟล์ถูกลบ link จะ **dangling** (ชี้ไปที่ว่างเปล่า)
- **Hard Links:** ชี้ไปที่ไฟล์ แต่ **นับ reference count** · ไฟล์ถูกลบจริงเมื่อ **count = 0**

### 🔹 Path Names

ใช้หาไฟล์ใน tree หรือ graph

| ชนิด | ความหมาย | ตัวอย่าง |
|---|---|---|
| **Absolute path** | เส้นทางจาก **root directory** ถึงไฟล์ | `cat /usr/marvin/answers/fortytwo.txt` |
| **Relative path** | เส้นทางจาก **current (working) directory** | `cat answers/fortytwo.txt` (ถ้าอยู่ที่ `/usr/marvin`) |

- entry พิเศษ: **`.` = current directory** · **`..` = parent directory**
- ตัวอย่าง: `cp ../questions/os_quiz.txt ./` = คัดลอกไฟล์จาก `questions` ที่อยู่ใน parent มาไว้ที่ directory ปัจจุบัน

### 🔹 Directory Operations

**Create (mkdir) · Delete · Opendir · Closedir · Readdir · Rename · Link · Unlink · List · Change working directory · Mount a file system**

### 🔹 File System Mounting

- **รวมหลาย file system เป็น directory ใหญ่อันเดียว**
- file system ถูก mount ที่ **mount point**
- ตัวอย่าง:
```
sudo mount /dev/sdb1 /media/newhd
```
→ ดิสก์ใหม่ (มี movies, games) ไปปรากฏใต้ `/media/newhd` ในต้นไม้เดียวกับ `/usr`, `/home`

```
/                               /
├─ usr (include, tmp)    ⇒      ├─ usr ├─ home   └─ media
└─ home (peter, john)                                └─ newhd
                                                         ├─ movies
                                                         └─ games
```

---

## 4. Sharing and Protection

### 🔹 Local File Sharing

ระบบหลายผู้ใช้ต้องมี metadata เพิ่มเพื่อจัดการการแชร์

| Users | Access |
|---|---|
| **Owners (User)** | Read |
| **Groups (Users)** | Write |
| **Others (Public)** | Execute · Append · Delete · List |

### 🔹 Access Control List (ACL)

- **ACL ระบุชัดว่าผู้ใช้หรือกลุ่มไหน ได้รับอนุญาตหรือถูกปฏิเสธการเข้าถึงแบบใด**
- **UNIX ใช้ rwx bits**

```
drwxrw-r-- 5 marvin staff 42B Jan 18 12:01 ans/
```
| ส่วน | บิต | เลข | ความหมาย |
|---|---|---|---|
| `d` | – | – | เป็น directory |
| owner `rwx` | 111 | **7** | อ่าน เขียน execute |
| group `rw-` | 110 | **6** | อ่าน เขียน |
| public `r--` | 100 | **4** | อ่านอย่างเดียว |

→ permission = **764** (`chmod 764 ans`)

- **Windows ACL** (รูป): ตั้งสิทธิ์ละเอียดต่อผู้ใช้/กลุ่ม แบบ Allow/Deny (Full control, Modify, Read & execute, Read, Write)

---

## 5. File-System Implementation

### 🔹 Disk Structure

- ดิสก์ **แบ่งเป็น partitions** ได้
- แต่ละ partition เป็น
  - **Raw:** ลำดับของ block ล้วนๆ (**ไม่มี file system**)
  - **Cooked:** **format** แล้วเพื่อเก็บ file system
- ส่วนแรกของดิสก์มี **boot block** ใช้สตาร์ต OS
- ตอนบูต **root partition ถูก mount** · partition อื่นถูก mount ทีหลัง

### 🔹 File-System Layout (UNIX example)

file system เก็บข้อมูลเกี่ยวกับตัวเอง attributes และข้อมูลไฟล์ · นอกจาก boot block แล้ว layout ต่างกันได้ตาม file system

```
| Boot block | Superblock | Free space mgmt | I-nodes | Root dir | Files and directories |
```
| ส่วน | หน้าที่ |
|---|---|
| **Boot block** | ข้อมูลสำหรับสตาร์ตระบบ |
| **Superblock** | **คุณลักษณะของ file system** (ชนิด, จำนวน block ฯลฯ) |
| **Free Space Management** | ข้อมูล **block ที่ว่าง** |
| **I-nodes** | ข้อมูลของ **ไฟล์ (รวม directory)** |
| **Root directory** | **ยอดบนสุด** ของต้นไม้ file system |
| **The rest** | ไฟล์และ directory จริง |

### 🔹 File System: Layers

ออกแบบเป็นชั้นของ abstraction (ล่าง → บน)
1. **I/O Control:** device drivers และโปรแกรมพิเศษ
2. **Basic file system:** ทำงานกับ driver เพื่อ **อ่าน/เขียน block**
3. **File organization module:** **แปลง logical block → physical block**
4. **Logical file system:** จัดการ **metadata (FCB)** ทั้งหมดของไฟล์

### 🔹 Key Issues for Implementing File Systems

ผู้สร้าง OS สนใจ
1. **เก็บไฟล์และ directory อย่างไร**
2. **จัดการพื้นที่ดิสก์อย่างไร**
3. **ทำให้ทำงาน efficient และ reliable อย่างไร**

### 🔹 Per-file Information: File Control Block (FCB)

- แต่ละไฟล์มี **attributes + ข้อมูลตำแหน่งบนดิสก์** = **File Control Block (FCB)**
- หลายระบบเก็บ FCB ไว้ใน **directory**
- **Creating:** สร้าง entry FCB ใหม่พร้อมข้อมูล (เขียนลงดิสก์)
- **Open:** แปลงชื่อไฟล์ผ่านโครงสร้าง directory เพื่อได้ **FCB** ของไฟล์ (**file descriptor**)
- **Read:** ใช้ FCB อ่านข้อมูลจาก block บนดิสก์ (sequential หรือ random)

**Overview of open and read (รูป)**
1. `open(name)` → ค้น **directory structure** → ได้ FCB → ใส่ใน **open-file table** (system-wide + per-process) → คืน **index (file descriptor)**
2. `read(index)` → ใช้ index หา FCB ใน open-file table → ไปอ่าน **data blocks** บนดิสก์

---

## 6. File Allocation

ติดตามว่า **disk block ไหนเป็นของไฟล์ไหน** · 4 วิธี
1. Contiguous Allocation
2. Linked-List Allocation
3. Linked-List Allocation using a Table in Memory (**FAT**)
4. **I-nodes** (Index Node)

### 🔹 1) Contiguous Allocation

- จัด **block ติดกัน** ให้ไฟล์ (directory เก็บแค่ **block เริ่ม + ความยาว**)
- ✅ **implement ง่าย** · **อ่านเร็วมาก** (อ่านต่อเนื่องรวดเดียว)
- ❌ **ดิสก์เกิด fragmentation** · **ต้องบอกขนาดไฟล์ล่วงหน้า**
- **ใช้กับ CD-ROM, DVD** (สื่อเขียนครั้งเดียว ขนาดรู้แน่นอน)

**Extents**
- เมื่อ address ไม่พอ ใช้ **หลาย contiguous file** ต่อกันเป็นไฟล์เดียว เรียกว่า **extents**
- ตัวอย่าง: **UDF (Universal Disk Format)** ใช้ address **30 bit** · หนัง ~4 GB เก็บเป็น **4 ไฟล์ contiguous ไฟล์ละ 1 GB**

### 🔹 2) Linked-List Allocation

- block อยู่ **คนละที่ได้** แต่แต่ละ block เก็บ **pointer ไป block ถัดไป**
- ✅ **ไม่มี fragmentation** (ภายนอก) · **ไม่ต้องบอกขนาดไฟล์**
- ❌ **random access ช้า** (อยากได้ block ที่ n ต้องไล่จาก block แรก)
- ❌ **"next pointer" เกะกะใน block**: ขนาดข้อมูลต่อ block **ไม่ใช่เลขยกกำลัง 2** (เช่น 1024 − 4 = 1020) · การต่อ block ตรงๆ (simple concatenating) ใช้ไม่ได้

### 🔹 3) Linked-List Allocation using a Table: FAT

- **ย้าย next pointer ออกจาก block** ไปเก็บใน **ตารางใน memory**
- ตารางนี้เรียกว่า **File Allocation Table (FAT)** ใช้ใน **DOS / Windows ยุคแรก**
- ✅ **ใช้ block ได้เต็ม** (ไม่มี pointer ใน block) · **random access เร็วขึ้น** (ไล่ตามตารางใน memory ไม่ต้องอ่านดิสก์)
- ❌ **กิน memory** (ทั้งตารางต้องอยู่ใน RAM)
- **MS-DOS คิดค้น และ Windows ยังรองรับ**

**ตัวอย่าง:** ไฟล์ A เริ่มที่ block 4 → FAT[4] = 7 → FAT[7] = 2 → FAT[2] = 10 → FAT[10] = 12 → FAT[12] = −1 (จบ) ⇒ A = 4, 7, 2, 10, 12

🧮 **Example of FAT Size**
block size = **1 KB**, FAT entry = **4 bytes**, ดิสก์ **1 TB** · FAT ใหญ่เท่าไร?
```
จำนวน block = 1 TB / 1 KB = 2^40 / 2^10 = 2^30 blocks
ขนาด FAT     = 2^30 × 2^2 bytes = 2^32 bytes = 4 GB
```
→ ต้องใช้ RAM **4 GB** แค่เก็บ FAT (นี่คือข้อเสียของ FAT)

**Linked-List vs FAT** (รูปเปรียบเทียบ): linked list เก็บ pointer **ในตัว block บนดิสก์** · FAT ดึง pointer ทั้งหมดมา **รวมในตารางใน memory**

### 🔹 4) I-nodes (Index-Node)

- **แต่ละไฟล์มี i-node** เก็บ **attributes + address ของ disk block**
- **เก็บเฉพาะ i-node ของไฟล์ที่เปิดอยู่ใน memory**
- ✅ **ใช้ memory น้อยกว่า FAT** (OS มักจำกัดจำนวนไฟล์ที่เปิดพร้อมกัน) · **attributes เก็บรวมกับข้อมูล block**
- ❌ **ต้องจอง index block ขนาดคงที่** · **จำนวน block ต่อไฟล์จำกัด**
- ใช้ใน **UNIX file systems และ Windows NTFS**

**I-nodes: Example** address block ใน i-node มี **8 ช่อง** → ไฟล์มีได้ **แค่ 8 block** · ไฟล์ตัวอย่างใช้ **5 index**

**Extending Indexes** (เพิ่มจำนวน index)
1. **Linked Scheme:** ช่องสุดท้ายเป็น **pointer ไป index block เพิ่มเติม** (ต่อกันเป็นสาย)
2. **Multi-Level Index:** index ชั้นแรก **ทุกช่องชี้ไป index block ชั้นที่สอง** (เหมือน multilevel page table)
3. **Combined Scheme:** **ผสม** หลายแบบ → **UNIX ใช้แบบนี้**: มี **direct blocks** หลายช่อง + **single indirect** + **double indirect** + **triple indirect**

**ตัวอย่างเพิ่ม (คำนวณ combined scheme):** block 1 KB, pointer 4 bytes → 1 index block ชี้ได้ 256 block · i-node มี 10 direct + 1 single + 1 double
- ขนาดไฟล์สูงสุด = (10 + 256 + 256²) × 1 KB = 65,802 KB ≈ **64 MB**

---

## 7. Directory Structure

- **map ชื่อไฟล์ → ข้อมูลที่ใช้หาข้อมูลไฟล์ (FCB)**
- บางครั้ง **เก็บ attributes** ด้วย

### 🔹 Resolving File Name

| วิธี | ข้อดี/ข้อเสีย |
|---|---|
| **Linear List** | **ง่าย** · **พอสำหรับ directory ส่วนใหญ่** |
| **Hash Table + Linked List** | **เร็ว** แต่ **ซับซ้อนขึ้น** · ใช้ในบางระบบ |

ทั้งสองแบบใช้ **caching** เร่งความเร็วได้

### 🔹 Information on Directories

ข้อมูลตำแหน่ง block ใน directory **ขึ้นกับวิธีจัดสรร**

| Allocation | directory เก็บ |
|---|---|
| **Contiguous** | **block เริ่มต้น + ความยาว** |
| **Linked-list** | **block แรก** |
| **FAT** | **block แรก** (ที่เหลือไล่ใน FAT) |
| **I-node (indexed)** | **หมายเลข i-node** |

- directory เก็บ **ชื่อไฟล์** (ใช้ map) · attributes **บางครั้ง** เก็บใน directory
- **แบบ i-node directory เก็บแค่ชื่อ + หมายเลข i-node** (attributes อยู่ใน i-node)

---

## 8. Shared Files

- แชร์ไฟล์ = **ไฟล์ชุดเดียว** ปรากฏใน **หลาย directory** (Acyclic-Graph Directories)

### 🔹 Shared Files using Links

**1. Hard Links**
- **ชี้ไปที่ i-node** และนับ **link count**
- **owner ของไฟล์ต่างจากผู้สร้าง link ได้**
- **ห้าม link ไปที่ directory** (กันวงวน)

**2. Symbolic Links**
- **ไฟล์ชนิดพิเศษ** ที่เก็บแค่ **path ของไฟล์ปลายทาง**
- **link ไป directory ได้** (path ไหนก็ resolve ได้)
- ❌ ต้องใช้ **i-node เพิ่ม 1 ตัวต่อ link**
- ❌ **overhead เพิ่ม** ตอน resolve path ที่ link ไป

---

## คำศัพท์สำคัญ

| Term | ความหมาย | อธิบายง่ายๆ |
|---|---|---|
| File | หน่วยเก็บข้อมูลเชิงตรรกะ | กล่องเก็บของที่มีชื่อ |
| File system | ส่วนของ OS จัดการไฟล์ | ระบบห้องเก็บของ |
| Metadata / attributes | ข้อมูลเกี่ยวกับไฟล์ | ป้ายบนกล่อง |
| MFT | Master File Table ของ NTFS | สมุดทะเบียนไฟล์ |
| Shared / Exclusive lock | อ่านพร้อมกันได้ / คนเดียว | ห้องสมุด vs ห้องน้ำ |
| Mandatory / Advisory locking | ระบบบังคับ / process ตัดสินใจเอง | Windows / Unix |
| Absolute / Relative path | จาก root / จาก current dir | ที่อยู่เต็ม vs บอกทางจากจุดที่ยืน |
| Mount point | จุดที่ต่อ file system เข้าต้นไม้ | ปลั๊กเสียบ |
| ACL | รายการสิทธิ์ต่อผู้ใช้/กลุ่ม | รายชื่อคนที่เข้าห้องได้ |
| Raw / Cooked partition | ไม่มี FS / format แล้ว | ที่ดินเปล่า vs สร้างบ้านแล้ว |
| Boot block / Superblock | ข้อมูลบูต / ข้อมูลของ FS | กุญแจสตาร์ต / ป้ายบอกสเปกอาคาร |
| FCB | attributes + ตำแหน่งบนดิสก์ของไฟล์ | บัตรประจำไฟล์ |
| FAT | ตาราง next pointer ใน memory | สมุดบอกทาง block |
| I-node | โครงสร้างต่อไฟล์เก็บ attributes + block address | สารบัญของไฟล์ |
| Extent | ชุด block ติดกันหลายชุดประกอบเป็นไฟล์ | หนังหลายม้วน |
| Hard / Symbolic link | ชี้ i-node + นับ count / ไฟล์เก็บ path | ชื่อเล่นอีกชื่อ / ทางลัด |

## จุดที่มักสับสน

| เรื่อง | A | B | จำง่ายๆ |
|---|---|---|---|
| Hard link vs Symbolic link | ชี้ **i-node**, นับ **count**, ลบเมื่อ count = 0, **link directory ไม่ได้** | ไฟล์เก็บ **path**, **dangling** เมื่อต้นทางถูกลบ, **link directory ได้**, ใช้ i-node เพิ่ม | hard = ชื่ออีกชื่อของไฟล์เดียวกัน · soft = shortcut |
| Linked list vs FAT | pointer อยู่ **ใน block บนดิสก์** · random access ช้า | pointer อยู่ใน **ตารางใน RAM** · random access เร็วขึ้น แต่กิน memory | FAT = ดึง pointer ออกมาไว้ในตาราง |
| FAT vs I-node | ตารางของ **ทั้งดิสก์** อยู่ใน RAM | i-node **เฉพาะไฟล์ที่เปิด** อยู่ใน RAM | i-node ประหยัด memory |
| Contiguous vs Linked | อ่านเร็ว แต่ fragmentation + ต้องรู้ขนาด | ไม่ fragment ไม่ต้องรู้ขนาด แต่ random ช้า | DVD = contiguous |
| Mandatory vs Advisory | **Windows** ระบบบังคับ | **Unix** แค่บอกสถานะ | Mandatory = บังคับ |
| Sequential vs Random | อ่านจากต้น (เทป) | อ่านตรงไหนก็ได้ (database, seek) | |
| FAT vs NTFS metadata | เก็บใน **directory** | เก็บใน **MFT** | |
| Raw vs Cooked | ไม่มี FS | format แล้ว | cooked = ปรุงแล้ว |

## จุดเน้นสำหรับสอบ
- 🔥 **4 วิธีจัดสรร block** + pros/cons/applications: Contiguous (CD/DVD, extents) · Linked list · **FAT** (MS-DOS) · **I-node** (UNIX, NTFS)
- 🔥 **คำนวณขนาด FAT:** (ขนาดดิสก์ ÷ block size) × entry size → 1 TB, 1 KB, 4 B = **4 GB**
- 🔥 **Hard vs Symbolic link**
- 🔥 **rwx / ACL:** `drwxrw-r--` = 7 6 4
- 🔥 **UNIX layout:** Boot block → Superblock → Free space → I-nodes → Root dir → files
- ⭐ ทำไมต้องมี file (3 ปัญหา / 3 requirements) · File = abstraction ของ secondary storage
- ⭐ File structures (byte sequence = UNIX/Windows, record, tree = mainframe/DB) · file types (regular, directory, character special, block special; ASCII vs binary)
- ⭐ Open-file info (table, pointer, open count, disk location, access rights) · locking (shared/exclusive; mandatory = Windows, advisory = Unix)
- ⭐ Directory: single-level, tree, acyclic graph · absolute vs relative · `.` `..` · mount
- ⭐ FS layers: I/O control → basic FS → file organization module → logical FS · FCB · directory info ตาม allocation · linear list vs hash table
- ⭐ Extending i-node: linked · multi-level · combined (UNIX)

## ✅ Coverage Check
- [x] Information storage: problems, requirements, disk issues, new abstraction, file abstraction
- [x] Files: naming, structures, types, binary files, attributes, operations, open files, locking, access
- [x] Directories: single-level, tree, acyclic graph, path names, operations, mounting
- [x] Sharing/protection: users/access, ACL rwx, Windows ACL
- [x] Implementation: disk structure, layout, UNIX example, layers, key issues, FCB, open/read
- [x] Allocation: contiguous (+extents), linked list, FAT (+size example, vs linked), i-node (+example, extending)
- [x] Directory structure, resolving names, info on directories, shared files, hard/symbolic links
- [ ] Outline มีหัวข้อ "File-System Management & Optimization" และ "Example File Systems" แต่สไลด์ชุดนี้จบที่ symbolic links (สไลด์ 67) ยังไม่มีเนื้อหาส่วนนั้น
- [ ] รูปประกอบ รอรูป
