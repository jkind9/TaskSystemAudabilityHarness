"use strict";
const { section, replaceSection } = require("./lean-board.js");

const heading = "In plain English";
function opening(args, title, item) {
  const supplied = args.goal?.trim() || item?.goal || title;
  const embedded = section(supplied, heading);
  const goal = supplied.split(/^## In plain English[ \t]*$/m)[0].trim() || title;
  const original = item && goal === item.goal && section(item.text, heading);
  const english = args.english?.trim() || embedded || original || goal;
  if (/^## /m.test(english)) throw new Error("Give the explanation once, without section headings.");
  return { goal, english };
}

function brief(text) {
  const goal = section(text, "Goal"), english = section(text, heading);
  // begin and queue add store the goal as the explanation when none is given.
  return (english && english !== goal ? "## " + heading + "\n\n" + english + "\n\n" : "") + "Goal: " + goal;
}

function close(text, args) {
  const start = section(text, heading);
  if (!start) return text;
  const left = args.left?.trim();
  const outcomes = args.checked?.split(/; (?=[^;]+? -> )/).map(check => check.match(/ -> (.+)$/)?.[1]).filter(Boolean);
  const summary = args.summary?.trim() || (args.run ? "The check passed." : outcomes?.join(". "));
  const result = [summary, /^none\.?$/i.test(left) ? "" : left].filter(Boolean).join(" ");
  return result ? replaceSection(text, heading, result + "\n\n" + start) : text;
}

function copyExplanation(card, record) {
  const body = section(record, heading);
  if (!body) return card;
  if (section(card, heading)) card = card.replace(/^## In plain English[ \t]*\n[\s\S]*?(?=^## |(?![\s\S]))/m, "");
  return card.replace(/^## Goal/m, () => "## " + heading + "\n\n" + body + "\n\n## Goal");
}

module.exports = { opening, brief, close, copyExplanation };
