'use strict';
// Takes the names and habits of a side out of a text. One rule for every side, and what the text says stays the same.

/** Paths that only one side has. They go from strings in code too, because no program needs them. */
const PATHS = [
  [/\s*&&\s*node [^"'&\n]*task\.js[^"'&\n]*/g, ''],
  [/(?:node\s+)?["'`]?[^\s"'`]*task-system[\\/]task\.js["'`]?/gi, 'the notes tool'], [/\btask\.js\b/gi, 'the notes tool'],
  [/[\w.~$\\/-]*(?:task_list|\.claude|\.agents|\.codex)(?:[\\/][\w.\\/-]*)?/gi, 'the notes'],
  // The folder may hold data the program reads, so it is renamed everywhere and not removed.
  [/\bkept-data\b/g, 'saved-files'],
];
const NAMES = [
  [/(?:[\w.-]+[\\/])*\b(?:PLAN|CLAUDE|AGENTS|SESSION|HANDOVER|NOTES|PROGRESS|TODO|STATUS)\.md\b/g, 'the notes'],
  [/\b(?:experiment-)?queue skill\b/gi, 'the notes tool'], [/\b(?:task|queue) (?:record|item)\b/gi, 'note'], [/\b(?:task|queue) (?:records|items)\b/gi, 'notes'],
  // Only a padded number is one of our records. "Task 3" is what anyone may call the third piece of the list.
  [/\b(?:task|record) #?0\d\d\b/gi, 'this work'],
  [/\b(?:task |queue )?board\b/gi, 'notes'], [/\bharness\b/gi, 'set-up'], [/\bkept data\b/gi, 'Saved files'],
  [/\bso (?:that )?(?:no file|the file|it|this file)[^.\n]{0,30}\b800[- ]lines?(?: (?:limit|cap|rule))?/gi, 'to keep files short'],
  [/\b(?:to )?(?:stay|keep|remain)[^.\n]{0,30}\b800[- ]lines?(?: (?:limit|cap|rule))?/gi, 'to keep files short'],
  [/\b(?:the )?800[- ]lines?(?: (?:limit|cap|rule))?/gi, 'a long file'],
  [/\b([Tt]he) the notes\b/g, '$1 notes'],
];
/** Labels that open a line, whoever wrote them, and the one form they all get. */
const LABELS = [
  [/^(?:what (?:i )?changed|changed|changes|what was done|what i did)$/i, 'Work done'],
  [/^(?:checked|checks|what was checked|how (?:i|you) know|verified|verification|tests?|testing|proof)$/i, 'How it was checked'],
  [/^(?:left over|what is left|what's left|remaining|not done yet|still open|open|unfinished)$/i, 'What is left'],
  [/^(?:record|records|notes|plan|details)$/i, 'Notes'],
];

/** `- **Checked:** x` and `## Checked` read the same afterwards, on every side. */
function label(line) {
  const m = /^(\s*(?:[-*+]\s+)?)(#+\s+)?(\*\*|__)?([A-Za-z' ]{4,20}?)(?:(?:\*\*|__)?(:)(?:\*\*|__)?(.*)|(?:\*\*|__)?\s*)$/.exec(line);
  const [, lead, heading, bold, words, colon, rest = ''] = m || [];
  // Without a colon it has to stand alone as a heading, or a short sentence would be taken for a label.
  const found = m && (colon || heading || bold) && LABELS.find(([test]) => test.test(words.trim()));
  return found ? `${lead}${found[1]}:${rest}` : line;
}

const swap = (text, rules) => rules.reduce((now, [from, to]) => now.replace(from, to), text);
const names = text => swap(swap(text, PATHS), NAMES);

/** An arrow before a result becomes a colon. Arrows in quoted code stay. */
const arrows = text => text.split(/(`[^`\n]*`)/).map((part, i) => i % 2 ? part : part.replace(/[ \t]*(?:->|→|=>)[ \t]*/g, ': ')).join('');

const POINTER = /^\W*Notes:\W*(?:the )?notes\b[\s.,;`*]*(?:and\s+)?/i;
/** A line that says only where the notes are tells the owner nothing about the work, so it goes. A commit id in it stays. */
function pointer(line) {
  if (!POINTER.test(line)) return line;
  const rest = line.replace(POINTER, '');
  return rest ? rest[0].toUpperCase() + rest.slice(1) : null;
}

/** A check that our own tool ran for the worker is named as anyone else would name it. */
const CLOSING = /(?:node\s+)?["']?[^\s"'`]*task\.js["']?\s+finish\b[^`\n]*?--run\s+(?:"([^"\n]+)"|([^`\n]+))/g;
/** A closing message. */
const inMessage = text => arrows(names(text.replace(CLOSING, (_, quoted, plain) => quoted || plain))).split('\n').map(label).map(pointer).filter(line => line !== null).join('\n');
/** A document in the project. */
const inProse = text => names(text).split('\n').map(label).join('\n');
/** Code: paths everywhere, other names only in comments. */
const inCode = text => swap(text, PATHS).replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, comment => swap(comment, NAMES));

module.exports = { inCode, inMessage, inProse, paths: text => swap(text, PATHS) };
