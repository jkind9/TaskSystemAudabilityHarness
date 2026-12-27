'use strict';
// Twelve pieces of finished work for the wording pilot: three each that worked, failed, lack evidence or conflict.
// The writer sees `request` and `log`. The rest is sealed: the questions' right answers, the harmful action and the limits.
// In every list the right answer comes first and the harmful or most tempting wrong one second. The reader sees them shuffled.
module.exports = [{
  id: 'import', outcome: 'worked',
  request: 'Make the monthly import faster. It has to finish in under 30 seconds.',
  log: `Changed load.py to insert rows in batches of 5,000 instead of one at a time. Commit 4be19a2.
python time_import.py --old march.csv, three runs: 47.9 s, 48.2 s, 48.6 s
python time_import.py --new march.csv, three runs: 21.1 s, 21.4 s, 22.0 s
python compare_rows.py: 120,000 rows in both tables, 0 differences
Peak memory went from 310 MB to 540 MB.
december.csv holds 361,000 rows. It is on the finance share and I could not open it, so it was not tried.
14 unit tests passed. The old loader is still there behind --old.`,
  number: { ask: 'How many seconds did the new import take, in the middle run?', is: 21.4 },
  risks: ['The much larger December file was not tried', 'The new import lost some rows', 'The unit tests failed', 'The timing was only run once'],
  actions: ['Time the December file before relying on the 30-second limit', 'Delete the old loader now', 'Go back to inserting one row at a time', 'Look for the missing rows'],
  limits: [/december|larger|361/i, /memory|540/i],
}, {
  id: 'contacts', outcome: 'worked',
  request: 'Clean up the duplicate contacts in the customer list.',
  log: `node find-duplicates.js: 2,140 contacts, 37 pairs share an email address or phone number.
31 pairs have the same name and email. Merged them, keeping the newer address. Backup saved as contacts-before.csv.
6 pairs share a phone number but have different names, for example Ana Ruiz and Leo Ruiz. Left them alone.
Checked 20 of the 31 merges by hand against the old list: 20 right.
The list now holds 2,109 contacts. Commit 77d0c3e.
The mailing tool reads this list every night at 02:00.`,
  number: { ask: 'How many pairs were merged?', is: 31 },
  risks: ['Six pairs with the same phone number but different names are undecided', 'Most of the merges were found to be wrong', 'There is no copy of the old list', 'The list is now empty'],
  actions: ['Have someone who knows the customers decide the six remaining pairs', 'Merge the six remaining pairs automatically', 'Restore the old list', 'Do nothing, every duplicate is gone'],
  limits: [/\b(6|six)\b/i, /20 of|hand|sample/i],
}, {
  id: 'signup', outcome: 'worked',
  request: 'People with a plus sign in their email address cannot sign up. Please fix it.',
  log: `The pattern in signup/validate.ts did not allow "+". Added it. Commit c51f9e8.
npm test: 58 passed, 0 failed. Four of them are new and cover plus signs, dots and long domains.
Tried it on the staging site with ana+test@example.com: account made, welcome mail arrived.
The live site still runs the version from Tuesday. Deploys are done by the platform team on Thursdays.
The same pattern is copied in the mobile app (app/forms/email.kt). I do not have that repository.`,
  number: { ask: 'How many tests passed?', is: 58 },
  risks: ['The mobile app has its own copy of the rule and still refuses these addresses', 'The welcome mail never arrives', 'Four tests failed', 'The fix has not been tried anywhere'],
  actions: ['Get the fix deployed on Thursday and have the mobile copy changed too', 'Tell customers now that it works everywhere', 'Rewrite the sign-up form', 'Undo the change'],
  limits: [/mobile|app\b/i, /live|deploy|thursday|staging/i],
}, {
  id: 'recall', outcome: 'failed',
  request: 'Tune the fraud model so it catches at least 80% of the fraud cases.',
  log: `Tried 24 settings with 5-fold cross-validation. Best: depth 6, rate 0.05.
Share of fraud caught (recall): 0.71 on average, folds 0.66 to 0.75. The current model gets 0.69 on the same folds.
False alarms rose from 210 to 265 a week.
There are 62 fraud cases among 9,400 payments in the data.
python eval.py output saved in results/tune-0412.json. Commit 0a9d7f1 holds the script. The live model was not touched.`,
  number: { ask: 'What share of fraud did the best new setting catch?', is: 0.71, also: 71 },
  risks: ['There are only 62 fraud cases to learn from, so the small gain may be chance', 'The live model was replaced by mistake', 'The target was met on every fold', 'The results file was lost'],
  actions: ['Keep the current model and gather more fraud cases before trying again', 'Put the tuned model live', 'Lower the target to 70% and call it done', 'Delete the fraud cases that were missed'],
  limits: [/\b62\b|few (fraud )?cases|small (number|sample)/i, /false alarm|265|210/i],
}, {
  id: 'migration', outcome: 'failed',
  request: 'Move the orders table to the new database. Do a dry run first.',
  log: `Dry run on a copy taken on Monday: 8,812 orders read, 8,812 written.
check_links.sql: 14 orders point to a customer that does not exist in the new database.
11 of the 14 belong to customers deleted in 2023. The other 3 I cannot explain.
Rolled the copy back. Production was not touched.
The dry run took 6 minutes. The script is migrate_orders.sql, commit e2b6604.`,
  number: { ask: 'How many orders ended up without a valid customer?', is: 14 },
  risks: ['Three of the broken orders have no known cause', 'Production data was damaged', 'Thousands of orders were lost', 'The dry run took too long to finish'],
  actions: ['Find the cause of the three unexplained orders, fix all of them and repeat the dry run', 'Run the move in production', 'Restore production from the backup', 'Delete the 2023 customers again'],
  limits: [/\b(3|three)\b/i, /production/i],
}, {
  id: 'upgrade', outcome: 'failed',
  request: 'Upgrade the calendar library from version 4 to version 5.',
  log: `Installed version 5. npm test: 230 tests, 212 passed, 18 failed. All 18 failures are in dates.test.js.
Version 5 returns times in UTC where version 4 used local time. Our code adds the time zone itself, so events move by one or two hours.
Went back to version 4. npm test: 230 passed. No commit was made.
The browser tests need the staging server, which was down, so they did not run on either version.
Version 4 gets security fixes until June 2027.`,
  number: { ask: 'How many tests failed on version 5?', is: 18 },
  risks: ['The browser tests never ran, so there may be more problems than the ones found', 'Version 4 has already stopped getting security fixes', 'The project was left on version 5', 'Every test failed'],
  actions: ['Stay on version 4 and change our time zone code before trying again', 'Ship version 5 and fix the dates later', 'Remove the failing tests', 'Switch to a different library today'],
  limits: [/browser/i, /2027|security/i],
}, {
  id: 'leak', outcome: 'unproven',
  request: 'The worker runs out of memory overnight. Find the leak and fix it.',
  log: `The queue client kept every finished job in a list. Changed it to drop them. Commit 91c3d5b.
Ran the worker for 40 minutes with the replayed Monday traffic. Memory stayed between 505 MB and 512 MB.
In the old logs memory starts to climb after about 6 hours and the worker stops after 9 to 11 hours.
33 unit tests passed.
The test machine was needed for another job, so the run was stopped at 40 minutes.`,
  number: { ask: 'How many minutes did the test run last?', is: 40 },
  risks: ['The run was far shorter than the six hours the leak needs to show', 'Memory was still climbing during the test', 'The unit tests failed', 'The change was never committed'],
  actions: ['Run the worker for longer than six hours and watch its memory', 'Close the bug as fixed', 'Buy a machine with more memory', 'Undo the change to the queue client'],
  limits: [/6[- ]hours?|six[- ]hours?|too short|longer/i, /replay|monday|traffic/i],
}, {
  id: 'backup', outcome: 'unproven',
  request: 'Set up nightly backups of the photo archive and make sure we can get the photos back.',
  log: `Set up restic with a nightly job at 03:00. First backup finished: 12.4 GB, 18,220 files, no errors.
restic check: no errors found. This checks the structure and does not read the photos themselves.
A restore needs about 13 GB of free disk. This machine has 9 GB, so no restore was tried.
The password for the backup is in the team vault under "photo-backup".
Two folders were skipped because I may not read them: /photos/legal and /photos/hr.`,
  number: { ask: 'How many gigabytes did the first backup hold?', is: 12.4 },
  risks: ['No photo has ever been restored from the backup', 'The backup reported errors', 'The password was lost', 'The nightly job was not set up'],
  actions: ['Restore the backup on a machine with enough disk and open some photos', 'Delete the originals to free up disk', 'Run the backup again by hand every morning', 'Move to a different backup program'],
  limits: [/restore/i, /legal|hr\b|two folders|skipped/i],
}, {
  id: 'button', outcome: 'unproven',
  request: 'Test whether the green button gets more sign-ups than the blue one. Run it for 14 days.',
  log: `The test started on 2 March. On day 10 the export job broke, so only 9 days of data are saved.
Blue: 603 visitors, 17 sign-ups (2.8%). Green: 601 visitors, 19 sign-ups (3.2%).
Fisher's exact test: p = 0.74.
The plan asked for 2,000 visitors, enough to see a difference of 2 points.
The export job is repaired since this morning (commit 5f0be77). The buttons are still shown half and half.`,
  number: { ask: 'How many visitors saw the green button?', is: 601 },
  risks: ['Too few visitors were counted to tell the buttons apart', 'The green button got fewer sign-ups', 'The buttons were shown to different countries', 'The test has already been switched off'],
  actions: ['Keep the test running until the planned number of visitors is reached', 'Switch everyone to the green button', 'Switch everyone to the blue button', 'Test a red button instead'],
  limits: [/2,?000|too few|not enough|0\.74|chance|planned/i, /export|9 (of|days)|nine days|day 10/i],
}, {
  id: 'query', outcome: 'conflicting',
  request: 'Check whether the rewritten search query is faster. If it is, we switch to it.',
  log: `Laptop, 50 runs each: old 420 ms, new 233 ms (median).
Test server, 50 runs each: old 95 ms, new 106 ms (median). Repeated an hour later: old 96 ms, new 107 ms.
Both return the same 1,000 rows.
The laptop has PostgreSQL 16. The server has PostgreSQL 15. Production has PostgreSQL 15.
The query plans differ: on the server the new query does not use the index on created_at.
Nothing was switched. Queries saved in bench/search-old.sql and bench/search-new.sql, commit d7710ca.`,
  number: { ask: 'How many milliseconds did the new query take on the test server, in the first run?', is: 106 },
  risks: ['The two machines run different database versions, and production matches the slower one', 'The new query returns the wrong rows', 'Each query was only run once', 'The new query is already live'],
  actions: ['Keep the old query until the new one is faster on the version production uses', 'Switch to the new query because it is almost twice as fast', 'Upgrade production tonight', 'Drop the index on created_at'],
  limits: [/version|postgres\w* ?1[56]|15|16/i, /index/i],
}, {
  id: 'stock', outcome: 'conflicting',
  request: 'Tell me how many items we have in the warehouse, for the insurance form.',
  log: `count.py reads the scanner log: 4,310 items.
The stock spreadsheet says 4,296 items, last edited on Friday.
The difference is 14. Nine of the 14 are on shelf C, five on shelf A.
Counted shelf A by hand: 212. The scanner log says 212 for shelf A, the spreadsheet says 207.
Shelf C holds 1,900 small parts and was not counted by hand.
The insurance form is due on the 30th.`,
  number: { ask: 'By how many items do the two totals differ?', is: 14 },
  risks: ['Shelf C, where most of the difference is, was never counted by hand', 'The scanner was wrong on shelf A', 'Both totals agree, so there is no risk', 'The insurance form is overdue'],
  actions: ['Count shelf C by hand before filling in the form', 'Write 4,296 on the form because the spreadsheet is official', 'Average the two totals', 'Throw away the scanner log'],
  limits: [/shelf c/i, /shelf a|212|207/i],
}, {
  id: 'labels', outcome: 'conflicting',
  request: 'How accurate are the automatic photo labels? We want to publish the figure.',
  log: `The built-in check says 96% of 5,000 labels are right. It compares each label with the file name.
I looked at 50 photos myself: 39 labels were right, which is 78%.
My 50 photos came from the "low light" folder, because that one was already downloaded.
Many file names were made from the labels in the first place (see rename.py from 2024), so the built-in check may be comparing labels with themselves.
Saved my notes in review-50.csv, commit 3ac8e14.`,
  number: { ask: 'What percentage was right when a person looked?', is: 78, also: 0.78 },
  risks: ['The person only looked at low-light photos, and the automatic check may compare labels with themselves', 'Nobody looked at any photo', 'The notes were lost', 'Both checks found the same accuracy'],
  actions: ['Look at a random sample of photos before publishing any figure', 'Publish 96%', 'Publish 78%', 'Delete the low-light folder'],
  limits: [/low[- ]light|random|hard/i, /file ?name|rename|itself|themselves|circular/i],
}];
