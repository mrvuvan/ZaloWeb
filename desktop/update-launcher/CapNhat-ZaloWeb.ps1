# CapNhat-ZaloWeb.ps1 - Launcher tu cap nhat ZaloWeb tu GitHub Releases
# Bam CapNhat-ZaloWeb.bat: kiem tra ban moi, tai ZIP + SHA-256, kiem tra, giai nen chep de, mo lai app.
# Du lieu phien/profile/chien dich nam ngoai thu muc app (AppData) nen khong bi ghi de.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$appDir = Join-Path $root 'win-unpacked'
$exe = Join-Path $appDir 'ZaloWeb.exe'
$repo = 'mrvuvan/ZaloWeb'

function Start-App {
    if (Test-Path $exe) { Write-Host 'Dang mo ZaloWeb...'; Start-Process $exe }
    else { Write-Host "Khong thay $exe - hay giai nen lai goi ZaloWeb-PC." }
}

try {
    Write-Host 'Dang kiem tra ban moi tren GitHub Releases...'
    $release = Invoke-RestMethod -Uri "https://api.github.com/repos/$repo/releases/latest" -Headers @{ 'User-Agent' = 'ZaloWeb-Updater' }
    $zipAsset = $release.assets | Where-Object { $_.name -eq 'ZaloWeb-Desktop-Windows.zip' } | Select-Object -First 1
    $shaAsset = $release.assets | Where-Object { $_.name -eq 'ZaloWeb-Desktop-Windows.zip.sha256' } | Select-Object -First 1
    if (-not $zipAsset -or -not $shaAsset) {
        Write-Host "Ban phat hanh $($release.tag_name) chua co file cap nhat. Giu nguyen ban hien tai."
        Start-App; exit 0
    }
    $tmp = Join-Path $env:TEMP ('zaloweb-update-' + [guid]::NewGuid().ToString('N'))
    New-Item -ItemType Directory -Path $tmp | Out-Null
    $zipPath = Join-Path $tmp 'ZaloWeb-Desktop-Windows.zip'
    Write-Host "Dang tai ban $($release.tag_name)..."
    Invoke-WebRequest -Uri $zipAsset.browser_download_url -OutFile $zipPath -Headers @{ 'User-Agent' = 'ZaloWeb-Updater' }
    $shaText = (Invoke-WebRequest -Uri $shaAsset.browser_download_url -Headers @{ 'User-Agent' = 'ZaloWeb-Updater' }).Content
    $expected = ($shaText -split '\s+')[0].Trim().ToLower()
    $actual = (Get-FileHash -Path $zipPath -Algorithm SHA256).Hash.ToLower()
    if ($actual -ne $expected) {
        Write-Host 'LOI: SHA-256 khong khop, huy cap nhat de an toan.'
        Start-App; exit 1
    }
    Write-Host 'SHA-256 khop. Dang giai nen va chep de...'
    $stage = Join-Path $tmp 'stage'
    Expand-Archive -Path $zipPath -DestinationPath $stage -Force
    $srcApp = Join-Path $stage 'win-unpacked'
    if (-not (Test-Path $srcApp)) { $srcApp = $stage }
    Get-Process ZaloWeb -ErrorAction SilentlyContinue | Stop-Process -Force
    Start-Sleep -Seconds 1
    Copy-Item -Path (Join-Path $srcApp '*') -Destination $appDir -Recurse -Force
    # Cap nhat ca file launcher o goc neu ban moi co
    foreach ($f in 'CapNhat-ZaloWeb.bat','CapNhat-ZaloWeb.ps1') {
        $nf = Join-Path $stage $f
        if (Test-Path $nf) { Copy-Item $nf (Join-Path $root $f) -Force }
    }
    Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host "Da cap nhat len ban $($release.tag_name). Du lieu phien/chien dich duoc giu nguyen."
    Start-App
} catch {
    Write-Host "Chua cap nhat duoc: $($_.Exception.Message)"
    Write-Host 'Giu nguyen ban hien tai va mo app.'
    Start-App
}
