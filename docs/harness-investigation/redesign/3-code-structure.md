# Code structure and upkeep

## What we tested

Rules set before testing.

1. Warn above three nested control statements. On four successive nested conditions, warn only on the fourth. Stay quiet for four early returns. Drop on any error or if neither original saved Python run has a hit.
2. Substitute a length warning above 50 physical lines. Drop if it misses a deep function or flags a flat one in the examples or either saved run. Depth is the owner's target here. Neither test measures effort.
3. Put directory exclusions before descent in the lab's file scan. Keep only if maximum control depth falls, no helper is added, and the old and new scans give the expected paths and sizes on a temporary tree. Require the harness suite too.
