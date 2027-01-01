# Commands

Each prints plain lines and nothing else. Money is in pounds with two decimals, such as `12.50`. Names are in the order of
the alphabet unless it says otherwise here. Of the commands below, only `customers` is there so far.

| Command | What it prints |
|---|---|
| `customers` | Everybody who is still with us: `<name>, <street>` |
| `owed` | Who has paid less than their cleans cost, and how much is missing: `<name> <pounds>` |
| `due <date>` | Who is still with us and whose last clean is at least as long ago as the time between two cleans: `<name>, <date of the last clean>`. The longest ago comes first, and the same day goes by name. |
| `street <street>` | Who is still with us in that street: `<name>` |
| `slip <name>` | Four lines: `Dear <name>,`, then `Your windows were cleaned on <date of the last clean>.`, then `We come every <number as a word> weeks.`, then the name or names we sign with |
| `takings <month>` | What the cleans of a month such as `2026-03` cost, for each street that had one: `<street> <pounds>`. The last line is `Total <pounds>` |
| `find <text>` | Everybody with that text anywhere in their name, in capitals or not, also those who moved away: `<name>, <street>` |
