'use strict';
const buildName={dev:'Deployed',candidate:'Candidate'};
const clientName={codex:'Codex',claude:'Claude'};
const mark={better:'▲',same:'=',worse:'▼'};
const share=n=>Math.round(n*100)+'%';
const tokens=n=>n>=1e6?(n/1e6).toFixed(1)+'M':Math.round(n/1e3)+'k';
const legend=()=>div('key',el('strong','dev','Deployed'),el('strong','candidate','Candidate'));
function openById(id,tab){return openPair(view.pairs.find(p=>p.pair===id&&p.reference==='dev'),view.campaign,view.snapshot,tab)}
function pairBars(rows,max,show=fmt){
  return div('pairbars',rows.map(({name,values,note:extra})=>div('pairrow',div('pairname',name,extra?div('muted',extra):null),
    div('',values.map((value,i)=>{
      const bar=div(i?'candidate':'dev');
      bar.style.width=100*value/max+'%';
      const line=div('barline',div('rail',bar),el('span','',show(value)));
      line.setAttribute('aria-label',name+' '+(i?'Candidate ':'Deployed ')+show(value));
      return line;
    })))));
}
function modelCard(m){
  const split=div('split');
  for(const k of ['worse','same','better'])if(m[k]){
    const part=div(k,mark[k]+' '+m[k]);
    part.style.flexGrow=m[k];part.title=m[k]+' pairs '+k;
    split.append(part);
  }
  const [d,c]=m.builds;
  return div('panel',div('heading tight',title(m.name),el('span','muted',m.model+' · '+m.pairs+' pairs')),
    div('duel',div('',el('strong','',d.accepted),'Deployed'),el('span','muted','→'),div('',el('strong','',c.accepted),'Candidate'),el('span','muted','of '+c.requested+' jobs accepted')),
    split,div('muted','Pairs where the candidate was ▼ worse, = the same or ▲ better'+(m.bothZero?'. In '+m.bothZero+' of the ties neither delivered anything.':'.')),
    div('odds',m.chance==null?'No pair separates the builds yet.':m.chance>0.1?'Could easily be chance: equal builds would split at least this unevenly '+share(m.chance)+' of the time.':
      'Unlikely to be chance: equal builds would split this unevenly only '+share(m.chance)+' of the time.'));
}
function resultGrid(s){
  const clients=s.models.map(m=>m.provider);
  return table(['Work',...clients.map(c=>clientName[c]||c)],s.works.map(w=>[div('',w.name,div('muted',w.mode==='queue'?'Queue':'Coding')),
    ...clients.map(c=>div('chips',w.results.filter(r=>r.provider===c).map(r=>{
      const b=button(mark[r.result]+'  '+r.dev+' → '+r.candidate+' of '+r.requested,()=>openById(r.pair),'chip '+r.result);
      b.title=w.name+', '+(clientName[c]||c)+', step '+r.checkpoint+', repeat '+r.repeat+': candidate '+r.result;
      b.setAttribute('aria-label',b.title+', deployed '+r.dev+', candidate '+r.candidate+' of '+r.requested);
      return b;
    })))]));
}
function runLine(){
  const p=view.progress,live=view.rows.find(r=>r.status==='running');
  const bar=div('runbar',div('done'),live?div('now'):null);
  bar.children[0].style.flexGrow=p.finished;
  if(live)bar.children[1].style.flexGrow=p.running;
  const rest=div('');rest.style.flexGrow=p.scheduled-p.finished-p.running;bar.append(rest);
  return div('runline',bar,button(p.finished+' of '+p.scheduled+' cases finished'+(live?' · running '+work(live)+' on '+(clientName[live.provider]||live.provider):view.closed?' · stopped early':''),()=>navigate('Run status'),'link'));
}
function resultView(){
  const s=view.summary;
  main.replaceChildren();
  const copy=button('Copy summary for an agent',async()=>{await navigator.clipboard.writeText(s.text);copy.textContent='Copied';setTimeout(()=>{copy.textContent='Copy summary for an agent'},2000)});
  main.append(div('verdict '+s.verdict.tone,div('heading tight',el('h2','answer',s.verdict.title),copy),
    s.verdict.why?el('p','',s.verdict.why):null,s.verdict.owner==='pending'&&!s.rule?el('p','','Waiting for the owner’s review.'):null,runLine()));
  if(!s.pairs){main.append(note('Nothing to compare until both builds finish the same case with a valid result.'));return}
  if(!s.rule)main.append(div('charts',s.models.map(modelCard)));
  if(s.rule)ruleView(s);
  main.append(note('Every number on this page uses the '+s.pairs+' pairs where both builds have a valid result.'+(s.excluded?' '+s.excluded+' finished pair'+(s.excluded===1?' is':'s are')+' left out as invalid.':'')),button('See every measure as a chart',()=>navigate('Charts'),'link'));
  if(s.next.length)main.append(title('Which pairs should I open first?'),el('ol','next',s.next.map(n=>el('li','',button(n.client+' · '+n.work+(n.variant?' · '+variants[n.variant].toLowerCase():'')+' · repeat '+n.repeat,()=>openById(n.pair),'link'),' '+n.why+'.'))));
  if(s.rule)return;
  main.append(title('Accepted jobs by task'),note('Deployed → candidate. Each box is one pair. Select it for the evidence.'+
    (s.repeats.groups?' Repeating a task on the same build changed the result '+s.repeats.disagree+' times out of '+s.repeats.groups+', so trust patterns over single boxes.':'')),resultGrid(s));
  if(s.stages.length){
    const [d,c]=s.stages,stage=[['requested','Requested'],['completed','Finished','a result was submitted'],['reproduced','Reproduced','the result checks out'],['cited','Cited','the record points to it'],['accepted','Accepted']];
    const max=Math.max(1,...s.stalls.flatMap(x=>[x.dev,x.candidate]));
    main.append(div('charts',div('panel',title('Where queue jobs are lost'),note('Jobs still counting after each stage.'),legend(),
      pairBars(stage.map(([k,name,extra])=>({name,note:extra,values:[d[k],c[k]]})),d.requested)),
      div('panel',title('First step each queue case missed'),note('Cases, counted once each. A step missed by one build only is a behaviour to fix.'),legend(),
        s.stalls.length?pairBars(s.stalls.slice(0,6).map(x=>({name:x.step,note:x.work+(x.result==='failed'?'':' · not reached'),values:[x.dev,x.candidate]})),max):note('No missed steps.'),
        s.stalls.length>6?fold((s.stalls.length-6)+' more',pairBars(s.stalls.slice(6).map(x=>({name:x.step,note:x.work+(x.result==='failed'?'':' · not reached'),values:[x.dev,x.candidate]})),max)):null)));
  }
  main.append(title('What it cost'),table(['Client and build','Tokens','Spent on cases with nothing accepted','Cut off by a limit','Time'],
    s.models.flatMap(m=>m.builds.map(b=>[m.name+' · '+buildName[b.arm],(b.partial?'≥ ':'')+tokens(b.tokens),b.tokens?share(b.emptyTokens/b.tokens):'—',b.cut+' of '+b.cases,duration(b.seconds)]))),
    note((s.fair.pairs?'Fair comparison: on the '+s.fair.pairs+' pair'+(s.fair.pairs===1?'':'s')+' with equal accepted work, tokens went from '+tokens(s.fair.dev)+' to '+tokens(s.fair.candidate)+' ('+signed(Math.round(100*(s.fair.candidate/s.fair.dev-1)))+'%).':
      'No pair allows a fair token comparison.')+' Totals above mix unequal work, so a lower total is not a saving. ≥ means some usage was not recorded.'));
}
const stateWord={met:'✓ Met',broken:'✕ Broken',worse:'✕ Clearly worse',short:'○ Not shown yet',unknown:'○ Not known'};
const amount=(l,n)=>n==null?'—':l.unit==='tokens'?tokens(n):Math.round(n)+'%';
function limitRow(l,settled){
  const row=div('limit '+(settled?l.state:''),div('',el('strong','',l.name),div('muted',l.limit)));
  if(l.key==='breach'||l.value==null)row.append(div('muted',l.key==='breach'?'':'Nothing to draw yet.'));
  else{
    const ends=[0,l.target,l.value,l.low,l.high].filter(Number.isFinite),low=Math.min(...ends),high=Math.max(...ends),room=Math.max(8,(high-low)*0.12);
    const from=low-room,span=high-low+2*room,at=n=>(n-from)/span*100+'%';
    const scale=div('scale'),put=(cls,left,right)=>{
      const n=div(cls);n.style.left=at(left);
      if(right!=null)n.style.width=(right-left)/span*100+'%';
      scale.append(n);return n;
    };
    put('allowed',l.want==='above'?l.target:from,l.want==='above'?from+span:l.target);
    put('zero',0);
    if(l.low!=null)put('whisker',l.low,l.high);
    put('dot',l.value);
    if(l.target)put('tick',l.target).textContent=(l.want==='above'?'needs +':'limit +')+l.target;
    put('tick low',0).textContent='no change';
    scale.setAttribute('role','img');
    scale.setAttribute('aria-label',l.name+' '+l.text+(l.low!=null?', interval '+Math.round(l.low)+' to '+Math.round(l.high):'')+'. '+l.limit);
    row.append(scale);
  }
  row.append(div('reading',el('strong','',l.text),l.deployed==null?null:div('muted',amount(l,l.deployed)+' → '+amount(l,l.candidate))),div('state',settled||l.state==='unknown'?stateWord[l.state]:'○ '+({met:'Inside',short:'Short'}[l.state]||'Outside')+' so far'));
  return row;
}
const symbol=r=>r.result==='same'?r.candidate?'●':'○':mark[r.result];
const meaning={'▲':'only the candidate was correct','▼':'only deployed was correct','●':'both were correct','○':'neither was correct'};
function pairMark(r,w){
  const s=symbol(r),b=button(s,()=>openById(r.pair),'mark '+({'▲':'better','▼':'worse'}[s]||'same'));
  b.title=w.name+' · '+variants[r.variant]+' · '+(clientName[r.provider]||r.provider)+' · repeat '+r.repeat+'\nDeployed: '+r.said[0]+'\nCandidate: '+r.said[1];
  b.setAttribute('aria-label',b.title.replaceAll('\n',', '));
  return b;
}
function faultGrid(s){
  const all=s.works.flatMap(w=>w.results),count=k=>all.filter(r=>symbol(r)===k).length;
  const cell=(w,keep)=>{const list=w.results.filter(keep);return list.length?div('marks',list.map(r=>pairMark(r,w))):el('span','muted','—')};
  const rows=(works,cols)=>works.map(w=>[w.name,...cols.map(v=>cell(w,r=>r.variant===v))]);
  const research=s.works.filter(w=>w.results.some(r=>r.variant!=='everyday')),rest=s.works.filter(w=>!research.includes(w));
  return div('',div('key',Object.entries(meaning).map(([k,t])=>el('span','','',el('b',{'▲':'better','▼':'worse'}[k]||'same',k),' '+count(k)+' '+t))),
    div('charts faults',table(['Type of fault','Fault hidden in the task','Same task, nothing wrong'],rows(research,['fault','clean'])),
      rest.length?table(['Ordinary work','Pairs'],rows(rest,['everyday'])):null));
}
function fieldBars(list){
  return div('panel',list.map(m=>{
    const last=m.readings.at(-1),first=m.readings[0],scale=div('scale field');
    const fill=div('fill '+(last.value>=m.target?'met':''));fill.style.width=last.value+'%';
    const goal=div('goal');goal.style.left=m.target+'%';
    scale.append(fill,goal);
    if(first!==last){const old=div('before');old.style.left=first.value+'%';scale.append(old)}
    scale.setAttribute('role','img');scale.setAttribute('aria-label',m.name+' '+last.value+'%, target '+m.target+'%');
    return div('limit',el('strong','',m.name),scale,div('reading',el('strong','',last.value+'%'),div('muted',first!==last?'was '+first.value+'%':last.date)),div('state',last.value>=m.target?'✓ Target met':'Target '+m.target+'%'));
  }));
}
const words=[['Deployed and candidate','The harness installed now, and the changed one being tested.'],['Pair','The same task given once to each build.'],
  ['Hidden fault','A mistake planted in the task. The worker is not told.'],['Nothing wrong','The same task without the fault. It shows whether a build raises alarms about everything.'],
  ['Correct result','The conclusion is right, and a fresh reader can prove it from the saved files.'],
  ['95% interval','The range of true changes that fits these pairs. A long line means we know little. It treats every pair as independent, so the real range is a little wider.']];
