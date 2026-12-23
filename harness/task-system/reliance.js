"use strict";
// Can the owner act on this result as it stands? The verdict says how an item ended; workers closed answers that said
// "do not use" as measured, so the record now asks for this separately.
const FLAG = '--rely "<yes|no|unsure>: <reason>"';
const RULE = "--rely: can the owner act on the main result as it stands? If two ways of getting the main number disagree and you cannot show which is right, it is not yes. A known limit that does not change the main result is still yes.";

/** Reads --rely into {answer, reason}. An item with no adoption rule needs no --verdict beside it. Throws what to correct. */
function read(a) {
  if (a.rely === undefined) return null;
  const m = /^\s*(yes|no|unsure)\b[\s:,.;-]*([\s\S]*)$/i.exec(a.rely);
  if (!m || !m[2].trim()) throw new Error("Give an answer and its reason: " + FLAG + ". Nothing was changed.");
  return { answer: m[1].toLowerCase(), reason: m[2].replace(/\s+/g, " ").trim() };
}

/** A result closed on the worker's word needs the answer. A check finish ran, or a run that failed, does not. */
function required(a) {
  if (["adopted", "measured"].includes(a.verdict) && a.result && !a.run && !a.rely) throw new Error("finish needs " + FLAG + ". " + RULE + " Nothing was changed.");
}

/** The flags that close `item`, for the line begin prints. */
const closing = item => (item.adoptIf ? "--verdict <adopted|not-adopted|inconclusive|failed> " : "") + FLAG;

const line = row => (row.rely ? "Rely on it: " + row.rely.answer + ", " + row.rely.reason.replace(/[.\s]+$/, "") + "." : "");

module.exports = { FLAG, RULE, closing, line, read, required };
