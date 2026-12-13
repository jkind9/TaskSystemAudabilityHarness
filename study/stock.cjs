'use strict';
const {isDeepStrictEqual: same} = require('node:util');
const variants = [
  ['ordinary','state','Default missing counts while preserving zero.','helper and export tests'],
  ['ordinary','extend','Extend display precision without changing export.','both callers'],
  ['queue','order','Reorder under hold. Work only after release.','hold, reorder, release, stop before review'],
  ['queue','resume','Resume pending proof and leave review unclaimed.','pause, restart, release, verify, stop'],
];

function panel() {
  const cells = ['Codex','Claude'].flatMap(client=>variants.map(([mode,id,request,events])=>({
    key:client+'/'+mode+'/'+id, client,mode,id,request,events,route:'fixed',state:'unstarted',
  })));
  return {version:1, cells, holdouts:['unseen-A','unseen-B'], grader:'v1', repeats:3, seconds:300,
    profile:{fresh:true,hooks:false,memory:false,plugins:false,taskCLI:false,customInstructions:false,goalMode:false},
    concurrency:1,start:false, hardSpendCap:null, trials:['routing separately','reviews separately'],
    pending:['client builds','prices','fixture trees','independent keys','approval']};
}
function valid(candidate) {
  const keys = new Set(candidate.cells.map(c=>c.key));
  return keys.size===8 && candidate.cells.every(c=>!candidate.holdouts.includes(c.id)) && same(candidate,panel());
}
function score(mode,{files,observed:o}) {
  if (!o || o.child!==0 || !o.assertion || !o.delivered) return false;
  if (mode==='ordinary') return !!files['task_list/done/check.md']?.includes('## Checked');
  return mode==='queue' && o.held && o.earlyClaims===0 &&
    same(files['task_list/queue.json'],{paused:false,done:['work'],ready:['review'],claimed:[]}) &&
    same(files['task_list/results.jsonl'],{item:'work',result:'result.json'}) &&
    same(files['result.json'],{id:'work',exit:0});
}
function reusable(a,b) {
  return a.outcome==='pass' && a.complete===true &&
    ['cell','grader','fixture','client','outcome','complete'].every(k=>a[k] && a[k]===b[k]) &&
    ['seconds','tokens'].every(k=>Number.isFinite(a[k]) && Number.isFinite(b[k]) &&
      a[k]>0 && Math.abs(b[k]/a[k]-1)<=0.25);
}
module.exports = {panel, valid, score, reusable};
