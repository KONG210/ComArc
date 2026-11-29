# Lab 14 · Configure Secure Passwords and SSH

## ภาพรวมของแล็บ

> 📌 อ้างอิง: **Packet Tracer 16.4.6 – Configure Secure Passwords and SSH** (CCNA 1 ITNv7) · สรุปจากหน้า itexamanswers ที่ส่งมา
> ⚠️ รหัสผ่านในคำสั่งตัวอย่าง (`itexamanswers`, `itexamanswers.net`) และชื่อผู้ใช้ `jony` เป็น**ค่าที่เว็บเฉลยตั้งเอง** ในแล็บจริงให้ใช้ค่าตามที่ใบงานหรืออาจารย์กำหนด ส่วน domain **CCNA.com**, ขนาดกุญแจ **1024**, ตัวเลข login block และ timeout เป็นค่าตามแล็บ

**Scenario:** ผู้ดูแลเครือข่ายให้เตรียม **router RTA** และ **switch SW1** ก่อนนำไปใช้งาน ต้อง**เปิดมาตรการความปลอดภัยก่อน**ต่อเข้าเครือข่าย และให้จัดการอุปกรณ์ผ่าน **SSH** แทน Telnet

**เป้าหมายรวม:** Part 1 ตั้งค่าความปลอดภัยพื้นฐานบน router · Part 2 ตั้งค่าความปลอดภัยพื้นฐานบน switch

## 1. Addressing Table

| Device | Interface | IP Address | Subnet Mask | Default Gateway |
|---|---|---|---|---|
| RTA | G0/0 | 172.16.1.1 | 255.255.255.0 | N/A |
| PCA | NIC | 172.16.1.10 | 255.255.255.0 | 172.16.1.1 |
| SW1 | VLAN 1 | 172.16.1.2 | 255.255.255.0 | 172.16.1.1 |

```text
PCA (172.16.1.10) ── F0/1 [SW1 · VLAN1 172.16.1.2] G0/1 ── G0/0 [RTA 172.16.1.1]
```
> ทุกเครื่องอยู่วงเดียวกัน **172.16.1.0/24** · RTA เป็น gateway ของ PCA และ SW1 · บน switch พอร์ตที่ใช้จริงมีแค่ **F0/1** (ไป PCA) และ **G0/1** (ไป RTA)

## 2. Part 1: Configure Basic Security on the Router (RTA)

| ขั้น | ทำอะไร | คำสั่ง |
|---|---|---|
| a | ตั้ง IP ของ PCA ตามตาราง | `ipconfig 172.16.1.10 255.255.255.0 172.16.1.1` (หรือตั้งใน Desktop > IP Configuration) |
| b | console เข้า RTA จาก Terminal ของ PCA | – |
| c | ตั้งชื่อเครื่อง | `hostname RTA` |
| d | ตั้ง IP ที่ G0/0 แล้วเปิด | `interface g0/0` → `ip address 172.16.1.1 255.255.255.0` → `no shutdown` |
| e | **เข้ารหัส password ที่เป็น plaintext** | `service password-encryption` |
| f | **password ต้องยาวอย่างน้อย 10 ตัว** | `security passwords min-length 10` |
| g | ตั้ง **enable secret** ที่แข็งแรง | `enable secret <รหัสผ่าน>` |
| h | **ปิด DNS lookup** | `no ip domain-lookup` |
| i | ตั้ง **domain name** (ตัวพิมพ์เล็กใหญ่มีผลต่อคะแนนใน PT) | `ip domain-name CCNA.com` |
| j | สร้าง **user** ที่ password เข้ารหัส | `username <ชื่อ> secret <รหัสผ่าน>` |
| k | สร้าง **RSA key 1024 bit** | `crypto key generate rsa` → ตอบ `1024` |
| l | **บล็อกการ login 180 วินาที** ถ้าผิด **4 ครั้ง ภายใน 120 วินาที** | `login block-for 180 attempts 4 within 120` |
| m | ให้ VTY 0–4 **ใช้ SSH อย่างเดียว** และ **ใช้ user ในเครื่อง** | `line vty 0 4` → `transport input ssh` → `login local` |
| n | **EXEC timeout 6 นาที** บน VTY | `exec-timeout 6` |
| o | บันทึก config | `copy running-config startup-config` |
| p | ทดสอบ SSH จาก PCA | `ssh -l <ชื่อ> 172.16.1.1` → ใส่รหัส → ได้ prompt `RTA>` |

