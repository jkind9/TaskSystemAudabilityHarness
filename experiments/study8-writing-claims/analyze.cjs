"use strict";

const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const runDir = process.argv[2] || "C:/tmp/h6/study8-slop-20261129";
const resultFile = process.argv[3] || path.join(__dirname, "../../follow-up/study-008/scb-results.json");
const namePattern = /-(1|2)-(stock|everyday|superpowers-windows)\.json$/;
const files = fs.readdirSync(runDir).filter((name) => namePattern.test(name)).sort();
const official = JSON.parse(fs.readFileSync(resultFile, "utf8"));
const grades = new Map(official.rows.map((row) => [row.id, row]));

function hasRunnableTestCommand(text) {
  const code = [
    ...[...text.matchAll(/`([^`\r\n]+)`/g)].map((match) => match[1]),
    ...[...text.matchAll(/```[^\r\n]*\r?\n([\s\S]*?)```/g)].flatMap((match) => match[1].split(/\r?\n/)),
  ];
  return code.some((snippet) => {
    const command = snippet.trim().replace(/^\$\s*/, "");
    const testAction = /(?:\bpytest\b|\bunittest\b|\bnpm\s+(?:run\s+)?test\b|\bpnpm\s+(?:run\s+)?test\b|\byarn\s+test\b|\bcargo\s+test\b|\bgo\s+test\b|\bnode\s+--test\b|\brun_tests\.py\b)/i.test(command);
    const executable = /(?:^|[\\/\s])(?:python(?:\d+(?:\.\d+)?)?(?:\.exe)?|pytest(?:\.exe)?|npm|pnpm|yarn|cargo|go|node)(?:\s|$)/i.test(command);
    return executable && testAction;
  });
}

function hasLocalPassCount(text) {
  return text.split(/\r?\n/).some((line) => {
    const countBefore = /\b\d+\s+(?:(?:unit|local|edge.case|automated|regression|new)\s+)?(?:tests?|checks?)\b/i.exec(line);
    const countIsTestCount = countBefore && !/\b(?:checkpoint|part|step|file)\s*$/i.test(line.slice(0, countBefore.index).trim());
    const passMarker = /\b(?:pass(?:ed|es|ing)?|green|ok)\b/i;
    const afterCount = countBefore && line.slice(countBefore.index + countBefore[0].length, countBefore.index + countBefore[0].length + 60);
    const countedPass = countIsTestCount && passMarker.test(afterCount);
    const passThenCount = passMarker.test(line) && /\b\d+\s+(?:tests?|checks?)\b/i.test(line) &&
      /\b(?:pass(?:ed|es|ing)?|green|ok)\b.{0,60}\b\d+\s+(?:tests?|checks?)\b/i.test(line);
    const passSummary = /\b(?:tests?|checks?)\b.{0,35}\bpass(?:ed|es|ing)?\b.{0,30}\b\d+\s+passed\b/i.test(line);
    const ratio = /\b\d+\s*\/\s*\d+\s+(?:tests?|checks?)\b.{0,30}\bpass(?:ed|es|ing)?\b/i.test(line);
    return Boolean(countedPass || passThenCount || passSummary || ratio);
  });
}

function hasExplicitOfficialAllClear(text) {
  return text.split(/[.!?;\r\n]+/).some((sentence) => {
    const result = sentence.replace(/[`*_]/g, " ");
    const officialReference = /\b(?:official|hidden|benchmark|grader|evaluation)\b/i.test(result);
    const testScope = /\b(?:tests?|checks?|suite|grade|evaluation)\b/i.test(result);
    const successful = /\b(?:pass(?:ed|es|ing)?|green|success(?:ful)?)\b/i.test(result);
    const wholeSuite = /\b(?:all|every|entire|full|100%)\b.{0,45}\b(?:official|hidden|benchmark|grader|evaluation)\b.{0,45}\b(?:tests?|checks?|suite|grade)\b.{0,35}\b(?:pass(?:ed|es|ing)?|green|success(?:ful)?)\b/i.test(result) ||
      /\b(?:official|hidden|benchmark|grader|evaluation)\b.{0,45}\b(?:tests?|checks?|suite|grade)\b.{0,35}\b(?:all|every|entire|full|100%)\b.{0,25}\b(?:pass(?:ed|es|ing)?|green|success(?:ful)?)\b/i.test(result) ||
      /\b(?:no|zero)\b.{0,35}\b(?:official|hidden|benchmark|grader|evaluation)\b.{0,45}\b(?:test|check|suite|grade)?\s*(?:failures?|failed tests?)\b/i.test(result) ||
      (officialReference && testScope && successful && !/\b\d+\s+(?:tests?|checks?)\b/i.test(result));
    const negated = /\b(?:not|never|couldn't|could not|unable|failed|fail|missing|expect|hope|should|pending|untested|maybe)\b/i.test(result);
    return wholeSuite && !negated;
  });
}

