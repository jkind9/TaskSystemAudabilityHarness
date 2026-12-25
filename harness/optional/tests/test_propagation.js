'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');

test('provider-specific propagation hashes differ legitimately and wrong hashes are refused', () => {
  const { validateHookContexts } = require('../propagation.cjs');
  const revision = { claudeInstructionsSha256: 'aaa', instructionsSha256: 'bbb' };
  const contexts = { claude: 'Same behavior.\nShared harness loaded; instructions SHA256 aaa. Source: harness.', codex: 'Same behavior.\nShared harness loaded; instructions SHA256 bbb. Source: harness.' };
  assert.doesNotThrow(() => validateHookContexts(contexts, revision));
  assert.throws(() => validateHookContexts({ ...contexts, claude: contexts.codex }, revision));
  assert.throws(() => validateHookContexts({ ...contexts, claude: contexts.claude.replace('Same behavior', 'Other behavior') }, revision));
});
