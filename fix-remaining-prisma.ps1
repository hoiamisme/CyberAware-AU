# Fix remaining Prisma files with old imports
$filesToFix = @(
    "frontend\src\pages\api\admin\ebooks\index.ts",
    "frontend\src\pages\api\admin\quizzes\[id].ts",
    "frontend\src\pages\api\admin\chapters\[id].ts",
    "frontend\src\pages\api\admin\courses\[id].ts",
    "frontend\src\pages\api\admin\infographics\[id].ts",
    "frontend\src\pages\api\admin\infographics\categories\[id].ts",
    "frontend\src\pages\api\courses\[id].ts",
    "frontend\src\pages\api\ebooks\[id]\download.ts",
    "frontend\src\pages\api\enrollments\[id]\progress.ts"
)

foreach ($file in $filesToFix) {
    $fullPath = Join-Path $PWD $file
    if (Test-Path $fullPath) {
        Write-Host "Processing $file"
        $content = Get-Content $fullPath -Encoding UTF8 | Out-String
        
        # Replace PrismaClient import with getPrismaClient
        $content = $content -replace 'import \{ PrismaClient \}.*', 'import { getPrismaClient } from ''../../../../lib/prisma'''
        $content = $content -replace 'import \{ PrismaClient \}.*', 'import { getPrismaClient } from ''../../../lib/prisma'''
        
        # Add getPrismaClient call at the start of functions that use prisma
        if ($content -match 'await prisma\.' -and $content -notmatch 'const prisma = await getPrismaClient') {
            # Find the first usage of await prisma and add getPrismaClient before it
            $content = $content -replace '(\s+)(const .* = await prisma\.)', '$1const prisma = await getPrismaClient();$1$2'
            $content = $content -replace '(\s+)(await prisma\.)', '$1const prisma = await getPrismaClient();$1await prisma.'
        }
        
        Set-Content $fullPath $content -Encoding UTF8
        Write-Host "Updated $file"
    } else {
        Write-Host "File not found: $file"
    }
}

Write-Host "All remaining files processed!"