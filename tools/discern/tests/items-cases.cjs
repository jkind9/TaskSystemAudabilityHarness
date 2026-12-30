'use strict';
// The lines items.test.cjs runs, and the files each one starts with.
const fs = require('node:fs');
const path = require('node:path');

const CASES = {
  'a plain file': 'Remove-Item a.txt; $?',
  'a full path': 'Remove-Item "$PWD\\a.txt"',
  'a missing file, last': 'Remove-Item no.txt',
  'a missing file, then more': 'Remove-Item no.txt; "after $?"',
  'several files, one missing': 'Remove-Item a.txt, no.txt, b.txt; "after $?"',
  'an unknown drive': 'Remove-Item Q:\\x.txt',
  'an empty path': "Remove-Item ''",
  'Stop set by the caller\'s function': "function f { $ErrorActionPreference = 'Stop'; Remove-Item no.txt; 'after' }; f",
  'Stop set by the script': "$ErrorActionPreference = 'Stop'; Remove-Item no.txt; 'after'",
  'Stop set in a script file': "[IO.File]::WriteAllText(\"$PWD\\s.ps1\", \"`$ErrorActionPreference = 'Stop'; Move-Item no.txt x; 'after'\"); .\\s.ps1; 'outside'",
  'SilentlyContinue set by the caller': "function f { $ErrorActionPreference = 'SilentlyContinue'; Remove-Item no.txt; \"after $?\" }; f",
  '-ErrorAction Stop': "Remove-Item no.txt -ErrorAction Stop; 'after'",
  '-ErrorAction Stop, caught': "try { Remove-Item no.txt -ErrorAction Stop } catch { $_.Exception.GetType().FullName; $_.FullyQualifiedErrorId; $_.CategoryInfo.ToString() }",
  '-ErrorAction SilentlyContinue': 'Remove-Item no.txt -ErrorAction SilentlyContinue -ErrorVariable e; "$? $($e.Count) $($error.Count)"',
  '-WhatIf': 'Remove-Item a.txt -WhatIf; Move-Item a.txt x.txt -WhatIf; Rename-Item a.txt x.txt -WhatIf',
  '-WhatIf on the caller\'s function': 'function f { [CmdletBinding(SupportsShouldProcess)] param() Remove-Item a.txt; Move-Item b.txt x.txt; Rename-Item ro.txt y.txt }; f -WhatIf',
  'WhatIfPreference': '$WhatIfPreference = $true; Remove-Item a.txt; Remove-Item b.txt -WhatIf:$false',
  '-Confirm': 'Remove-Item a.txt -Confirm; "after"',
  'ConfirmPreference, and -Confirm:$false': "$ConfirmPreference = 'Low'; Remove-Item b.txt -Confirm:$false; Remove-Item a.txt; 'after'",
  '-Verbose': 'Remove-Item a.txt -Verbose',
  'VerbosePreference': "$VerbosePreference = 'Continue'; Move-Item a.txt x.txt",
  'files from a pipeline': 'Get-ChildItem *.txt | Remove-Item; "after $?"',
  'names from a pipeline': "'a.txt', 'no.txt', 'b.txt' | Remove-Item; \"after $?\"",
  'a pipeline cut short': 'Get-ChildItem ?.txt | Move-Item -Destination d -PassThru | Select-Object -First 1 | ForEach-Object Name',
  'a pattern': 'Remove-Item ?.txt',
  'a pattern without a match': 'Remove-Item *.none; "after $?"',
  '-Include, -Exclude and -Filter': 'Remove-Item * -Include *.txt -Exclude a*; Remove-Item * -Filter b*',
  'brackets as a pattern': "Remove-Item 'c[1].txt'; \"after $?\"",
  'brackets with -LiteralPath': "Remove-Item -LiteralPath 'c[1].txt'; Remove-Item -LiteralPath '*.txt'",
  'brackets escaped': "Remove-Item 'c`[1`].txt'",
  'inside a folder with brackets': "Set-Location -LiteralPath 'p[1]'; Remove-Item x.txt; Remove-Item ..\\a.txt; Remove-Item *.md; Move-Item .\\y.log z.log; Rename-Item z.log w.log",
  'read-only': 'Remove-Item ro.txt; "after $?"',
  'read-only with -Force': 'Remove-Item ro.txt -Force; "after $?"',
  'a hidden file': "(Get-Item a.txt).Attributes = 'Hidden'; Remove-Item a.txt; Remove-Item a.txt -Force",
  'a full folder without -Recurse': 'Remove-Item d; "after"',
  'a full folder with -Recurse': 'Remove-Item d -Recurse; "after $?"',
  'an empty folder, trailing slash': 'New-Item -ItemType Directory n | Out-Null; Remove-Item n\\; Remove-Item d/e/c.txt',
  'an open file': "$f = [IO.File]::Open(\"$PWD\\a.txt\", 'Open', 'Read', 'None'); Remove-Item a.txt; $f.Dispose()",
  'the current folder': 'Set-Location d\\e; Remove-Item . -Recurse -Force; "after $?"',
  'a parent of the current folder': 'Set-Location d\\e; Remove-Item ..\\..\\d -Recurse -Force; "after $?"',
  'a pattern that holds the current folder': 'Set-Location d; Remove-Item ..\\* -Recurse -Force; "after $?"',
  'two dots inside a path': 'Remove-Item d\\..\\a.txt; Remove-Item d\\e\\..\\..\\?.txt; "after $?"',
  'a stream of a file': 'Set-Content a.txt -Stream s -Value 1; Remove-Item a.txt -Stream s; @(Get-Item a.txt -Stream *).Count',
  'names with braces and quotes': "Set-Content 'it''s {0}.txt' x; Rename-Item 'it''s {0}.txt' '{1}.txt'; Rename-Item '{2}.txt' x; Remove-Item '{1}.txt'",
  'Stop set in a module': "$m = New-Module { $ErrorActionPreference = 'Stop'; function g { Remove-Item no.txt; 'inner' } }; g; 'outer'",
  'the same, but excluded': 'Set-Location d; Remove-Item ..\\* -Recurse -Force -Exclude d; "after $?"',
  'moving and renaming the current folder': 'Set-Location d; Move-Item ..\\d ..\\m; Rename-Item ..\\d r; "after $?"',
  'a path with \\\\?\\ in front': 'Remove-Item -LiteralPath "\\\\?\\$PWD\\a.txt"; "after $?"; Test-Path a.txt',
  'the same without -LiteralPath': 'Remove-Item "\\\\?\\$PWD\\a.txt"; "after $?"; Test-Path a.txt',
  'a path that names its provider': 'Remove-Item "FileSystem::$PWD\\a.txt"',
  'a move into a folder': 'Move-Item a.txt d; Move-Item -Path b.txt -Destination d\\e\\n.txt -PassThru | ForEach-Object Name',
  'a move without a destination': 'Move-Item d\\e\\c.txt; "after $?"; Move-Item a.txt; "after $?"',
  'a move onto a file': 'Move-Item a.txt b.txt; Move-Item a.txt b.txt -Force; "after $?"',
  'a rename': "Rename-Item a.txt n.txt; Rename-Item -LiteralPath 'c[1].txt' m.txt -PassThru | ForEach-Object Name; Rename-Item no.txt x.txt; Rename-Item b.txt m.txt",
  'a rename of many': "Get-ChildItem ?.txt | Rename-Item -NewName { $_.BaseName + '.old' }",
  'the short names': 'rm a.txt; mv b.txt x.txt; ren x.txt y.txt; del y.txt',
  'other drives': '$env:FOO = 1; Remove-Item Env:FOO; Test-Path Env:FOO; $v = 1; Remove-Item variable:v; Test-Path variable:v; function g {}; Remove-Item function:g; Test-Path function:g',
  'from another drive': '$here = $PWD.Path; Set-Location Env:; Remove-Item "$here\\a.txt"; $PWD.Path',
  'in a job of nested scopes': "& { $ErrorActionPreference = 'Stop'; & { Remove-Item no.txt }; 'inner' }; 'outer'",
  'what the command looks like': '(Get-Command Remove-Item).CommandType; (Get-Command Move-Item).Definition; (Get-Command Rename-Item).ModuleName; @(Get-Command Remove-Item -All).Count',
};

function fill(folder) {
  for (const dir of ['d/e', 'p[1]']) fs.mkdirSync(path.join(folder, dir), { recursive: true });
  for (const file of ['a.txt', 'b.txt', 'ro.txt', 'c[1].txt', 'c1.txt', 'd/e/c.txt', 'p[1]/x.txt', 'p[1]/k.md', 'p[1]/y.log', 'n.md']) fs.writeFileSync(path.join(folder, file), file);
  fs.chmodSync(path.join(folder, 'ro.txt'), 0o444);
}

module.exports = { CASES, fill };
