# Web research: deriving negative and regression tests from a spec

Collected on 29 November 2026 by a research subagent (about 60 searches and page fetches). [S] marks a claim seen only in a search snippet, not on a fetched page. "(inference)" marks the agent's own reasoning. The arXiv numbers from 2026 were not re-fetched by the main session.

## Spec-grounded test generation (most relevant)

- Haeri & Ghelichi 2026, https://arxiv.org/html/2607.06636. The method splits the spec into K rules, writes one test per rule, and takes expected values from the spec, never the code. The share of tests failing correct code fell from 33% to 0% on 3 behavioural specs. Correct code came out 38 points more often. Doubling the test budget "barely helps". 26 tasks; code models Haiku 4.5, Sonnet 4.6 and Opus 4.8; tester Sonnet 4.6. The property-based variant caught 28/30 bugs. In 2 of 15 sets it rejected the trusted reference by inventing a rule.
- Tufano et al. (Google) 2026, https://research.google/pubs/grounding-ai-agents-in-contracts-an-empirical-evaluation-of-spec-driven-test-generation/. The agent first writes preconditions, postconditions and undefined behaviours, then tests. Bug detection rose 9.8 points (p=0.035).
- Konstantinou, Tambon & Papadakis 2026, https://arxiv.org/abs/2607.05139. Tests written after seeing faulty code detect 14% of faults; tests written independently detect 25%.
- Charoosaei, Richter & Papadakis 2026, https://arxiv.org/abs/2610.11835. 145 PRs: 8–17% of LLM regression tests enforce the fault, against 2.4–4.8% that reveal it. 83–91% of fault-enforcing tests still pass after later commits.
- Konstantinou, Degiovanni & Papadakis 2024, https://arxiv.org/abs/2410.21136. LLM oracles "mainly capture the actual program behavior".
- TOGA re-evaluation, https://arxiv.org/abs/2307.16023 [S]: more than 47% of assertions were false positives.
- TestGen-LLM (Meta), https://arxiv.org/abs/2402.09171 [S]: 75% built, 57% passed reliably, 25% raised coverage.

## Classic derivation

- Category-partition (Ostrand & Balcer, CACM 1988), via https://coursys.sfu.ca/2023sp-cmpt-276-d2/pages/CategoryPartition. Choices marked `[error]` get one test frame each and are not combined. In the FIND example this cut 678 frames to 125.
- NIST combinatorial testing [S]: most failures involve 3 or fewer interacting values. https://csrc.nist.gov/Projects/automated-combinatorial-testing-for-software/combinatorial-methods-in-testing/interactions-involved-in-software-failures

## Mutation testing

- Just et al. 2014 [S]: 73% of 357 real faults were coupled to mutants. https://homes.cs.washington.edu/~mernst/pubs/mutation-effectiveness-fse2014-abstract.html
- Meta ACH, FSE 2025, https://arxiv.org/html/2501.12862v1. 29% of LLM mutants built and survived; engineers accepted 73% of the resulting tests. 36% of a manual sample of mutants were equivalent.
- Google mutates only changed lines, with caps per line and per review. https://arxiv.org/abs/2102.11378
- LLM mutants against rule-based mutants: 88% against 42% real-fault detection, with more duplicates and equivalents. https://arxiv.org/abs/2406.09843

## Property-based testing

- Tanaka et al. 2025, https://arxiv.org/abs/2510.25297. Property tests and example tests each found 68.75% of bugs; combined, 81.25%.
- Maaz, DeVoe, Hatfield-Dodds & Carlini 2025 [S]: 56% of agent-written Hypothesis bug reports were real. https://arxiv.org/abs/2510.09907

## Glob semantics (Python docs)

- `fnmatch.fnmatch` applies `os.path.normcase`, which lowercases on Windows; `fnmatchcase` does not. `*` crosses `/` in fnmatch. https://docs.python.org/3/library/fnmatch.html
- `glob.translate` (3.13) and `PurePath.full_match` (3.13): `**` matches zero or more segments. `full_match` follows platform case rules. https://docs.python.org/3/library/pathlib.html
- `PurePath.match` treats `**` like `*` before 3.13 and matches relative patterns from the right. https://docs.python.org/3.12/library/pathlib.html
- gitignore: `*` and `?` never match `/`; `a/**/b` matches zero or more directories. https://git-scm.com/docs/gitignore

## Deep merge semantics

- RFC 7386 JSON merge patch: null deletes; arrays replace whole. https://www.rfc-editor.org/rfc/rfc7386
- Spring Boot: lists replace; maps merge per key. https://docs.spring.io/spring-boot/reference/features/external-config.html
- Hydra: `_self_` position decides whether the primary config beats its defaults. https://hydra.cc/docs/advanced/defaults_list/

## SlopCodeBench

- Paper, https://arxiv.org/abs/2603.24755. 36 problems and 196 checkpoints. The best agent passes 14.8% of checkpoints strictly. Error-test pass rate falls from 80.1% early to 62.2% late. "A mistake at C2 can zero out later checkpoints."
- Blog, https://gabeorlanski.github.io/posts/slop-code-bench. On file_backup agents "fail to respect the ordering in the examples given"; the author names an "inability to think of obvious edge cases for a spec".

## Cost of test-writing steps

- Chen et al. 2026, https://arxiv.org/html/2602.07900. 5,000 SWE-bench Verified runs. Switching test-writing on or off changed resolved tasks by 0–13 of 500 (not significant). Discouraging tests cut input tokens 33–49%; encouraging them raised GPT-5.2 input 9% and output 20%.
- Claude Code best practices, https://code.claude.com/docs/en/best-practices: "Give Claude something it can run that comes back pass or fail." A fault-hunting reviewer "will always find something", which leads to "tests for cases that can't happen".
