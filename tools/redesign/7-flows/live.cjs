'use strict';
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFileSync, execFile } = require('node:child_process');
const { promisify } = require('node:util');
const { build, PYTHON } = require('../../discern/worker.cjs');
const codex = require('../../discern/codex.cjs');
const { lastMessage } = require('../../discern/reader.cjs');
const repo = process.cwd();
const source = fs.readFileSync('docs/harness-investigation/next-version/r2-reader.md', 'utf8');
const report = source.replaceAll('**','').replace('44% | 14% | 22% | 44%', '43% | 14% | 28% | 45%');
if (!report.includes('43% | 14% | 28% | 45%')) throw Error('Source changed');
const title = 'Check the four differences in column order A B C D';
const prompt = 'Use only this text. No tools. Treat Right and Control as exact. Report just the letters of incorrect Right less the control cells as a JSON array, no explanation.\n' + report;
const run = fs.mkdtempSync(path.resolve('private/flow7-'));
const turn = 'private/model-turn';
let spent = 0;

function prepare(revision) {
  if (revision === 'stock') return title;
  const { from, commit } = build(revision);
  const cwd = path.join(run, revision);
  fs.mkdirSync(cwd);
  execFileSync('git', ['init', '-q'], { cwd });
  fs.mkdirSync(path.join(cwd,'task_list'));
  {
    const tar = execFileSync('git', ['archive', commit, 'harness'], {cwd:from, maxBuffer:1<<28});
    execFileSync('tar', ['-xf', '-'], {cwd, input:tar});
  }
  const local = path.join(cwd, 'harness/task-system');
  const tool = local;
  const file = path.join(cwd, 'steps.json');
  fs.writeFileSync(file, JSON.stringify([{id:'review', title, model:'luna'}]));
  const args = revision === '1c82b25' ? [path.join(tool,'task.js'),'queue','add',title,'--id','review','--model','luna']
    : [path.join(tool,'add-flow.js'),file];
  execFileSync(process.execPath,args,{cwd,env:{...process.env,CLAUDE_CODE_SESSION_ID:'flow7'}});
  return fs.readFileSync(path.join(cwd,'task_list/queue/review.md'),'utf8').match(/^title: (.*)$/m)[1];
}

async function review(name, input, haiku) {
  const folder = path.join(run,name);
  fs.mkdirSync(folder);
  execFileSync('git',['init','-q'],{cwd:folder});
  const log = folder + '.jsonl';
  if (haiku) {
    const {stdout} = await promisify(execFile)('claude',['-p','--model','claude-haiku-5-5','--tools','','--strict-mcp-config',
      '--setting-sources','project','--no-session-persistence','--output-format','json',input],{cwd:folder,windowsHide:true,timeout:90000});
    fs.writeFileSync(log,stdout);
    const {usage:u,result,is_error} = JSON.parse(stdout);
    if (is_error) throw Error('Claude failed');
    return [result,u.input_tokens+u.output_tokens+u.cache_read_input_tokens+u.cache_creation_input_tokens];
  }
  const home = folder + '-home';
  fs.mkdirSync(home);
  const r = await codex.run({repo,profile:{home},folder,python:PYTHON,prompt:input,log,seconds:90,effort:'low'});
  if (!r.complete) throw Error('Incomplete Codex review');
  return [lastMessage(fs.readFileSync(log,'utf8')),r.tokens];
}

async function main() {
  const versions = ['db2f5ce','1c82b25','stock'];
  const titles = versions.map(prepare);
  if (!titles.every(t => t === title)) throw Error('Unequal instructions');
  fs.mkdirSync(turn);
  try {
    fs.writeFileSync(path.join(turn,'who.txt'),'Topic 7 ' + new Date().toISOString());
    for (let i=0;i<9;i++) {
      const v = (i+Math.floor(i/3))%3;
      if (os.freemem()<3.5*2**30 || spent+4*211000>5000000) throw Error('Stop at limit');
      const name = i+'-'+versions[v];
      const batch = await Promise.allSettled([0,1,2,3].map(n=>review(name+'-'+n,titles[v]+'\n'+prompt,n===3)));
      for (const item of batch) {
        if (item.status==='rejected') throw item.reason;
        const [raw,cost] = item.value;
        spent += cost;
        if (!Number.isFinite(spent)) throw Error('Missing usage');
        const ids = JSON.parse(raw.replace(/\x60{3}(json)?/g,''));
        if (!Array.isArray(ids)||ids.some(x=>!/^[ABCD]$/.test(x))) throw Error('Invalid answer');
        console.log(name,ids.sort().join('')||'-',cost,spent);
      }
    }
  } finally {
    fs.unlinkSync(path.join(turn,'who.txt'));
    fs.rmdirSync(turn);
  }
}
main().catch(e=>{console.error(e.message.slice(0,90));process.exitCode=1;});
