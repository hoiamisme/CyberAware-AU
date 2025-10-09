# CyberAware LMS - Grafana Dashboard Configuration

## Dashboard Access

- URL: http://localhost:3002
- Username: admin
- Password: cyberaware2025
- Anonymous Access: Enabled (untuk viewer)

## Available Dashboards

### 1. CyberAware LMS - Education Dashboard

**URL:** http://localhost:3002/d/cyberaware-education
**Purpose:** Menampilkan metrics LMS dan aktivitas pendidikan
**Panels:**

- 👥 Total Users (lms_users_total)
- 📚 Total Courses (lms_courses_total)
- 🎓 Total Enrollments (lms_enrollments_total)
- ⚡ Response Time (lms_response_time_ms)
- 📊 LMS Growth Overview (time series)
- ⚡ System Performance (time series)
- 🏥 System Health (lms_system_health)
- ⚠️ System Errors (lms_errors_total)
- 🎯 Quiz Attempts (lms_quiz_attempts_total)

### 2. CyberAware LMS - System Dashboard

**URL:** http://localhost:3002/d/cyberaware-system
**Purpose:** Menampilkan metrics sistem operasional (CPU, Memory, Disk)
**Panels:**

- 🖥️ CPU Usage (node_cpu_seconds_total)
- 💾 Memory Usage (node*memory*\*)
- 💽 Disk Usage (node*filesystem*\*)
- 📊 Memory Usage Over Time (time series)
- 🖥️ CPU Usage Over Time (time series)
- 📊 System Information (total memory, disk space)

## Metrics Available

Berdasarkan test konektivitas, metrics berikut tersedia:

### LMS Custom Metrics:

- `lms_users_total` - Total jumlah user
- `lms_courses_total` - Total jumlah course
- `lms_enrollments_total` - Total enrollment
- `lms_enrollments_today` - Enrollment hari ini
- `lms_quiz_attempts_total` - Total quiz attempts
- `lms_response_time_ms` - Response time aplikasi
- `lms_system_health` - Status kesehatan sistem
- `lms_users_registered_today` - User baru hari ini
- `lms_errors_total` - Total errors

### System Metrics (Node Exporter):

- `node_cpu_seconds_total` - CPU usage
- `node_memory_*` - Memory metrics
- `node_filesystem_*` - Disk usage metrics
- Dan metrics sistem lainnya

## Data Sources

- **Prometheus**: http://prometheus:9090
- **Connection Status**: ✅ Connected and working
- **Data Refresh**: Every 30 seconds
- **Time Range**: Last 1 hour (configurable)

## Troubleshooting

### Jika Dashboard Menampilkan "No Data":

1. Pastikan aplikasi LMS berjalan di port 3001
2. Check metrics endpoint: http://localhost:3001/api/metrics
3. Verify Prometheus: http://localhost:9090
4. Check Grafana data source configuration

### Jika Grafana Tidak Bisa Diakses:

1. Check container status: `docker ps`
2. Restart Grafana: `docker-compose -f docker-compose.monitoring.yml restart grafana`
3. Check logs: `docker logs cyberaware-grafana`

### Dashboard Refresh Issues:

- Grafana otomatis refresh setiap 30 detik
- Manual refresh dengan tombol refresh di dashboard
- Data sources test di Settings > Data Sources

## Custom Dashboard Creation

Untuk membuat dashboard baru:

1. Akses Grafana UI
2. Klik "+" > Import
3. Gunakan metrics yang tersedia di daftar di atas
4. Save dashboard dengan UID yang unik

## Security Notes

- Admin password: `cyberaware2025`
- Anonymous access enabled untuk monitoring
- Data source internal (tidak exposed ke internet)
- Dashboard data refresh otomatis
