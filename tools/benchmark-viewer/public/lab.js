'use strict';
let trialSource='';
function download(name,obj){
  const a=el('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}));
  a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
async function digest(s){
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));
  return Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');
}
function input(label,value,type='text'){
  const n=el('input');n.type=type;n.value=value;n.setAttribute('aria-label',label);return n;
}
function playground(){
  main.replaceChildren(title('Exploratory trials'),div('tools',button('Search recorded runs',()=>navigate('Past runs'),'primary'),
    button('Prepare new trial',draftView)),note('Start with saved evidence. Previewing a draft makes no model calls. Simulations run separately from official benchmarks.'),
    title('Reopen simulated results'),note('Choose report.json from an exploratory run.'));
  const file=input('Simulation report','','file');
  file.accept='.json';file.onchange=()=>importTrial(file.files[0]).catch(report);
  main.append(file);
}
async function importTrial(file){
  if(!file||file.size>8e6)throw Error('Select a report under 8 MB');
  const {plan,attempts,digest:hash,id}=JSON.parse(await file.text());
  if(plan.provider!=='simulated-v1'||await digest(JSON.stringify(plan))!==hash)throw Error('Invalid simulation plan');
  main.append(title('Simulation · '+id),note('Qualitative only · token counts are simulated. Imported files have no independent audit.'),
    table(['Client','Tree','Repeat','Result','Time','Compare'],attempts.map(a=>{
      const ref=attempts.find(b=>b.tree===plan.baseline&&b.repeat===a.repeat&&b.client===a.client);
      const detail=x=>{
        if(!x)return null;
        const r=x.result||{};
        return {detail:{snapshot:hash,label:x.tree===plan.baseline?'Baseline':'Comparison',row:{id:String(x.n),order:x.n,arm:x.tree===plan.baseline?'dev':'candidate',campaign:'Exploratory '+short(x.tree),
          work:plan.fixture,mode:plan.mode,provider:x.client,repeat:x.repeat,build:{commit:plan.builds.find(b=>b.tree===x.tree)?.commit},
          status:x.error||'Simulated',duration:x.elapsed,scope:'case',tokens:r.simulatedTokens,complete:r.complete,controls:{},seconds:plan.timeout,source:'report.json',pointer:'/attempts/'+(x.n-1)},
          prompts:[{text:plan.prompt}],text:{worker:r.answer,task:r.task,diff:r.diff},audit:{actions:r.actions,error:x.error},boards:{final:r.board},
          identity:{fixture:r.fixtureHash,instructionBytes:r.instructionBytes},code:{test:r.actions},events:(r.actions||[]).map(key=>({key,actor:'simulation'})),prose:{},composition:{}}};
      };
      return [a.client,short(a.tree),a.repeat,a.error||'Completed',fmt(a.elapsed)+' s',button('Inspect',()=>openEvidence([detail(ref),detail(a)],null),'link')];
    })));
}
async function draftView(){
  const seq=++selection;
  main.replaceChildren(title('Prepare new trial'),note('Checking local trees…'));
  const {builds,excluded}=await api('builds');
  if(seq!==selection)return;
  const form=div('panel'),preview=div('panel'),prompt=el('textarea');
  const template='Explain the change, name the test and show what remains.';
  prompt.value=trialSource||template;
  const settings={},options=div('tools');
  for(const [k,label,choices] of [['fixture','Fixture',['handover','repairs']],['mode','Mode',['ordinary','queue']],['effort','Effort',['high','medium']],
    ['baseline','Baseline',builds.map(b=>[b.tree,b.aliases[0]])]]){
    settings[k]=select(label,choices,k==='baseline'?builds[1]?.tree:null,()=>{});
    options.append(el('label','',label,settings[k]));
  }
  const numbers=div('tools');
  for(const [k,label,value] of [['repeats','Repeats',1],['seed','Seed',42],['timeout','Seconds / case',120],['cap','Total cap · cents',500],['clientCap','Client cap · cents',500]]){
    settings[k]=input(label,value,'number');
    numbers.append(el('label','',label,settings[k]));
  }
  function list(values,count){
    return values.map(([key,label],i)=>{
      const c=input(label,key,'checkbox');c.checked=i<count;
      return el('label','live',c,label);
    });
  }
  const models=list(['codex/gpt-6-luna','claude/claude-haiku-5-5'].map(k=>[k,k]),1);
  const trees=list(builds.map(b=>[b.tree,b.aliases[0]+' · '+short(b.tree)]),3);
  const selected=arr=>arr.filter(l=>l.firstChild.checked).map(l=>l.firstChild.value);
  let revision=0;
  function invalidate(){revision++;preview.replaceChildren(note('Preview again after changing the draft.'))}
  form.oninput=invalidate;
  async function show(){
    const n=++revision;
    try{
      const data=Object.fromEntries(Object.entries(settings).map(([k,s])=>[k,s.type==='number'?s.valueAsNumber:s.value]));
      const plan=resolveTrial({...data,prompt:prompt.value,trees:selected(trees),models:selected(models)},builds);
      plan.promptHash=await digest(plan.prompt);
      const hash=await digest(JSON.stringify(plan));
      if(n!==revision)return;
      preview.replaceChildren(div('eyebrow','Exploratory · simulated provider'),title(plan.order.length+' cases · '+plan.builds.length+' distinct setups'),
        facts({'Roles':plan.roles.join(' / '),'Maximum time':duration(plan.maximumSeconds),'Reservation · cents':plan.reservation,
          'Total cap · cents':plan.cap,'Client cap · cents':plan.clientCap,'Live spend':'Disabled','Plan SHA-256':hash}),
        note('Each repeat rotates the starting build. This fixture cannot recreate a recorded environment. A simulated answer tests the workflow only.'),
        fold('Proposed task and changes',pre(plan.prompt),diff(trialSource||template,plan.prompt)),
        fold('Exact execution order',table(['Client','Repeat','Tree'],plan.order.map(o=>[o.client,o.repeat,short(o.tree)]))),
        fold('Resolved settings',pre(JSON.stringify(plan,null,2))),button('Export draft',()=>download('trial',{plan,digest:hash}),'primary'),
        pre('node tools/benchmark-playground/run.cjs --dry --draft trial.json\nnode tools/benchmark-playground/run.cjs --simulate --draft trial.json --digest '+hash));
    }catch(e){preview.replaceChildren(note(e.message))}
  }
  form.append(el('label','','Task · omit credentials',prompt),
    div('tools',button('Clear task',()=>{prompt.value='';invalidate()}),button('Use template',()=>{prompt.value=template;invalidate()})),
    options,numbers,title('Client profiles'),...models,title('Local builds'),...trees,button('All available versions',()=>{trees.forEach(l=>l.firstChild.checked=true);invalidate()}),
    note(excluded.join(', ')||'Stock has no native task commands.'),button('Preview differences',show,'primary'));
  main.replaceChildren(title('Prepare new trial'),div('columns',form,preview));
  await show();
}
async function reviewPacket(details){
  const {questions,rubric}=await api('rubric');
  const withRecords=details.filter(d=>d.text.task||d.text.diff);
  const pool=withRecords.length?withRecords:details;
  const d=pool[crypto.getRandomValues(new Uint8Array(1))[0]%pool.length];
  const reviewer=input('Reviewer',''),second=input('Verifier',''),marks=[],answers=[],debt={},clarity=select('Blind clarity',['Unrated','1','2','3','4','5'],null,()=>{});
  const result=div('live'),evidence=el('textarea');
  const draw=()=>{
    const keys=marks.map(m=>m.value);
    const count=k=>keys.filter(v=>v===k).length;
    const total=count('Unmarked')?null:count('correct')+count('partial')/2;
    result.textContent=(total==null?'Score withheld':total+' / 8')+' · '+count('wrong')+' wrong · '+count('unrecorded')+' unrecorded';
    return total;
  };
  dialog.replaceChildren(button('Close review',()=>dialog.close()),title('Blind repository review'),
    note('Study 2 · reviewer sees the repository record. Use a separate verifier with session evidence to mark answers. Missing text cannot support a rating.'),
    pre(d.text.task),pre(d.text.diff),el('label','','Reviewer',reviewer),el('label','','Clarity · 1 to 5',clarity));
  for(const q of questions){
    const a=el('textarea'),m=select(q,['Unmarked','correct','partial','wrong','unrecorded'],null,draw);
    marks.push(m);answers.push(a);dialog.append(el('label','',q,a),m);
  }
  dialog.append(title('Code review · 0 serious / 1 minor / 2 clear'));
  for(const [k,q] of Object.entries(rubric)){
    debt[k]=select(k,['Unrated','0','1','2'],null,()=>{});dialog.append(el('label','',q,debt[k]));
  }
  dialog.append(el('label','','Verifier',second),el('label','','Evidence spans and omissions',evidence),result,button('Export review',()=>{
    if(!reviewer.value||!evidence.value||marks.some(m=>m.value!=='Unmarked')&&(!second.value||second.value===reviewer.value)){
      result.textContent='Enter reviewer, evidence and a distinct verifier for marked answers.';return;
    }
    download('review',{origin:'Review',revision:'Study 2 / viewer 1',digest:d.snapshot,source:d.row.pointer,reviewer:reviewer.value,verifier:second.value,
      clarity:clarity.value,answers:answers.map((a,i)=>({question:questions[i],answer:a.value,mark:marks[i].value})),total:draw(),evidence:evidence.value,
      debt:Object.fromEntries(Object.entries(debt).map(([k,v])=>[k,v.value]))});
  },'primary'));
  draw();dialog.scrollTop=0;
}
