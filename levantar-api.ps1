# Levanta la API de plantas visible desde tu celular y deja el .env de la app apuntando a ella.
# Uso (desde PlantasMobile):  .\levantar-api.ps1
# Si tu IP cambia (router, otro Wi-Fi), vuelve a correrlo: la detecta de nuevo.

$ErrorActionPreference = 'Stop'

# IP de la tarjeta de red que sale a internet (ignora Docker/Hyper-V/WSL).
$ruta = Get-NetRoute -DestinationPrefix '0.0.0.0/0' | Sort-Object RouteMetric | Select-Object -First 1
$ip = (Get-NetIPAddress -AddressFamily IPv4 -InterfaceIndex $ruta.InterfaceIndex | Select-Object -First 1).IPAddress
if (-not $ip) { throw 'No encontre tu IP. Estas conectado a la red?' }

$puerto = 8000
$url = "http://${ip}:$puerto"
# Cambia solo la URL: el resto del .env (el numero de WhatsApp) se conserva.
$envFile = "$PSScriptRoot\.env"
$otras = @(if (Test-Path $envFile) { Get-Content $envFile | Where-Object { $_ -notmatch '^EXPO_PUBLIC_API_URL=' } })
Set-Content -Path $envFile -Value (@("EXPO_PUBLIC_API_URL=$url") + $otras) -Encoding ascii
Write-Host "IP: $ip"
Write-Host "App (.env) -> $url"
Write-Host "Prueba en el navegador del celular: $url/api/plants/"
Write-Host 'Si cambio la IP, reinicia "npm start" para que la app la lea.'

$back = Join-Path $PSScriptRoot '..\CatalogoPlantas\backend'
$env:DJANGO_ALLOWED_HOSTS = "localhost,127.0.0.1,$ip"
& "$back\.venv\Scripts\python.exe" "$back\manage.py" migrate
if ($LASTEXITCODE -ne 0) { throw 'Fallaron las migraciones' }
& "$back\.venv\Scripts\python.exe" "$back\manage.py" runserver "0.0.0.0:$puerto"