**Config รวมของ RTA (คำสั่งตามหน้าเฉลย)**
```text
enable
configure terminal
hostname RTA
interface g0/0
 ip address 172.16.1.1 255.255.255.0
 no shutdown
 exit
service password-encryption
security passwords min-length 10
enable secret itexamanswers
no ip domain-lookup
ip domain-name CCNA.com
username jony secret itexamanswers.net
crypto key generate rsa
  How many bits in the modulus [512]: 1024
login block-for 180 attempts 4 within 120
line vty 0 4
 transport input ssh
 login local
 exec-timeout 6
 end
copy running-config startup-config
```
- ตอนสร้าง key ระบบตั้งชื่อ key เป็น **RTA.CCNA.com** (hostname + domain name) → **ต้องตั้ง hostname และ domain name ก่อน** ถึงจะสร้าง RSA key ได้
- ตรวจด้วย `show ip ssh` → เห็น **"SSH Enabled - version 1.99"** และ key size 1024 (เวอร์ชัน 1.99 = รองรับทั้ง SSHv1 และ v2)

## 3. Part 2: Configure Basic Security on the Switch (SW1)

| ขั้น | ทำอะไร | คำสั่ง |
|---|---|---|
| a | เปิดแท็บ CLI ของ SW1 | – |
| b | ตั้งชื่อ | `hostname SW1` |
| c | ตั้ง IP ที่ **VLAN 1** แล้วเปิด | `interface vlan 1` → `ip address 172.16.1.2 255.255.255.0` → `no shutdown` |
| d | ตั้ง **default gateway** ของ switch | `ip default-gateway 172.16.1.1` |
| e | **ปิดพอร์ตที่ไม่ได้ใช้** (เหลือแค่ F0/1, G0/1) | `interface range fastethernet 0/2 - 24, gigabitethernet 0/2` → `shutdown` |
| f | เข้ารหัส password | `service password-encryption` |
| g | ตั้ง enable secret | `enable secret <รหัสผ่าน>` |
| h | ปิด DNS lookup | `no ip domain-lookup` |
| i | ตั้ง domain name | `ip domain-name CCNA.com` |
| j | สร้าง user | `username <ชื่อ> secret <รหัสผ่าน>` |
| k | สร้าง RSA key 1024 | `crypto key generate rsa general-keys modulus 1024` |
| l | VTY **0–15** ใช้ SSH + local login | `line vty 0 15` → `transport input ssh` → `login local` |
| m | EXEC timeout 6 นาที | `exec-timeout 6` |
| n | บันทึก | `copy running-config startup-config` |

**ตรวจผล:** `show ip interface brief` → **Vlan1 172.16.1.2 up/up** · F0/2–24 และ G0/2 เป็น **administratively down**

## 4. คำสั่งและความหมาย (ต้องจำ)

