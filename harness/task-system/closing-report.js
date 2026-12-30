"use strict";
// The report a session sends when its queue ends, built from the records. Left to write their own, sessions listed files
// and commits and left out what was found.
const { repoTop } = require("./lean-board.js");
const { checkedBy, fault, savedIn } = require("./evidence.js");

const MOST = 10, FIGURES = 4;
const sentence = text => { const t = String(text || "").replace(/\s+/g, " ").trim(); return !t || /[.!?]$/.test(t) ? t : t + "."; };

/** The result file's own top-level numbers, and any yes/no field that says no. A summary often leaves these out, or says
 *  otherwise. A yes is only the worker's claim, so printing it here would vouch for work nothing has checked.
 *  A number the summary already gives is not repeated. */
function figures(data, summary = "") {
  if (!data || typeof data !== "object" || Array.isArray(data)) return "";
  const said = (String(summary).replace(/(\d),(?=\d{3})/g, "$1").match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
  const shown = Object.entries(data).filter(([, v]) => v === false || Number.isFinite(v) && !said.some(n => Math.abs(n - v) <= Math.abs(v) * .001)).slice(0, FIGURES)
    .map(([k, v]) => k.replace(/_/g, " ") + " " + (v === false ? "no" : Number.isInteger(v) ? v : Number(v.toPrecision(4))));
  return shown.length ? " Saved: " + shown.join(", ") + "." : "";
}

function report(rows, taskRoot, page) {
  const root = repoTop(taskRoot);
  const lines = rows.slice(-MOST).map(row => {
    const limit = !row.left || /^none\.?$/i.test(row.left.trim()) ? "" : " Limit: " + sentence(row.left);
    const finding = (sentence(row.summary) || "No summary.") + limit + figures(row.result?.data, row.summary);
    const source = row.title + " (" + row.verdict + ", " + checkedBy(row) + ")";
    const commit = savedIn(root, taskRoot, row) || "not committed";
    return ["-", finding, source, fault(root, rows, row), "[" + commit + "]"].filter(Boolean).join(" ");
  });
  if (!lines.length) return "";
  return lines.join("\n")
    + (rows.length > MOST ? "\n- " + (rows.length - MOST) + " earlier items are on the page." : "") + "\nRecords: " + page;
}

/** What makes a summary hard to read, or "". */
function dense(summary) {
  const text = String(summary || ""), numbers = (text.match(/(?<![\w.])\d[\d,]*(?:\.\d+)?/g) || []).length, words = text.split(/\s+/).filter(Boolean).length;
  const why = [numbers > 5 && numbers + " numbers", words > 50 && words + " words"].filter(Boolean);
  return why.length ? "The summary has " + why.join(" and ") + ". Start with the next action and why. Keep details in the result file." : "";
}

module.exports = { report, dense, figures };
