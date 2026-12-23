The plan is docs/harness-investigation/next-version-plan.md. If an item and the plan disagree, stop and record it.
Workers and readers use GPT-6 Luna or Claude Haiku 5.5 only. No Opus workers.
Nothing is installed, pushed or merged. Build only on branch next in private/candidate-overnight, started from fa2be3b. Never edit the live harness folder.
Token cap for the whole queue: 40 million raw worker and reader tokens. Before each run, add up what this queue has used. Do not start a run whose most-allowed figure in the plan would pass the cap.
One change per commit. A change that misses its rule is reverted before the next item starts. Do not change a rule after seeing its result. Report misses as misses.
Do not open or run held-back DISCERN tasks (CRISPR, enhancer activity, single cell) before final-setup. After next-freeze, do not change the build.
Do not add wording that names DISCERN's faults or answers.
Results go in docs/harness-investigation/next-version/, one page per item, in plain English. Commit named files only, and leave other sessions' files alone.
At most four workers at once, and none while less than 3.5 GB of memory is free. FYLD work comes first.
If a service limit stops a run, note it and go on to the next item that needs no model. Resume the run later by its campaign name.
If an item is skipped, take it out of the waits of every later item: task.js queue rank <later id> <its rank> --remove-wait "<complete wait entry>". Otherwise the queue sticks.
Second round (items r2-*): the plan is docs/harness-investigation/next-version/round-2-plan.md. It has its own cap of 27 million raw worker and reader tokens. The 40 million cap above covers the first round only.
In the second round the build stays 1c82b25 unless r2-reviewer is adopted (r2-report missed its rule and was taken out). An adopted change is one commit on branch next after 1c82b25, tested before r2-coding and r2-analysis start.
