"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { readText } = require("./lean-board.js");

const queueDir = root => path.join(root, "queue");
const archivedItems = root => path.join(queueDir(root), "archive");
const archivedPlans = root => path.join(root, "archive", "queue-plans");
function names(dir) {
  try { return fs.readdirSync(dir); }
  catch (e) { if (e.code === "ENOENT") return []; throw e; }
}

function itemFiles(root) {
  const active = queueDir(root), archive = archivedItems(root);
  const files = new Set([...names(active), ...names(archive)]);
  return [...files].filter(name => name.endsWith(".md") && !["RULES.md", "GOAL.md"].includes(name)).flatMap(name => {
    for (const dir of [active, archive]) {
      const file = path.join(dir, name);
      try { return [{ file, text: readText(file), archived: dir === archive }]; }
      catch (e) { if (e.code !== "ENOENT") throw e; }
    }
    return [];
  });
}

function move(file, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.renameSync(file, dest);
}
/** Moves closed items out of the active folder. While their plan runs they keep the mark that lists them on the page. */
function archiveClosed(root, all, openIds, planOpen = false) {
  for (const item of all) {
    if (!planOpen && item.archived && item.current) fs.writeFileSync(item.path, item.text.replace(/^plan: open\n/m, ""));
    if (item.archived || !["done", "skipped"].includes(item.status) || openIds.has(item.task)) continue;
    const dest = path.join(archivedItems(root), path.basename(item.path));
    if (fs.existsSync(dest)) continue;
    if (planOpen) fs.writeFileSync(item.path, item.text.replace(/^---\n/, "---\nplan: open\n"));
    move(item.path, dest);
  }
}

function archiveNote(root, relative) {
  const file = path.join(root, relative);
  if (!fs.existsSync(file)) return;
  const dest = path.join(archivedPlans(root), relative);
  for (let n = 1; ; n++) {
    const slot = n === 1 ? dest : path.join(archivedPlans(root), String(n), relative);
    if (fs.existsSync(slot)) continue;
    move(file, slot);
    return;
  }
}
function archivePlans(root) {
  for (const name of names(root)) {
    if (/^(?:GOAL|PLAN(?:_\d{4}-\d\d-\d\d[^/]*)?|STEERS_FULL)\.md$/i.test(name)) archiveNote(root, name);
  }
  archiveNote(root, "queue/GOAL.md");
}

module.exports = { itemFiles, archiveClosed, archivePlans, archiveNote, archivedPlans };
