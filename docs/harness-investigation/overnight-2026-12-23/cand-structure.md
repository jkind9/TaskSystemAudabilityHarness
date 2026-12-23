# Candidate 7: simpler structure

**Missed its main bar.** Commit `a265f6a` in the candidate copy. The harness is 266 lines larger than fixed dev, and the bar was no growth.

| Task system, without tests | Fixed dev | Candidate | Bar |
|---|---:|---:|---|
| Lines | 4,668 | 4,934 | No higher: **missed** |
| Files | 26 | 30 | none set |
| Complexity held by functions scoring over 10 | 49.0% | 47.6% | Not higher: met |
| Repeated 6-line blocks | 4 | 0 | none set |
| Import cycles | 0 | 0 | Not higher: met |

The new features added 292 lines. Defining shared helpers once removed 26 of them, and all four repeated blocks. The same scripted queue gives the same commands and the same amount of output before and after. Full suite: 444 tests, 0 failures, 2 skipped as before.

**What would meet the bar.** `task.js` still holds the retired task system, most of its 900 lines. The instructions no longer mention it. Removing it would shrink the harness below fixed dev. I left it in, because this step promised no change in behaviour and other projects' boards may still use those commands.

**For the owner:** may the retired commands (`new`, `start`, `move`, `ready`, `verify`, `audit`, `renumber` and `lint`) be removed? First check whether any board still uses them.
