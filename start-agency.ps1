$ErrorActionPreference = 'SilentlyContinue'
Set-Location "c:\Projects\digital agency"

# Copy generated cinematic images into apps/web/public/images if present
$imgDir = "c:\Projects\digital agency\apps\web\public\images"
if (-not (Test-Path $imgDir)) { New-Item -ItemType Directory -Path $imgDir -Force | Out-Null }
$artifactDir = "C:\Users\pc\.gemini\antigravity\brain\ca1dfd06-1e65-4709-be9d-b7feda0169cf"
$imgMap = @{
  "launch_2027_hero_1798511211369.jpg"     = "launch-2027-hero.jpg"
  "social_media_studio_1798511206096.jpg"  = "social-media-studio.jpg"
  "web_mobile_studio_1798511207263.jpg"    = "web-mobile-studio.jpg"
  "customer_success_real_1798511210823.jpg" = "customer-success-real.jpg"
}
foreach ($kv in $imgMap.GetEnumerator()) {
  $src = Join-Path $artifactDir $kv.Key
  $dst = Join-Path $imgDir $kv.Value
  if ((Test-Path $src) -and (-not (Test-Path $dst))) {
    Copy-Item $src $dst -Force
  }
}
$logoSrc = Join-Path $artifactDir ".user_uploaded\media_1798514703069_d173ff8f.png"
$logoDst = Join-Path $imgDir "nexora-logo.png"
if (Test-Path $logoSrc) {
  Copy-Item $logoSrc $logoDst -Force
}
$symSrc = Join-Path $artifactDir "corporate_n_emblem_3d_1798515334481.jpg"
$symDst = Join-Path $imgDir "nexora-symbol.jpg"
if (Test-Path $symSrc) {
  Copy-Item $symSrc $symDst -Force
}
$founderSrc = Join-Path $artifactDir ".user_uploaded\media_1798712997394_81e9ac4c.jpg"
$founderDst = Join-Path $imgDir "founder-vikash-kumar.jpg"
if (Test-Path $founderSrc) {
  Copy-Item $founderSrc $founderDst -Force
}

# Clear npm workspace env vars so Next.js does not hit ENOWORKSPACES during SWC check
Remove-Item Env:npm_config_workspace -ErrorAction SilentlyContinue
Remove-Item Env:npm_config_workspaces -ErrorAction SilentlyContinue
$env:NEXT_TELEMETRY_DISABLED = "1"

# Ensure native @next/swc binary is installed after lockfile patch
if (-not (Test-Path "node_modules\@next\swc-win32-x64-msvc")) {
  Write-Host "Installing patched @next/swc dependencies (one-time)..." -ForegroundColor Yellow
  npm install --no-audit --no-fund
}

Write-Host "Freeing ports 8900 and 4000 if occupied..." -ForegroundColor Cyan
Get-NetTCPConnection -LocalPort 8900,4000 | ForEach-Object {
  Stop-Process -Id $_.OwningProcess -Force
}

Write-Host "Starting Global Agency OS (API :4000 + Web :8900)..." -ForegroundColor Green
npx concurrently "npx --prefix services/api tsx watch services/api/src/index.ts" "npx --prefix apps/web next dev apps/web -p 8900"
