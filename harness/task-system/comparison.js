"use strict";
// An item that compares two sides keeps what each side used, so a reader can see that the comparison was fair.
// The run writes a small file naming both sides; finish hashes the inputs, lists every difference between the sides,
// and will not record the result as adopted while a difference is undeclared. Ordinary items never reach this code.
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { ignored } = require("./finish-commit.js");

const FORM = '{"sides": {"<first>": {"inputs": ["<file>"], "settings": {"<name>": <value>}, "dropped": ["<case id>"], "command": "<command>", "exit": 0}, "<second>": {...}}, '
  + '"intended": ["settings.<name>"], "numbers": {"<number in the summary>": "<field in the result file, such as new.error>"}}';
const sha = bytes => createHash("sha256").update(bytes).digest("hex");
const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
const at = (value, field) => field.split(".").reduce((v, key) => (v === null || v === undefined ? undefined : v[key]), value);

function side(name, s) {
  if (!Array.isArray(s?.inputs) || !s.inputs.length || !Array.isArray(s.dropped) || typeof s.settings !== "object" || !s.settings || !s.command || !Number.isInteger(s.exit)) {
    throw new Error("Side " + name + " needs inputs, settings, dropped, command and exit. The file looks like this:\n" + FORM);
  }
  const inputs = Object.fromEntries(s.inputs.map(file => {
    if (!fs.existsSync(file)) throw new Error("Side " + name + " names an input that is not there: " + file + ".");
    return [file.replace(/\\/g, "/"), sha(fs.readFileSync(file))];
  }));
  return { inputs, settings: s.settings, dropped: [...s.dropped].map(String).sort(), command: s.command, exit: s.exit };
}

/** Each difference between the sides, as the name a run may declare in "intended", with what differs. */
function differences([a, b]) {
  const found = [], ids = x => Object.values(x.inputs).sort();
  if (!same(ids(a), ids(b))) {
    const only = (x, y) => Object.entries(x.inputs).filter(([, id]) => !ids(y).includes(id)).map(([file]) => file);
    found.push(["inputs", (only(a, b).join(", ") || "none") + " against " + (only(b, a).join(", ") || "none")]);
  }
  for (const key of new Set([...Object.keys(a.settings), ...Object.keys(b.settings)])) {
    if (!same(a.settings[key], b.settings[key])) found.push(["settings." + key, JSON.stringify(a.settings[key]) + " against " + JSON.stringify(b.settings[key])]);
  }
  if (!same(a.dropped, b.dropped)) found.push(["dropped", (a.dropped.join(", ") || "none") + " against " + (b.dropped.join(", ") || "none")]);
  if (a.exit !== b.exit) found.push(["exit", a.exit + " against " + b.exit]);
  return found;
}

/** The receipt finish keeps for item `id`, whose card names its two sides. Throws, with the item still open, when it cannot vouch for the comparison. */
function receipt(a, id, names, root) {
  if (["failed", "inconclusive"].includes(a.verdict) && !a.compare) return null;
  if (!a.compare) throw new Error(id + " compares " + names.join(" and ") + ". Have the run write what each side used, then add --compare <file>. The file looks like this:\n" + FORM);
  let given;
  try { given = JSON.parse(fs.readFileSync(a.compare, "utf8").replace(/^\uFEFF/, "")); } catch (e) { throw new Error("--compare " + a.compare + " cannot be read: " + e.message); }
  const missing = names.filter(n => !given.sides?.[n]);
  if (missing.length) throw new Error("--compare " + a.compare + " has no side named " + missing.join(" or ") + ".");
  const sides = names.map(n => side(n, given.sides[n])), intended = given.intended || [];
  const all = differences(sides), open = all.filter(([key]) => !intended.includes(key));
  if (a.verdict === "adopted" && open.length) {
    throw new Error(id + " is not closed. The two sides also differ in:\n" + open.map(([key, what]) => "  " + key + ": " + what).join("\n")
      + '\nMake them the same and run again, or list a difference you meant under "intended". It can close as inconclusive meanwhile.');
  }
  const hidden = ignored(root, [path.resolve(a.result)]);
  if (hidden.length && !keptData(root).includes(sha(fs.readFileSync(a.result)))) {
    throw new Error("Git ignores " + a.result + ", so nobody else could check this comparison. Save it where git keeps it, or in the kept-data folder with its hash in MANIFEST.md.");
  }
  let data = null;
  try { data = JSON.parse(fs.readFileSync(a.result, "utf8").replace(/^\uFEFF/, "")); } catch { /* not JSON: its fields cannot be named */ }
  const numbers = Object.fromEntries(Object.entries(given.numbers || {}).map(([number, field]) => {
    const value = at(data, field), shown = Number(number), places = (number.split(".")[1] || "").length;
    if (typeof value !== "number" || Math.abs(value - shown) > 0.5 * 10 ** -places + 1e-9) throw new Error("The number " + number + " is said to come from " + field + " in " + a.result + ", which holds " + JSON.stringify(value) + ".");
    return [number, field];
  }));
  const untraced = ((a.summary || "").match(/(?<![\w.])\d+\.\d+(?!\w)/g) || []).filter(n => !(n in numbers));
  return { row: { sides: Object.fromEntries(names.map((n, i) => [n, sides[i]])), intended, undeclared: open.map(([key]) => key), numbers },
    notes: [...(open.length ? ["The sides also differ in " + open.map(([key]) => key).join(", ") + ". Recorded as an open question."] : []),
      ...(untraced.length ? ["No field is named for " + [...new Set(untraced)].join(", ") + " in the summary."] : [])] };
}

function keptData(root) {
  const file = ["kept-data", "docs/kept-data"].map(d => path.join(root, d, "MANIFEST.md")).find(f => fs.existsSync(f));
  return file ? fs.readFileSync(file, "utf8") : "";
}

module.exports = { receipt, differences };
