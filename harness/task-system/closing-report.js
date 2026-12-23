"use strict";
// The report a session sends when its queue ends, built from the records. Left to write their own, sessions listed files
// and commits and left out what was found.
const { repoTop } = require("./lean-board.js");
const { checkedBy, fault, savedIn } = require("./evidence.js");
const reliance = require("./reliance.js");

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

/** The main limit: its first clause. The record keeps the rest. */
const mainLimit = left => sentence(String(left).split(/;|(?<=[a-z0-9)][.])\s+(?=[A-Z])/)[0]);

function report(rows, taskRoot, page) {
  const root = repoTop(taskRoot);
  const lines = rows.slice(-MOST).map(r => "- " + r.title + " (" + (r.rely && r.verdict === "measured" ? "" : r.verdict + ", ") + checkedBy(r) + "): " + (sentence(r.summary) || "no summary.") + figures(r.result?.data, r.summary)
    + (r.rely ? " " + reliance.line(r) : "")
    // The reason for a no or an unsure is the main limit already.
    + ((r.rely && r.rely.answer !== "yes") || !r.left || /^none\.?$/i.test(r.left.trim()) ? "" : " Limit: " + mainLimit(r.left)) + " " + (fault(root, rows, r) + " [" + (savedIn(root, taskRoot, r) || "not committed") + "]").trim());
  if (!lines.length) return "";
  return "Send this as your closing message. Correct anything that is wrong:\n\n" + lines.join("\n")
    + (rows.length > MOST ? "\n- " + (rows.length - MOST) + " earlier items are on the page." : "") + "\nRecords: " + page;
}

/** What makes a summary hard to read, or "". */
function dense(summary) {
  const text = String(summary || ""), numbers = (text.match(/(?<![\w.])\d[\d,]*(?:\.\d+)?/g) || []).length, words = text.split(/\s+/).filter(Boolean).length;
  const why = [numbers > 5 && numbers + " numbers", words > 50 && words + " words"].filter(Boolean);
  return why.length ? "The summary has " + why.join(" and ") + ". The owner reads it as the report: lead with the main result, and leave detail in the result file." : "";
}

module.exports = { report, dense, figures };
