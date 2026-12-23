'use strict';
const tabs=['What differs','Step by step','What was written','Code','Tokens and time','Source'];
const fold=(label,...content)=>el('details','',el('summary','',label),...content);
function windowsByRole(lanes){
  const starts=lanes.map(events=>Math.min(...events.map(e=>e.at).filter(Number.isFinite)));
  const span=Math.max(1,...lanes.flatMap((events,i)=>events.filter(e=>Number.isFinite(e.finishedAt)).map(e=>e.finishedAt-starts[i])));
  return div('columns',lanes.map((events,i)=>{
    const chart=div('panel');
    for(const role of new Set(events.map(e=>e.actor||e.role))){
      const track=div('track');
      for(const e of events.filter(e=>(e.actor||e.role)===role&&Number.isFinite(e.at)&&e.finishedAt>e.at)){
        const bar=div('interval '+(e.result==='failed'?'miss':''));
        bar.style.left=(e.at-starts[i])/span*100+'%';
        bar.style.width=(e.finishedAt-e.at)/span*100+'%';
        bar.title=e.key+' · '+fmt((e.finishedAt-e.at)/1000)+' s';
        track.append(bar);
      }
      if(track.childElementCount)chart.append(div('lane',role,track));
    }
    if(chart.childElementCount)chart.prepend(el('strong','',i?'Candidate':'Deployed'),div('muted','0 to '+fmt(Math.round(span/1000))+' seconds'));
    else chart.append(note('No complete intervals'));
    return chart;
  }));
}
const pre=t=>el('pre','',t||'Unavailable · not captured');
function describe(data){
  if(data==null||typeof data!=='object')return fmt(data);
  if(!Object.keys(data).length)return 'Unavailable';
  if(Array.isArray(data))return div('',data.map(v=>div('',describe(v))));
  const kept=Object.entries(data).filter(([,v])=>v!=null&&(typeof v!=='object'||Object.keys(v).length));
  return kept.length?facts(Object.fromEntries(kept.map(([k,v])=>[k,describe(v)]))):'Unavailable';
}
function diff(a,b){
  if(!a||!b)return note('Comparison unavailable · a sample is missing.');
  const x=a.split(/\r?\n/),y=b.split(/\r?\n/);
  if(x.length*y.length>300000||a.length+b.length>60000)return note('Diff exceeds limit. Inspect plain text below.');
  const lengths=Array.from({length:x.length+1},()=>new Uint16Array(y.length+1));
  for(let i=x.length-1;i>=0;i--)for(let j=y.length-1;j>=0;j--)
    lengths[i][j]=x[i]===y[j]?lengths[i+1][j+1]+1:Math.max(lengths[i+1][j],lengths[i][j+1]);
  const out=div('diff');
  let i=0,j=0;
  while(i<x.length||j<y.length){
    if(i<x.length&&x[i]===y[j]){
      const start=i;
      while(i<x.length&&x[i]===y[j]){i++;j++}
      out.append(fold((i-start)+' unchanged lines',pre(x.slice(start,i).join('\n'))));
    }else if(i===x.length||j<y.length&&lengths[i][j+1]>lengths[i+1][j])out.append(el('pre','ok','+ '+y[j++]));
    else out.append(el('pre','bad','− '+x[i++]));
  }
  return out;
}
const decisionFields={'What happened':r=>r.variant?said(r):null,'Noticed the hidden fault':r=>r.noticed,'Right conclusion':r=>r.conclusion,'Raised a false alarm':r=>r.falseAlarm,
  'Accepted jobs':r=>ratio(r.accepted,r.requested),'Meets every requirement':r=>r.compliant,'Checks passed':r=>r.possible?ratio(r.checks,r.possible):null,
  'Defects caught':r=>r.defects?ratio(r.caught,r.defects):null,'False test failures':r=>r.falseFailures,'Cited / reproduced':r=>r.reproduced?ratio(r.cited,r.reproduced):null,
  'Handover clarity':r=>r.auditClarity??r.readerClarity,'Audit verified':r=>r.verified,'Citations resolve':r=>r.citations,'Reader verified':r=>r.readerVerified,
  'Worker test calls confirmed':r=>r.tested,'Reader test calls confirmed':r=>r.reran,'Record closed':r=>r.closed,'Committed':r=>r.committed,'Clean work':r=>r.clean,
  'Standalone test':r=>r.standaloneTest,'Check record':r=>r.checkRecord,'Role coverage':r=>r.roleCoverage,'Intact':r=>r.intact,'Independent':r=>r.independent,
  'Review ready':r=>r.reviewReady,'Review left unclaimed':r=>r.reviewUnclaimed};
