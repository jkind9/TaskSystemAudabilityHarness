// PreToolUse gate for Write|Edit on code files (task-management system).
// A code write must belong to the `files:` of an open task in this session.
//
//   pass  - non-code file, or a file outside any git repository (scratch, temp)
//   NOTE  - every check below uses the repository that owns the target file, not the
//           session's working folder, so a session in repo A cannot be blocked by repo B's task.
//   pass  - first code file in the session (single-file trivial escape)
//   block - 2nd+ code file and NO task is in_progress         -> open a task
//   pass  - a file that does not exist yet, in a session with one open task -> the gate lists it there (lean)
//   block - no open task in this session lists the file        -> add it to the right task
//   pass  - this file matches any open task's `files:` in this session
//   NOTE  - a record belongs to this session when its session: is the hook's session_id,
//           or it names no session. Files listed only by another session's task do not count
//           toward this session's free first file.
//   block - this file is listed by another session's open task and not by this session's
//           -> ask the user, then `files add` it to this session's task with `--share <their task>`
//
// See ~/.claude/rules/task-management.md §0.
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { locate } = require('../../task-system/locate.js');
const { ensureCache } = require('../../checks/baseline.cjs');
const { isCode } = require('../../task-system/file-size.js');
const { bashReader } = require('../../task-system/running-script.js');
const { frontOf, ownerOf, owns, globMatch, addFiles } = require('../../task-system/lean-board.js');
const { covers } = require('../../task-system/shared-files.js');
const { withBoardLock } = require('../../task-system/queue-claim.js');

let d = '';
process.stdin.on('data', c => d += c);
function activeTasks(root) {
  const dirs = ['docs/tasks/open', 'task_list/open'];
  const all = [];  // {id, path, files:[globs], hasFilesKey:bool, owner}
  for (const dir of dirs) {
    let files = [];
    try { files = fs.readdirSync(path.join(root, dir)).filter(f => f.endsWith('.md')); } catch { continue; }
    for (const f of files) {
      let fm = '';
      try { fm = fs.readFileSync(path.join(root, dir, f), 'utf8'); } catch { continue; }
      // The whole frontmatter: a record that lists many files can run past any fixed cut.
      const front = frontOf(fm);
      if (!/^\s*status:\s*in_progress/m.test(front)) continue;
      const idM = front.match(/^\s*id:\s*(.+)$/m);
      const id = idM ? idM[1].trim() : f.replace(/\.md$/, '');
      const globs = parseFilesList(front);
      all.push({ id, path: dir + '/' + f, files: globs.list, hasFilesKey: globs.present, owner: ownerOf(fm) });
    }
  }
  return all;
}

