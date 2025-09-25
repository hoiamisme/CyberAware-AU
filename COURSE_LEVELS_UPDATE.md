# Course Level Standardization

## Overview

Level kursus telah distandarisasi dari bahasa Indonesia ke bahasa Inggris untuk konsistensi tampilan di seluruh platform.

## Perubahan Level

| Level Lama (Indonesian)                   | Level Baru (English) | Icon | Warna           |
| ----------------------------------------- | -------------------- | ---- | --------------- |
| Pemula, Dasar, Basic                      | `beginner`           | 🌱   | Hijau (green)   |
| Menengah, Intermediate                    | `intermediate`       | 📈   | Kuning (yellow) |
| Lanjutan, Lanjut, Advanced, Mahir, Expert | `expert`             | 🚀   | Merah (red)     |

## File yang Diperbarui

### Backend

- `backend/prisma/schema.prisma` - Default value updated
- `backend/prisma/seed.ts` - Sample data updated
- `backend/prisma/migrations/20250924000001_update_course_levels/migration.sql`

### Frontend

- `frontend/prisma/schema.prisma` - Default value updated
- `frontend/prisma/seed.ts` - Sample data updated
- `frontend/prisma/migrations/20250924000001_update_course_levels/migration.sql`
- `frontend/src/utils/courseUtils.ts` - New utility functions
- `frontend/src/pages/admin/courses/create.tsx` - Level options updated
- `frontend/src/pages/admin/courses/edit/[id].tsx` - Level options updated
- `frontend/src/pages/admin/courses.tsx` - **Level display updated in course management page**
- `frontend/src/pages/admin/dashboard/courses.tsx` - **Level display and mock data updated**
- `frontend/src/pages/my-courses.tsx` - Level display updated
- `frontend/src/pages/learning-progress.tsx` - Level display updated
- `frontend/src/pages/dashboard/index.tsx` - Level display updated
- `frontend/src/pages/dashboard/courses.tsx` - Level display updated
- `frontend/src/pages/courses/[courseId]/overview.tsx` - Level display updated
- `frontend/src/pages/user-dashboard/profile.tsx` - Level display updated

## Utilities Baru

### courseUtils.ts

Utility functions baru untuk mengelola level kursus:

- `getLevelConfig(level)` - Mendapatkan konfigurasi level
- `getLevelBadge(level)` - Mendapatkan class CSS untuk badge level
- `getLevelLabel(level)` - Mendapatkan label dengan icon untuk level

## Migration

Database migration otomatis akan mengubah level existing:

- `Pemula`, `Dasar`, `Basic` → `beginner`
- `Menengah`, `Intermediate` → `intermediate`
- `Lanjutan`, `Lanjut`, `Advanced`, `Mahir`, `Expert` → `expert`

## Cara Menjalankan Update

1. Jalankan script: `update-levels.bat`
2. Atau manual:

   ```bash
   # Frontend
   cd frontend
   npx prisma db push
   npx prisma generate

   # Backend
   cd ../backend
   npx prisma db push
   npx prisma generate
   ```

## Tampilan Level

Setiap level sekarang ditampilkan dengan:

- **Beginner**: 🌱 Beginner (hijau) - Untuk pemula
- **Intermediate**: 📈 Intermediate (kuning) - Untuk yang sudah memiliki pengetahuan dasar
- **Expert**: 🚀 Expert (merah) - Untuk ahli yang ingin memperdalam keahlian

## Backward Compatibility

Sistem masih dapat mengenali level lama dan otomatis mengkonversinya ke format baru melalui utility functions.
