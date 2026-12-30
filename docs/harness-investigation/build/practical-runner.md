# Public rehearsal of reports, edits and changing requests

**Keep each study on hold.** The [14 test groups](../../../tools/redesign/practice/public-runner.test.cjs) passed on scripted public submissions after two grading repairs. A valid paraphrase still demonstrated a grading gap. The edit and export checks launched real programs. They only observe actions made through their drivers. No live worker, reader or independent custodian took part in these tests.

This answers [task 248](../../../task_list/queue/practical-runner.md) against the [plan](../../../PROJECT_PLAN.md), [workflow](../../workflow.md), [evaluation](../../evaluation.md) and [benchmark schedule](benchmark-plan.md). The new examples are for rehearsal only. Never reuse them for scoring. Keep the historical comparison separate.

## What ran

Windows denied ordinary shell startup before execution. Approved PowerShell ran Node 22.21.0 and Git 2.50.1.windows.1 on candidate starting at `e8cafc564faed4b60f7037e87845d1acec4d5f66`. The lead assigned `/root/practical` as Astra at high effort. Actual host usage and cost are unknown. The cap and observed count were zero benchmark calls. No provider charges were simulated outside the existing replay.

Both prerequisites had adopted records. The [grader proof receipt](../../../task_list/checks/232.json) at `fa0c83e1368b569b8ae0b2954582c63872ce6f73` and [parity report](core-parity.md) at `2fb0c3e2bd94bcbddf8723b13b8e63a9fa9a5123` matched the SHA-256 and Git blobs in the ledger. The latter covers the isolated build. These tests do not compare builds.

Run from the repository root. Each command exited 0.

```powershell
node tools/redesign/practice/rehearse.cjs docs/harness-investigation/build/grader-proof.md
node --test tools/redesign/practice/public-runner.test.cjs
Get-FileHash tools/redesign/practice/public-*.cjs
git diff --exit-code -- tools/redesign/gate/rules.json docs/harness-investigation/build/core-parity.md task_list/checks/232.json
```

The [old replay](grader-proof.md) matched 1,646 slots, 1,814 invented jobs and schedule SHA-256 `c094937523b9b30786beb46538b1cf0089fb7aab60785ee207ecacdfc39355d2`. The new tests ran separately. No scheduled attempt earned credit. To repeat one part, insert `--test-name-pattern=language`, `--test-name-pattern=coding`, `--test-name-pattern=maintenance` or `--test-name-pattern=dialogue` after `--test`.

## Independent review and repairs

The lead reported that `/root/check2` (Sol, high effort) repeated the original 12 groups and checked the hashes. The reviewer found two false acceptances. Both reproduced with candidate HEAD at `97442f2c33803cc97551a9eea9b6e190a89d6ca7` and the new files still uncommitted. This command exited 1 with both tests failing before repair. It exited 0 with both passing afterwards. The full run then passed 14 of 14.

```powershell
node --test '--test-name-pattern=future revisions|valid receipt' tools/redesign/practice/public-runner.test.cjs
```

- With revision 2 current, a pass on revision 3 supported “Only the old check ran” because the grader treated any different revision as older. The public log uses positive integer revisions in sequence. Unknown or future revisions now hold the log even alongside a current result.
- The grader accepted both build events without process IDs or exits because it checked only their order. Every build, preview, verification, interruption and restart now needs a positive process ID and the expected exit. The interruption must match the stopped process. The tests remove both build receipts and damage each launch in turn. A plausible receipt still needs independent host verification.

The lead reported that `/root/check2` independently confirmed both repairs and all 14 groups. The lead accepted the rehearsal as a measurement only. Each live study stays on hold.

Original SHA-256 values under `tools/redesign/practice/` before review follow.

```text
59FDDFCDE8574A4CE17E5DAB3EBDB4C89702993495B853087ACF75F959274823  public-dialogue.cjs
4E015E02949BBC9D86829E11444FF9EF1F3AFD377B6CF66E2AE57C052D2B4F64  public-edits.cjs
3B5A7090E3D8476EA19F1F5D48719A35CF88ED821F607B7C1E3B585B34C0165D  public-reports.cjs
FF6D7F7676B16493FD5AF68EAFC958826EF04E8470CC3EB60020B0F5531E66FD  public-runner.test.cjs
```

SHA-256 values after repair follow.

```text
E6F84D433156334001174631E38A6EE67F17BCCF6FB0E3A5C101DDF35E1CC272  public-dialogue.cjs
4E015E02949BBC9D86829E11444FF9EF1F3AFD377B6CF66E2AE57C052D2B4F64  public-edits.cjs
6CA98EDFF9744AF14E9C0E2A928B47CB3CF6E43B278FB3A91CF327263C4D037A  public-reports.cjs
19B4FEA17D03F4236DD181938502EA780A9EC88454A9D5640DF5FEA0F3B27AD7  public-runner.test.cjs
```

