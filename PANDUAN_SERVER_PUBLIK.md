# 🌐 PANDUAN SETUP SERVER PUBLIK CYBER SECURITY AWARENESS TNI AU LMS

## ✅ STATUS SAAT INI

- ✅ Aplikasi sudah di-build untuk production
- ✅ Server berjalan di port 3001 dan bind ke semua interface (0.0.0.0)
- ✅ Dapat diakses dari jaringan lokal

## 📋 LANGKAH-LANGKAH SETUP AKSES PUBLIK

### 1. 🔧 KONFIGURASI FIREWALL WINDOWS

Buka Command Prompt sebagai Administrator dan jalankan:

```cmd
# Tambah rule inbound untuk port 3001
netsh advfirewall firewall add rule name="LMS TNI AU Port 3001" dir=in action=allow protocol=TCP localport=3001

# Verifikasi rule sudah ditambahkan
netsh advfirewall firewall show rule name="LMS TNI AU Port 3001"
```

### 2. 🌐 SETUP PORT FORWARDING DI ROUTER

**Cara 1: Via Web Interface Router**

1. Buka browser → masuk ke IP router (biasanya 192.168.1.1 atau 192.168.0.1)
2. Login dengan username/password admin
3. Cari menu "Port Forwarding" atau "Virtual Server"
4. Tambah rule baru:
   - **Service Name**: LMS TNI AU
   - **External Port**: 3001
   - **Internal IP**: 192.168.101.160 (IP laptop Anda)
   - **Internal Port**: 3001
   - **Protocol**: TCP
5. Save dan restart router

**Cara 2: Via UPnP (jika router mendukung)**
Router modern biasanya auto-forward port jika UPnP enabled.

### 3. 🔍 CEK IP PUBLIK

Cara cek IP publik ISP:

```cmd
# Via browser
https://whatismyipaddress.com/

# Via PowerShell
curl -s https://ipinfo.io/ip
```

### 4. 🚀 TEST AKSES DARI LUAR

Setelah setup port forwarding:

- **Lokal**: http://localhost:3001
- **Jaringan Lokal**: http://192.168.101.160:3001
- **Internet**: http://[IP-PUBLIK-ANDA]:3001

### 5. 🛡️ KEAMANAN TAMBAHAN

**A. Gunakan HTTPS (Opsional tapi Disarankan)**

```bash
# Install mkcert untuk SSL lokal
npm install -g mkcert
mkcert create-ca
mkcert create-cert localhost 192.168.101.160 [IP-PUBLIK-ANDA]
```

**B. Setup Domain (Opsional)**

- Daftar domain gratis di No-IP, DynDNS, atau Duck DNS
- Point domain ke IP publik Anda
- Akses via: http://cybertni.ddns.net:3001

### 6. 🔄 KEEP SERVER RUNNING 24/7

**A. Matikan Sleep Mode Windows:**

```cmd
# Matikan sleep mode
powercfg -change -standby-timeout-ac 0
powercfg -change -hibernate-timeout-ac 0
powercfg -change -monitor-timeout-ac 30
```

**B. Auto-Start dengan Windows:**

1. Buat shortcut ke `start-server.bat`
2. Copy ke folder: `C:\Users\azzam\AppData\Roaming\Microsoft\Windows\Start Menu\Programs\Startup`

**C. Gunakan PM2 (Process Manager):**

```bash
npm install -g pm2
pm2 start "npm start" --name "lms-tni-au" --cwd "C:\Users\azzam\CyberAwareAU\frontend"
pm2 startup
pm2 save
```

### 7. 🌐 ALTERNATIF: TUNNELING SERVICE

**Untuk Testing Cepat (Tanpa Setup Router):**

**A. Ngrok (Gratis dengan batasan)**

```bash
# Install ngrok
npm install -g ngrok

# Buat tunnel ke port 3001
ngrok http 3001

# Dapat URL seperti: https://abc123.ngrok.io
```

**B. Cloudflare Tunnel (Gratis, Unlimited)**

```bash
# Install cloudflared
# Download dari: https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/install-and-setup/installation/

# Setup tunnel
cloudflared tunnel create lms-tni-au
cloudflared tunnel route dns lms-tni-au lms-tni-au.yourdomain.com
cloudflared tunnel run --url localhost:3001 lms-tni-au
```

### 8. 🔧 MONITORING & MAINTENANCE

**A. Monitoring Server:**

```bash
# Cek status
pm2 status

# Lihat logs
pm2 logs lms-tni-au

# Restart jika error
pm2 restart lms-tni-au
```

**B. Update Database (jika diperlukan):**

```bash
cd C:\Users\azzam\CyberAwareAU\frontend
npm run prisma:generate
npm run prisma:deploy
```

## 🎯 AKSES UNTUK USER

Setelah setup selesai, user dapat mengakses LMS via:

### Login Demo:

- **Admin**: admin@tni.au.mil.id / admin123
- **User**: demo@tni.au.mil.id / demo123

### URL Akses:

- **Local**: http://localhost:3001
- **Jaringan TNI**: http://192.168.101.160:3001
- **Internet**: http://[IP-PUBLIK]:3001
- **Domain** (jika ada): http://cybertni.ddns.net:3001

## ⚠️ CATATAN PENTING

1. **Bandwidth**: Pastikan koneksi internet stabil untuk multiple user
2. **Backup**: Backup database dev.db secara berkala
3. **Updates**: Update dependencies secara berkala untuk keamanan
4. **Logs**: Monitor logs untuk error atau serangan
5. **Firewall**: Hanya buka port yang diperlukan

## 🆘 TROUBLESHOOTING

**Masalah Umum:**

- Port 3001 tidak bisa diakses → Cek firewall Windows
- Lambat dari luar → Cek bandwidth upload ISP
- Database error → Restart server dengan pm2 restart
- Memory habis → Tambah RAM atau optimasi aplikasi

## 📞 BANTUAN TEKNIS

Jika ada masalah, dapat menghubungi admin sistem atau cek log di:
`C:\Users\azzam\CyberAwareAU\frontend\.next\server\`