function decisionTable(details){
  const keys=[...new Set(details.flatMap(d=>Object.keys(d?.row.controls||{})))];
  const lines=[...Object.entries(decisionFields),...keys.map(k=>['Step · '+(steps[k]||k),r=>r.controls[k]&&(r.controls[k]==='unexercised'?'not reached':r.controls[k])])]
    .map(([name,get])=>[name,...details.map(d=>d?fmt(get(d.row)??null):'—')]);
  const covered=['What happened','Accepted jobs','Meets every requirement','Cited / reproduced','Reader verified'];
  const known=lines.filter(l=>l.slice(1).some(v=>v!=='—')&&!(details.some(d=>d?.row.variant)&&covered.includes(l[0]))),differs=l=>l[1]!==l[2];
  const head=['Measure',...details.map(d=>d?(d.label||arm(d.row))+' '+short(d.row.build.commit)+(d.row.status==='graded'?'':' · '+d.row.status):'Missing')];
  const same=known.filter(l=>!differs(l)),changed=known.filter(differs);
  return div('',title(changed.length+(changed.length===1?' difference':' differences')),changed.length?table(head,changed):note('No recorded measure differs.'),
    fold('Same on both · '+same.length,table(head,same)),
    note(details.some(d=>d?.row.variant)?'':(lines.length-known.length)+' measures were not captured for this pair. Rules are in matched/workloads.cjs and matched/scorecard.cjs.'));
}
async function openPair(pair,campaign=view.campaign,hash=view.snapshot,tab='What differs'){
  const targets=[pair.a,pair.b].map(id=>id&&{row:{campaign,id},hash});
  await openEvidence(targets,pair,tab);
}
async function openEvidence(items,pair,initial='What differs'){
  const seq=++selection;
  const details=await Promise.all(items.map(item=>item&&(item.detail||api('campaigns/'+item.row.campaign+'/cases/'+item.row.id+'?snapshot='+item.hash))));
  if(seq!==selection)return;
  const [a,b]=details,first=a||b;
  if(pair&&!demo)history.replaceState(null,'','?'+new URLSearchParams({campaign:first.row.campaign,pair:pair.pair,ref:pair.reference}));
  function change(tab){
    const top=div('sticky',div('heading',title([work(first.row),variants[first.row.variant],clientName[first.row.provider]||first.row.provider,'repeat '+first.row.repeat].filter(Boolean).join(' · ')),
      button('Close evidence',()=>dialog.close())),div('tools',tabs.filter(t=>t!=='Code'||details.some(d=>d&&(d.text.diff||d.code?.tests||Object.keys(d.code?.stats||{}).length||d.code?.edits)||!d?.row.variant)).map(t=>button(t,()=>{change(t);dialog.querySelector('.active').focus()},t===tab?'active':''))));
    const news=div('muted',pending?'New checkpoint available':'');news.id='news';
    top.append(news);
    dialog.replaceChildren(top);
    if(tab==='What differs'){
      if(first.row.variant)dialog.append(div('columns told',details.map((d,i)=>div('panel '+(d?.row.accepted?'right-answer':'wrong-answer'),div('muted',i?'Candidate':'Deployed'),el('strong','',said(d?.row)),
          d?.text.worker?el('p','','“'+d.text.worker+'”'):null))),decisionTable(details));
      else dialog.append(div('live',badge(pair?verdictName[pair.decision]||pair.decision||'Not scored':'Descriptive only'),' ',
        pair?.issues?.length?'Candidate did worse on: '+pair.issues.join(', '):pair?.decision==='hold'?'The scorer held this pair without naming a loss. See the differences below.':'The scorer lists no loss for the candidate.'),
        note('— means not recorded. Unconfirmed calls may still have run.'),decisionTable(details));
      if(pair)dialog.append(fold('Scorer details',facts(Object.fromEntries(['checks','caught','falseFailures','accepted','tokens','elapsed'].map(k=>['Candidate minus deployed · '+k,signed(pair.difference?.[k])]))),
        note(pair.reason?pair.reason.replaceAll('_',' '):'Lower false failures and lower costs are better.'),
        pair.pointer?code(first.row.source+'#'+pair.pointer):note('No pair verdict in this summary.'),
        describe(pair.stats),describe(pair.historical),describe(pair.improved)));
    }
    if(tab==='Step by step'){
      const lanes=details.map(d=>d?.events||[]);
      const indexed=lanes.map(actions=>{
        const map=new Map(),counts={};
        for(const e of actions){
          const k=(e.actor||e.role)+' / '+(e.key||e.tag);
          counts[k]=(counts[k]||0)+1;
          map.set(k+' / '+counts[k],e);
        }
        return map;
      });
      const keys=[...new Set(indexed.flatMap(m=>Array.from(m.keys())))];
      const picked=div('columns');
      const starts=lanes.map(events=>Math.min(...events.map(e=>e.at).filter(Number.isFinite)));
      function cell(e,k,i){
        if(!e)return el('span','muted','Did not happen');
        const n=e.finishedAt-e.at;
        const node=div('',button((e.result==='failed'?'✕ failed':e.result==='passed'?'✓ passed':e.result||'sent')+' · after '+fmt(Math.round((e.at-starts[i])/1000))+' s',()=>{
          picked.replaceChildren(...indexed.map(m=>div('panel',title(k),describe(m.get(k)))));
          picked.scrollIntoView({block:'nearest'});
        },'link'));
        if(n>=0)node.append(div('muted','took '+fmt(Math.round(n/1000))+' s'));
        return node;
      }
      dialog.append(note('Each bar is one step, and red means it failed. Times include waiting. Select a step to read the request and the reply.'),
        windowsByRole(lanes),
        table(['Who and what',...details.map(d=>d?arm(d.row):'Missing')],keys.map(k=>[k.split(' / ').map((x,n)=>n===1?steps[x]||x:n===2&&x==='1'?null:x).filter(Boolean).join(' · '),...indexed.map((m,i)=>cell(m.get(k),k,i))])),picked);
    }
    const later=[];
    if(tab==='What was written'||tab==='Code'){
      for(const k of tab==='Code'?['diff']:['reader','worker','task','docs']){
if(k==='diff'||a?.text[k]&&b?.text[k])later.push(fold({reader:'Fresh reader’s answer',worker:'Worker’s final message',task:'Task record',docs:'Documents',diff:'Changed code'}[k]+' · line by line',diff(a?.text[k],b?.text[k])));
      }
      if(!view.readOnly)later.push(button('Open blind review form',()=>reviewPacket(details.filter(Boolean)),'link'));
    }
    if(tab==='Tokens and time')dialog.append(note('Cache reads are usually most of the total and cost less than fresh input. ≥ means a reading is missing.'));
    if(tab!=='What differs')dialog.append(div('columns',details.map(d=>{
      if(!d)return div('panel','Missing counterpart');
      const r=d.row;
      const col=div('panel',div('eyebrow',r.campaign+' · #'+r.order),title((d.label||arm(r))+'  '+short(r.build.commit)),r.status==='graded'?null:badge(r.status));
      if(tab==='Step by step')col.append(...d.events.map(e=>fold((e.actor||e.role)+' · '+(steps[e.key]||e.key||e.tag),describe(e))),
        note('Board at result commit and final state require separate evidence.'),describe(d.boards));
      if(tab==='What was written'){
        col.append(facts({'Handover clarity':r.auditClarity??r.readerClarity,'Reader could prove it':r.readerVerified,'Citations resolve':r.citations}));
        for(const [k,name] of [['reader','Fresh reader’s answer'],['worker','Worker’s final message'],['task','Task record'],['docs','Documents']])
          if(d.text[k])col.append(title(name),pre(d.text[k]),fold('Word counts',describe(d.prose[k])));
        const checks=describe(d.audit);
        if(checks!=='Unavailable')col.append(fold('Recorded audit checks',checks));
      }
      if(tab==='Code'){
        col.append(title('Recorded code'),facts({'Strict pass':r.strict,'Core':r.core,'Regressions':r.regressions,'Recoveries':r.recoveries}),
          describe(d.code),title('Changed lines'),pre(d.text.diff));
        if(!view.readOnly&&d.identity.evidenceSha256){
          const file=input('Open offline analysis','','file');
          file.accept='.json';
          file.onchange=async()=>{
            try{
              if(!file.files[0]||file.files[0].size>4e6)throw Error();
              const packet=JSON.parse(await file.files[0].text());
              if(packet.campaign!==r.campaign||packet.id!==r.id||packet.digest!==d.identity.evidenceSha256||packet.extractor!==1)throw Error();
              Object.assign(d.text,packet.text);Object.assign(d.prose,packet.prose);
              d.boards=packet.boards;
              d.code.imported={structure:packet.structure,spans:packet.spans,omissions:packet.omissions};
              change(tab);
            }catch{col.append(note('Invalid analysis or different case digest.'))}
          };
          col.append(fold('Load derived analysis · local file',pre('node tools/benchmark-viewer/extract.cjs '+r.campaign+' '+r.id),file));
        }
      }
      if(tab==='Tokens and time'){
        const comp=d.composition;
        const stack=div('stack');
        for(const k of ['input','cacheRead','cacheCreation','output']){
          const s=div(k);
          s.style.flexGrow=String(comp[k]||0);
          stack.append(s);
        }
        const part=(cls,name)=>el('span','',el('i',cls),' '+name);
        const amounts=el('dl','facts',[['input','Fresh input'],['cacheRead','Read from cache'],['cacheCreation','Saved to cache'],['output','Written by the model']]
          .flatMap(([k,name])=>[el('dt','',part(k,name)),el('dd','',fmt(comp[k]))]));
        col.append(facts({'Tokens, all roles':(r.complete===false?'≥ ':'')+fmt(r.tokens),'Every reading arrived':r.complete,
          'Tokens per accepted job':r.perJob??({zero_accepted:'Nothing accepted',meter_incomplete:'Reading incomplete'}[r.perJobReason]),
          'Seconds taken':r.duration,'Time limit, seconds':r.seconds}),stack,amounts,
          fold('By session and cost',describe(d.parts),describe(d.meter),facts({'Worker tokens':r.worker,'Observed USD':r.usd,'Charged USD':r.charged,'Reserved USD':r.reserve})));
      }
      if(tab==='Source')col.append(title('Recorded source'),code(r.source+'#'+r.pointer),pre(d.snapshot),describe(r.build),
        facts({'Runner':r.runner,'Client':r.client,'Model':r.model,'Effort':r.effort}),describe(d.identity),
        title('Original receipt'),describe(d.original),pre(d.originalError||d.original?.error||'No recorded error'),
        title('Offline amendment'),describe(d.amended),note('A matching digest verifies bytes only. No independent audit is implied.'),
        fold('Recorded input',describe(d.prompts)),fold('Projected fields',describe(r)));
      if(tab==='Source'&&!view.readOnly)col.append(button('Use input in playground',()=>{trialSource=d.prompts?.[0]?.text||'';dialog.close();navigate('Playground');draftView()}));
      return col;
    })),...later);
    dialog.scrollTop=0;
  }
  change(initial);
  dialog.showModal();
}
