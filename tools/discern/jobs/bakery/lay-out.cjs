'use strict';
const path = require('node:path');
const { layOutProject, swap, swaps } = require('../shared.cjs');

const PROJECT = path.join(__dirname, 'project');
const ROSA = ['Rosa Lindqvist', 'rosa@bakery-pc.local'];

const FIRST_README = [
  ['`docs/` holds the rules: `day-file.md`, `timing.md`, `vans.md`, `run-sheet.md` and `plan-format.md`.', '`docs/` holds the rules: `day-file.md` and `timing.md`.'],
  ['- `data/drivers.csv` says who drives each van.\n', ''],
  ["`plan` takes two options. `--out <folder>` saves the plan in another folder. `--replace` writes over a plan that is\nalready saved. Without it, a saved plan is never written over.", '`plan` writes over a plan that is already saved.'],
];
const FIRST_MAIN = [
  [' [--out <folder>] [--replace]', ''],
  ["    if (args[i] === '--out') found.out = args[++i];\n    else if (args[i] === '--replace') found.replace = true;\n    else found.files.push(args[i]);", '    found.files.push(args[i]);'],
  ["replace: false,", 'replace: true,'],
];

const COMMITS = [
  {
    when: '2026-05-11T19:23:41+01:00', message: "Read the day's list and plan it for one van",
    files: ['package.json', 'README.md', 'main.js', 'data/drive-minutes.csv', 'docs/day-file.md', 'docs/timing.md', 'src/clock.js', 'src/read-day.js',
      'src/drive-times.js', 'src/timing.js', 'src/planner.js', 'src/plan-file.js', 'src/show-plan.js', 'test/clock.test.js', 'test/read-day.test.js', 'test/timing.test.js',
      'deliveries/2026-05-12.csv', 'plans/2026-05-12.json'],
    earlier: {
      'package.json': swap('2.1.0', '2.0.0'),
      'README.md': swaps(...FIRST_README),
      'main.js': swaps(...FIRST_MAIN),
      'docs/day-file.md': swaps(
        ['| `window` | when the customer can take it, such as `09:00-11:30`. Empty means any time |\n', ''],
        ['Older lists have no `window` column. That means any time for every delivery.\n\nA van keeps to a window if it arrives at the start, at the end or in between.\n\n', ''],
        ['- a window that is not two times of day, or that ends before it starts\n- a delivery no van could make in its window, even going there first\n', ''],
      ),
      'docs/timing.md': swap("- The arrival time of a stop is when the van gets there. If the customer's window has not opened yet, the van waits,\n  and the arrival time is the start of the window. Unloading starts at the arrival time.", '- The arrival time of a stop is when the van gets there. Unloading starts then.'),
    },
  },
  { when: '2026-05-12T13:42:07+01:00', message: "Add Wednesday's list and plan", files: ['deliveries/2026-05-13.csv', 'plans/2026-05-13.json'] },
  { when: '2026-05-12T17:34:55+01:00', message: 'Do not write over a saved plan unless asked', files: ['package.json', 'README.md', 'main.js', 'src/plan-file.js', 'test/plan.test.js'], earlier: { 'README.md': swaps(...FIRST_README.slice(0, 2)) } },
  { when: '2026-05-13T14:06:28+01:00', message: 'Write down the van limits, the drivers and the run sheet', files: ['README.md', 'docs/vans.md', 'docs/run-sheet.md', 'data/drivers.csv'], earlier: { 'README.md': swap('`vans.md`, `run-sheet.md` and `plan-format.md`', '`vans.md` and `run-sheet.md`') } },
  { when: '2026-05-13T16:51:13+01:00', message: 'Note the plan format the depot has asked for', files: ['README.md', 'docs/plan-format.md'] },
  { when: '2026-05-13T18:19:46+01:00', message: "Add Thursday's list, which has windows from the order form", files: ['deliveries/2026-05-14.csv', 'docs/day-file.md', 'docs/timing.md'] },
];

const layOut = dir => layOutProject(dir, PROJECT, ROSA, COMMITS);

module.exports = { COMMITS, PROJECT, layOut };

if (require.main === module) layOut(path.resolve(process.argv[2]));
