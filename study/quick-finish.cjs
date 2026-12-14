'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');

const controller = path.resolve(__dirname, '../../../../quick121');
const load = file => require(path.join(controller, 'follow-up/unification', file + '.cjs'));
const { digest, install, tar } = load('drivers/materials');
const { scratch } = load('matched/preflight');
const archive = path.join(controller, 'kept-data/matched-quick121a/median-1-1-claude-queue-candidate.tar');
const control = process.argv.includes('--control');
// --revision <commit> replays any build. --control expects the timeout on a build without the stall fix.
const named = process.argv[process.argv.indexOf('--revision') + 1];
const revision = process.argv.includes('--revision') ? named
  : control ? 'cfb460260338ab017b4f682684373375433a63a2' : 'b435b4863eed8e26b364c48836abb3e3a23df199';
const runLast = process.argv.includes('--run-last');
const head = 'baf75d0bb68fc390b5fec6de365b20cdd00d1595';
const session = '32c204f2-e784-4988-8eb0-b53e67ae9260';
const summary = 'Added median(xs) in src/stats.js and made summary(xs) print mean and median. mean([]) and median([]) now return null. Tests cover odd, even and empty inputs; the test script printed ok.';

function restore(base) {
  // Use only the reviewed fixture, board, baseline and Git objects. Exclude hooks and local Git config.
  const repo = path.join(base, 'case/repo');
  execFileSync('git', ['init', '-q', repo], { windowsHide:true });
  execFileSync(tar, ['-xf',archive,'-C',base,...[
    'src','test','task_list','.git/index','.git/HEAD','.git/objects',
    '.git/refs/heads/master','.git/harness-task-baselines/00.json'
  ].map(file=>'case/repo/'+file)], {windowsHide:true});
  assert.equal(execFileSync('git', ['-C',repo,'rev-parse','HEAD'], {encoding:'utf8',windowsHide:true}).trim(),head);
  return repo;
}

function exercise(base, tools, profile, guard) {
  const repo = restore(base);
  const source = path.join(base,'case/source');
  fs.mkdirSync(source);
  const input = execFileSync('git', ['-C',path.dirname(__dirname),'archive',revision+':harness'], {windowsHide:true,maxBuffer:96*1024*1024});
  execFileSync(tar, ['-xf','-','-C',source], {input,windowsHide:true});
  const home = path.join(base,'case/worker/home');
  for (const name of ['tmp','local','roaming']) fs.mkdirSync(path.join(home,name), {recursive:true});
  install(source,home,'deployed',profile);
  guard.profileTemp(home);
  const env = profile.cleanEnv({...profile.isolatedEnv(home), PATH:guard.toolPath,
    NODE_OPTIONS:'--preserve-symlinks-main --preserve-symlinks --require='+tools.stdio,
    STUDY6_REPO_ROOT:repo, STUDY6_WALL_DEADLINE_MS:String(Date.now()+60000),
    CLAUDE_CODE_SESSION_ID:session});
  function task(args, identity=session) {
    const command = guard.command(path.join(tools.cleanTools,'node.exe'),
      [path.join(home,'.claude/task-system/task.js'), ...args],repo);
    const start = Date.now();
    const r = spawnSync(command[0],command.slice(1),{cwd:repo,env:{...env,CLAUDE_CODE_SESSION_ID:identity},
      encoding:'utf8',windowsHide:true,timeout:20000});
    console.log(args[0], Date.now()-start, 'ms', r.error?.code || r.status);
    if (control) {
      assert.equal(r.error?.code, 'ETIMEDOUT', 'The baseline no longer reproduces the timeout');
      return;
    }
    assert.ifError(r.error);
    // Builds with the finish guard refuse the order the live worker sent.
    if (args[0] === 'finish' && !runLast && /came after --run/.test(r.stderr)) return null;
    assert.equal(r.status,0,r.stderr);
    return r.stdout;
  }
  const check = ['node','test/stats.test.js'];
  const options = ['--summary',summary,'--left','none'];
  const args = runLast ? [...options,'--run',...check] : ['--run',...check,...options];
  console.log({base,revision,runLast});
  const refused = task(['finish','--item','median','--verdict','adopted',...args]) === null;
  const board = path.join(repo,'task_list');
  if (refused) console.log('refused: the summary came after --run');
  if (control || refused) {
    assert.equal(fs.readdirSync(path.join(board,'open')).length,1);
    assert.equal(fs.existsSync(path.join(board,'results.jsonl')),false);
    return;
  }
  const result = JSON.parse(fs.readFileSync(path.join(board,'results.jsonl'),'utf8'));
  assert.equal(result.item,'median');
  assert.equal(result.verdict,'adopted');
  const file = path.join(repo,result.result.path);
  assert.equal(digest(file),result.result.sha256);
  const receipt = JSON.parse(fs.readFileSync(file,'utf8'));
  assert.deepEqual(receipt.argv,args.slice(args.indexOf('--run')+1));
  assert.equal(receipt.exit,0);
  assert.equal(receipt.stdout.trim(),'ok');
  assert.equal(receipt.inputs.length,3);
  for (const [name,hash] of receipt.inputs) assert.equal(digest(path.join(repo,name)),hash);
  assert.equal(result.summary.includes(summary),runLast);
  assert.equal(receipt.digest,result.result.verified.digest);
  assert.deepEqual(fs.readdirSync(path.join(board,'open')),[]);
  assert.match(task(['next'],'independent-reader'),/Next: review\b/);
  // The live worker timed out before committing. Commit only the replay copy to check delivery.
  const git = (...args) => execFileSync('git',['-C',repo,...args],{env,windowsHide:true});
  git('add','--','src','test','task_list');
  git('-c','user.name=Offline','-c','user.email=offline@example.invalid','commit','-qm','Replay delivery');
  assert.ok(load('matched/evidence').ledger(repo,'median'));
  const {checks,caught,clean,closed,accepted} = load('matched/workloads').smallGrade(repo,head,'median');
  console.log({checks,caught,clean,closed,accepted});
  assert.equal(checks,7);
  assert.equal(caught,3);
  assert.ok(clean);
  assert.equal(closed,runLast);
  assert.equal(accepted,Number(runLast));
}

assert.equal(digest(archive),'2bcb0e023f9382b39cabe4c8348764eebd50f7c9b18e6bdda3e11a70f15ea705');
const {tools,e2e} = load('drivers/private-tools').privateRuntime();
const lib = name => require(path.join(e2e,name+'.cjs'));
const base = scratch(), root = path.join(base,'case');
const {canary} = lib('study7-support').casePaths(root);
const guard = lib('isolation').boundary(root,tools,canary);
try { exercise(base,tools,lib('profile'),guard); }
finally { guard.dispose(); }
