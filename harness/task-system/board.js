"use strict";
const fs = require("node:fs");
const path = require("node:path");
const template = path.join(__dirname, "..", "core", "task-template.md");

const readText = file => fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");

// A damaged header still carries the owner. Treating it as unowned lets another session edit it.
const frontOf = text => (String(text).replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)(?:\n---|$)/) || [])[1] || "";
const field = (text, name) => (frontOf(text).match(new RegExp("^" + name + ":[ \\t]*(.*)$", "m")) || [])[1]?.trim() || "";

function tasks(taskRoot) {
  if (!fs.existsSync(taskRoot)) return [];
  const records = [];
  for (const entry of fs.readdirSync(taskRoot, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith(".")) continue;
    const dir = path.join(taskRoot, entry.name);
    for (const file of fs.readdirSync(dir)) {
      if (file === "README.md" || !/^[0-9A-Za-z].*\.md$/.test(file)) continue;
      const id = file.split("_", 1)[0].replace(/\.md$/, "");
      records.push({ folder: entry.name, file, path: path.join(dir, file), id });
    }
  }
  return records;
}

function readRecord(task) {
  try { return { ...task, text: readText(task.path) }; }
  catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

function saveRecord(file, text, options) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text, options);
}

// Prepare the bytes before the claim. Write them only while holding the lock.
function prepareRecord(taskRoot, fields, item) {
  const slug = fields.TITLE.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 50) || "task";
  const dest = path.join(taskRoot, "open", fields.ID + "_" + slug + ".md");
  const body = readText(template).replace(/{{([A-Z]+)}}/g, (marker, key) => fields[key] ?? marker);
  const text = item ? body.replace(/^files:/m, "item: " + item.id + "\nfiles:") : body;
  return { dest, writeRecord: () => saveRecord(dest, text, { flag: "wx" }) };
}

module.exports = { readText, frontOf, field, tasks, readRecord, saveRecord, prepareRecord };
