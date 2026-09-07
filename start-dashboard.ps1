param([switch]$NoBrowser)
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Node.js 22.13 or newer is required. Install Node.js, then run this launcher again.' }
if (-not (Test-Path -LiteralPath 'node_modules/vite/bin/vite.js') -or -not (Test-Path -LiteralPath 'node_modules/react/package.json')) {
    Write-Host 'Installing dashboard dependencies...'
    & npm.cmd install
    if ($LASTEXITCODE -ne 0) { throw 'Dependency installation failed.' }
}
if ($NoBrowser) { & node scripts/launch.mjs --no-open } else { & node scripts/launch.mjs }
exit $LASTEXITCODE
