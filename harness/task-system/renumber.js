"use strict";
// Lean flow: renumber <path-or-id> <new-id> gives an open/ or done/ record an unused id.
// task.js's older renumber skips done/, and a merge can leave two done/ records with one id.
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { tasks, journal } = require("./lean-board.js");

function renumber(a, { root, taskRoot }) {
  const [ref, newId] = a._;
  const fail = msg => { process.stderr.write(msg + " Nothing was changed.\n"); process.exit(1); };
  if (!ref || !/^[0-9A-Za-z]+$/.test(newId || "")) fail("usage:  task.js renumber <path-or-id> <new-id>");
  const all = tasks(taskRoot);
  const abs = path.resolve(process.cwd(), ref);
  const same = all.filter(t => path.resolve(t.path) === abs);
  const found = same.length ? same : all.filter(t => t.id === ref);
  if (found.length !== 1) fail(found.length ? "id " + ref + " is on " + found.length + " records; name one by its path." : "no record with path or id " + ref + ".");
  const t = found[0];
  if (!["open", "done"].includes(t.folder)) fail(t.folder + "/ records cannot be renumbered.");
  const taken = all.find(o => o.id === newId);
  if (taken) fail("id " + newId + " is already used by " + taken.folder + "/" + taken.file + ".");
  const dest = path.join(taskRoot, t.folder, newId + t.file.slice(t.id.length));
  const text = fs.readFileSync(t.path, "utf8").replace(new RegExp("^id:\\s*[\"']?" + t.id + "[\"']?\\s*$", "m"), 'id: "' + newId + '"');
  const moved = spawnSync("git", ["mv", t.path, dest], { cwd: root });
  if (moved.status !== 0) fs.renameSync(t.path, dest);
  fs.writeFileSync(dest, text);
  journal(taskRoot, "renumber " + t.id + "->" + newId + " " + t.folder + "/" + path.basename(dest));
  try { require("./board-page.js").update(taskRoot); } catch (e) { process.stdout.write("Board page not rewritten: " + e.message + "\n"); }
  process.stdout.write("Renumbered " + t.id + " -> " + newId + " (" + t.folder + "/" + path.basename(dest) + ")\n");
}
module.exports = { renumber };