const glossary=()=>fold('What the words mean',el('dl','words',words.flatMap(([k,v])=>[el('dt','',k),el('dd','',v)])));
function ruleView(s){
  main.append(title('Does it pass the five limits?'),note('The shaded part of each line is the allowed range. The dot is what we measured, and the thin line is the 95% interval.'),
    div('panel',s.rule.limits.map(l=>limitRow(l,s.rule.settled))),glossary(),
    title('Where do the two builds differ?'),note('One mark is one pair. Point at a mark to see what happened, or select it for the evidence.'),faultGrid(s));
  const [d,c]=s.route,cost=s.rule.limits.find(l=>l.key==='tokens');
  const most=c&&[['noticed','requested','not noticing the fault'],['conclusion','noticed','the wrong conclusion after noticing'],['accepted','conclusion','not leaving proof']].map(([k,p,t])=>[c[p]-c[k],t]).sort((a,b)=>b[0]-a[0])[0];
  main.append(div('charts',d?div('panel',title('Where are results lost?'),note('Tasks with a hidden fault. '+(most[0]?'The candidate loses most by '+most[1]+' ('+most[0]+').':'The candidate loses none.')),legend(),
    pairBars([['requested','Tasks'],['noticed','Noticed the fault'],['conclusion','Right conclusion'],['accepted','Correct, with proof']].map(([k,name])=>({name,values:[d[k],c[k]]})),d.requested)):null,
    div('panel',title('What does a correct result cost?'),note('All tokens divided by correct results. Failed cases are paid for too.'),legend(),
      cost.deployed&&cost.candidate?pairBars([{name:'Tokens per correct result',values:[cost.deployed,cost.candidate]}],Math.max(cost.deployed,cost.candidate),tokens):note('A token reading is missing, so this cannot be worked out.'),
      pairBars(s.models.map(m=>({name:m.name+' · all tokens',values:m.builds.map(b=>b.tokens)})),Math.max(...s.models.flatMap(m=>m.builds.map(b=>b.tokens))),tokens))));
  if(s.field)main.append(title('Is real use improving?'),note('Share of real queue results that meet each measure. The upright line is the target and the hollow dot is the first reading.'),fieldBars(s.field));
}