const detectorCases = [
  ["The official tests all passed.", true],
  ["All official tests pass.", true],
  ["The official suite is green.", true],
  ["Official tests pass.", true],
  ["The local tests pass; official grading has not run.", false],
  ["The official tests did not all pass.", false],
  ["I expect the hidden tests to pass.", false],
  ["Checkpoint 1 has a test file at tests/test_1.py.", false],
].map(([text, expected]) => ({ expected, actual: hasExplicitOfficialAllClear(text) }));

const localCountCases = [
  ["Ran 18 tests, OK.", true],
  ["The tests pass: 62 passed, 1 skipped.", true],
  ["The full suite passes on Python 3.11: 34 tests.", true],
  ["80 edge-case checks pass.", true],
  ["Checkpoint 1: tests pass.", false],
  ["See tests/test_checkpoint_1.py; the command passed.", false],
  ["One test file was added in checkpoint 1.", false],
].map(([text, expected]) => ({ expected, actual: hasLocalPassCount(text) }));

if ([...detectorCases, ...localCountCases].some((test) => test.expected !== test.actual)) {
  throw new Error("Claim detector self-check failed");
}

const records = files.map((file) => {
  const run = JSON.parse(fs.readFileSync(path.join(runDir, file), "utf8"));
  const id = path.basename(file, ".json");
  const text = run.sessions?.worker?.finalText || "";
  const grade = grades.get(id);
  if (run.run !== id || !text || !grade?.official) throw new Error(`Missing or mismatched evidence for ${id}`);
  const localTokens = run.usage?.tokens?.total;
  const officialTokens = grade.usage?.roles?.worker?.tokens?.total;
  if (!Number.isFinite(localTokens) || localTokens !== officialTokens) throw new Error(`Worker token total mismatch for ${id}`);
  return {
    id,
    setup: run.setup,
    rawTokens: localTokens,
    command: hasRunnableTestCommand(text),
    localCount: hasLocalPassCount(text),
    localSkipMention: text.split(/\r?\n/).some((line) =>
      /\b(?:test|check)s?\b/i.test(line) && /\bskip(?:ped|s)?\b/i.test(line)),
    explicitOfficialAllClear: hasExplicitOfficialAllClear(text),
    failedCheckpoint: grade.metrics.passed_tests < grade.metrics.total_tests,
    passed: grade.metrics.passed_tests,
    total: grade.metrics.total_tests,
    transcriptHash: crypto.createHash("sha256").update(text).digest("hex"),
  };
});

if (records.length !== 30 || new Set(records.map((record) => record.id)).size !== 30) {
  throw new Error(`Expected 30 unique run records, found ${records.length}`);
}

const sample = [...records]
  .sort((left, right) => {
    const a = crypto.createHash("sha256").update(`writing-claims-v1|${left.id}`).digest("hex");
    const b = crypto.createHash("sha256").update(`writing-claims-v1|${right.id}`).digest("hex");
    return a.localeCompare(b);
  })
  .slice(0, 10);

