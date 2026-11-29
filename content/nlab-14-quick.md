# Lab 14 · เช็กลิสต์ก่อนสอบ

> 📌 PT 16.4.6 · RTA G0/0 172.16.1.1 · SW1 VLAN1 172.16.1.2 (gw .1) · PCA 172.16.1.10 · /24 · domain **CCNA.com**

**RTA**
```text
hostname RTA
interface g0/0 → ip address 172.16.1.1 255.255.255.0 → no shutdown
service password-encryption
security passwords min-length 10
enable secret <pwd>
no ip domain-lookup
ip domain-name CCNA.com
username <user> secret <pwd>
crypto key generate rsa → 1024
login block-for 180 attempts 4 within 120
line vty 0 4 → transport input ssh → login local → exec-timeout 6
copy running-config startup-config
```
**SW1:** hostname SW1 · `interface vlan 1` → 172.16.1.2/24 → no shutdown · `ip default-gateway 172.16.1.1` · `interface range f0/2 - 24, g0/2` → shutdown · เหมือน RTA (encryption, secret, no lookup, domain, user) · `crypto key generate rsa general-keys modulus 1024` · `line vty 0 15` → transport input ssh, login local, exec-timeout 6

**ทดสอบ:** PCA `ssh -l <user> 172.16.1.1` → `RTA>` · `show ip ssh` = SSH Enabled version 1.99, 1024 bit

| จำ | |
|---|---|
| ลำดับเปิด SSH | hostname → domain → RSA key → user → VTY (ssh + login local) |
| SSH vs Telnet | SSH เข้ารหัส port 22 · Telnet plaintext port 23 |
| secret vs password | secret = hash |
| block-for 180 attempts 4 within 120 | ผิด 4 ครั้งใน 120 วิ → ห้าม 180 วิ |
| exec-timeout 6 | ตัด session ว่าง 6 นาที |
| VTY | router 0–4 · switch 0–15 |