process.stdin.on('end', () => {
  let inp = {};
  try { inp = JSON.parse(d); } catch { console.log(d); process.exit(0); }
  const target = ((inp.tool_input && inp.tool_input.file_path) || '').replace(/\\/g, '/');
  const absTarget = path.resolve(target);
  const reader = target && bashReader(absTarget);
  if (reader) {
    console.error('[Hook] Bash (PID ' + reader + ') still has ' + absTarget + ' open. Wait for the job to exit before editing this script.');
    process.exit(2);
  }
  if (!isCode(target)) { console.log(d); process.exit(0); }
  const root = repoRootOf(path.dirname(absTarget));
  if (!root) { console.log(d); process.exit(0); }

  const block = (lines) => {
    console.error('[Hook] TASK GATE: STOP-AND-REDIRECT (not a transient error). Do NOT retry this write — it will block identically.');
    for (const l of lines) console.error('[Hook] ' + l);
    if (process.env.ECC_TASK_FLOW !== 'lean') console.error('[Hook] See ~/.claude/rules/task-management.md §0.');
    process.exit(2);
  };

  const session = inp.session_id || '';
  const rel = path.relative(root, absTarget).replace(/\\/g, '/');
  let matching;
  try {
    const all = activeTasks(root);
    const active = all.filter(a => owns(session, a.owner));
    const others = all.filter(a => !owns(session, a.owner));
    const holding = file => others.filter(a => covers(root, a.files, file)).map(a => a.id);
    // Without quotes the shell splits a path at a space and fills in $id.
    const quoted = /^[\w./-]+$/.test(rel) ? rel : rel.includes("'") ? '"' + rel + '"' : "'" + rel + "'";
    const elsewhere = file => !active.some(a => a.files.some(g => globMatch(g, file))) && holding(file).length > 0;
    // A task is held by one session at a time, so even a free first-file edit may not touch its files.
    if (elsewhere(rel)) {
      const select = active.length > 1 ? ' --task <id>' : '';
      const holders = holding(rel);
      const share = ' --share ' + holders.join(',').replace(/"/g, '');
      block(['This write (' + rel + ') is listed by open task ' + holders[0] + ', which belongs to another session. Ask the user first.',
        'If the user agrees that both may edit it, list it in your own task (task.js files add ' + quoted + select + share + ', or begin one with --files ' + quoted + share + '), then re-issue the write.']);
    }
    // Workers spent up to five turns a session listing scripts they were about to create.
    const only = active.length === 1 ? active[0] : null, isNew = !fs.existsSync(absTarget);
    if (process.env.ECC_TASK_FLOW === 'lean' && isNew && only?.files.length && !only.files.some(g => globMatch(g, rel))) {
      const record = path.join(root, only.path), taskRoot = path.dirname(path.dirname(record));
      withBoardLock(taskRoot, 'files', () => addFiles(taskRoot, { id: only.id, path: record }, [rel]));
      only.files.push(rel);
    }
    matching = active.find(a => a.files.some(g => globMatch(g, rel)));
    const seen = seenFile(root, session);
    const codeFiles = session ? new Set([...readLines(seen), ...readLines(boardLog(root, session))]) : changedCodeFiles(root);
    // A Codex patch can propose several files before any has landed on disk.
    // Pending paths are relative to the session folder; keep those inside the target's repository.
    for (const pending of JSON.parse(process.env.ECC_PENDING_FILES || '[]')) {
      const pendingRel = path.relative(root, path.resolve(pending)).replace(/\\/g, '/');
      if (isCode(pendingRel) && !pendingRel.startsWith('..')) codeFiles.add(pendingRel);
    }
    codeFiles.add(rel);

    if (!session) for (const f of [...codeFiles].filter(elsewhere)) codeFiles.delete(f);
    if (codeFiles.size <= 1) { remember(seen, rel); console.log(d); process.exit(0); }  // trivial single-file escape

    if (active.length === 0 && process.env.ECC_TASK_FLOW === 'lean') {
      block(['2nd+ code file this session and no task is open. Start one, then re-issue the write:',
        '  node "$HOME/.claude/task-system/task.js" begin "<title>" --files ' + quoted + ',<other files this work changes> --goal "<one line>" --plan "<steps>"']);
    }
    if (active.length === 0) {
      block([
        '2nd+ code file this session and NO task is in_progress.',
        'Open one task and mark it in_progress, then re-issue the write:',
        '  - run /plan-to-tasks to scaffold task files from your plan, OR',
        '  - create docs/tasks/open/<ID>-<slug>.md (or task_list/open/) with "status: in_progress" and a "files:" list.',
        'Your NEXT action must be opening a task — not retrying this write.',
      ]);
    }
    if (active.length > 1 && !matching) {
      const change = process.env.ECC_TASK_FLOW === 'lean'
        ? 'Run: node "$HOME/.claude/task-system/task.js" files add ' + quoted + ' --task <id>'
        : 'Add the path to the correct task\'s "files:" list.';
      block([
        'This write (' + rel + ') is outside the open tasks in this session (' + active.map(a => a.id).join(', ') + ').',
        change,
      ]);
    }
    const task = matching || active[0];
    if (process.env.ECC_TASK_FLOW === 'lean' && !matching) {
      block(['This write (' + rel + ') is not in open task ' + task.id + "'s files. If it belongs to this work, add it, then re-issue the write:",
        '  node "$HOME/.claude/task-system/task.js" files add ' + quoted,
        'If it is a separate request (a chore, a fix to earlier work), it gets its own record: finish task ' + task.id + ' first, then begin one.']);
    }
    if (!task.hasFilesKey || task.files.length === 0) {
      block([
        'In_progress task ' + task.id + ' declares no "files:" — cannot bind this write to it.',
        'Add a "files:" YAML list (globs, repo-relative) to ' + task.path + ' naming the files this task touches, e.g.:',
        '  files:',
        '    - ' + rel,
        'Then re-issue the write.',
      ]);
    }
    if (!matching) {
      block([
        'This write (' + rel + ') is NOT in the scope of in_progress task ' + task.id + '.',
        'Task ' + task.id + ' files: [' + task.files.join(', ') + '].',
        'Either add ' + rel + ' to that task\'s "files:" (if it genuinely belongs), or open the correct task for this work.',
        'Do not retry this write until the file is claimed by an in_progress task.',
      ]);
    }
    // A task in this session lists the file.
    remember(seen, rel);
    console.log(d);
    process.exit(0);
  } catch (e) {
    const reason = 'Cannot check or save task scope: ' + e.message;
    if (!matching || !session) block([reason, 'Restore access or claim the file with task.js begin --files or task.js files add.']);
    try {
      const file = boardLog(root, session);
      ensureCache(file);
      remember(file, rel);
    } catch (error) {
      block([reason, 'Cannot save session history: ' + error.message + '. Restore access before writing.']);
    }
    console.error('[Hook] ' + reason + '. The open task lists this file.');
    console.log(d);
  }
});

function changedCodeFiles(root) {
  const entries = execSync('git status --porcelain=v1 -z -uall', { cwd: root, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }).split('\0');
  const files = new Set();
  for (let i = 0; i < entries.length - 1; i++) {
    const file = entries[i].slice(3);
    if (isCode(file)) files.add(file);
    // In NUL-delimited status output the source of a rename or copy follows the destination.
    if (/[RC]/.test(entries[i].slice(0, 2))) i++;
  }
  return files;
}

// A claimed edit can outlive a temporary denial of writes to Git metadata.
function boardLog(root, session) {
  const id = require('node:crypto').createHash('sha256').update(session).digest('hex');
  return path.join(locate(root).taskRoot, '.baselines', 'session-' + id + '.txt');
}

// The code files a session has written in a repository, one path per line, kept in that repository's
// git folder so the list never shows in git status and each worktree keeps its own. Recorded when
// the gate allows a write, so a write another hook then refuses still counts.
function seenFile(root, session) {
  if (!session) return null;
  const gitDir = path.resolve(root, execSync('git rev-parse --git-dir', { cwd: root, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }).trim());
  return path.join(gitDir, 'harness-session-files', session.replace(/[^\w.-]/g, '_') + '.txt');
}
function readLines(file) {
  try { return file ? fs.readFileSync(file, 'utf8').split('\n').filter(Boolean) : []; }
  catch (e) { if (e.code === 'ENOENT') return []; throw e; }
}
function remember(file, rel) {
  if (!file || readLines(file).includes(rel)) return;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.appendFileSync(file, rel + '\n');
}

// Top-level folder of the git repository containing dir (walking up past folders that do not
// exist yet), or null when dir is not inside any repository.
function repoRootOf(dir) {
  while (!fs.existsSync(dir) && path.dirname(dir) !== dir) dir = path.dirname(dir);
  try { return execSync('git rev-parse --show-toplevel', { cwd: dir, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }).trim(); }
  catch { return null; }
}

// Parse a YAML `files:` block from frontmatter head. Returns {present, list}.
function parseFilesList(head) {
  const lines = head.split('\n');
  let i = lines.findIndex(l => /^\s*files:\s*$/.test(l) || /^\s*files:\s*\[.*\]\s*$/.test(l));
  if (i === -1) return { present: false, list: [] };
  // Inline form: files: [a, b]
  const inline = lines[i].match(/^\s*files:\s*\[(.*)\]\s*$/);
  if (inline) {
    const list = inline[1].split(',').map(stripVal).filter(Boolean);
    return { present: true, list };
  }
  // Block form: subsequent "  - path" lines.
  const list = [];
  for (let j = i + 1; j < lines.length; j++) {
    if (/^\s*---\s*$/.test(lines[j])) break;     // end of frontmatter
    const m = lines[j].match(/^\s*-\s*(.+?)\s*$/);
    if (m) { const v = stripVal(m[1]); if (v) list.push(v); continue; }
    if (/^\s*$/.test(lines[j])) continue;        // skip blanks within the block
    if (/^\S/.test(lines[j]) || /^\s*\w[\w-]*:/.test(lines[j])) break;  // next key ends the block
  }
  return { present: true, list };
}

// Strip a YAML scalar: drop an inline " # comment", trailing whitespace, and surrounding quotes.
function stripVal(s) { return String(s).replace(/\s+#.*$/, '').trim().replace(/^["']|["']$/g, '').trim(); }
