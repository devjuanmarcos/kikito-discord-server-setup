$ErrorActionPreference = "Stop"
$OutputEncoding = [Console]::OutputEncoding = [Text.UTF8Encoding]::new()

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$out = Join-Path $root "roles-bot.log"
$err = Join-Path $root "roles-bot.err.log"

$existing = Get-CimInstance Win32_Process -Filter "name = 'node.exe'" |
  Where-Object { $_.CommandLine -like "*roles-bot.mjs*" }

if ($existing) {
  "roles-bot já está rodando. PID(s): $($existing.ProcessId -join ', ')"
  exit 0
}

Start-Process -FilePath "node" `
  -ArgumentList "src/roles-bot.mjs" `
  -WorkingDirectory $root `
  -WindowStyle Hidden `
  -RedirectStandardOutput $out `
  -RedirectStandardError $err

"roles-bot iniciado."
