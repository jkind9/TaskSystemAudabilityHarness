Workers use GPT-6 Luna or Claude Haiku 5.5 only. No Opus workers.
Nothing is installed, pushed or merged. Build only in private/candidate-overnight, a clone of 167ecf8. Never edit the live harness folder.
Token cap for the night: 150 million raw worker tokens. Add up the campaigns before each run and do not start one that would pass the cap.
Each candidate step must lower tokens per item, or earn its cost on a measure named in its item. Otherwise revert it.
Bars are set in the items before the run. Do not change a bar after seeing its result. Report misses as misses.
Never open or run the held-back DISCERN tasks (CRISPR, enhancer activity, single cell). Do not add wording that names DISCERN's faults or answers.
Results go in docs/harness-investigation/overnight-2026-12-23/, one file per item. Commit named files only, and leave other sessions' files alone.
At most four workers at once, and none while less than 3.5 GB of memory is free. FYLD work comes first.
If a service limit stops a run, note it and go on to the next item that needs no model. Resume the run later by its campaign name.
