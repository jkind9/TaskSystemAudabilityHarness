"use strict";
// One check of a queue item's main result by a different route, run by finish itself. A check the worker only names can
// be missing, stale or failed; in 54 saved records before this, two named a check of anything but the file format.
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { runBounded } = require("../checks/bounded.cjs");

const NEEDS = ["adopted", "measured"];
const FORMAT_ONLY = /\bjson\.tool\b|^\S*(?:echo|cat|type)\b/i;
const hash = file => createHash("sha256").update(fs.readFileSync(file)).digest("hex");
const HOW = "Check its main result by a different route: recompute it another way from the raw inputs, or compare it with an independent source or a known value. "
  + "Put that in a script that prints both values and exits 1 if they disagree. Then end the same finish command with --run <program> <script>.";

/** Why the item cannot close yet, or "". */
function missing(a, itemId) {
  if (a.run && a.unchecked) return "Use --run or --unchecked, not both.";
  if (!NEEDS.includes(a.verdict) || a.run || a.unchecked?.trim()) return "";
  return itemId + " is not closed. " + HOW + ' If no such check is possible, use --unchecked "<why>", and the record will say so.';
}

/** Runs the check against the saved result. Returns what the record keeps, or throws with the item still open. */
function run(argv, result, display) {
  const command = display(argv), file = path.resolve(result);
  if (!argv.length || FORMAT_ONLY.test(argv.join(" "))) throw new Error("That only shows the file can be read. The item stays open. " + HOW);
  if (!fs.existsSync(file)) throw new Error("--result " + result + " does not exist. The item stays open.");
  const before = hash(file);
  const child = runBounded(argv[0], argv.slice(1), { timeout: 600000, stdio: ["ignore", "pipe", "pipe"], encoding: "utf8", windowsHide: true, maxBuffer: 16 * 1024 * 1024 });
  const said = (child.stdout || "").trim(), detail = [said, (child.stderr || "").trim()].filter(Boolean).join("\n").slice(-1500);
  if (child.error || child.status !== 0) {
    throw new Error("The check did not pass (" + (child.error?.code || "exit " + child.status) + "). The item stays open.\n" + detail
      + "\nFind out which side is wrong. If you cannot settle it, close the item as inconclusive and say why.");
  }
  if (!said) throw new Error("The check printed nothing, so the record would not show what it compared. The item stays open.");
  if (hash(file) !== before) throw new Error("The check changed " + result + ". The item stays open. Check the saved result without rewriting it.");
  return { command, exit: 0, output: said.slice(-500) };
}

module.exports = { missing, run };
