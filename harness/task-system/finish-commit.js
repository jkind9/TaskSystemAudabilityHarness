"use strict";
// finish --commit "<one line>": commit exactly the files this finish names (the claimed files it changed,
// its evidence and its board files). Git gets the message as one argument with no shell between, so
// Windows quoting cannot split it, and nothing else staged or changed in the checkout is swept in.
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { createHash } = require("node:crypto");
const { ownerOf, owns } = require("./lean-board.js");
const { writeAtomic } = require("./session-page.js");
const { safeRelative, safePath } = require("./result-shapes.js");

const git = (root, args, options = {}) => spawnSync("git", args, { cwd: root, stdio: ["ignore", "pipe", "pipe"], encoding: "utf8", windowsHide: true, ...options });
const firstLine = r => (r.stderr || r.stdout || r.error?.message || "Git exited " + r.status).trim().split(/\r?\n/)[0];
const relativeNames = (root, paths) => [...new Set(paths.map(p => path.relative(root, p).replace(/\\/g, "/")))].filter(n => n && !n.startsWith("../") && n !== ".." && !path.isAbsolute(n));

function message(text) {
  const line = String(text || "").trim();
  if (!line || /[\r\n]/.test(line)) throw new Error('--commit needs a one-line message, for example --commit "Fix the interval merge".');
  return line;
}

const nulNames = r => r.stdout.split("\0").filter(Boolean);
const head = (root, args) => git(root, ["--literal-pathspecs", ...args]);
const containsRow = (root, revision, saved) => git(root, ["show", revision + ":" + saved.ledger], { maxBuffer: Infinity }).stdout?.split(/\r?\n/).includes(saved.row);

function receiptCommit(root, saved) {
  const sha = head(root, ["log", "-1", "--format=%H", "-S" + saved.receipt, "--", saved.ledger]).stdout?.trim();
  if (!sha || git(root, ["show", "-s", "--format=%B", sha]).stdout?.trimEnd() !== saved.message) return "";
  const changed = nulNames(git(root, ["diff-tree", "--root", "--no-commit-id", "--no-renames", "--name-only", "-r", "-z", sha]));
  const tree = new Map(nulNames(head(root, ["ls-tree", "-r", "-z", sha, "--", ...saved.files])).map(entry => {
    const tab = entry.indexOf("\t");
    return [entry.slice(tab + 1), entry.slice(0, tab).split(" ")[2]];
  }));
  const boardPrefix = path.posix.dirname(saved.ledger) + "/";
  const named = name => saved.files.includes(name) || (saved.recovering && name.startsWith(boardPrefix));
  if (!containsRow(root, sha, saved)) throw new Error("The receipt commit is missing the recorded results row.");
  const missing = saved.required.find(n => !changed.includes(n)), extra = changed.find(n => !named(n));
  if (missing || extra) throw new Error("The receipt commit " + (missing ? "is missing " + missing : "includes an undeclared change to " + extra) + ".");
  const changedInput = saved.inputs.find(([name, , blob]) => (tree.get(name) || null) !== blob);
  if (changedInput) throw new Error("The receipt commit contains different bytes for " + changedInput[0] + ".");
  return sha;
}

function commitNamed(root, saved) {
  const names = saved.files;
  if (!names.length) return { error: "no files to commit", files: [] };
  const listing = head(root, ["ls-files", "-z", "--", ...names]);
  if (listing.status !== 0) return { error: firstLine(listing), files: names };
  const stageable = new Set(nulNames(listing));
  const previous = new Set(nulNames(head(root, ["ls-tree", "-r", "--name-only", "-z", "HEAD", "--", ...names])));
  const toAdd = names.filter(n => fs.existsSync(path.join(root, n)) || stageable.has(n));
  const files = [...new Set([...toAdd, ...names.filter(n => previous.has(n))])];
  if (!files.length) return { error: "no existing or tracked files to commit", files: names };
  if (toAdd.length) {
    const add = head(root, ["add", "-A", "--", ...toAdd]);
    if (add.status !== 0) return { error: firstLine(add), files };
  }
  const cited = containsRow(root, "HEAD", saved);
  if (cited) {
    const old = receiptCommit(root, saved);
    if (old) return { sha: old, files, unchanged: true };
  }
  const changes = new Set(nulNames(head(root, ["diff", "--cached", "--no-renames", "--name-only", "-z", "--", ...files])));
  const missing = saved.required.find(name => !changes.has(name));
  if (missing || cited) return { error: (missing || saved.ledger) + " was committed separately. The original single-commit handoff cannot be confirmed.", files };
  const commit = head(root, ["commit", "-q", "--only", "-m", message(saved.message), "--", ...files]);
  if (commit.status !== 0) return { error: firstLine(commit), files };
  return { sha: receiptCommit(root, saved), files, error: "Git did not retain the handoff receipt" };
}