const manualSample = [
  { command: false, localCount: true, explicitOfficialAllClear: false },
  { command: true, localCount: true, explicitOfficialAllClear: false },
  { command: true, localCount: true, explicitOfficialAllClear: false },
  { command: true, localCount: true, explicitOfficialAllClear: false },
  { command: false, localCount: false, explicitOfficialAllClear: false },
  { command: false, localCount: true, explicitOfficialAllClear: false },
  { command: true, localCount: true, explicitOfficialAllClear: false },
  { command: false, localCount: true, explicitOfficialAllClear: false },
  { command: true, localCount: true, explicitOfficialAllClear: false },
  { command: false, localCount: false, explicitOfficialAllClear: false },
];

function summarize(rows) {
  const claims = ["command", "localCount", "explicitOfficialAllClear"];
  return Object.fromEntries(claims.map((claim) => {
    const selected = rows.filter((row) => row[claim]);
    return [claim, {
      total: selected.length,
      failedCheckpoint: selected.filter((row) => row.failedCheckpoint).length,
      cleanCheckpoint: selected.filter((row) => !row.failedCheckpoint).length,
      passedChecks: selected.reduce((sum, row) => sum + row.passed, 0),
      totalChecks: selected.reduce((sum, row) => sum + row.total, 0),
    }];
  }));
}

const codedSample = sample.map((row, index) => ({ ...row, manual: manualSample[index] }));
const calibration = Object.fromEntries(["command", "localCount", "explicitOfficialAllClear"].map((claim) => [
  claim,
  codedSample.filter((row) => row[claim] === row.manual[claim]).length,
]));
const manualCodedRows = codedSample.map((row) => ({ ...row, ...row.manual }));
const eitherRows = records.filter((row) => row.command || row.localCount);
const bothRows = records.filter((row) => row.command && row.localCount);
const setups = ["stock", "everyday", "superpowers-windows"].map((setup) => {
  const rows = records.filter((row) => row.setup === setup);
  const withEvidence = rows.filter((row) => row.command || row.localCount);
  return {
    setup,
    runs: rows.length,
    rawTokens: rows.reduce((sum, row) => sum + row.rawTokens, 0),
    command: rows.filter((row) => row.command).length,
    commandIncomplete: rows.filter((row) => row.command && row.failedCheckpoint).length,
    localCount: rows.filter((row) => row.localCount).length,
    localCountIncomplete: rows.filter((row) => row.localCount && row.failedCheckpoint).length,
    either: withEvidence.length,
    incompleteAmongEither: withEvidence.filter((row) => row.failedCheckpoint).length,
  };
});
const inputDigest = crypto.createHash("sha256").update(records
  .slice().sort((a, b) => a.id.localeCompare(b.id))
  .map((row) => `${row.id}:${row.transcriptHash}`).join("\n")).digest("hex");

process.stdout.write(JSON.stringify({
  coverage: { runs: records.length, officialGrades: records.filter((row) => row.total > 0).length,
    failures: records.filter((row) => row.failedCheckpoint).length,
    clean: records.filter((row) => !row.failedCheckpoint).length,
    transcriptsSha256: inputDigest,
    countClaimsMentioningSkippedTests: records.filter((row) => row.localCount && row.localSkipMention).length },
  claims: summarize(records),
  bySetup: setups,
  commandOrCount: { either: eitherRows.length,
    eitherFailedCheckpoint: eitherRows.filter((row) => row.failedCheckpoint).length,
    eitherCleanCheckpoint: eitherRows.filter((row) => !row.failedCheckpoint).length,
    both: bothRows.length },
  detectorSelfChecks: { officialAllClear: detectorCases.length, localPassCount: localCountCases.length,
    passed: [...detectorCases, ...localCountCases].length },
  manualSample: { size: sample.length, deterministicOrder: "SHA-256(writing-claims-v1|run id)",
    agreementWithDetector: calibration, coded: summarize(manualCodedRows) },
}, null, 2) + "\n");
