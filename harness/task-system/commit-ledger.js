"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const git = (root, args, options = {}) => spawnSync("git", args, { cwd: root, stdio: ["ignore", "pipe", "pipe"], encoding: "utf8", windowsHide: true, ...options });
const failure = r => (r.stderr || r.stdout || r.error?.message || "Git exited " + r.status).trim().split(/\r?\n/)[0];
function checked(r) {
  if (r.status !== 0) throw new Error(failure(r));
  return r.stdout;
}
const names = r => checked(r).split("\0").filter(Boolean);
function ready(root) {
  const dir = checked(git(root, ["rev-parse", "--absolute-git-dir"])).trim();
  const active = ["MERGE_HEAD", "CHERRY_PICK_HEAD", "REVERT_HEAD", "rebase-apply", "rebase-merge", "sequencer"].find(name => fs.existsSync(path.join(dir, name)));
  if (active || checked(git(root, ["ls-files", "--unmerged"]))) throw new Error("An unfinished Git operation needs this worktree. Finish or abort it before retrying the handoff.");
  return dir;
}
function indexEntries(root, files) {
  return Object.fromEntries(names(git(root, ["--literal-pathspecs", "ls-files", "--stage", "-z", "--", ...files])).map(entry => {
    const tab = entry.indexOf("\t");
    return [entry.slice(tab + 1), entry.slice(0, tab)];
  }));
}

/** Preserve prior committed rows. Insert this one in its position in the shared working ledger. */
function withRow(prior, working, row) {
  const rows = prior.split(/\r?\n/).filter(Boolean);
  if (rows.includes(row)) return prior;
  const lines = working.split(/\r?\n/), pos = lines.indexOf(row);
  if (pos === -1) throw new Error("The working ledger is missing the result being committed.");
  const later = new Set(lines.slice(pos + 1)), before = rows.findIndex(line => later.has(line));
  rows.splice(before === -1 ? rows.length : before, 0, row);
  return rows.join("\n") + "\n";
}

function putLedger(run, ledger, contents) {
  const oid = checked(run(["hash-object", "-w", "--path", ledger, "--stdin"], { input: contents, stdio: ["pipe", "pipe", "pipe"] })).trim();
  checked(run(["update-index", "--add", "--cacheinfo", "100644," + oid + "," + ledger]));
}

/** Git commits this private index, so a peer's unpublished ledger row never enters this handoff.
 * The real index keeps other staged files, including prior staged rows in the shared ledger. */
function commit(root, saved, old, verify) {
  const run = (args, opts) => git(root, ["--literal-pathspecs", ...args], opts);
  const realDir = ready(root);
  const parent = run(["rev-parse", "--verify", "HEAD"]).stdout.trim();
  const ref = run(["symbolic-ref", "-q", "HEAD"]).stdout.trim() || "HEAD";
  const working = fs.readFileSync(path.join(root, saved.ledger), "utf8");
  const prior = parent && run(["show", parent + ":" + saved.ledger], { maxBuffer: Infinity });
  const other = saved.files.filter(name => name !== saved.ledger);
  let sha = old;
  if (!sha) {
    const indices = path.join(realDir, "fyld-commit-indices");
    fs.mkdirSync(indices, { recursive: true });
    if (fs.lstatSync(indices).isSymbolicLink()) throw new Error("The private Git index directory is a link.");
    const dir = fs.mkdtempSync(path.join(indices, "attempt-"));
    const common = path.resolve(root, checked(run(["rev-parse", "--git-common-dir"])).trim());
    const env = { ...process.env, GIT_DIR: dir, GIT_COMMON_DIR: common, GIT_WORK_TREE: root, GIT_INDEX_FILE: path.join(dir, "index") };
    const config = path.join(realDir, "config.worktree");
    const extra = fs.existsSync(config) ? ["-c", "include.path=" + config] : [];
    const staged = (args, opts) => run([...extra, ...args], { ...opts, env });
    try {
      // The detached commit runs ordinary Git hooks. Only update the user's ref if its parent still matches.
      fs.writeFileSync(path.join(dir, "HEAD"), (parent || "ref: refs/worktree/fyld-unborn") + "\n");
      checked(staged(["read-tree", parent || "--empty"]));
      const tracked = new Set(other.length ? names(staged(["ls-files", "-z", "--", ...other])) : []);
      const add = other.filter(n => tracked.has(n) || fs.existsSync(path.join(root, n)));
      if (add.length) checked(staged(["add", "-A", "--", ...add]));
      if (prior?.status !== 0 && run(["check-ignore", "-q", "--", saved.ledger]).status === 0) throw new Error("Git ignores " + saved.ledger + ".");
      putLedger(staged, saved.ledger, withRow(prior?.stdout || "", working, saved.row));
      const changes = new Set(names(staged(["diff", "--cached", "--no-renames", "--name-only", "-z"])));
      const missing = saved.required.find(name => !changes.has(name));
      if (missing || (prior?.stdout || "").split(/\r?\n/).includes(saved.row)) throw new Error((missing || saved.ledger) + " was committed separately. The original single-commit handoff cannot be confirmed.");
      checked(staged(["commit", "-q", "-m", saved.message]));
      sha = verify(checked(staged(["rev-parse", "HEAD"])).trim());
      if (!sha) throw new Error("Git did not retain the handoff receipt.");
      ready(root);
      if ((run(["symbolic-ref", "-q", "HEAD"]).stdout.trim() || "HEAD") !== ref) throw new Error("The checked-out branch changed during the handoff.");
      checked(run(["update-ref", "-m", "commit: " + saved.message, ref, sha, parent || "0".repeat(sha.length)]));
    } finally {
      if (path.dirname(fs.realpathSync.native(dir)) === fs.realpathSync.native(indices)) fs.rmSync(dir, { recursive: true, force: true });
    }
  }
  const currentIndex = indexEntries(root, saved.files);
  const update = other.filter(name => saved.index ? currentIndex[name] === saved.index[name] : !old);
  if (update.length) checked(run(["reset", "-q", "HEAD", "--", ...update]));
  const normal = run(["show", ":" + saved.ledger], { maxBuffer: Infinity });
  if (normal.status === 0) {
    const merged = withRow(normal.stdout, working, saved.row);
    if (merged !== normal.stdout) putLedger(run, saved.ledger, merged);
  } else if (!saved.keepStagedLedgerDeletion) checked(run(["reset", "-q", "HEAD", "--", saved.ledger]));
  return sha;
}

module.exports = { git, failure, ready, indexEntries, commit };
