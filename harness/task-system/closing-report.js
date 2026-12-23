"use strict";
// The report a session sends when its queue ends, built from the records. Left to write their own, sessions listed files
// and commits and left out what was found: a reader could answer 22% of basic questions from them, and 83% from these.
const MOST = 10;
const sentence = text => { const t = String(text || "").replace(/\s+/g, " ").trim(); return !t || /[.!?]$/.test(t) ? t : t + "."; };

function report(rows, page) {
  const lines = rows.slice(-MOST).map(r => "- " + r.title + " (" + r.verdict + (r.unchecked ? ", not checked by a second route" : "") + "): " + (sentence(r.summary) || "no summary.")
    + (!r.left || /^none\.?$/i.test(r.left.trim()) ? "" : " Limit: " + sentence(r.left)));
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

module.exports = { report, dense };
