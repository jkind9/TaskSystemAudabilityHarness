'use strict';
const $=s=>document.querySelector(s);
function el(tag,cls,...children){
  const node=document.createElement(tag);
  if(cls)node.className=cls;
  node.append(...children.flat().filter(v=>v!=null));
  return node;
}
const div=(cls,...c)=>el('div',cls,...c);
const note=(...c)=>el('p','muted',...c);
const title=t=>el('h2','',t);
const code=t=>el('code','',t);
const fmt=v=>v==null?'—':typeof v==='boolean'?v?'Yes':'No':typeof v==='number'?v.toLocaleString('en-GB',{maximumFractionDigits:5}):String(v);
const signed=v=>v==null?'Withheld':(v>0?'+':'')+fmt(v);
const short=v=>v?.slice(0,8)||'Stock';
const date=v=>v?new Date(v).toISOString().slice(5,19).replace('T',' ')+' UTC':'Unavailable';
const duration=n=>n>=172800?Math.floor(n/86400)+' days':Number.isFinite(n)?Math.floor(n/3600)+'h '+Math.floor(n%3600/60)+'m '+Math.floor(n%60)+'s':'—';
const ratio=(a,b)=>a==null?'—':b===0?'N/A':fmt(a)+(b?' / '+fmt(b):'');
function button(label,fn,cls=''){
  const b=el('button',cls,label);
  b.type='button';
  b.onclick=()=>Promise.resolve().then(fn).catch(report);
  return b;
}
function select(name,values,current,change){
  const s=el('select');
  s.setAttribute('aria-label',name);
  for(const v of values){
    const [key,label]=Array.isArray(v)?v:[v,v];
    s.add(new Option(label,key,false,key===current));
  }
  s.onchange=()=>change(s.value);
  return s;
}
function table(head,rows){
  const grid=el('table','',el('thead','',el('tr','',head.map(h=>el('th','',h)))),
    el('tbody','',rows.map(r=>el('tr','',r.map(v=>el('td','',v??'—'))))));
  return div('scroll',grid);
}
function facts(obj){
  return el('dl','facts',Object.entries(obj).filter(([,v])=>v!=null&&v!=='Unavailable').flatMap(([k,v])=>[el('dt','',k),el('dd','',v instanceof Node?v:fmt(v))]));
}
const badge=v=>el('span','badge '+(['passed','eligible','No loss found','graded','recovered'].includes(v)?'ok':['failed','hold','Hold','infrastructure','newly failed'].includes(v)?'bad':''),v||'Unavailable');
const main=$('main'),dialog=$('dialog');
const key=location.hash.slice(1);
const params=new URLSearchParams(location.search);
history.replaceState(null,'',location.pathname+location.search);
let demo=false,cat,view,which='primary',page='Result',paused=false,controller=new AbortController();
let timer,etag,reading=false,pending,selection=0,pin=null;
function report(e){
  if(e.name!=='AbortError')$('#message').textContent=e.message;
}
async function api(path,tag){
  const headers={Authorization:'Bearer '+key};
  if(tag)headers['If-None-Match']=tag;
  const r=await fetch((demo?'/examples/':'/api/v1/')+path,{headers,signal:controller.signal});
  if(r.status===304)return null;
  if(r.status===401)throw Error('This address contains no access key. Use the private tab opened at startup, or run node tools/benchmark-viewer/serve.cjs --open --examples to open a new session.');
  const data=await r.json();
  if(!r.ok)throw Error(data.error||'Read failed');
  if(path.includes('/snapshot'))etag=r.headers.get('etag');
  return data;
}
function schedule(ms=5000){
  clearTimeout(timer);
  if(!paused&&!document.hidden&&(!view||which==='primary'||view.role==='primary'||view.progress.running||view.lock!=='absent'||view.error))
    timer=setTimeout(()=>refresh(),ms);
}
function header(){
  const v=view;
  $('#headline').replaceChildren(div('heading',div('',div('eyebrow',[v.closed?'Stopped early':v.execution==='live'?'Real run':'Simulated run',v.readOnly?'read-only':null].filter(Boolean).join(' · ')),
    el('h1','',v.campaign),div('muted','Results last changed '+date(v.checkpoint)+(v.checkpoint?' · '+duration(Math.max(0,(Date.now()-Date.parse(v.checkpoint))/1000))+' ago':''))),
    div('right',div('muted','Page last checked '+date(v.read)))));
  $('#health').textContent=paused?'Display paused':v.error?'Read failed':'Connected';
  if($('#allowance')&&v.rows.some(r=>r.status==='running'&&r.start&&Date.now()>Date.parse(r.start)+r.seconds*1000))
    $('#allowance').textContent='Past scheduled allowance. Check the runner. Cause unknown.';
}
function navigate(name){
  page=name;selection++;
  const pages=['Pairs','Past runs','Run status'];
  if(view.summary)pages.unshift('Result');
  // Pages opened from another page, so the main list stays at four.
  const inside={Charts:'Result',Playground:'Past runs'}[name];
  if(name==='Playground'?view.readOnly:!pages.includes(inside||name))page=name='Run status';
  $('nav').replaceChildren(...pages.map(p=>{
    const b=button(p,()=>navigate(p),p===(inside||name)?'active':'');
    if(p===name)b.setAttribute('aria-current','page');
    return b;
  }));
  $('#back').replaceChildren(...inside?[button('← Back to '+inside,()=>navigate(inside),'link')]:[]);
  main.replaceChildren();
  if(view.restricted&&page!=='Run status'){
    main.append(restriction());return;
  }
  if(name==='Result')resultView();
  if(name==='Run status')monitor();
  if(name==='Charts')performanceView();
  if(name==='Pairs')matrix();
  if(name==='Past runs')searchView();
  if(name==='Playground'&&!view.readOnly)playground();
}
function restriction(){
  return div('notice',title('Progress only during live testing'),
    note('A benchmark lock or live case prevents access to diagnostics. A lock can also cover setup. The viewer cannot determine process health.'),
    $('#example').hidden?null:button('Explore dummy data',switchDemo,'primary'));
}
function apply(v){
  const old=view;
  view=v;pending=null;
  header();
  const fresh=v.attention.filter(x=>!old?.attention.some(a=>a.fact===x.fact&&a.id===x.id));
  $('#message').textContent=v.error||(!old?'':old.campaign!==v.campaign?'Following new primary · '+v.campaign:
    fresh.length?fresh.length+' new attention item'+(fresh.length===1?'':'s'):'');
  if(v.restricted&&dialog.open)dialog.close();
  if(!old||old.restricted!==v.restricted||old.campaign!==v.campaign||page!=='Past runs'&&page!=='Playground'){
    const active=document.activeElement,focus=main.contains(active)?active.textContent:null;
    const y=scrollY,topic=s=>s.textContent.split(' · ')[0];
    const open=new Set(Array.from(main.querySelectorAll('details[open]>summary'),topic));
    navigate(page);
    for(const s of main.querySelectorAll('details>summary'))if(open.has(topic(s)))s.parentNode.open=true;
    if(focus)Array.from(main.querySelectorAll('button')).find(b=>b.textContent===focus)?.focus({preventScroll:true});
    scrollTo(0,y);
  }
}
async function refresh(manual=false){
  if(reading)return;
  reading=true;
  const current=controller;
  let delay=5000;
  try{
    const v=await api('campaigns/'+which+'/snapshot'+(manual?'?refresh=1':''),manual?null:etag);
    if(current!==controller)return;
    if(paused&&!manual){etag=null;return}
    if(!v){view.read=Date.now();header();if(!pending)$('#message').replaceChildren();return}
    if(v.error)delay=30000;
    if(dialog.open&&!v.restricted&&(v.snapshot!==view.snapshot||v.campaign!==view.campaign)){
      pending=v;
      $('#message').replaceChildren(button('New evidence · load checkpoint',()=>{dialog.close();apply(v)}));
      if($('#news'))$('#news').textContent='New evidence available. Close to update.';
    }else apply(v);
  }catch(e){if(current===controller){report(e);$('#health').textContent='Read failed';delay=30000}}
  finally{if(current===controller){reading=false;schedule(delay)}}
}
function reset(){
  controller.abort();controller=new AbortController();
  selection++;reading=false;etag=null;view=null;pin=null;pending=null;caseFilter='';
  trialSource='';searchFilters={};
  main.replaceChildren();$('#headline').replaceChildren();$('#message').replaceChildren();
  clearTimeout(timer);
  if(dialog.open)dialog.close();
}
async function load(){
  reset();
  cat=await api('campaigns');
  const s=$('#campaign');
  s.replaceChildren(new Option('Follow primary','primary'),...cat.campaigns.map(c=>new Option(c.name,c.name)));
  s.value=which;
  s.onchange=()=>{which=s.value;load().catch(report)};
  await refresh(true);
}
function showDemo(){
  $('#example').textContent=demo?'Show real results':'Show dummy data';
  $('#sample').hidden=!demo;
}
async function switchDemo(){
  demo=!demo;which='primary';page='Result';
  showDemo();
  await load();
}
dialog.onclose=()=>{
  history.replaceState(null,'',location.pathname);
  if(pending)apply(pending);
};
$('#pause').onclick=()=>{
  paused=!paused;
  $('#pause').textContent=paused?'Resume display':'Pause display';
  if(paused)clearTimeout(timer);else refresh(true);
  if(view)header();
};
$('#refresh').onclick=()=>refresh(true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(timer);else if(!paused)refresh()});
window.addEventListener('DOMContentLoaded',async()=>{
  try{
    const config=await api('config');
    demo=config.examples;
    showDemo();
    const target=params.get('campaign')||config.campaign;
    if(!/^[a-z0-9-]{1,40}$/.test(target))throw Error('Invalid campaign');
    which=target;
    $('#example').hidden=!config.examples;
    $('#example').onclick=()=>switchDemo().catch(report);
    await load();
    if(view&&!view.restricted&&params.has('pair')){
      const pair=view.pairs.find(p=>p.pair===params.get('pair')&&p.reference===params.get('ref'));
      if(pair)await openPair(pair);
    }
  }catch(e){report(e)}
});
