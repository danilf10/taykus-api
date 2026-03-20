$tempDir = "C:\Users\Enrico\Desktop\taykus-temp"
$zipPath = "C:\Users\Enrico\Desktop\taykus-api.zip"
$sourceDir = "C:\Users\Enrico\Desktop\proyectos-claude\taykus-api"

# Limpiar
if (Test-Path $tempDir) { Remove-Item -Recurse -Force $tempDir }
if (Test-Path $zipPath) { Remove-Item -Force $zipPath }

# Crear carpeta temporal
New-Item -ItemType Directory -Path $tempDir | Out-Null

# Copiar archivos
Copy-Item "$sourceDir\server.js" $tempDir
Copy-Item "$sourceDir\package.json" $tempDir
Copy-Item "$sourceDir\package-lock.json" $tempDir
Copy-Item "$sourceDir\Dockerfile" $tempDir
Copy-Item "$sourceDir\.dockerignore" $tempDir
Copy-Item -Recurse "$sourceDir\routes" "$tempDir\routes"
Copy-Item -Recurse "$sourceDir\services" "$tempDir\services"

# Crear ZIP
Compress-Archive -Path "$tempDir\*" -DestinationPath $zipPath -Force

# Limpiar temporal
Remove-Item -Recurse -Force $tempDir

Write-Host "ZIP creado en: $zipPath"
