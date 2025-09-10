# 🔍 PANDUAN MONITORING AKSES LMS TNI AU

## 📊 CARA MENGETAHUI SIAPA YANG BISA AKSES LMS

### 1. 🌐 AKSES VIA WEB ADMIN PANEL

**Login sebagai Admin:**

- URL: http://localhost:3001/login
- Email: admin@tni.au.mil.id
- Password: admin123

**Masuk ke Monitoring:**

- Klik menu "⚙️ Admin" di header
- Pilih "🔍 Monitoring Akses"
- Atau langsung ke: http://localhost:3001/admin/monitoring

**Informasi yang Tersedia:**

- ✅ Status server real-time
- 📊 Ringkasan request (total, IP unik, akses 1 jam terakhir)
- 🌐 Daftar IP yang bisa akses
- 🔗 Log akses real-time
- 📍 Klasifikasi akses (Local/Internal/External)

### 2. 🛠️ AKSES VIA COMMAND LINE

**Jalankan Script Monitor:**

```cmd
monitor-access.bat
```

**Menu yang Tersedia:**

- [1] Cek Status Server - Apakah server running
- [2] Monitor Real-time Connections - Siapa yang sedang akses
- [3] Test Network Access - Tes dari berbagai IP
- [4] Lihat IP yang Bisa Akses - Daftar lengkap akses
- [5] Cek Port Forwarding - Status akses internet
- [6] Exit

### 3. 🔍 MANUAL CHECKING

**Cek Status Server:**

```cmd
netstat -ano | findstr ":3001"
```

**Cek Koneksi Aktif:**

```cmd
netstat -an | findstr ":3001" | findstr "ESTABLISHED"
```

**Test Akses dari IP Berbeda:**

```cmd
curl http://192.168.101.160:3001
curl http://192.168.193.1:3001
curl http://192.168.85.1:3001
```

## 🎯 SIAPA SAJA YANG BISA AKSES

### ✅ YANG BISA AKSES SAAT INI:

**1. Akses Lokal (dari laptop server)**

- http://localhost:3001
- http://127.0.0.1:3001
- Status: ✅ AKTIF

**2. Akses dari Jaringan Lokal/LAN**

- http://192.168.101.160:3001 (IP Utama)
- http://192.168.193.1:3001 (Virtual Interface)
- http://192.168.85.1:3001 (Virtual Interface)
- Status: ✅ AKTIF (jika PC/device dalam 1 router)

**3. Perangkat yang Bisa Akses:**

- PC/Laptop di jaringan TNI AU yang sama
- Smartphone yang terhubung WiFi yang sama
- Tablet dalam jaringan LAN
- Perangkat dengan IP 192.168.x.x

### ❌ YANG TIDAK BISA AKSES:

**1. Internet Publik**

- Status: ❌ BELUM AKTIF
- Butuh: Port forwarding di router

**2. Jaringan WiFi Lain**

- Status: ❌ TIDAK BISA
- Alasan: Beda network segment

**3. Mobile Data/4G/5G**

- Status: ❌ TIDAK BISA
- Alasan: Di luar jaringan lokal

**4. VPN External**

- Status: ❌ TIDAK BISA
- Kecuali: VPN dikonfigurasi ke jaringan TNI AU

## 🛡️ MONITORING KEAMANAN

### 📊 Indikator Normal:

- **Request per jam**: 10-100 (tergantung jumlah user)
- **IP Unik**: 5-20 (sesuai jumlah device TNI AU)
- **Jenis Akses**: Mayoritas "Internal" (192.168.x.x)
- **Browser**: Chrome, Firefox, Edge, Safari

### ⚠️ Indikator Mencurigakan:

- **Request berlebihan**: >500 per jam dari 1 IP
- **IP External**: IP selain 192.168.x.x atau 10.x.x.x
- **User Agent Aneh**: Bot, crawler, script otomatis
- **Akses halaman admin**: Tanpa login proper

### 🚨 Tindakan Jika Ada Akses Mencurigakan:

1. Catat IP dan waktu akses
2. Periksa log detail di halaman monitoring
3. Blok IP di firewall Windows jika perlu
4. Ganti password admin
5. Review konfigurasi port forwarding

## 🔧 SETUP AKSES TAMBAHAN

### 🌐 Untuk Akses Internet (Opsional):

**1. Port Forwarding di Router:**

- Login ke router: http://192.168.1.1 (atau IP gateway)
- Menu: Port Forwarding/Virtual Server
- External Port: 3001
- Internal IP: 192.168.101.160
- Internal Port: 3001
- Protocol: TCP

**2. Firewall Windows:**

```cmd
netsh advfirewall firewall add rule name="LMS TNI AU Port 3001" dir=in action=allow protocol=TCP localport=3001
```

**3. Cek IP Publik:**

```cmd
curl https://ipinfo.io/ip
```

**4. Test Akses External:**

- URL: http://[IP-PUBLIK]:3001

### 🔒 Untuk Akses VPN:

- Setup VPN server yang mengarah ke 192.168.101.160:3001
- Konfigurasi routing untuk subnet 192.168.x.x
- Test koneksi dari client VPN

## 📞 TROUBLESHOOTING

### Masalah: "Server tidak bisa diakses dari device lain"

**Solusi:**

1. Pastikan server running: `npm start`
2. Cek firewall: Tambah rule port 3001
3. Cek IP: Gunakan IP yang benar (192.168.101.160)
4. Test ping: `ping 192.168.101.160`

### Masalah: "Log monitoring kosong"

**Solusi:**

1. Refresh halaman monitoring
2. Lakukan akses dari device lain
3. Cek API: http://localhost:3001/api/admin/access-logs

### Masalah: "Akses lambat dari device lain"

**Solusi:**

1. Cek bandwidth WiFi
2. Restart router jika perlu
3. Gunakan kabel LAN untuk koneksi stabil
4. Tutup aplikasi yang menggunakan bandwidth tinggi

## 📋 CHECKLIST KEAMANAN HARIAN

- [ ] Cek status server (harus running)
- [ ] Review log akses (cari yang mencurigakan)
- [ ] Periksa jumlah IP unik (sesuai ekspektasi)
- [ ] Monitor resource usage (CPU, RAM)
- [ ] Backup database jika diperlukan
- [ ] Update password berkala
- [ ] Cek koneksi internet (jika ada port forwarding)

Dengan sistem monitoring ini, Anda bisa memantau siapa saja yang mengakses LMS TNI AU secara real-time dan memastikan keamanan sistem.