| คำสั่ง | ทำอะไร | ทำไมต้องทำ |
|---|---|---|
| `service password-encryption` | เข้ารหัส password ที่เก็บเป็น plaintext ใน config (เช่น line password) | กันคนเห็นรหัสตอน `show running-config` |
| `security passwords min-length 10` | บังคับ password ยาว ≥ 10 ตัว | password สั้นเดาง่าย |
| `enable secret …` | รหัสเข้า privileged EXEC แบบ **hash** | ปลอดภัยกว่า `enable password` |
| `no ip domain-lookup` | ไม่ให้ router แปลคำที่พิมพ์ผิดเป็นชื่อโฮสต์ | กันค้างรอ DNS เมื่อพิมพ์คำสั่งผิด |
| `ip domain-name CCNA.com` | ตั้ง domain | ต้องมี (คู่กับ hostname) ก่อนสร้าง RSA key |
| `username X secret Y` | สร้างบัญชีในเครื่อง รหัสแบบ hash | ใช้กับ `login local` |
| `crypto key generate rsa` (modulus 1024) | สร้างคู่กุญแจ RSA | **SSH ต้องใช้ key** ถึงจะเปิดได้ |
| `login block-for 180 attempts 4 within 120` | ผิด 4 ครั้งใน 120 วิ → บล็อก 180 วิ | กัน brute-force เดารหัส |
| `transport input ssh` | VTY รับเฉพาะ **SSH** (ไม่รับ Telnet) | Telnet ส่งข้อมูลเป็น **plaintext** · SSH **เข้ารหัส** |
| `login local` | ใช้ username/password ในเครื่องตรวจตอน login | ต้องใส่ทั้งชื่อและรหัส |
| `exec-timeout 6` | ตัด session ที่ไม่ใช้งาน 6 นาที | กันคนมาใช้ session ที่ค้างไว้ |
| `ip default-gateway …` (switch) | ให้ switch คุยกับวงอื่นได้ | ต้องมีเพื่อจัดการ switch จากต่างวง |
| `interface range … / shutdown` | ปิดพอร์ตที่ไม่ใช้ | กันคนมาเสียบสายเข้าเครือข่าย |
| `ssh -l user IP` (บน PC) | เชื่อม SSH ด้วยชื่อผู้ใช้ | `-l` = login name |

## จุดที่มักสับสน

| เรื่อง | A | B | จำง่ายๆ |
|---|---|---|---|
| enable secret vs enable password | เก็บเป็น **hash** (ปลอดภัย) | เก็บ plaintext (ถ้าไม่มี service password-encryption) | ใช้ **secret** เสมอ |
| username … secret vs password | hash | plaintext/เข้ารหัสอ่อน | secret ดีกว่า |
| SSH vs Telnet | เข้ารหัส · port 22 | plaintext · port 23 | `transport input ssh` = ปิด Telnet |
| VTY router vs switch | `line vty 0 4` (5 lines) | `line vty 0 15` (16 lines) | ตามแล็บ |
| IP ของ router vs switch | ตั้งที่ **interface จริง** (G0/0) | ตั้งที่ **interface vlan 1** (SVI) + `ip default-gateway` | switch L2 ไม่มี IP ที่พอร์ต |
| `login` vs `login local` | ใช้ line password | ใช้ username/password ในเครื่อง | SSH ต้อง **login local** |
| ลำดับสร้าง SSH | hostname → domain name → RSA key → user → VTY ssh + login local | ทำ key ก่อนตั้ง domain ไม่ได้ | ชื่อ key = hostname.domain |

## จุดเน้นสำหรับสอบ
- 🔥 ขั้นตอนเปิด SSH ครบ: **hostname · ip domain-name · crypto key generate rsa (1024) · username secret · line vty + transport input ssh + login local**
- 🔥 `login block-for 180 attempts 4 within 120` อ่านค่าให้ถูก (บล็อก 180 วิ เมื่อผิด 4 ครั้งใน 120 วิ)
- 🔥 `service password-encryption` · `security passwords min-length 10` · `enable secret`
- ⭐ `exec-timeout 6` = 6 นาที · `no ip domain-lookup`
- ⭐ switch: IP ที่ **VLAN 1** + `ip default-gateway` · ปิดพอร์ตที่ไม่ใช้ด้วย `interface range` + `shutdown`
- ⭐ ทดสอบ: `ssh -l <user> 172.16.1.1` · `show ip ssh` (version 1.99, 1024 bit)
- 📌 Router VTY 0–4 · Switch VTY 0–15
