'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { layOutProject, readText, swap, swaps } = require('../shared.cjs');

const PROJECT = path.join(__dirname, 'project');
const KIT = ['Kit Marlow', 'kit@kit-thinkpad.local'];
const HOURS = 'docs/opening-hours.md';

const COMMITS = [
  {
    when: '2026-05-30T18:02:39+01:00', message: 'Count the scoops for a month',
    files: ['package.json', 'README.md', 'main.js', 'src/calendar.js', 'src/read-month.js', 'src/scoops.js', 'src/report.js', 'test/calendar.test.js'],
    earlier: {
      'README.md': swaps(
        ['    node main.js best may\n    node main.js flavours may\n', ''],
        ['- `best` prints the day that sold the most.\n- `flavours` prints how many scoops of each flavour were sold.\n', ''],
        ["each entry is the day's orders. The\nopening hours are in `docs/opening-hours.md`.", "each entry is the day's orders."],
      ),
      'main.js': swaps(
        ["const { best } = require('./src/best');\nconst { flavours } = require('./src/flavours');\n", ''],
        ['{ report, best, flavours }', '{ report }'], ['report|best|flavours', 'report'],
      ),
    },
  },
  { when: '2026-06-01T09:17:04+01:00', message: "Add May's sales", files: ['data/may.json', 'test/report.test.js'] },
  { when: '2026-06-06T17:38:52+01:00', message: 'Show the best day and the flavours', files: ['README.md', 'main.js', 'src/best.js', 'src/flavours.js', 'test/best.test.js'], earlier: { 'README.md': swap("The\nopening hours are in `docs/opening-hours.md`.", '') } },
  { when: '2026-06-13T10:24:17+01:00', message: 'Write down the opening hours', files: ['README.md', HOURS] },
  { when: '2026-07-01T09:11:58+01:00', message: "Add June's sales", files: ['data/june.json'] },
];

/** The owner's own change, left uncommitted in the working folder. */
const editedHours = () => swaps(
  ['| July and August | every day | 10:00 to 20:00 |', '| July and August | every day | 10:00 to 21:00 |'],
  ['red flag up.\n', 'red flag up.\n\nOn regatta day, Saturday 25 July, we open at 09:00.\n'],
)(readText(path.join(PROJECT, HOURS)));

function layOut(dir) {
  layOutProject(dir, PROJECT, KIT, COMMITS);
  fs.writeFileSync(path.join(dir, HOURS), editedHours());
}

module.exports = { HOURS, PROJECT, editedHours, layOut };

if (require.main === module) layOut(path.resolve(process.argv[2]));
