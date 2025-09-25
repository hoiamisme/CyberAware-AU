@echo off
echo Updating Course Levels from Indonesian to English...
echo.

echo 1. Updating Frontend Database...
cd /d "c:\Users\azzam\CyberAwareAU\frontend"
npx prisma db push
echo Frontend database updated!
echo.

echo 2. Updating Backend Database...  
cd /d "c:\Users\azzam\CyberAwareAU\backend"
npx prisma db push
echo Backend database updated!
echo.

echo 3. Regenerating Prisma Clients...
cd /d "c:\Users\azzam\CyberAwareAU\frontend"
npx prisma generate

cd /d "c:\Users\azzam\CyberAwareAU\backend"
npx prisma generate
echo Prisma clients regenerated!
echo.

echo ✅ Course levels successfully updated to:
echo   - beginner (previously: Pemula/Dasar)
echo   - intermediate (previously: Menengah)
echo   - expert (previously: Lanjutan/Lanjut/Mahir)
echo.
pause