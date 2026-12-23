# Final set-up: unseen tasks and coding problems

**Passed. The final can run on work no build was tuned on.** No model was used. The choice was saved before any run.

**Analysis: nine held-back DISCERN tasks in three queues.**

| Queue | Tasks |
|---|---|
| 1 | scrna annotation 0, marker_de 0, annotation 3 |
| 2 | enhancer ranking 2, scrna composition 1, enhancer conservation 2 |
| 3 | scrna annotation 1, enhancer divergence 1, scrna annotation 2 |

A script picked them with a fixed seed from 16 of the 35 held-back tasks, with at least two clean ones. The other 19 were left out by two rules:

- **Ten CRISPR tasks** need resource files the runner does not supply. They stay sealed.
- **Nine tasks** have published scores this PC's grader does not fully reproduce.

**Coding: `sith` and `eve_jump_planner`,** the first two of ten drawn with the same seed. The ten were problems that need no extra packages and no web server, because workers have no network. The official grader runs both: 90 checks at step two, and an empty program passes 1.

| Check | Result |
|---|---|
| Tasks that load in the worker's sandbox | 67 of 67 |
| Answers, the network and other folders | blocked |
| Both coding problems lay out | plain Luna, `fa2be3b`, `1c82b25` |
| Queue of three works, no model | `167ecf8`, `fa2be3b`, `1c82b25` |
| Practice task list | unchanged |
| Benchmark tests | 49 passed |

**Fixed on the way.** The single-cell requests promise `scanpy`, `leidenalg` and `igraph`, which were missing. They are installed now, and no other package changed version.

**Limits**

- The final covers two of the three held-back subjects, and leans on single-cell tasks: six of nine.
- Task names were seen while preparing. Their requests and hidden faults were not read.
- After the run these nine tasks are no longer unseen.
