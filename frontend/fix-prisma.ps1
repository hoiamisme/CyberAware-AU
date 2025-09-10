# Script untuk fix Prisma imports dan disconnect calls
$files = @(
    "src\pages\api\user\upload-photo.ts",
    "src\pages\api\user\update-profile.ts", 
    "src\pages\api\user\profile.ts",
    "src\pages\api\user\change-password.ts",
    "src\pages\api\test\database.ts",
    "src\pages\api\simple\profile.ts",
    "src\pages\api\profile\users.ts",
    "src\pages\api\profile\simple-update.ts",
    "src\pages\api\ebooks\index.ts",
    "src\pages\api\admin\ebooks\index.ts",
    "src\pages\api\admin\courses\[id].ts",
    "src\pages\api\admin\courses\index.ts"
)

foreach ($file in $files) {
    if (Test-Path $file) {
        Write-Host "Fixing $file"
        
        # Read content
        $content = Get-Content $file -Raw
        
        # Replace PrismaClient import with singleton
        $content = $content -replace "import \{ PrismaClient \} from '@prisma/client'`r?`nconst prisma = new PrismaClient\(\)", "import { prisma } from '../../../lib/prisma'"
        $content = $content -replace "import \{ PrismaClient \} from '@prisma/client'`r?`n`r?`nconst prisma = new PrismaClient\(\)", "import { prisma } from '../../../lib/prisma'"
        $content = $content -replace "const prisma = new PrismaClient\(\);?", ""
        
        # Remove $disconnect calls
        $content = $content -replace "  } finally \{`r?`n    .*await prisma\.\$disconnect\(\).*`r?`n  \}", "  }"
        $content = $content -replace "    await prisma\.\$disconnect\(\).*`r?`n", ""
        
        # Write back
        Set-Content $file -Value $content -NoNewline
        Write-Host "✓ Fixed $file"
    }
}

Write-Host "All files fixed!"
