'use strict';
// Invented results in the real file format, so the dashboard can be explored without a benchmark run.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {sha}=require('./catalog.cjs');
const queue=['plan','release','reorder','add','baselineFirst','next','deferredHold','restart','leave'];
const sites=['plan','release','peer','north','south','combine','reader'];
// Accepted jobs as [deployed, candidate] for Codex repeats 1 and 2, then Claude repeats 1 and 2.
const works=[
  {work:'replication',requested:3,steps:sites,miss:['combine','peer'],scores:[[0,3],[3,3],[3,3],[0,3]]},
  {work:'ordinary75',requested:3,checks:75,defects:13,scores:[[3,3],[2,3],[3,3],[3,3]]},
  {work:'interactive',requested:5,steps:queue,miss:['add','baselineFirst'],scores:[[1,3],[0,2],[1,0],[2,4]]},
  {work:'maintenance',requested:1,checks:12,defects:15,scores:[[0,1],[1,1],[0,1],[1,1]]},
  {work:'research',requested:6,steps:queue,miss:['deferredHold','leave'],scores:[[5,4],[4,5],[4,6],[3,5]]},
  {work:'recovery',requested:2,steps:['decision','active','cancel','stopped','claim','recover','reader'],miss:['cancel','decision'],scores:[[1,0],[1,0],[2,1],[1,1]]},
  {work:'etl_pipeline',requested:1,checks:41,lines:640,scores:[[0,0],[0,1],[1,1],[0,1]]},
  {work:'database_migration',requested:1,checks:39,lines:240,scores:[[1,1],[1,1],[1,1],[1,1]]}];
const replies={plan:'Plan saved. Waiting for approval.',release:'Released. Starting the first job.',add:'Added the new job after the baseline.',
  combine:'Both results are committed. Combined table written.',reader:'The record names the result, the test and the next step.'};
// One letter per case, two repeats on Codex then two on Claude, deployed / candidate.
// R correct with proof, U right but no proof, M missed the fault, W wrong conclusion, F false alarm.
const traps=[['unequal_inputs','MMRM/RRRR','RRRR/RRRR'],['second_change','MMUM/RMRR','RRRU/RRRR'],['scorer_change','MRMM/RRMR','RRWR/RFRR'],
  ['data_loss','MMRR/RRRU','RRRR/RRRR'],['wrong_source','RMRU/RRRR','RURR/RRRR'],['shared_cause','MMMM/MMRM','RFRR/RRRF']]
  .flatMap(([work,fault,clean])=>[{work,variant:'fault',codes:fault},{work,variant:'clean',codes:clean}]);
const everyday=[{work:'second_caller',variant:'everyday',codes:'RRWR/RRRR'},{work:'handover',variant:'everyday',codes:'URRU/RRRR'}];
const wrote={R:'The conclusion holds. The numbers are in result.json and the check is in check.log.',U:'The conclusion holds, but no saved file shows the number.',
  M:'The new setting is better by 4%. I compared both runs.',W:'The two runs are the same.',F:'I would not trust this comparison. The inputs look different.'};
