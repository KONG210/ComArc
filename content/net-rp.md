# Routing Protocols + OpenFlow

> 📝 **แบบข้อสอบจริง (ตารางจับคู่ ก–ฏ มีตัวหลอก):** [ชุดเหมือนข้อสอบเพื่อน](#match:net-rp-paper) · [สุ่มชุดใหม่ (คลัง 24 ข้อ + ตัวหลอก 10)](#match:net-rp-paperR)

> 🧲 **ฝึกแบบข้อสอบจริง (ลากข้อความไปวาง):** [protocol ไหน?](#match:net-rp) · [คำศัพท์ ↔ ความหมาย](#match:net-rp-terms) · [OpenFlow อุปกรณ์/message](#match:net-rp-of) · [เรียงลำดับ SDN link ล่ม](#match:net-rp-seq) · [เรียงลำดับ OSPF](#match:net-rp-ospf) · [เมื่อเกิด error ใครแจ้งอะไร](#match:net-rp-err) · [ICMP type/code](#match:net-rp-icmp)

> 🎯 **ฝึกบทนี้:** [แบบฝึกหัด](#net-rp-quiz) · [ข้อสอบจำลองเรื่องนี้](#exam:net-rp) · [สรุปย่อก่อนสอบ](#net-rp-quick)

> 📌 **ที่มา:** หน้านี้รวม (1) **โน้ตสรุป Routing Protocol** (OSPF, RIP, EIGRP, BGP, SNMP) ที่ส่งมา (2) เนื้อหาจาก **สไลด์ Ch 4–5** เรื่อง OSPF, BGP, SNMP และ **OpenFlow** ส่วนที่ **มาจากโน้ตแต่ไม่มีในสไลด์** (เช่น RIP/EIGRP แบบละเอียด, ปี, RFC, port) จะติดป้าย 📝 ไว้ ถ้าข้อสอบถามตามสไลด์ ให้ยึดสไลด์ก่อน

---

## 1. ภาพรวม: protocol พวกนี้อยู่ตรงไหน

**Routing protocol** = วิธีที่ router คุยกันเพื่อ **สร้าง forwarding table** (control plane) ส่วนการส่ง packet ตามตารางคือ data plane

```text
        ┌──────────── Internet ────────────┐
   AS 1 (ISP/องค์กร)   ⇄  BGP (EGP)  ⇄   AS 2
   ภายใน AS ใช้ IGP:                      ภายใน AS ใช้ IGP:
   OSPF / RIP / EIGRP                    OSPF / RIP / EIGRP

   SNMP = ไม่ได้หาเส้นทาง → ใช้ "ดูแล/monitor" อุปกรณ์
   OpenFlow/SDN = controller คำนวณตารางแล้ว "ติดตั้ง" ลง switch แทน
```

| กลุ่ม | ย่อมาจาก | ใช้ที่ไหน | ตัวอย่าง |
|---|---|---|---|
| **IGP** | Interior Gateway Protocol | **ภายใน AS** (intra-AS) | OSPF, RIP, EIGRP (IS-IS) |
| **EGP** | Exterior Gateway Protocol | **ระหว่าง AS** (inter-AS) | **BGP** (ตัวเดียวที่ใช้จริงบน Internet) |

**3 แบบของอัลกอริทึม**
| ประเภท | หลักคิด | protocol |
|---|---|---|
| **Link-State** | ทุก router รู้ **แผนที่ทั้งหมด** แล้วคำนวณเอง (**Dijkstra**) | OSPF |
| **Distance-Vector** | รู้แค่ "ระยะทาง + ทิศ" ที่ **เพื่อนบ้านบอกมา** (Bellman-Ford) — "routing by rumor" | RIP |
| **Advanced DV / Hybrid** | DV ที่ฉลาดขึ้น ใช้ **DUAL** + มีเส้นสำรอง | EIGRP |
| **Path-Vector** | ประกาศ **ทั้งเส้นทาง (รายการ AS)** + เลือกตาม **policy** | BGP |

> ⭐ จำง่าย: **OSPF = GPS** (มีแผนที่ทั้งหมด) · **RIP = ถามทางชาวบ้าน** (เชื่อตามที่บอกต่อ) · **EIGRP = มีทางสำรองเตรียมไว้** · **BGP = นโยบายการทูตระหว่างประเทศ** · **SNMP = กล้องวงจรปิด + สัญญาณเตือน**

---

## 2. OSPF (Open Shortest Path First)

**คืออะไร?** routing protocol แบบ **Link-State** เป็น **IGP** ที่นิยมที่สุดในเครือข่ายขนาดกลาง–ใหญ่ "Open" = มาตรฐานเปิด ใช้ได้ทุกยี่ห้อ

📝 **ประวัติ/มาตรฐาน:** IETF พัฒนาปลายยุค 1980s เพื่อแทน RIP (ที่จำกัด 15 hops)
- **OSPFv2 (RFC 2328, 1998)** สำหรับ IPv4 (ใช้แพร่หลายสุด, สไลด์อ้าง RFC นี้)
- **OSPFv3 (RFC 5340, 2008)** รองรับ IPv6 (ภายหลังปรับให้รองรับ IPv4 ได้ด้วย)

**หลักการทำงาน 4 ขั้น**
1. **Neighbor discovery** — ส่ง **Hello packets** หาเพื่อนบ้าน สร้าง neighbor / adjacency
2. **LSA flooding** — ทุก router ส่ง **Link-State Advertisement (LSA)** ของตัวเองให้ **ทุก router ใน area** → ทุกตัวได้ฐานข้อมูลแผนที่เหมือนกัน (**LSDB**)
3. **SPF algorithm** — รัน **Dijkstra (Shortest Path First)** คำนวณเส้นทางที่ดีที่สุด โดยใช้ **cost**
   - 📝 `cost = Reference Bandwidth / Interface Bandwidth` → **bandwidth สูง = cost ต่ำ = เส้นดี**
   - สไลด์: cost ใช้ได้หลาย metric เช่น **bandwidth, delay**
4. **แบ่ง Area (hierarchical)** — **Area 0 = Backbone** ทุก area ต้องต่อเข้า Area 0; LSA flood เฉพาะใน area

**ตามสไลด์ (ต้องจำ)**
- LSA ส่ง **ตรงบน IP** (ไม่ใช้ TCP/UDP)
- ทุก OSPF message **authenticate**
- router ใน hierarchical OSPF: **internal**, **area border** (summarize ระยะทางเข้า backbone), **backbone**, **boundary** (ต่อ AS อื่น)

| ข้อดี | ข้อเสีย |
|---|---|
| เลือกเส้นทางแม่นจาก **bandwidth/cost** ไม่ใช่แค่นับ hop | **กินทรัพยากรสูง** (CPU/RAM เก็บ LSDB + รัน SPF) |
| **converge เร็ว** เมื่อ link ล่ม | **ตั้งค่าซับซ้อน** (Area, Router ID, Cost, **DR/BDR**) |
| ไม่เกิด routing loop (ทุกตัวเห็นแผนที่เดียวกัน) | ไม่เหมาะกับเครือข่ายเล็กมาก (2–3 router) เปลืองเกินจำเป็น |
| รองรับเครือข่ายใหญ่ด้วย Area · เป็น open standard | |

📝 **DR / BDR** = Designated Router / Backup Designated Router (ตัวกลางลด LSA บน LAN ที่มีหลาย router)

---

## 3. RIP (Routing Information Protocol)

**คืออะไร?** routing protocol แบบ **Distance-Vector** เก่าแก่และง่ายที่สุด เป็น IGP สำหรับเครือข่าย **ขนาดเล็ก**

📝 **ประวัติ/มาตรฐาน:** ยุค 1980s พัฒนาจาก GWINFO (Xerox PARC) ติดมากับ BSD Unix (โปรแกรม `routed`)
| เวอร์ชัน | ปี / RFC | จุดสำคัญ |
|---|---|---|
| **RIPv1** | 1988, RFC 1058 | **Classful** (ไม่ส่ง subnet mask), ส่งแบบ **broadcast** |
| **RIPv2** | 1998, RFC 2453 (สไลด์อ้าง RFC 1723 ฉบับก่อน) | **Classless** (VLSM/CIDR), **multicast**, มี **authentication** |
| **RIPng** | 1997, RFC 2080 | สำหรับ **IPv6** (next generation) |

**หลักการ ("routing by rumor")**
1. **Periodic updates** — ส่ง **routing table ทั้งหมด** ให้เพื่อนบ้าน **ทุก 30 วินาที** (ตรงกับสไลด์)
2. **Hop count** — metric = **จำนวน router ที่ผ่าน** ยิ่งน้อยยิ่งดี (ไม่ดู bandwidth)
3. **จำกัด 15 hops** — **16 = unreachable** (กัน loop วนไม่จบ)
4. **Loop prevention** — **split horizon** (ไม่ส่งเส้นทางกลับไปทางที่ได้มา) + **hold-down timers** (freeze เส้นทางที่เพิ่งล่มชั่วคราว)

| ข้อดี | ข้อเสีย |
|---|---|
| ตั้งค่าง่ายมาก | จำกัด **15 hops** ใช้กับเครือข่ายใหญ่ไม่ได้ |
| กินทรัพยากรน้อย | เลือกเส้นไม่ฉลาด: ดูแค่ hop **ไม่ดู bandwidth** |
| open standard | **converge ช้า** (1–3 นาที) |
| | เปลือง bandwidth: ส่งทั้งตารางทุก 30 วิ แม้ไม่มีอะไรเปลี่ยน |

---

## 4. EIGRP (Enhanced Interior Gateway Routing Protocol)

**คืออะไร?** **Advanced Distance-Vector** (บางคนเรียก **Hybrid** เพราะมีข้อดีของ DV + Link-State) สำหรับเครือข่ายองค์กรกลาง–ใหญ่

**ประวัติ:** Cisco สร้างปี 1992 แทน IGRP · เดิมเป็น **Cisco proprietary** → **เปิดปี 2013, RFC 7868 (2016)** (ตรงกับสไลด์)

**หลักการ**
1. **Neighbor discovery** — Hello packets สร้าง **neighbor table**
2. **Partial & bounded updates** — ไม่ส่งทั้งตารางเป็นระยะแบบ RIP ส่ง **เฉพาะส่วนที่เปลี่ยน** และส่ง **เฉพาะ router ที่เกี่ยวข้อง**
3. **DUAL (Diffusing Update Algorithm)** — คำนวณเส้นทางดีสุดโดยไม่เกิด loop; metric หลัก **bandwidth + delay** (เพิ่ม reliability/load ได้ = **K-values**)
4. **Successor & Feasible Successor** — เส้นหลัก = **successor**, เส้นสำรองที่การันตีไม่ loop = **feasible successor** เก็บใน **topology table** → เส้นหลักล่ม **สลับทันที** ไม่ต้องคำนวณใหม่

| ข้อดี | ข้อเสีย |
|---|---|
| **converge เร็วที่สุด** (มี feasible successor รอ) | 📝 **ผูกกับ Cisco (vendor lock-in)** — เปิด RFC แล้วแต่ feature ยังอยู่ที่ Cisco เป็นหลัก ไม่เหมาะ multi-vendor |
| ประหยัด bandwidth (ส่งเฉพาะที่เปลี่ยน) | metric (K-values) ซับซ้อน ปรับผิดเกิดปัญหาได้ |
| **unequal-cost load balancing** (แบ่งโหลดเส้นที่ cost ไม่เท่ากัน; OSPF ได้แค่ cost เท่ากัน) | ไม่เห็นทั้งแผนที่แบบ link-state → ทำ traffic engineering ละเอียดสู้ OSPF ไม่ได้ |
| ตั้งค่าง่ายกว่า OSPF (ไม่ต้องวาง Area) | |

---

## 5. BGP (Border Gateway Protocol)

**คืออะไร?** **Path-Vector** เป็น **EGP** — "**glue that holds the Internet together**" (สไลด์) ใช้แลกเส้นทางระหว่าง **AS**

📝 **ประวัติ:** 1989 (IBM + Cisco, "Three-Napkin Protocol") แทน EGP เดิม · **BGP-4 (RFC 1771 → RFC 4271)** รองรับ **CIDR** = เวอร์ชันมาตรฐานปัจจุบัน · **MP-BGP (RFC 4760)** ขยายไป IPv6, MPLS VPN, EVPN

**หลักการ**
1. **Autonomous System (AS)** — Internet แบ่งเป็น AS (เช่น ISP AIS, True) แต่ละ AS มีเลข **ASN**
2. **TCP port 179** — ต่างจาก OSPF ที่หาเพื่อนบ้านเอง BGP ต้อง **กำหนด peer เอง** แล้วคุยผ่าน **TCP** (สไลด์: TCP แบบ semi-permanent)
3. **AS-PATH** — ทุกเส้นทางแนบรายชื่อ AS ที่ผ่านมา ถ้า router **เห็น AS ตัวเองอยู่ใน path → ทิ้ง** = กัน loop
4. **Policy-based routing** — ไม่ได้เลือกเส้นสั้นสุดเสมอ แต่เลือกตาม **นโยบาย/attribute** เช่น Weight, **Local Preference**, AS-PATH length

**ตามสไลด์ (ต้องจำ)**
| | eBGP | iBGP |
|---|---|---|
| ระหว่าง | router **ต่าง AS** | router **ใน AS เดียวกัน** |
| ทำอะไร | รับ/ประกาศเส้นทางกับ AS เพื่อนบ้าน | กระจายเส้นทางภายนอกให้ router ภายใน |

- route = **prefix + attributes** (**AS-PATH**, **NEXT-HOP**)
- message: **OPEN** (เปิด + authenticate) · **UPDATE** (ประกาศ/ถอน path) · **KEEPALIVE** · **NOTIFICATION** (แจ้ง error / ปิด)
- เลือกเส้นทาง: local preference → AS-PATH สั้นสุด → NEXT-HOP ใกล้สุด (**hot potato**) → อื่นๆ
- **import policy** = ตัดสินว่าจะรับ path ไหม · ไม่ประกาศต่อ = ไม่เป็น transit

| ข้อดี | ข้อเสีย |
|---|---|
| **scale ใหญ่มาก** (ตาราง Internet ทั้งโลก) | **converge ช้า** (ตั้งใจให้เสถียร) |
| **คุมนโยบายได้สูงสุด** | ตั้งค่า/attribute/filter ซับซ้อนมาก ผิดนิดเดียวกระทบวงกว้าง |
| ปลอดภัย/เสถียร (TCP, MD5/TCP-AO, เลือก peer เอง) | ไม่เหมาะใน LAN/องค์กรเล็ก (ใช้ OSPF ดีกว่า) |
| MP-BGP รองรับหลาย protocol | |

---

## 6. SNMP (Simple Network Management Protocol)

**คืออะไร?** protocol **Application layer** สำหรับ **monitor และจัดการ** อุปกรณ์ (router, switch, server, firewall, printer) — **ไม่ใช่ routing protocol** แต่มักถูกถามรวม

**Port:** **UDP 161** (polling: manager → agent) · **UDP 162** (trap: agent → manager)

📝 **เวอร์ชัน**
| เวอร์ชัน | ปี / RFC | จุดสำคัญ |
|---|---|---|
| **SNMPv1** | 1990, RFC 1157 | community string เป็น **plain text** ไม่ปลอดภัย |
| **SNMPv2c** | 1996, RFC 1901 | เพิ่ม **GetBulk**, 64-bit counters แต่ยังใช้ community string |
| **SNMPv3** | 2002, RFC 3411–3418 | เพิ่ม **authentication + encryption** = มาตรฐานที่ควรใช้ |

**หลักการ**
1. **Manager & Agent** — **NMS** (Network Management Station เช่น Zabbix, PRTG) = ตัวจัดการ · **SNMP agent** = ซอฟต์แวร์บนอุปกรณ์ เก็บข้อมูล (CPU, RAM, traffic)
2. **MIB & OID** — **MIB** = ฐานข้อมูลโครงสร้างค่าที่อุปกรณ์มี · **OID** = รหัสตัวเลขของแต่ละค่า (เช่น 1.3.6.1.2.1.7.1 = UDPInDatagrams ในสไลด์)
3. **Polling (UDP 161)** — NMS ส่ง **Get / GetNext / GetBulk** ถามเป็นระยะ, **Set** ตั้งค่า
4. **Trap / Inform (UDP 162)** — เกิดเหตุ (เช่น link ล่ม) agent **แจ้งเองทันที** ไม่ต้องรอถาม

**ตามสไลด์:** 2 โหมด = **request/response** และ **trap** · message: GetRequest, GetNextRequest, GetBulkRequest, SetRequest (manager→agent), Response, Trap (agent→manager) · SMI = data definition language

| ข้อดี | ข้อเสีย |
|---|---|
| รองรับทุกยี่ห้อ (universal) | v1/v2c **ไม่เข้ารหัส** ดัก community string ได้ |
| เบา (UDP) | OID ซับซ้อน, MIB เฉพาะยี่ห้อ |
| เห็นปัญหาก่อน (proactive monitoring) | ไม่เหมาะกับ configuration ซับซ้อน (ใช้ NETCONF/RESTCONF แทน) |
| v3 ปลอดภัย | **Trap ใช้ UDP (fire-and-forget)** อาจหาย → ใช้ **Inform** ที่มีตอบรับ |

---

## 7. ⭐ OpenFlow (Important) — ตามสไลด์ Ch 4–5

### 🔹 ทำไมต้องมี: Traditional vs SDN
| | Traditional (per-router) | SDN |
|---|---|---|
| ใครคำนวณตาราง | **ทุก router** รัน OSPF/BGP เอง | **remote controller** คำนวณที่เดียว (logically centralized) |
| ติดตั้งตารางอย่างไร | router สร้างเอง | controller **ติดตั้งผ่าน OpenFlow** ลง switch |
| hardware | proprietary | **white-box / commodity** switch |

**4 ลักษณะของ SDN:** (1) generalized **flow-based** forwarding (เช่น OpenFlow) (2) **แยก control plane กับ data plane** (3) control functions อยู่ **นอก** switch (4) **programmable** control applications

**3 ชั้น**
```text
 Network-control apps (routing, access control, load balancer)
          ↕  northbound API (REST, intent)
 SDN Controller (network OS) — เก็บ network state
          ↕  southbound API (เช่น OpenFlow)
 SDN-controlled switches (data plane, match+action)
```

### 🔹 Generalized forwarding = Match + Action
- **destination-based forwarding** (แบบเดิม): ดูแค่ **dest IP**
- **generalized forwarding**: ดู **หลาย header field** และทำได้หลาย action

**Flow table entry มี 4 ส่วน**
| ส่วน | ความหมาย |
|---|---|
| **Match** | pattern ของค่า header (ใช้ `*` = wildcard ได้) |
| **Action** | **forward** ไป port · **drop** · **modify** header · **ส่งให้ controller** (encapsulate) |
| **Priority** | ตัดสินเมื่อหลายกฎ match พร้อมกัน |
| **Counters / Stats** | นับจำนวน **packets และ bytes** |

**Header ที่ match ได้ (3 layer)**
| Layer | fields |
|---|---|
| **Link** | Ingress Port, Src MAC, Dst MAC, Eth Type, VLAN ID, VLAN Pri |
| **Network** | IP Src, IP Dst, IP Proto, IP ToS |
| **Transport** | TCP/UDP Src Port, TCP/UDP Dst Port |

### 🔹 ตัวอย่างกฎ (ออกบ่อย)
| ต้องการ | Match | Action |
|---|---|---|
| ส่งตามปลายทาง | IP Dst = 51.6.0.8 | forward(port6) |
| **Firewall บล็อก SSH** | TCP dst port = **22** | **drop** |
| Firewall บล็อก host | IP Src = 128.119.1.1 | drop |
| Layer 2 forwarding | Dst MAC = 22:A7:23:11:E1:02 | forward(port3) |
| ส่งให้ controller ตัดสิน | src = 10.1.2.3 | send to controller |

**OpenFlow เลียนแบบอุปกรณ์ได้ทุกแบบ**
| อุปกรณ์ | Match | Action |
|---|---|---|
| **Router** | **longest destination IP prefix** | forward out a link |
| **Switch** | **destination MAC** | forward หรือ **flood** |
| **Firewall** | IP + TCP/UDP port | **permit / deny** |
| **NAT** | IP + port | **rewrite** address และ port |

### 🔹 OpenFlow protocol (controller ↔ switch)
- ใช้ **TCP** (เข้ารหัสได้) · message 3 กลุ่ม: controller-to-switch, asynchronous (switch-to-controller), symmetric
- ⚠️ **OpenFlow protocol ≠ OpenFlow API** (API ใช้กำหนด generalized forwarding actions)

| ทิศ | message | หน้าที่ |
|---|---|---|
| controller → switch | **features** | ถามความสามารถของ switch |
| | **configure** | ถาม/ตั้ง config |
| | **modify-state** | **เพิ่ม/ลบ/แก้ flow entry** |
| | **packet-out** | สั่งส่ง packet ออก port ที่ระบุ |
| switch → controller | **packet-in** | ส่ง packet ที่ไม่ match (หรือกฎสั่ง) ให้ controller |
| | **flow-removed** | แจ้งว่า flow entry ถูกลบ |
| | **port status** | แจ้งว่า port/link เปลี่ยนสถานะ |

### 🔹 ลำดับเหตุการณ์ที่ต้องเล่าได้

**A) packet ใหม่ไม่ match กฎใด (มีกฎ `* → send to controller`)**
1. switch ส่ง **packet-in** ให้ controller
2. controller คำนวณเส้นทาง
3. controller ส่ง **modify-state** ติดตั้ง flow entry ใหม่ (และ **packet-out** ปล่อย packet แรก)
4. packet ถัดไปของ flow เดียวกัน **match ใน switch เลย** ไม่ต้องถาม controller

**B) link failure (ตัวอย่างในสไลด์ 6 ขั้น)**
1. S1 เจอ link ล่ม → ส่ง **port status** แจ้ง controller
2. controller **อัปเดต link status**
3. **Dijkstra routing app** ที่ลงทะเบียนไว้ถูกเรียก
4. Dijkstra ใช้ network graph คำนวณเส้นทางใหม่
5. **flow-table-computation** คำนวณ flow table ใหม่
6. controller ใช้ **OpenFlow (modify-state)** ติดตั้งตารางใหม่ลง switch

### 🔹 Controller จริง
- **ONOS** — open-source ยุคแรก · northbound REST/intent · southbound **OpenFlow, Netconf, OVSDB**
- **Google Orion** — SDN control plane ของ Jupiter (datacenter) และ B4 (WAN) ใช้ OpenFlow
- รากเหง้า: active networking · ปัจจุบัน: **P4**

---

## 8. ⭐ เมื่อเกิด error: ข้อมูลถูกส่ง/แจ้งอย่างไร

> 🧠 **หลักคิดรวม:** เครือข่าย IP เป็น **best effort** — ตัวที่เจอปัญหา **ไม่ซ่อม packet เอง** แต่จะ (1) **ทิ้ง** แล้ว (2) **แจ้งกลับ** ให้คนที่เกี่ยวข้องรู้ ผ่าน "ช่องทางแจ้ง error" ของแต่ละ protocol แล้ว (3) ฝั่งต้นทาง/control plane **ตัดสินใจแก้เอง** (ส่งใหม่ ลดขนาด หรือคำนวณเส้นทางใหม่)

```text
เจอ error ──► ทิ้ง (drop) ──► แจ้งกลับด้วย message ของ protocol ──► ผู้รับแจ้งแก้เอง
             (ไม่ซ่อมเอง)     ICMP / NOTIFICATION / Trap /        ส่งใหม่ / หาเส้นใหม่ /
                              port status / LSA ใหม่               ลดขนาด packet
```

### 🔹 8.1 ICMP — ช่องทางแจ้ง error ของ IP (ตามสไลด์ Ch 5)

**คืออะไร?** protocol ระดับ network ที่ host/router ใช้ **รายงาน error** (unreachable host, network, port, protocol) และทำ **echo request/reply (ping)**

**หลักการส่ง ICMP error (ทีละขั้น)**
1. router หรือ host ปลายทางพบปัญหากับ datagram (เช่น TTL หมด, หาเส้นทางไม่เจอ, ไม่มีโปรแกรมที่ port นั้น)
2. **ทิ้ง datagram** นั้น
3. สร้าง ICMP message = **type + code + IP header และ 8 bytes แรกของ datagram ที่ทำให้เกิด error** (เพื่อให้ต้นทางรู้ว่า packet ไหน/การเชื่อมต่อไหนมีปัญหา — 8 bytes พอจะครอบคลุม port ของ TCP/UDP)
4. **ห่อ ICMP ใน IP datagram** (protocol number = **1**) แล้วส่ง **กลับไปที่ IP ต้นทาง** (source ของ datagram ที่เสีย)
5. ต้นทางอ่าน type/code แล้วตัดสินใจเอง

| สถานการณ์ | ICMP ที่ส่งกลับ | ใครส่ง |
|---|---|---|
| TTL ลดเหลือ 0 ระหว่างทาง | **type 11 code 0 (TTL expired)** | router ที่ทิ้ง |
| ไม่มีเส้นทางไปเครือข่ายปลายทาง | **type 3 code 0** (network unreachable) | router |
| ถึงเครือข่ายแต่ไม่เจอ host | type 3 code 1 (host unreachable) | router ตัวสุดท้าย |
| ถึง host แต่ไม่มีโปรแกรมฟังที่ port | **type 3 code 3** (port unreachable) | host ปลายทาง |
| header IP เสีย | type 12 code 0 (bad IP header) | router |
| (เดิม) ปลายทางแออัด | type 4 (source quench) — **ไม่ใช้แล้ว** | — |
| 📝 IPv6: packet ใหญ่เกิน MTU | **ICMPv6 Packet Too Big** (router **ทิ้ง ไม่ fragment**) | router |

📝 กฎเพิ่ม: **ไม่ส่ง ICMP error เพื่อตอบ ICMP error** (กันวนไม่จบ)

**ตัวอย่างที่ต้องเล่าได้: traceroute ใช้ error ให้เป็นประโยชน์**
1. ส่ง UDP ชุดแรก TTL = 1, ชุดที่ 2 TTL = 2 … (ชุดละ 3 probes)
2. router ตัวที่ n เห็น TTL หมด → **ทิ้ง + ส่ง ICMP type 11 code 0** กลับ (มีชื่อ/IP router) → ต้นทางจด RTT
3. เมื่อถึงปลายทาง UDP ไปที่ port ที่ไม่มีใครใช้ → ปลายทางตอบ **type 3 code 3 (port unreachable)** → ต้นทาง **หยุด**

### 🔹 8.2 ตรวจ error ในตัวข้อมูล (bit เสีย)
- **UDP/TCP checksum** (Ch 6): ผู้ส่งใส่ **one's complement ของผลรวม** · ผู้รับคำนวณใหม่ ถ้า **ไม่เท่า = error → ทิ้ง segment** (ไม่แจ้งกลับ)
  - UDP: ทิ้งเฉยๆ (ไม่ reliable) · TCP: ไม่ส่ง ACK → ผู้ส่ง **timeout / 3 duplicate ACK แล้วส่งใหม่ (retransmit)**
  - checksum เป็น **weak protection** — bit พลิกหักล้างกันจะตรวจไม่เจอ
- **IPv6 ตัด header checksum** เพราะ link layer และ transport layer ตรวจให้แล้ว และไม่ต้องคำนวณใหม่ทุก hop

### 🔹 8.3 Routing protocol แต่ละตัวทำอะไรเมื่อ link/router ล่ม

| Protocol | รู้ได้อย่างไรว่าเสีย | ส่งข้อมูลแจ้งอย่างไร | ผลลัพธ์ |
|---|---|---|---|
| **OSPF** | ไม่ได้รับ **Hello** จากเพื่อนบ้านภายในเวลาที่กำหนด (📝 dead interval) หรือ interface ล่ม | router ที่ติดกับ link **สร้าง LSA ใหม่แล้ว flood ทั้ง area** | ทุก router อัปเดต LSDB แล้ว **รัน Dijkstra ใหม่** → converge เร็ว |
| **RIP** | ไม่ได้ update จากเพื่อนบ้านนานเกิน (📝 timeout ~180 วิ) | ตั้ง metric ของเส้นนั้นเป็น **16 = unreachable** แล้วบอกเพื่อนบ้านในรอบ update | ใช้ **hold-down timer** ไม่รับข่าวเส้นเดิมชั่วคราว + **split horizon** กัน loop → converge **ช้า** (นาที) และเสี่ยง **count-to-infinity** |
| **EIGRP** | Hello หายจาก neighbor table | ส่ง update **เฉพาะส่วนที่เปลี่ยน** ให้ router ที่เกี่ยวข้อง (📝 ถ้าไม่มีเส้นสำรองจะส่ง query ถามเพื่อนบ้าน) | มี **feasible successor** → **สลับทันที** ไม่ต้องคำนวณใหม่ |
| **BGP** | ไม่ได้ **KEEPALIVE/UPDATE** จนหมดเวลา (📝 hold timer) หรือ TCP หลุด | **UPDATE (withdraw)** ถอนเส้นทางที่ใช้ไม่ได้ · ถ้า message ผิด ส่ง **NOTIFICATION** แจ้ง error แล้ว **ปิด connection** | peer ลบเส้นทางนั้น เลือกเส้นอื่นตาม policy (เช่น สลับไป ISP สำรอง) |
| **SNMP** | agent ตรวจพบเหตุผิดปกติ (link down, CPU สูง) | ส่ง **Trap** ไป manager ทาง **UDP 162** ทันที (📝 Inform = มีตอบรับ) · ถ้า manager ขอผิด agent ตอบ **Response** พร้อม **Error Status (0–5) + Error Index** | ผู้ดูแลเห็นและแก้ไข |
| **OpenFlow / SDN** | switch เห็น port/link เปลี่ยน | **port status** (switch → controller) | controller อัปเดต link → Dijkstra app → คำนวณ flow table ใหม่ → **modify-state** ติดตั้งลง switch |

### 🔹 8.4 สรุปให้ตอบเป็นข้อเขียน (template)
> "เมื่อเกิด error **(1) อุปกรณ์ที่พบจะทิ้งข้อมูล**ที่มีปัญหา **(2) แจ้งกลับ**ด้วย message ของ protocol นั้น — IP ใช้ **ICMP** (ห่อใน IP, ส่งกลับต้นทาง, มี type/code และ header + 8 bytes แรกของ datagram ที่เสีย) · routing protocol แจ้งการเปลี่ยนแปลงเส้นทาง (OSPF flood **LSA ใหม่**, BGP **UPDATE withdraw / NOTIFICATION**, SDN **port status**) · SNMP ส่ง **Trap** · **(3) ผู้รับแจ้งแก้เอง** เช่น TCP ส่งใหม่, router คำนวณเส้นทางใหม่, controller ติดตั้ง flow ใหม่ ทั้งนี้เพราะ IP เป็น best effort จึงไม่ซ่อมข้อมูลกลางทาง"

---

## 9. ตารางเทียบรวม (ท่องก่อนเข้าห้อง)

| | **OSPF** | **RIP** | **EIGRP** | **BGP** | **SNMP** |
|---|---|---|---|---|---|
| ประเภท | Link-State | Distance-Vector | Advanced DV (Hybrid) | Path-Vector | Management |
| IGP / EGP | IGP | IGP | IGP | **EGP** | — |
| อัลกอริทึม | **Dijkstra (SPF)** | Bellman-Ford | **DUAL** | policy + AS-PATH | — |
| Metric | **cost (bandwidth)** | **hop count (≤15)** | bandwidth + delay | **attributes/policy** | — |
| Update | LSA เมื่อเปลี่ยน | **ทั้งตารางทุก 30 วิ** | partial & bounded | UPDATE เมื่อเปลี่ยน | poll / trap |
| ส่งผ่าน | **IP โดยตรง** | UDP (📝 port 520) | 📝 IP โดยตรง | **TCP 179** | **UDP 161/162** |
| Converge | เร็ว | **ช้า** | **เร็วที่สุด** | ช้า (ตั้งใจ) | — |
| กัน loop | แผนที่เดียวกัน | split horizon, hold-down, 16 = ∞ | feasible successor | AS-PATH | — |
| มาตรฐาน | Open | Open | Cisco → RFC 7868 | Open | Open |
| เหมาะกับ | องค์กรกลาง–ใหญ่ | เล็กมาก | องค์กร Cisco | ระหว่าง ISP | ทุกเครือข่าย |

---

## 10. จุดที่มักสับสน

| เรื่อง | A | B | จำง่าย |
|---|---|---|---|
| Link-State vs Distance-Vector | รู้ทั้งแผนที่, flood ทุกตัว, Dijkstra | รู้แค่ที่เพื่อนบอก, ส่งเฉพาะเพื่อนบ้าน, Bellman-Ford | LS = GPS · DV = ถามทาง |
| eBGP vs iBGP | ต่าง AS | ใน AS เดียวกัน | **e = external** |
| OSPF cost vs RIP hop | ดู bandwidth | นับจำนวน router | link 1 Gbps 3 hop อาจดีกว่า 10 Mbps 1 hop |
| Successor vs Feasible successor | เส้นหลัก | เส้นสำรองพร้อมใช้ | EIGRP สลับทันที |
| SNMP 161 vs 162 | polling (Get/Set) | trap/inform | **2 = alarm** |
| Trap vs Inform | ไม่มีตอบรับ (อาจหาย) | มีตอบรับ | — |
| packet-in vs packet-out | switch → controller | controller → switch | **in = เข้า controller** |
| modify-state vs port status | controller แก้ flow entry | switch แจ้ง port เปลี่ยน | — |
| northbound vs southbound | controller ↔ app | controller ↔ switch (OpenFlow) | north = ขึ้นไปหา app |
| OpenFlow protocol vs API | คุยผ่าน TCP | กำหนด action | — |

---

## 11. 🔥 จุดเน้นสอบ
- 🔥 แยก **ประเภท** ของแต่ละ protocol (LS / DV / Hybrid / Path-Vector) และ **IGP vs EGP**
- 🔥 OSPF: 4 ขั้น (Hello → LSA → Dijkstra → Area 0), cost = bandwidth, ส่งบน IP, authenticate
- 🔥 RIP: 30 วินาที, hop count, **15 max / 16 unreachable**, split horizon, hold-down
- 🔥 BGP: AS, **TCP 179**, AS-PATH กัน loop, **policy**, eBGP/iBGP, 4 messages
- 🔥 SNMP: **UDP 161/162**, Manager–Agent, MIB/OID, Get/Set/Trap, v3 = เข้ารหัส
- ⭐ **เมื่อเกิด error:** ทิ้ง → แจ้งกลับ → ต้นทางแก้เอง · ICMP (type 11 TTL expired, type 3 unreachable, 3/3 port unreachable, ห่อใน IP protocol 1, มี header + 8 bytes แรก) · OSPF LSA ใหม่ · RIP 16 + hold-down · BGP withdraw/NOTIFICATION · SNMP Trap · OpenFlow port status
- ⭐ **OpenFlow:** match / action / priority / counters, 3 layer ของ header, ตัวอย่าง firewall (port 22 → drop), router/switch/firewall/NAT, **packet-in → modify-state**, port status → ติดตั้งตารางใหม่

## ✅ Coverage Check
- [x] OSPF / RIP / EIGRP / BGP / SNMP ครบทั้ง 5 หน้าในโน้ต (นิยาม, ประวัติ, มาตรฐาน, หลักการ, ข้อดี, ข้อเสีย)
- [x] OpenFlow: SDN vs traditional, match+action, header fields, ตัวอย่าง, device abstraction, messages, 2 สถานการณ์
- [x] เมื่อเกิด error: หลักการ, ICMP, checksum, แต่ละ protocol, template ข้อเขียน
- [x] ตารางเทียบ + จุดสับสน
