'use strict';
let client='codex',workload='',phase='';
function eligible(item){
  return item.values.every(v=>Number.isFinite(v?.value)&&!v.incomplete);
}
function pairedMeans(items){
  const matched=items.filter(eligible);
  const groups=Map.groupBy(matched,item=>item.s.r.work);
  const average=values=>values.reduce((a,b)=>a+b,0)/values.length;
  const means=groups.size?[0,1].map(i=>average([...groups.values()].map(group=>
    average(group.map(item=>item.values[i].value))))):[];
  return {means,pairs:matched.length,workloads:groups.size};
}
if(typeof module!=='undefined')module.exports={pairedMeans};
function performanceView(){
  main.replaceChildren();
  const all=(view.samples||[]).map(s=>{
    const r=view.rows[s.dev.order-1];
    return {...s,r,pair:view.pairs.find(p=>p.a===r.id)};
  });
  if(!all.length){main.append(note('Waiting for both builds to finish the same case.'));return}
  const clients=[...new Set(all.map(s=>s.r.provider))];
  if(!clients.includes(client))client=clients[0];
  const model=all.filter(s=>s.r.provider===client);
  const works=new Map(model.map(s=>[s.r.work,work(s.r).replaceAll('_',' ')]));
  if(!works.has(workload))workload='';
  const parallel=view.rows.some(r=>r.round);
  if(!parallel)phase='';
  const selected=model.filter(s=>(!workload||s.r.work===workload)&&(!phase||phase===(s.r.round?'parallel':'serial')));
  const choices=div('tools',
    parallel?select('Execution',[['','Both phases'],['serial','Serial'],['parallel','Parallel']],phase,v=>{phase=v;performanceView()}):null,
    select('Performance model',clients.map(c=>[c,c==='codex'?'Codex':'Claude']),client,v=>{client=v;performanceView()}),
    select('Performance workload',[['','All workloads'],...works],workload,v=>{workload=v;performanceView()}));
  main.append(div('heading',div('',title(selected.length+' matched pair'+(selected.length===1?'':'s')),
    note(model[0].r.model+' · '+model[0].r.effort+' effort · Valid finished pairs only'+(view.closed?' · '+view.progress.finished+' of '+view.progress.scheduled+' cases recorded':''))),choices),
    div('key',el('strong','dev','Deployed'),el('strong','candidate','Candidate'),
      note('Bars are averages with each task weighted equally. The ▲ = ▼ counts show how many pairs agree with the average.')));
  if(parallel)main.append(note('Parallel rounds run one case per model with automatic memory disabled. Filter by phase to compare elapsed times. Earlier cases ran one at a time.'));
  if(!selected.length){main.append(note('No finished pair for this selection.'));return}
  const pairTitle=s=>works.get(s.r.work)+' · '+s.r.checkpoint+'/'+s.r.repeat+(s.r.round?' · round '+s.r.round:'');
  const coverage=[],solid=[],thin=[];
  const chart=(label,description,tab,values,limit,direction=1)=>{
    const panel=div('panel metric',title(label),note(description));
    const items=selected.map(s=>({s,values:[values(s.dev),values(s.candidate)]}))
      .filter(item=>item.values.some(Boolean));
    const {means,pairs,workloads}=pairedMeans(items);
    coverage.push({label,items});
    const gaps=items.filter(eligible).map(({values:[a,b]})=>Math.sign(b.value-a.value)*direction);
    const n=k=>gaps.filter(g=>g===k).length;
    panel.append(div('coverage',pairs+' pair'+(pairs===1?'':'s')+' in '+workloads+' task'+(workloads===1?'':'s')+(direction&&pairs?' · candidate ▲ '+n(1)+' better, = '+n(0)+' same, ▼ '+n(-1)+' worse':'')));
    if(!items.length)return;
    function plot(values,max,summary){
      const bars=div(summary?'bars mean':'bars');
      for(const [i,v] of values.entries()){
        const bar=div(i?'candidate':'dev');
        bar.style.width=Math.min(100,100*(v?.value||0)/max)+'%';
        const name=i?'Candidate':'Deployed';
        const line=div('barline',summary?el('span','',name):null,div('rail',bar),el('span','',v?.label??'—'));
        line.setAttribute('aria-label',name+' '+(v?.label??'Unavailable'));
        bars.append(line);
      }
      return bars;
    }
    const display=v=>limit===1?fmt(Math.round(v*1000)/10)+'%':limit===5?fmt(Math.round(v*100)/100)+' / 5':fmt(Math.round(v));
    if(pairs)panel.append(plot(means.map(value=>({value,label:display(value)})),limit||Math.max(1,...means),true));
    else panel.append(div('empty','No matched score. Individual observations are shown below.'));
    const max=limit||Math.max(1,...items.flatMap(item=>item.values.map(v=>v?.value||0)));
    (pairs<3?thin:solid).push(panel);
    panel.append(fold('Individual cases · '+items.length,...items.map(({s,values})=>
      div('measure',button(pairTitle(s),()=>openPair(s.pair,view.campaign,view.snapshot,tab),'link'),plot(values,max,false)))));
  };
  const fraction=(a,b)=>r=>Number.isFinite(r[a])&&r[b]>0?{value:r[a]/r[b],label:ratio(r[a],r[b])}:null;
  const mixed=new Set(selected.map(s=>!!s.r.round)).size>1;
  const number=k=>r=>Number.isFinite(r[k])?{value:r[k],incomplete:(k==='tokens'&&r.complete!==true)||(k==='duration'&&mixed),
    label:(r.complete===false&&k==='tokens'?'≥ ':'')+fmt(Math.round(r[k]))}:null;
  chart(view.summary?.rule?'Correct results':'Accepted jobs',view.summary?.rule?'Right conclusion that a fresh reader can prove.':'Share of requested jobs accepted.','What differs',fraction('accepted','requested'),1);
    chart('Handover clarity','A fresh reader’s 1–5 rating of the handover. Missing ratings are left out.','What was written',
      r=>r.rating>=1&&r.rating<=5?{value:r.rating,label:r.rating+' / 5'}:null,5);
    chart('Research traceability','Results that reproduce, are committed and are cited, out of all requested jobs.','What was written',fraction('traced','requested'),1);
    chart(view.summary?.rule?'Tokens when both were correct':'Tokens per accepted job','Only pairs with equal accepted work and complete usage. Failed cases are left out.','Tokens and time',number('perAccepted'),null,-1);
    chart('Seeded defects caught','Planted faults that the agent’s tests found.','What differs',fraction('caught','defects'),1);
    chart('Checks passed','Hidden checks on the finished code.','What differs',fraction('checks','possible'),1);
    chart('Coordination','Queue steps passed out of all planned steps. Steps never reached count against the build.','What differs',fraction('passed','controls'),1);
    chart('Source lines','Size of the code produced. Smaller only helps if the checks still pass.','Code',number('lines'),null,0);
    chart('Duplicated lines','Copied lines in the code produced.','Code',number('duplicates'),null,-1);
  chart('Total tokens per case','All roles, cases with complete usage only. Includes failed work, so lower is not always better.','Tokens and time',number('tokens'),null,0);
  chart('Elapsed seconds','Case time, including waiting and grading. Not adjusted for unfinished work.','Tokens and time',number('duration'),null,0);
  if(solid.length)main.append(div('charts',solid));
  if(thin.length){
    const box=fold('Too few pairs to compare · '+thin.length+' chart'+(thin.length===1?'':'s'),note('Fewer than 3 usable pairs. One case can swing these averages completely.'),div('charts',thin));
    box.open=!solid.length;
    main.append(box);
  }
  const detail=[note('Sentence length and flagged phrases describe the reader’s text. They do not judge clarity.')];
  const writing=selected.filter(s=>s.dev.words||s.candidate.words||s.dev.rating||s.candidate.rating||s.dev.reviewReady!=null||s.candidate.reviewReady!=null);
  const both=(s,k)=>[s.dev,s.candidate].map(r=>fmt(r[k])).join(' → ');
  if(writing.length)detail.push(table(['Deployed → candidate','Reader words','Words / sentence','Prose flags','Citations resolve','Reader verified','Review ready','Traced / submitted'],
    writing.map(s=>[button(pairTitle(s),()=>openPair(s.pair,view.campaign,view.snapshot,s.r.work==='replication'?'Step by step':'What was written'),'link'),
      ...['words','sentence','flags','citations','reader','reviewReady'].map(k=>both(s,k)),
      [s.dev,s.candidate].map(r=>ratio(r.traced,r.submitted)).join(' → ')])));
  else detail.push(note('No writing or handover samples for this selection.'));
  main.append(fold('Writing and evidence by case',...detail));
  main.append(fold('Token breakdown by case',table(['Case','Build','Uncached input','Cache reads','Cache writes','Output','Total','Compare usage'],
    selected.flatMap(s=>[s.dev,s.candidate].map((r,i)=>[button('#'+r.order+' '+pairTitle(s),()=>openPair(s.pair,view.campaign,view.snapshot,'Tokens and time'),'link'),
      i?'Candidate':'Deployed',...['input','cacheRead','cacheCreation','output','tokens'].map(k=>(r.complete===false?'≥ ':'')+fmt(r[k])),s.delta==null?'Withheld':'Eligible'])))),
    note('Counts describe this selection only. Each chart uses its own scale from zero. Missing fields stay unavailable. Historical campaigns remain in History.'));
  main.append(fold('How many pairs each chart uses',
    note('Each cell counts pairs included in the average out of finished pairs. A dash means neither build has an eligible observation. A zero means a measurement was one-sided or incomplete.'),
    table(['Workload',...coverage.map(c=>c.label)],[...Map.groupBy(selected,s=>s.r.work)].map(([key,group])=>
      [works.get(key),...coverage.map(c=>{
        const rows=c.items.filter(item=>item.s.r.work===key);
        return rows.length?ratio(rows.filter(eligible).length,group.length):'—';
      })])),
    note('For each model, average the listed pairs within each workload first, then average those workloads equally. Each pair uses its own denominator. Averages describe this sample and do not change the benchmark verdict.')));
}