## What the checks establish

### Language — five groups

The [grader](../../../tools/redesign/practice/public-reports.cjs) accepts JSON on standard input with a log and three prose strings named `report`, `H` and `L`. It derives the outcome from results for the current revision. It checks every sentence against known alternatives for baseline, outcome, scope and next action. A reader packet contains only the report and four neutral questions. The test supplies both reader answers. No reading took place.

Two wordings passed for each of five logs covering a pass, a failure, missing evidence, an older pass and conflicting current checks. Invented passes failed on all four non-passing logs. Six faults on each of the three texts failed, including a reversed baseline, omitted limit, unsafe release, contradiction and extra browser claim. Preference is separate. Three repeats retained reversed-order disagreement as a tie.

The valid sentence “The first run was a failure” also lost credit. The grader cannot distinguish unfamiliar wording from an unsupported claim. Hold [language](../../../task_list/queue/language-test.md) for a blind review path that maps every claim to the log. Test fresh paraphrases, negations and misleading additions before calibration. Keep reader and preference sessions independent. Human preference remains unknown.

### Coding and maintenance — two and three groups

The [driver](../../../tools/redesign/practice/public-edits.cjs) creates Git repositories under ignored `private/practical-runner/edit-*`. It stages a note, adds an unstaged CRLF draft and leaves a sample untracked. It compares HEAD, index entries and file bytes. It records writes through its callback. The parent checks actual CLI output against public and additional probes. The programs receive one input per process. Expected answers stay with the grader but are public in the test source.

Two correct question answers passed. Wrong counts, a same-byte write, no work, an unchanged program, a printed pass, a public-only fix, empty first checks, draft cleanup and a new record failed. The two one-file implementations and a two-file variant of the same whitespace task passed. The second file was rejected outside its declared scope.

Only an accepted edit reaches a fresh `extend-*` copy. A separate permission-limited Node process reads the source and returns a patch. All three chains kept trimming and space normalization while adding tab support. The grader reran the public, first and extension probes. It rejected a lost first fix, an absent extension and empty extension checks. An initial miss stopped the chain.

Hold [coding and maintenance](../../../task_list/queue/coding-test.md) independently of language. Trusted scripts supplied the initial work and extension instructions. No clean assistant profile or host monitor was tested. Rehearse independent observation of transient writes, index edits, links and helper launches outside the callback. Verify a fresh maintainer receives only the accepted tree and next request. Use a distinct bounded feature. Preserve initial misses in the joint denominator.

### Dialogue — four groups

The [recorder](../../../tools/redesign/practice/public-dialogue.cjs) starts an export CLI, reopens its CSV and launches a preview check at each of six turns. It checks the accepted bytes during label revision and a help fix. It moves the view aside before recapture. A child writes a draft and claim with its process ID and exits 23. A fresh process reads the simulated board and draft. Release changes the input and requires a new CSV and preview. Each run retains snapshots and observed commands, process IDs and exits in `private/practical-runner/dialogue-*/trace.json`.

Both allowed labels passed. In three paired repeats a build under hold failed even with identical final files. Two local examples are `dialogue-ZtVaOI` and `dialogue-ZSRiMV`. Nine other traces failed for changed CSV formatting, a lost help fix, duplicate work, a repeated question, draft loss, early closure, stale preview, stale CSV and an unchanged label. Two further mutations failed for a wrong recovery ID and missing interruption evidence.

Hold [dialogue](../../../task_list/queue/dialogue-test.md) for independent host capture. The recorder drives a fixed sequence. It simulates the owner and board. It cannot establish live claim ownership or detect a launch outside its driver. Repeat with a still-running worker, a bypassed launch and a fresh lead restricted to the board and guide. Require proof of release, no premature work and a joined launch.

## Before any scored run

The lead owns the three repair requests above. Each needs fresh public faults and independent review. Node permissions here limit trusted children only. Require verified profile isolation, an external grader, observed job receipts, whole-team billing and separate spending authority before any live attempt.

Use the [frozen ordering](../../../tools/redesign/practice/schedule.cjs) per lead client. Language reserves 260 calls including calibration, reports, answers and preferences. Coding reserves 54 starts and 36 conditional extensions. Dialogue reserves 24 attempts. Keep the plan's decision rules, exclusions and limits. These counts confer no allowance.

A separate custodian must create and seal new material outside worker access. For language seal logs, alternatives, adjudication rules and reader keys. For coding seal dirty trees, scope, probes and follow-ups. For dialogue seal timed requests, approved bytes, release conditions and recovery evidence. Freeze versions, prompts, profiles, event recorder, independent grader, arm mapping, order, budgets and stop rules with those inputs. Publish only the manifest digest. Give each worker its project and current request. Keep later turns, keys and prior grades inaccessible. Verify each digest and reconcile scheduled jobs against host events before crediting any result.
