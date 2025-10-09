# 🔐 Grafana Login - Panduan Akses

## 🎯 Masalah Yang Telah Diperbaiki

- ✅ Grafana anonymous access dikonfigurasi
- ✅ Default admin credentials ditetapkan
- ✅ Custom configuration file dibuat
- ✅ Container restarted dengan config baru

## 📊 Cara Akses Grafana

### OPSI 1: Anonymous Access (Recommended)

```
URL: http://localhost:3002
```

- Langsung masuk tanpa perlu login
- Role: Admin (full access)
- Dashboard akan auto-load

### OPSI 2: Manual Login

```
URL: http://localhost:3002/login
Username: admin
Password: cyberaware2025
```

## 🔧 Konfigurasi Yang Telah Diterapkan

### Docker Compose Environment Variables:

```yaml
environment:
  - GF_SECURITY_ADMIN_USER=admin
  - GF_SECURITY_ADMIN_PASSWORD=cyberaware2025
  - GF_AUTH_ANONYMOUS_ENABLED=true
  - GF_AUTH_ANONYMOUS_ORG_ROLE=Admin
  - GF_SECURITY_ALLOW_EMBEDDING=true
```

### Custom Grafana.ini:

```ini
[auth.anonymous]
enabled = true
org_role = Admin

[security]
admin_user = admin
admin_password = cyberaware2025
```

## 🚨 Troubleshooting

### Jika Anonymous Access Tidak Bekerja:

1. **Manual Login**:

   - Akses: `http://localhost:3002/login`
   - Username: `admin`
   - Password: `cyberaware2025`

2. **Restart Container**:

   ```bash
   docker-compose -f docker-compose.monitoring.yml restart grafana
   ```

3. **Reset Grafana Data** (jika perlu):
   ```bash
   docker-compose -f docker-compose.monitoring.yml down
   docker volume rm monitoring_grafana_data
   docker-compose -f docker-compose.monitoring.yml up -d
   ```

### Jika Masih Tidak Bisa Login:

1. **Check Container Logs**:

   ```bash
   docker logs cyberaware-grafana
   ```

2. **Verify Configuration**:

   - Pastikan file `grafana.ini` ada di folder monitoring/grafana/
   - Check environment variables di docker-compose.yml

3. **Browser Issues**:
   - Clear browser cache
   - Try incognito/private mode
   - Try different browser

## 🎯 Links Yang Telah Diupdate

### MonitoringWidget Links:

- Header link: `http://localhost:3002/login` (dengan tooltip credentials)
- Footer Grafana: `http://localhost:3002/login` (dengan tooltip credentials)
- Footer Prometheus: `http://localhost:9090` (unchanged)

### Credentials Tooltips:

- Semua link Grafana sekarang menampilkan tooltip dengan credentials
- Format: "Admin login: admin / cyberaware2025"

## 🌟 Expected Behavior

### Skenario Ideal:

1. User klik "Full Dashboard" di MonitoringWidget
2. Browser buka tab baru ke `http://localhost:3002/login`
3. User login dengan `admin` / `cyberaware2025`
4. Dashboard CyberAware langsung terbuka
5. User bisa navigasi ke semua dashboard

### Fallback (jika anonymous tidak bekerja):

1. Manual login selalu tersedia
2. Credentials clearly documented dan di-tooltip
3. Link direct ke login page, bukan home page

---

**Status**: ✅ **FIXED - READY TO TEST**  
**Next**: Silakan test akses Grafana melalui MonitoringWidget