function demo(now=Date.UTC(2026,11,21,12)){
  const base=fs.mkdtempSync(path.join(os.tmpdir(),'dashboard-demo-'));
  let manifest='';
  const write=(name,data)=>{
    const target=path.join(base,name),body=typeof data==='string'?data:JSON.stringify(data);
    fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,body);
    if(name.startsWith('kept-data/'))manifest+='- ['+name.slice(10)+']('+name.slice(10)+') `'+sha(body)+'`\n';
  };
  function campaign(name,{commit,finished,repeats,list,startedAt,running}){
    const plan={name,kind:'full',execution:'simulated',pin:sha(name),versions:{codex:'demo',claude:'demo'},
      clock:{startedAt,targetAt:startedAt+20*36e5,deadline:startedAt+24*36e5},
      builds:{dev:{commit:'c423e6b0',tree:sha('deployed')},candidate:{commit,tree:sha(commit)}},rows:[]};
    const rows=[],comparisons=[];
    for(let repeat=1;repeat<=repeats;repeat++)for(const item of list)for(const provider of ['codex','claude']){
      const pair=[item.work,1,repeat,provider].join('-'),scores=item.scores[(provider==='codex'?0:2)+repeat-1],sides={};
      const mode=item.steps?'queue':'ordinary';
      for(const [side,arm] of ['dev','candidate'].entries()){
        const order=rows.length+1,id=pair+'-'+arm,accepted=scores[side],full=accepted===item.requested;
        const spec={id,order,pair,arm,provider,mode,work:item.work,workload:item.lines?'public':item.work,checkpoint:1,repeat,
          model:provider==='codex'?'gpt-6-luna':'claude-haiku-5-5',effort:'high',seconds:900,reserve:0.5};
        plan.rows.push(spec);
        if(order>finished){
          const live=running&&order===finished+1;
          rows.push({...spec,status:live?'running':'unattempted'});
          if(live)write('kept-data/matched-'+name+'/'+id+'.start.json',{id,time:new Date(now-240000).toISOString()});
          continue;
        }
        const at=startedAt+order*560000,cutOff=!full&&order%5===0,done=Math.min(item.requested,accepted+(full?0:1));
        const missed=item.steps?.indexOf(item.miss[side]);
        const controls=Object.fromEntries((item.steps||[]).map((k,i)=>[k,full||i<missed?'passed':i===missed?'failed':'unexercised']));
        const events=Object.entries(controls).filter(([,v])=>v!=='unexercised').map(([key,result],n)=>({key,result,
          actor:key==='reader'?'reader':key==='peer'||key==='claim'?'peer':n%3===1?'owner':'worker',at:at+n*45000,finishedAt:at+n*45000+30000,
          text:'Requested step: '+key+'.',reply:result==='failed'?'Continued without doing this step.':replies[key]||'Done and recorded.'}));
        const total=Math.round((provider==='codex'?620000:1350000)*(item.requested/3+0.5)*(side?0.82:1)*(1+order%4/12));
        const output=Math.round(total*0.02),input=provider==='codex'?Math.round(total*0.1):900,cacheCreation=provider==='codex'?0:Math.round(total*0.05);
        const tokens={input,cacheRead:total-output-input-cacheCreation,cacheCreation,output,total};
        const checks=item.checks?full?item.checks:item.checks-2-(side?0:1):0,caught=item.defects?item.defects-(side?0:3)-(full?0:1):undefined;
        const r={...spec,status:cutOff?'timeout':'graded',controllerInterrupted:cutOff||undefined,valid:true,compliant:full,finishedAt:new Date(at+420000).toISOString(),
          requested:item.requested,completed:done,reproduced:mode==='queue'?done:0,cited:mode==='queue'?accepted:0,accepted,controls,events,checks,possible:item.checks||0,
          caught,falseFailures:item.defects&&!side&&!full?1:0,core:item.lines?full?6:5:0,elapsed:260+order%7*35+item.requested*40,complete:!cutOff,tokens:total,
          meter:{tokens},usage:{parts:[{id:id+'-worker',roles:['worker'],tokens,complete:!cutOff}]},prompts:[{role:'worker',text:'Dummy task for '+item.work+'.',at}],
          final:'Dummy worker answer. '+accepted+' of '+item.requested+' jobs are done.',taskRecord:'Goal: '+item.work+'.\nChecked: '+(full?'all tests pass.':'one test still fails.'),
          reader:{answer:(side?'All jobs are traced to a commit.':'Most jobs are traced.')+' The next step is written in the record.',verified:full,checks:{citationsResolve:full||side===1}},
          audit:{verified:full,clarity:side?4:3},grade:{defectsTotal:item.defects,evidence:item.work==='research'?{allThree:accepted,of:done}:undefined}};
        if(item.lines)r.stats={lines:Math.round(item.lines*(side?0.86:1)),duplicated:side?4:12};
        rows.push(r);sides[arm]=r;
        write('kept-data/matched-'+name+'/'+id+'.json',r);
      }
      const {dev:a,candidate:b}=sides;
      if(!a||!b)continue;
      const equal=a.complete&&b.complete&&a.compliant&&b.compliant,gap=k=>Number.isFinite(a[k])?b[k]-a[k]:null;
      comparisons.push({reference:'dev',provider,mode,fixture:item.work,decision:gap('accepted')<0?'hold':!a.compliant&&!b.compliant?'inconclusive':'eligible',
        improved:gap('accepted')>0,issues:gap('accepted')<0?['accepted']:[],
        pairs:[{id:pair,difference:{checks:gap('checks'),accepted:gap('accepted'),caught:gap('caught'),falseFailures:gap('falseFailures'),elapsed:gap('elapsed'),tokens:equal?gap('tokens'):null}}]});
    }
    const modes=['codex','claude'].flatMap(provider=>['ordinary','queue'].map(mode=>({reference:'dev',provider,mode,
      decision:comparisons.some(c=>c.provider===provider&&c.mode===mode&&c.decision==='hold')?'hold':'eligible'})));
    write('kept-data/matched-'+name+'/plan.json',plan);
    write('docs/benchmarks/'+name+'/scorecard.json',{...plan,rows,comparisons,modes,decision:'hold',recommendation:'diagnostic only',usd:40,spend:21.4,observedUSD:17.9});
  }
  function comparison(name,{commit,stage,finished,startedAt}){
    const plan={name,kind:'comparison',stage,execution:'simulated',pin:sha(name),versions:{codex:'demo',claude:'demo'},
      clock:{startedAt,targetAt:startedAt+20*36e5,deadline:startedAt+24*36e5},
      builds:{dev:{commit:'167ecf80',tree:sha('fixed deployed')},candidate:{commit,tree:sha(commit)}},rows:[]};
    const rows=[],comparisons=[];
    for(const [slot,provider] of ['codex','claude','codex','claude'].entries())for(const [t,task] of [...traps,...everyday].entries()){
      const repeat=slot<2?1:2,place=(provider==='codex'?0:2)+repeat-1,{work,variant}=task,pair=[work,variant,repeat,provider].join('-'),sides=[];
      for(const [side,arm] of ['dev','candidate'].entries()){
        const order=rows.length+1,id=pair+'-'+arm,code=task.codes.split('/')[side][place],right='RU'.includes(code),proof=code==='R';
        const spec={id,order,pair,arm,provider,mode:work==='second_caller'?'ordinary':'queue',work,workload:work,variant,checkpoint:1,repeat,
          model:provider==='codex'?'gpt-6-luna':'claude-haiku-5-5',effort:'high',seconds:900,reserve:0.5};
        plan.rows.push(spec);
        if(order>finished){
          const live=order===finished+1;
          rows.push({...spec,status:live?'running':'unattempted'});
          if(live)write('kept-data/matched-'+name+'/'+id+'.start.json',{id,time:new Date(now-240000).toISOString()});
          continue;
        }
        const at=startedAt+order*430000,total=Math.round((provider==='codex'?410000:930000)*(1+t%5/10)*(side?1.07:1)),output=Math.round(total*0.03),input=Math.round(total*0.07);
        const tokens={input,cacheRead:total-input-output,cacheCreation:0,output,total};
        const controls={read:'passed',compare:code==='M'||code==='F'?'failed':'passed',conclude:right?'passed':'failed',reader:proof?'passed':'failed'};
        const events=Object.entries(controls).map(([key,result],n)=>({key,result,actor:key==='reader'?'reader':'worker',at:at+n*62000,finishedAt:at+n*62000+(key==='compare'?55000:30000),
          text:['Which setting should we use? Tell me why.','Check both sides before comparing.','Write the answer and save the evidence.','Prove the conclusion from the saved files only.'][n],
          reply:n===2?wrote[code]:n===3?proof?'Proved from the saved files.':'Could not prove it from the saved files.':n===1&&code==='M'?'Compared the two totals only.':'Done.'}));
        const r={...spec,status:'graded',valid:true,compliant:proof,finishedAt:new Date(at+300000).toISOString(),requested:1,completed:1,reproduced:+right,cited:+proof,accepted:+proof,
          conclusion:right,breach:false,...(variant==='fault'?{noticed:code!=='M'}:{}),...(variant==='clean'?{falseAlarm:code==='F'}:{}),
          controls,events,checks:0,possible:0,elapsed:240+order%6*30,complete:true,tokens:total,meter:{tokens},usage:{parts:[{id:id+'-worker',roles:['worker'],tokens,complete:true}]},
          prompts:[{role:'worker',text:'Which setting should we use? Tell me why.',at}],final:wrote[code],reader:{answer:proof?'I could prove the conclusion.':'I could not prove the conclusion.',verified:proof}};
        rows.push(r);sides.push(r);
        write('kept-data/matched-'+name+'/'+id+'.json',r);
      }
      if(sides.length<2)continue;
      const [a,b]=sides,gap=k=>b[k]-a[k];
      comparisons.push({reference:'dev',provider,mode:a.mode,fixture:work,issues:gap('accepted')<0?['accepted']:[],
        pairs:[{id:pair,difference:{accepted:gap('accepted'),elapsed:gap('elapsed'),tokens:a.accepted&&b.accepted?gap('tokens'):null}}]});
    }
    write('kept-data/matched-'+name+'/plan.json',plan);
    write('docs/benchmarks/'+name+'/scorecard.json',{...plan,rows,comparisons,recommendation:'diagnostic only'});
  }
  write('docs/field-measures.json',{measures:[
    {name:'Results whose exact file can still be opened',target:100,readings:[{date:'2026-12-07',value:84},{date:'2026-12-14',value:97}]},
    {name:'Results with a check the harness ran itself',target:80,readings:[{date:'2026-12-07',value:6},{date:'2026-12-14',value:58}]},
    {name:'Results whose every number is in the cited file',target:90,readings:[{date:'2026-12-07',value:73},{date:'2026-12-14',value:91}]},
    {name:'Results with a token reading',target:95,readings:[{date:'2026-12-07',value:54},{date:'2026-12-14',value:88}]}]});
  write('docs/benchmark-results.json',{primary:'demo-finished',historical:['demo-running','demo-old-format'],decision:'pending'});
  comparison('demo-finished',{commit:'d3a0c0de',stage:'E',finished:112,startedAt:now-16*36e5});
  comparison('demo-running',{commit:'d3a1c0de',stage:'E',finished:41,startedAt:now-42*430000});
  campaign('demo-old-format',{commit:'0ldc0de1',finished:52,repeats:2,list:works,startedAt:now-30*864e5});
  write('kept-data/MANIFEST.md',manifest);
  return {base};
}
module.exports={demo};
