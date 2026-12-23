'use strict';
const work=r=>names[r.work]||r.work;
const arm=r=>r.arm==='candidate'?'Candidate':r.arm==='stock'?'Stock':'Deployed';
const row=id=>id&&view.rows.find(r=>r.id===id);
function monitor(){
  const v=view,p=v.progress,active=v.rows.filter(r=>r.status==='running');
  const names=active.map(r=>work(r)+' on '+(clientName[r.provider]||r.provider)+', '+arm(r).toLowerCase()+' build, since '+date(r.start));
  const strip=div('strip',v.rows.map(r=>{
    const item=el('span','slot '+(r.status==='graded'?'done':r.status==='running'?'now':r.finished||r.status==='interrupted'?'other':''));
    item.title='#'+r.order+' '+r.status;
    return item;
  }));
  strip.setAttribute('aria-hidden','true');
  const clock=div('panel',div('eyebrow','Schedule'),title(v.closed?'Run closed':'Time left'),
    facts({'Longest it can still take':duration(v.remaining),'Stop starting new work':date(v.clock.targetAt),'Hard stop':date(v.clock.deadline),
      'Latest recorded event':date(v.last),'Benchmark lock file':v.lock}),
    note('Assumes every remaining case uses its full time limit.'));
  main.append(div('overview',div('panel',div('eyebrow','Progress'),div('big',fmt(p.finished),el('span','',' / '+p.scheduled+' finished')),strip,
    div('counts',...[['graded','graded'],['running','running'],['unattempted','not started'],['blocked','blocked'],['interrupted','cut off'],['missing','missing']].filter(([k],i)=>i<3||p[k]).map(([k,name])=>div('',el('strong','',p[k]),name))),
    note('One segment per scheduled case. Finished does not mean accepted.'),
    div('live',v.waiting?'Awaiting first checkpoint':active.length?'Running now · '+names.join(' · '):'Nothing is running',
      note(active.some(r=>r.start&&Date.now()>Date.parse(r.start)+r.seconds*1000)?'Past scheduled allowance. Check the runner.':'Progress updates when a case starts or finishes.'))),clock));
  main.querySelector('.live p').id='allowance';
  if(v.restricted){
    main.append(restriction(),title('Case log'),table(['Case','Publication','Start · UTC','Allowance'],v.rows.filter(r=>r.status!=='unattempted').reverse().map(r=>['#'+r.order,badge(r.status),date(r.start),duration(r.seconds)])));
    return;
  }
  main.append(div('heading',title('Needs attention'),v.readOnly?null:button('Recovery guide',async()=>{
    const {text}=await api('recovery');
    dialog.replaceChildren(button('Close',()=>dialog.close()),title('docs/benchmark-recovery.md'),el('pre','',text));dialog.showModal();
  })));
  if(v.stop)main.append(note('Recorded stop · '+v.stop));
  if(v.closed)main.append(note('Campaign closed. Unattempted cases remain unmeasured.'));
  else if(v.role==='primary'&&!v.progress.running&&p.unattempted&&v.lock==='absent')main.append(note('No lock observed with unfinished cases. Check recovery instructions before interpreting the pause.'));
  const groups=Map.groupBy(v.attention,a=>a.fact.startsWith('Failed ·')?'Steps failed':/ accepted$/.test(a.fact)?'Jobs not accepted':a.fact);
  for(const [name,items] of groups){
    const box=fold(name+' · '+items.length+' case'+(items.length===1?'':'s'),note(items[0].effect),div('chips',items.map(a=>{
      const r=row(a.id);
      return button('#'+a.order+' '+work(r)+' · '+r.provider+' · '+arm(r)+(a.fact===name?'':' · '+a.fact.replace('Failed · ','')),()=>openPair(v.pairs.find(p=>[p.a,p.b].includes(a.id))),'chip');
    })));
    box.open=items[0].priority===0;
    main.append(box);
  }
  if(!groups.size)main.append(note('Nothing needs attention.'));
  if(v.usd!=null)main.append(title('Recorded limits and costs · USD'),facts(Object.fromEntries(Object.entries({'Observed':v.observedUSD,'Charged':v.spend,'Cap':v.usd,'Codex charged':v.lunaSpend,'Codex cap':v.lunaUSD,
    'Recommendation':v.recommendation}).filter(([,x])=>x!=null))),note('Charges may include reservations. Subscription quota is unknown.'));
  const samples=['reader','worker','docs','task','prompts','events','structure','edits'];
  const coverage=[];
  for(const key of new Set(v.rows.map(r=>r.provider+' / '+arm(r)+' / '+r.mode))){
    const rows=v.rows.filter(r=>r.finished&&r.provider+' / '+arm(r)+' / '+r.mode===key);
    coverage.push([key,...samples.map(k=>{
      const applicable=rows.filter(r=>k==='events'?r.mode==='queue':k==='structure'?r.workload==='public':k==='task'?r.arm!=='stock':true);
      return applicable.length?ratio(applicable.filter(r=>r.coverage[k]).length,applicable.length):'—';
    })]);
  }
  main.append(fold('Evidence coverage · samples present / finished cases in scope',table(['Build',...samples],coverage),
    note('Inventory of published fields. Events use queue rows, structure uses public checkpoints, and native task records exclude stock. A missing sample says nothing about the quality of the work.')),
    fold('Runner and amendments',code(v.pin),describe(v.amendments)));
  if(v.overhead?.length)main.append(fold('QUICK · recorded queue minus ordinary',table(['Case','Comparable','Δ tokens','Δ seconds'],
    v.overhead.map(o=>[o.id,fmt(o.comparable),signed(o.difference?.tokens),signed(o.difference?.elapsed)]))));
}
let caseFilter='';
const met={'newly failed':'Met → not met','recovered':'Not met → met','still failing':'Neither met','still passing':'Both met',unknown:'Not recorded'};
const verdictName={hold:'Hold',eligible:'No loss found',inconclusive:'Inconclusive'};
function matrix(){
  main.replaceChildren();
  const sides=p=>[row(p.a),row(p.b)],all=view.pairs.filter(p=>sides(p).some(r=>r?.finished)),waiting=view.pairs.length-all.length;
  const jobs=(p,sign)=>{const [a,b]=sides(p);return a&&b&&Math.sign(b.accepted-a.accepted)===sign};
  const tests={worse:['Candidate accepted fewer',p=>jobs(p,-1)],better:['Candidate accepted more',p=>jobs(p,1)],hold:['Held by the scorer',p=>p.decision==='hold'],
    changed:['Any difference',p=>p.changed],missing:['Missing evidence',p=>p.missing],unexercised:['Steps not reached',p=>p.unexercised],regraded:['Regraded',p=>p.regraded]};
  const pairs=all.filter(p=>!caseFilter||tests[caseFilter][1](p));
  main.append(div('heading',title(pairs.length+' of '+all.length+' pairs'+(waiting?' · '+waiting+' not started or running':'')),select('Show pairs',[['','Show all pairs'],
    ...Object.entries(tests).map(([k,[label,fn]])=>[k,label+' · '+all.filter(fn).length])],caseFilter,v=>{caseFilter=v;matrix();main.querySelector('select').focus()})),
    note(all.some(p=>sides(p).some(r=>r?.variant))?'One row is the same task given to each build. Select a task for the evidence.':'Deployed → candidate. Tokens compare only when both builds delivered the same work. Requirements cover everything the task asked for, so they can be missed even when jobs are accepted.'));
  if(all.some(p=>sides(p).some(r=>r?.variant))){
    main.append(table(['Task','Version','Client','Deployed','Candidate','Tokens','Seconds'],pairs.map(p=>{
      const [a,b]=sides(p),r=b||a,each=fn=>[a,b].map(x=>x?.finished?fn(x):'—').join(' → ');
      const cell=x=>x?.finished?el('span','chip '+(x.accepted?'better':'worse'),(x.accepted?'✓ ':'✕ ')+said(x)):el('span','muted','Not finished');
      return [button(work(r)+' · repeat '+r.repeat,()=>openPair(p),'link'),variants[r.variant],clientName[r.provider]||r.provider,cell(a),cell(b),each(x=>tokens(x.tokens)),each(x=>fmt(Math.round(x.duration)))];
    })));
    return;
  }
  for(const provider of new Set(view.rows.map(r=>r.provider)))for(const mode of ['ordinary','queue']){
    const group=pairs.filter(p=>{const r=row(p.b)||row(p.a);return r.provider===provider&&r.mode===mode});
    if(!group.length)continue;
    const both=(p,fn)=>sides(p).map(x=>x?fn(x):'—').join(' → ');
    main.append(title(clientName[provider]+' · '+(mode==='queue'?'Queue work':'Coding work')),
      table(['Task · step / repeat','Accepted jobs',mode==='queue'?'Steps passed':'Checks passed','Scorer','Requirements','Tokens','Seconds'],group.map(p=>{
        const [a,b]=sides(p),r=b||a,saved=p.difference?.tokens;
        const result=jobs(p,1)?'better':jobs(p,-1)?'worse':'same';
        return [button(work(r)+' · '+r.checkpoint+' / '+r.repeat,()=>openPair(p),'link'),
          el('span',a&&b?'chip '+result:'',(a&&b?mark[result]+' ':'')+both(p,x=>fmt(x.accepted))+' of '+fmt(r.requested)),
          mode==='queue'?both(p,x=>ratio(Object.values(x.controls).filter(v=>v==='passed').length,Object.keys(x.controls).length)):both(p,x=>ratio(x.checks,x.possible)),
          div('',badge(p.decision?verdictName[p.decision]||p.decision:'Not scored'),p.issues.length?div('muted',p.issues.join(', ')):null),met[p.state],
          saved==null?el('span','muted','Not comparable'):tokens(a.tokens)+' → '+tokens(b.tokens),both(p,x=>fmt(x.duration==null?null:Math.round(x.duration)))];
      })));
  }
}
let searchFilters={};
function searchView(){
  const f=searchFilters;
  const box=div('tools'),results=div('');
  const runs=cat.campaigns.filter(c=>c.results?.length).sort((a,b)=>(b.started||0)-(a.started||0));
  main.append(...[title('Correct or accepted jobs in each run'),note('Newest first, deployed → candidate. Runs used different tasks and builds, so compare within a row only.'),
    table(['Run','Started','Codex','Claude'],runs.map(c=>[button(c.name,()=>{which=c.name;page='Result';return load()},'link'),c.started?date(c.started):'—',
      ...['codex','claude'].map(p=>{const r=c.results.find(x=>x.provider===p);return r?r.dev+' → '+r.candidate+' of '+r.requested+' · '+r.pairs+' pair'+(r.pairs===1?'':'s'):'—'})])),
    view.readOnly?null:button('Prepare a trial in the playground',()=>navigate('Playground'),'link'),
    title('Search every case'),note('Local evidence only · No model calls. Results across campaigns are historical context. Pin one row to compare any two observations.'),
    fold(cat.trees.length+' setups · '+cat.campaigns.length+' campaigns · '+cat.gaps.length+' coverage gaps',
      table(['Harness tree','Recorded aliases','Finished / scheduled'],cat.trees.map(t=>[code(t.tree),t.aliases.map(short).join(', '),ratio(t.observations,t.scheduled)])),
      note(cat.gaps.join(' · ')||'Catalogue covers indexed campaigns only. Untested tags and other studies are excluded.')),box,results].filter(Boolean));
  const add=(k,label,choices)=>box.append(el('label','',label,select(label,[['','All'],...choices],f[k],v=>f[k]=v)));
  add('tree','Tree',cat.trees.map(t=>[t.tree,short(t.aliases[0])]));
  add('work','Work',Object.entries({...names,...Object.fromEntries(view.rows.filter(r=>!names[r.work]).map(r=>[r.work,r.work]))}));
  add('provider','Client',['codex','claude']);add('mode','Mode',['queue','ordinary']);
  add('checkpoint','Checkpoint',['1','2','3','4']);add('repeat','Repeat',['1','2','3']);
  add('preset','Preset',[['reader-short','Reader passed · jobs short'],['citations','Checks passed · citations unresolved'],['partial','Incomplete meter'],['wording','Wording changed · same accepted count'],['restart','Restart · unresolved controls'],['unmatched','Missing counterpart']]);
  box.append(select('Measure',['accepted','requested','tokens','checks','caught','falseFailures','readerClarity','duration'],f.field,v=>f.field=v),
    select('Operator',[['eq','='],['lt','<'],['gt','>']],f.op,v=>f.op=v));
  for(const [k,label] of [['value','Numeric value'],['text','Literal excerpt']]){
    const input=el('input');input.placeholder=label;input.setAttribute('aria-label',label);input.value=f[k]||'';
    input.oninput=()=>f[k]=input.value;input.onkeydown=e=>{if(e.key==='Enter')run().catch(report)};
    box.append(input);
  }
  let generation=0;
  async function run(offset=0){
    const seq=++generation;
    const opts=Object.fromEntries(Object.entries(f).filter(([,v])=>v));
    const q=await api('query?versions=all&limit=40&offset='+offset+'&'+new URLSearchParams(opts));
    if(seq!==generation)return;
    const cli='node tools/benchmark-viewer/query.cjs '+(demo?'--examples ':'')+'--versions all '+Object.entries(opts).filter(([k])=>k!=='text').map(([k,v])=>'--'+k+' '+v).join(' ')+' --json';
    const controls=div('tools',title(q.total+(q.total===1?' observation':' observations')),note(q.excluded.filter(x=>x.reason==='missing_input').length+' missing inputs'),
      view.readOnly?null:button('Copy CLI',async()=>{await navigator.clipboard.writeText(cli);$('#message').textContent='Copied filters without excerpt text.'}));
    if(offset)controls.append(button('Previous',()=>run(offset-40)));
    if(q.total>offset+40)controls.append(button('Next',()=>run(offset+40)));
    results.replaceChildren(controls,div('live',pin?'Pinned · '+pin.row.campaign+' / '+arm(pin.row)+' / #'+pin.row.order:'Pin a baseline or open a recorded pair.',
      pin?button('Unpin',()=>{pin=null;return run(offset)}):null),
      table(['Build','Campaign','Work','Accepted','Reader','Context','Inspect'],q.matches.map(m=>{
        const r=m.row,item={...m,hash:q.snapshots[r.campaign]};
        return [button((pin?.row.id===r.id&&pin.row.campaign===r.campaign?'Pinned ':'Pin ')+arm(r)+' '+short(r.build.commit),()=>{pin=item;return run(offset)},'link'),
          div('',r.campaign,div('muted',short(r.runner)+' · '+m.review)),div('',work(r)+' '+r.checkpoint+' / '+r.repeat,div('muted',r.provider+' · '+r.mode+' · '+r.status)),
          ratio(r.accepted,r.requested),r.controls.reader?badge(r.controls.reader):'—',m.context,
          button(pin?'Compare':'Open pair',()=>pin?openEvidence([pin,item],null):openPair(m.pair,r.campaign,item.hash),'link')];
      })),el('details','',el('summary','','Exclusions · '+q.excluded.length),table(['Campaign','Case','Reason'],q.excluded.map(x=>[x.campaign,x.id,x.reason]))));
  }
  box.append(button('Search',()=>run(),'primary'),button('Clear',()=>{searchFilters={};pin=null;navigate('Past runs')}));
  run().catch(report);
}
