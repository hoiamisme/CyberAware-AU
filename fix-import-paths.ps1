# Script untuk fix import paths berdasarkan folder depth
Write-Host "🔧 Fixing import paths..." -ForegroundColor Yellow

# Files yang perlu path ../../../../lib/prisma (4 levels up)
$files4Level = @(
    "frontend\src\pages\api\admin\ebooks\index.ts",
    "frontend\src\pages\api\admin\courses\index.ts"
)

$fixedCount = 0

# Fix 4-level files
foreach ($file in $files4Level) {
    if (Test-Path $file) {
        Write-Host "Processing 4-level: $file" -ForegroundColor Cyan
        
        $content = Get-Content $file -Raw
        
        if ($content -match "from '\.\./\.\./\.\./lib/prisma'") {
            $content = $content -replace "from '\.\./\.\./\.\./lib/prisma'", "from '../../../../lib/prisma'"
            Set-Content -Path $file -Value $content -Encoding UTF8
            Write-Host "Fixed 4-level: $file" -ForegroundColor Green
            $fixedCount++
        } else {
            Write-Host "Already correct: $file" -ForegroundColor Gray
        }
    } else {
        Write-Host "Not found: $file" -ForegroundColor Red
    }
}

Write-Host "Fixed $fixedCount import paths!" -ForegroundColor Green