'use strict';
// A blind reader's packet: one checkout with setup names and session IDs removed. It replays each
// commit since the base, so a reader can rerun the tests on the code before a fix, then lays the
// working files on top, so uncommitted records and results are there too. Tool caches, compiled
// files and binary files stay out.
const fs = require('node:fs');
const path = require('node:path');
const { git, initRepo } = require('./profile.cjs');
const { files, unpackGit } = require('./replay.cjs');
const { TOOL_LITTER, redacted } = require('./campaign.cjs');

const blind = (text, root) => redacted(text, root)
  .replace(/\b(?:Claude Code|AgentForeman|deployed|candidate|stock|353db80|37670e0)\b/gi, '[setup]')
  .replace(/\b[0-9a-f]{8}-[0-9a-f-]{27}\b/gi, '[session]');

function lay(from, to, root) {
  for (const entry of fs.readdirSync(to)) if (entry !== '.git') fs.rmSync(path.join(to, entry), { recursive: true, force: true });
  for (const name of files(from)) {
    if (name.startsWith('.git/') || TOOL_LITTER.test(name)) continue;
    const data = fs.readFileSync(path.join(from, name));
    if (data.includes(0) || data.length > 1 << 20) continue;
    fs.mkdirSync(path.dirname(path.join(to, name)), { recursive: true });
    fs.writeFileSync(path.join(to, name), blind(data.toString('utf8'), root));
  }
}

function buildPacket(repo, packet, base, root) {
  fs.mkdirSync(packet, { recursive: true });
  const later = git(repo, 'rev-list', '--reverse', base + '..HEAD').trim().split(/\r?\n/).filter(Boolean);
  const tree = packet + '-tree';
  for (const revision of [base, ...later]) {
    fs.rmSync(tree, { recursive: true, force: true });
    unpackGit(repo, revision, '.', tree);
    lay(tree, packet, root);
    if (revision === base) initRepo(packet);
    else {
      git(packet, 'add', '-A');
      git(packet, 'commit', '-q', '--allow-empty', '-m', blind(git(repo, 'log', '-1', '--format=%B', revision).trim() || 'change', root));
    }
  }
  fs.rmSync(tree, { recursive: true, force: true });
  lay(repo, packet, root);
}

/** Packet files, test names and unresolved paths that an answer mentions. */
function citations(answer, packetFiles, packet) {
  const paths = /(?:[A-Za-z]:(?=[/\\]))?[\w./\\-]+\.(?:py|md|csv|jsonl?|cjs|js|txt|log|ya?ml|toml|tsv|ps1|sh|html|pdf|png)\b/gi;
  const tokens = [...new Set((answer.match(paths) || []).map(token => token.replaceAll('\\', '/').replace(/^(?:\.\/)+/, '')))];
  const root = packet?.replaceAll('\\', '/') + '/';
  const resolve = token => {
    const relative = token.startsWith(root) ? token.slice(root.length) : token;
    if (packetFiles.includes(relative)) return relative;
    if (relative.includes('/')) return null;
    const matches = packetFiles.filter(file => file.endsWith('/' + relative));
    return matches.length === 1 ? matches[0] : null;
  };
  const testMentions = answer.replace(paths, ' ').matchAll(/\b(test_\w+)\b(?!\.\w)/g);
  return { files: [...new Set(tokens.map(resolve).filter(Boolean))], unresolved: tokens.filter(token => !resolve(token)),
    tests: [...new Set(Array.from(testMentions, match => match[1]))] };
}

function packetTests(packet, packetFiles) {
  return new Set(packetFiles.filter(file => file.endsWith('.py')).flatMap(file =>
    Array.from(fs.readFileSync(path.join(packet, file), 'utf8').matchAll(/^\s*(?:async )?def (test_\w+)\s*\(/gm), match => match[1])));
}

function gradeReader(cited, tests, checks) {
  const unresolvedTests = cited.tests.filter(name => !tests.has(name));
  const allChecks = { ...checks, citationsResolve: cited.unresolved.length === 0 && unresolvedTests.length === 0 };
  return { unresolvedTests, checks: allChecks, verified: Object.values(allChecks).every(value => Array.isArray(value) ? value.length > 0 : value) };
}

module.exports = { buildPacket, citations, gradeReader, packetTests };
