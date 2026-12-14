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
  return (english ? "## " + heading + "\n\n" + english + "\n\n" : "") + "Goal: " + goal;
}

function observed(args, previous) {
  const checks = args.checked.split(/; (?=[^;]+? -> )/).map(s => s.split(" -> "));
  const summary = args.summary?.trim();
  const facts = [];
  const failed = /^(?:failed\b|fail(?:ure)?(?:$|:)|error(?:$|:)|cancelled\b|exit (?:code )?[1-9]\d*\b|[1-9]\d* failed\b)/i;
  if (!args.run && (previous.length || checks.some(([, outcome]) => failed.test(outcome)))) {
    checks.forEach(([command, outcome], index) => {
      if (!outcome || (summary && (!failed.test(outcome) || summary.includes(outcome)))) return;
      const name = /^[\w-]+$/.test(command) ? command : "Check " + (index + 1);
      facts.push(name + " " + outcome + ".");
    });
  }
  if (previous.length) facts.push(previous.length === 1 ? "An earlier attempt failed." :
    previous.length + " earlier attempts failed.");
  const { counts, comparisons } = args.verified || {};
  if (counts) {
    facts.push(counts.pass + (counts.pass === 1 ? " test passed." : " tests passed."));
    if (counts.skipped || counts.todo) facts.push(counts.skipped + " skipped and " + counts.todo + " still to do.");
  } else if (comparisons) facts.push(comparisons + (comparisons === 1 ? " comparison passed." : " comparisons passed."));
  else if (args.verified && !summary) facts.push("The command exited successfully.");
  if (args.verified) facts.push("Commit the evidence with the work and verify the saved files before relying on it.");
  if (!facts.length) return "";
  args.summary = [summary, ...facts].filter(Boolean).join(" ");
  return [args.summary, /^none\.?$/i.test(args.left?.trim()) ? "" : args.left].filter(Boolean).join(" ");
}

function close(text, args) {
  const start = section(text, heading);
  if (!start) return text;
  const left = args.left?.trim();
  const outcomes = args.checked?.split(/; (?=[^;]+? -> )/).map(check => check.match(/ -> (.+)$/)?.[1]).filter(Boolean);
  const summary = args.summary?.trim() || (args.run ? "The check passed." : outcomes?.join(". "));
  const result = [summary, /^none\.?$/i.test(left) ? "" : left].filter(Boolean).join(" ");
  return result ? replaceSection(text, heading, start + "\n\n" + result) : text;
}

function copyExplanation(card, record) {
  const body = section(record, heading);
  if (!body) return card;
  if (section(card, heading)) card = card.replace(/^## In plain English[ \t]*\n[\s\S]*?(?=^## |(?![\s\S]))/m, "");
  return card.replace(/^## Goal/m, () => "## " + heading + "\n\n" + body + "\n\n## Goal");
}

module.exports = { opening, brief, observed, close, copyExplanation };
