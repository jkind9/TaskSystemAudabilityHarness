"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { locate } = require("./locate.js");
const { items } = require("./queue.js");
const { field } = require("./board.js");
const { taskRoot } = locate();

function stop(message) {
  console.error(message);
  process.exit(1);
}

const steps = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
for (const { id, title, model, after = "" } of steps) {
  if ([id, title, model, after].some(value => typeof value !== "string" || /[\r\n]/.test(value)) ||
      !id || !title.trim() || !model) stop("Each step needs an id, title and model on single lines.");
  const saved = items(taskRoot).find(item => item.id.toLowerCase() === id.toLowerCase());
  if (saved) {
    if (saved.title !== title.trim() || saved.model !== model || field(saved.text, "waits_on") !== after.trim()) {
      stop("Queue item " + id + " differs from the list. Check its title, model and prerequisites.");
    }
    continue;
  }
  const args = ["queue", "add", title, "--id", id, "--model", model];
  if (after) args.push("--waits-on", after);
  execFileSync(process.execPath, [path.join(__dirname, "task.js"), ...args], { stdio: "inherit" });
}
