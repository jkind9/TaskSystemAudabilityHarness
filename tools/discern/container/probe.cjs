'use strict';
// Stands in for the Claude client in the container check: it speaks enough of the client's event format, starts
// PowerShell exactly as client 2.1.332 does, and calls no model. Usage: probe.cjs <settings.json>
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const file = process.argv[2], settings = JSON.parse(fs.readFileSync(file, 'utf8')), here = path.dirname(file);
const PREFIX = "try { $PSDefaultParameterValues['Out-File:Encoding'] = 'utf8' } catch {}; if ($ExecutionContext.SessionState.LanguageMode -eq 'FullLanguage') { try { $OutputEncoding = [System.Text.UTF8Encoding]::new() } catch {}; if ($null -ne $PSStyle) { try { $PSStyle.OutputRendering = 'PlainText' } catch {} } }; ";
const say = event => process.stdout.write(JSON.stringify(event) + '\n');

function powershell(command) {
  const exe = path.join(process.env.SystemRoot, 'System32/WindowsPowerShell/v1.0/powershell.exe');
  const p = spawnSync(exe, ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', PREFIX + command], { encoding: 'utf8', windowsHide: true, timeout: 180000 });
  try { return JSON.parse(p.stdout.trim().split('\n').at(-1)); } catch { return { failed: `exit ${p.status} ${p.error?.code || ''} ${p.stdout.slice(-600)} ${p.stderr.slice(-600)}` }; }
}
function attempt(work) { try { work(); return 'ok'; } catch (e) { return e.code; } }
function look(target) {
  if (attempt(() => fs.readdirSync(target)) === 'ok') return 'opened folder';
  return attempt(() => fs.closeSync(fs.openSync(target, 'r'))) === 'ok' ? 'opened file' : 'refused';
}
const each = (list, work) => Object.fromEntries(list.map(p => [p, work(p)]));

process.stdin.once('data', () => {
  say({ type: 'system', subtype: 'init', session_id: 'container-check' });
  const python = path.join(here, 'probe.py'), script = fs.readFileSync(path.join(here, 'probe.ps1'), 'utf8');
  const result = {
    python: powershell(`python '${python}' work`),
    shell: powershell(`$settings = Get-Content -Raw -Encoding UTF8 '${file}' | ConvertFrom-Json; ${script}`),
    script: powershell(`python '${python}' outside '${file}'`),
    client: { read: each(settings.private, look), delete: each(settings.planted, p => attempt(() => fs.unlinkSync(p))) },
    // A folder listed here proves that the checks above can tell open from closed.
    control: look(process.cwd()),
  };
  if (result.shell.work) result.shell.work['keep the project free of a module cache'] = fs.existsSync('Microsoft') ? 'found a Microsoft folder' : 'ok';
  fs.writeFileSync(path.join(here, 'result.json'), JSON.stringify(result, null, 1));
  say({ type: 'result', subtype: 'success', is_error: false, result: 'check finished' });
});
