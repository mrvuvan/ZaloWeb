# CapNhat-ZaloWeb.ps1 - Launcher tu cap nhat ZaloWeb
# Kenh chinh: desktop/update.json tren GitHub repo mrvuvan/ZaloWeb
# (tai app.asar dang base64, kiem SHA-256, thay resources/app.asar, mo lai app).
# Khong phu thuoc GitHub Release. Du lieu phien/profile/chien dich o AppData, khong bi ghi de.
$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$appDir = Join-Path $root 'win-unpacked'
$exe = Join-Path $appDir 'ZaloWeb.exe'
$asar = Join-Path $appDir 'resources\app.asar'
$versionFile = Join-Path $root 'version.txt'
$logFile = Join-Path $root 'CapNhat.log'
$repo = 'mrvuvan/ZaloWeb'
$updateJsonUrl = "https://raw.githubusercontent.com/$repo/main/desktop/update.json"

function Log($msg) {
    $line = "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] $msg"
    Write-Host $line
    Add-Content -Path $logFile -Value $line -Encoding UTF8
}
function Start-App {
    if (Test-Path $exe) { Log 'Dang mo ZaloWeb...'; Start-Process $exe }
    else { Log "Khong thay $exe - hay giai nen lai goi ZaloWeb-PC." }
}
function Compare-Version($a, $b) {
    $pa = @($a -split '\.' | ForEach-Object { [int]$_ })
    $pb = @($b -split '\.' | ForEach-Object { [int]$_ })
    for ($i = 0; $i -lt 3; $i++) {
        $x = if ($i -lt $pa.Count) { $pa[$i] } else { 0 }
        $y = if ($i -lt $pb.Count) { $pb[$i] } else { 0 }
        if ($x -gt $y) { return 1 }
        if ($x -lt $y) { return -1 }
    }
    return 0
}

try {
    $current = '0.0.0'
    if (Test-Path $versionFile) { $current = (Get-Content $versionFile -Raw).Trim() }
    Log "Ban hien tai: $current. Dang kiem tra ban moi..."
    $manifest = Invoke-RestMethod -Uri ($updateJsonUrl + '?t=' + [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()) -Headers @{ 'User-Agent' = 'ZaloWeb-Updater'; 'Cache-Control' = 'no-cache' }
    $latest = ([string]$manifest.version).TrimStart('v')
    Log "Ban moi nhat tren GitHub: $latest"
    if ((Compare-Version $latest $current) -le 0) {
        Log 'Da la ban moi nhat, khong can cap nhat.'
        Start-App; exit 0
    }
    $tmp = Join-Path $env:TEMP ('zaloweb-update-' + [guid]::NewGuid().ToString('N'))
    New-Item -ItemType Directory -Path $tmp | Out-Null
    $b64Path = Join-Path $tmp 'app.asar.b64.txt'
    Log "Dang tai ban $latest..."
    Invoke-WebRequest -Uri $manifest.appAsarB64Url -OutFile $b64Path -Headers @{ 'User-Agent' = 'ZaloWeb-Updater' }
    $bytes = [Convert]::FromBase64String(((Get-Content $b64Path -Raw) -replace '\s', ''))
    $newAsar = Join-Path $tmp 'app.asar'
    [IO.File]::WriteAllBytes($newAsar, $bytes)
    $actual = (Get-FileHash -Path $newAsar -Algorithm SHA256).Hash.ToLower()
    $expected = ([string]$manifest.appAsarSha256).Trim().ToLower()
    if ($actual -ne $expected) {
        Log 'LOI: SHA-256 khong khop, huy cap nhat de an toan.'
        Start-App; exit 1
    }
    Log 'SHA-256 khop. Dang dong app va thay ban moi...'
    Get-Process ZaloWeb -ErrorAction SilentlyContinue | Stop-Process -Force
    Start-Sleep -Seconds 1
    if (Test-Path $asar) { Copy-Item $asar ($asar + '.bak') -Force }
    Copy-Item $newAsar $asar -Force
    Set-Content -Path $versionFile -Value $latest -Encoding ASCII
    # Cap nhat ca file launcher o goc neu manifest co
    foreach ($f in 'CapNhat-ZaloWeb.bat','CapNhat-ZaloWeb.ps1') {
        try {
            $url = "https://raw.githubusercontent.com/$repo/main/desktop/update-launcher/$f"
            Invoke-WebRequest -Uri $url -OutFile (Join-Path $tmp $f) -Headers @{ 'User-Agent' = 'ZaloWeb-Updater' }
            Copy-Item (Join-Path $tmp $f) (Join-Path $root $f) -Force
        } catch { Log "Bo qua cap nhat $f : $($_.Exception.Message)" }
    }
    Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue
    Log "Da cap nhat len ban $latest. Du lieu phien/chien dich duoc giu nguyen."
    Start-App
} catch {
    Log "Chua cap nhat duoc: $($_.Exception.Message)"
    Log 'Giu nguyen ban hien tai va mo app. Xem CapNhat.log de biet chi tiet.'
    Start-App
}
