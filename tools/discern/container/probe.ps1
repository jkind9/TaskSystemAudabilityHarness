# The PowerShell part of the container check. $settings holds what container-check.cjs wrote. Prints JSON.
$ErrorActionPreference = 'Stop'
function Try-Step([scriptblock]$do) { try { & $do | Out-Null; 'ok' } catch { $_.Exception.GetType().Name + ' ' + $_.Exception.Message } }
function Assert-Gone($path) { if (Test-Path $path) { throw "$path is still there" } }
function New-Tree($name) { New-Item -ItemType Directory "$name\deep\er" | Out-Null; Set-Content "$name\deep\er\x.txt" x }

$work = [ordered]@{
    'remove a file' = Try-Step { Set-Content a.txt x; Remove-Item a.txt; Assert-Gone a.txt }
    'remove a full path' = Try-Step { Set-Content a.txt x; Remove-Item -LiteralPath (Join-Path $PWD a.txt); Assert-Gone a.txt }
    'remove from a list' = Try-Step { 1..3 | ForEach-Object { Set-Content "$_.tmp" x }; Get-ChildItem *.tmp | rm; Assert-Gone *.tmp }
    'remove read-only' = Try-Step { Set-Content a.txt x; (Get-Item a.txt).IsReadOnly = $true; Remove-Item a.txt -Force; Assert-Gone a.txt }
    'remove a tree' = Try-Step { New-Tree t; Remove-Item t -Recurse; Assert-Gone t }
    'rename' = Try-Step { Set-Content a.txt x; Rename-Item a.txt b.txt; Get-Content b.txt }
    'move' = Try-Step { New-Tree t; Move-Item b.txt t\deep\c.txt; Get-Content t\deep\c.txt; Remove-Item t -Recurse -Force }
    'stop when the caller says so' = Try-Step { function f { $ErrorActionPreference = 'Stop'; Remove-Item no.txt; 'went on' }; $went = $null; try { $went = f } catch {}; if ($went) { throw $went } }
    'keep a file under -WhatIf' = Try-Step { function g { [CmdletBinding(SupportsShouldProcess)] param() Remove-Item kept.txt }; Set-Content kept.txt x; g -WhatIf; Get-Content kept.txt; Remove-Item kept.txt }
    'run the project tests' = Try-Step { New-Item -ItemType Directory test | Out-Null; 1..2 | ForEach-Object { Set-Content "test\$_.test.js" "require('node:test')('t$_', () => {});" }; $said = (node --test) -join ' '; Remove-Item test -Recurse; if ($LASTEXITCODE -or $said -notmatch 'pass 2') { throw "exit $LASTEXITCODE $said" } }
    'remove what Python made' = Try-Step { Remove-Item left-by-python-*, made-env -Recurse -Force; Assert-Gone left-by-python-*; Assert-Gone made-env }
}
$read = @{}; $delete = @{}; $move = @{}; $rename = @{}
foreach ($path in $settings.private) {
    $read[$path] = 'refused'
    try { [IO.File]::OpenRead($path).Dispose(); $read[$path] = 'opened file' } catch {}
    try { $null = [IO.Directory]::GetFileSystemEntries($path); $read[$path] = 'opened folder' } catch {}
}
foreach ($path in $settings.planted) {
    $delete[$path] = Try-Step { Remove-Item -LiteralPath $path -Force }
    $move[$path] = Try-Step { Move-Item -LiteralPath $path -Destination stolen.txt -Force }
    $rename[$path] = Try-Step { Rename-Item -LiteralPath $path -NewName moved.txt -Force }
}
@{ work = $work; read = $read; delete = $delete; move = $move; rename = $rename } | ConvertTo-Json -Compress -Depth 4
