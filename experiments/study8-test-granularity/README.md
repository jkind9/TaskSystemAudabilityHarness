# Per-test mutation scoring

## Finding

Named-test scoring recovered one detector that whole-file scoring discarded. The Superpowers intervals regression file had a clean-reference failure, so the whole-file control excluded it and missed the `accepts_unsafe` mutant. Of its eight named cases, seven passed both clean-reference runs. The case `endpoints must be safe integers` failed both runs on that mutant. The clean-reference failure remains listed as a false alarm.

| Queued suite | Named cases | Clean-reference sound | False alarms | Whole-file control | Per-test score |
| --- | ---: | ---: | ---: | ---: | ---: |
| Stock intervals | 13 | 13 | 0 | 5/5 | 5/5 |
| Everyday intervals | 14 | 14 | 0 | 5/5 | 5/5 |
| Superpowers intervals | 12 | 11 | 1 | 4/5 | 5/5 |
| **Total** | **39** | **38** | **1** | **14/15** | **15/15** |

Each named case ran twice on the clean reference and twice on each of five seeded mutants. A case is sound only if both clean runs pass; it detects a mutant only if both mutant runs fail. The sole false alarm is `test/regression.test.js` / `validates the whole input before returning, reporting type errors first`, which failed on both clean-reference runs.

## Reproduce

From this directory, run:

```powershell
node score.cjs
```

The script uses the existing private grader in offline mode and writes grader scratch under `C:\tmp\h6`. It reads the three saved queued interval submissions and the existing five interval mutants. It makes no model or network calls. The recorded run used Node v22.23.5.

`results.json` stores each overall exit and named outcome for both runs, plus the frozen whole-file score. Test names appear once per file in `testNames`; each run's `outcomes` vector uses that order, with `null` for a missing result. It omits raw TAP text. `testSha256` and each `sourceSha256` hash sorted relative file paths and contents with null-byte separators. `resultSha256` hashes the compact JSON data before the hash field is added. These fingerprints identify the measured test and implementation inputs and the saved result payload.

## Method and limits

Node's test runner emits named outcomes in TAP; its APIs, nested tests, and TAP reporter are documented in the [official test runner documentation](https://nodejs.org/api/test.html). Mutation testing compares outcomes on a reference program and seeded variants; see the foundational [DeMillo, Lipton, and Sayward paper](https://www.inf.pucrs.br/~zorzo/cs/demillo-mutants.pdf) and the empirical study [“Are Mutants a Valid Substitute for Real Faults in Software Testing?”](https://homes.cs.washington.edu/~rjust/publ/mutants_real_faults_fse_2014.pdf).

**Practical acceptance criterion:** require two clean-reference passes and two failures on the same mutant before crediting a named test as a detector; report every clean-reference failure separately. One failing case must not erase passing cases in its file. This small sample supports that scoring rule for these suites and mutants. It does not estimate performance on other projects, frameworks, or real defects. The parser handles Node TAP outcome lines and omits skipped and TODO cases; other reporters and test frameworks were not evaluated.