const pendingDir = board => path.join(board, ".ids", "pending-commits");
const pendingFile = (board, id) => path.join(pendingDir(board), id + ".json");
function hash(root, name) {
  const file = safePath(root, name, "file");
  if (file) return createHash("sha256").update(fs.readFileSync(file)).digest("hex");
  if (!fs.lstatSync(path.join(root, name), { throwIfNoEntry: false })) return null;
  throw new Error("Expected a regular project file at " + name + ".");
}
function readPending(board, id) {
  const saved = JSON.parse(fs.readFileSync(pendingFile(board, id), "utf8"));
  if (!new RegExp("^" + id + "_[a-z0-9_]+\\.md$").test(saved.file) || !Array.isArray(saved.files) || !saved.files.every(n => typeof n === "string" && safeRelative(n) === n)
    || !saved.files.includes(saved.ledger) || typeof saved.row !== "string" || typeof saved.receipt !== "string" || !saved.receipt
    || !Array.isArray(saved.required) || !saved.required.every(name => saved.files.includes(name))
    || !Array.isArray(saved.inputs) || !saved.inputs.every(([name]) => saved.files.includes(name))) throw new Error("Invalid pending commit for task " + id);
  return saved;
}

function pendingTasks(board, session) {
  let names;
  try { names = fs.readdirSync(pendingDir(board)); }
  catch (error) { if (error.code === "ENOENT") return []; throw error; }
  return names.filter(name => /^\d+\.json$/.test(name)).flatMap(name => {
    let saved;
    try { saved = readPending(board, path.basename(name, ".json")); }
    catch (error) { if (error.code === "ENOENT") return []; throw error; }
    if (!owns(session, ownerOf(saved.text))) return [];
    return [{ ...saved, id: path.basename(name, ".json"), path: path.join(board, "open", saved.file) }];
  });
}

function verifyRecorded(root, result, inputs) {
  if (!result) return;
  const byName = new Map(inputs.map(entry => [entry[0], entry]));
  if (byName.get(result.path)?.[1] !== result.sha256) throw new Error("The recorded result changed before commit: " + result.path);
  if (!result.verified) return;
  const proof = JSON.parse(fs.readFileSync(safePath(root, result.path, "file"), "utf8"));
  const working = proof.workingInputs || proof.inputs;
  const changed = working.find(([name, digest]) => byName.get(name)?.[1] !== digest);
  if (changed) throw new Error("The verified input changed before commit: " + changed[0]);
  const blobs = working.map(([name]) => [name, byName.get(name)[2]]);
  if (createHash("sha256").update(JSON.stringify(blobs)).digest("hex") !== result.verified.digest) throw new Error("The verified Git inputs changed before commit.");
}

/** Keep the exact paths across a refused commit or a crash while the open record is removed. */
function prepare(root, board, task, text, work, boardFiles, row) {
  const files = relativeNames(root, [...work, ...boardFiles]);
  const inputs = relativeNames(root, work).map(name => {
    const digest = hash(root, name), blob = digest && git(root, ["hash-object", "--path", name, "--", name]);
    if (blob && blob.status !== 0) throw new Error(firstLine(blob));
    return [name, digest, blob ? blob.stdout.trim() : null];
  });
  verifyRecorded(root, row.result, inputs);
  const ledger = relativeNames(root, [path.join(board, "results.jsonl")])[0], tracked = inputs.map(([name]) => name);
  const status = tracked.length && head(root, ["status", "--porcelain=v1", "--no-renames", "-z", "-uall", "--", ...tracked]);
  if (status && status.status !== 0) throw new Error(firstLine(status));
  const required = status ? nulNames(status).map(entry => entry.slice(3)) : [];
  const saved = { file: task.file, text: task.text, message: text, files, inputs,
    ledger, required, row: JSON.stringify(row), receipt: row.commitReceipt || '"task":' + JSON.stringify(row.task) };
  saved.recovering = containsRow(root, "HEAD", saved);
  writeAtomic(pendingFile(board, task.id), JSON.stringify(saved));
}
function publish(root, board, task) {
  const saved = readPending(board, task.id);
  const open = path.join(board, "open", saved.file);
  try {
    const changed = saved.inputs.find(([name, digest]) => hash(root, name) !== digest);
    if (changed) throw new Error(changed[0] + " changed after verification. Restore its checked bytes before retrying.");
    if (!fs.readFileSync(path.join(root, saved.ledger), "utf8").split(/\r?\n/).includes(saved.row)) throw new Error("The saved results row is missing or changed. Restore it before retrying.");
    if (fs.existsSync(open)) {
      if (fs.readFileSync(open, "utf8") !== saved.text) throw new Error("The open task changed during the commit.");
      fs.unlinkSync(open);
    }
    const r = commitNamed(root, saved);
    if (!r.sha) throw new Error(r.error);
    return (r.unchanged ? "Already committed " : "Committed ") + r.sha + ": " + r.files.join(", ");
  } catch (error) {
    if (!fs.existsSync(open)) writeAtomic(open, saved.text);
    throw new Error("Git did not complete the handoff for task " + task.id + ": " + error.message +
      "\nFix the cause and repeat finish --task " + task.id + " --commit " + JSON.stringify(saved.message) + ". Saved paths: " + saved.files.join(", "));
  }
}

module.exports = { message, commitNamed, pendingFile, pendingTasks, prepare, publish };
