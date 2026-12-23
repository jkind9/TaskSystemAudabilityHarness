'use strict';
const http=require('node:http');
const {randomBytes}=require('node:crypto');
const {parseArgs}=require('node:util');
const {root,catalog,bytes,check,sha,guarded}=require('./catalog.cjs');
const {snapshot,inspect}=require('./snapshot.cjs');
const {query}=require('./query.cjs');
const {text:report}=require('./summary.cjs');
const assets={'/':'index.html','/app.js':'app.js','/views.js':'views.js','/inspect.js':'inspect.js','/lab.js':'lab.js','/style.css':'style.css'};
const mime={html:'text/html',js:'text/javascript',css:'text/css'};
assets['/plan.js']='plan.js';
assets['/performance.js']='performance.js';
assets['/overview.js']='overview.js';
assets['/names.js']='names.js';
function inventory(base,readOnly){
  const cat=catalog(base);
  const trees=new Map();
  for(const c of cat.campaigns){
    try{
      const v=snapshot(base,c.name,false,readOnly);
      c.kind=v.kind;
      c.execution=v.execution;
      c.detail=v.restricted?'progress only':c.legacy?'summary':'scorecard';
      c.pin=v.pin;
      c.started=v.clock.startedAt;
      c.results=v.summary?.models.map(m=>({provider:m.provider,pairs:m.pairs,requested:m.builds[0].requested,dev:m.builds[0].accepted,candidate:m.builds[1].accepted}));
      c.caveat=v.error||v.stop;
      for(const r of v.rows){
        if(!r.build)continue;
        const tree=r.build.tree||'stock';
        if(!trees.has(tree))trees.set(tree,{tree,aliases:[],observations:0,scheduled:0});
        const t=trees.get(tree);
        if(!t.aliases.includes(r.build.commit))t.aliases.push(r.build.commit);
        t.scheduled++;
        if(r.finished)t.observations++;
      }
    }catch{cat.gaps.push(c.name+' unreadable');c.detail='unavailable'}
  }
  return {...cat,trees:[...trees.values()]};
}
function api(base,route,url,req,res,readOnly){
  check(!readOnly||!['builds','rubric','recovery'].includes(route),'Read-only viewer');
  const params=Object.fromEntries(url.searchParams);
  if(route==='campaigns')return inventory(base,readOnly);
  if(route==='query')return query(base,params,readOnly);
  if(route==='rubric'){
    const {AUDIT_QUESTIONS,RUBRIC_TEXT}=require('../../follow-up/study-002/measures/forms.cjs');
    return {questions:AUDIT_QUESTIONS,rubric:RUBRIC_TEXT};
  }
  if(route==='builds')return require('../benchmark-playground/builds.cjs').inventory();
  if(route==='recovery'){
    check(!guarded(base),'Progress only during live testing');
    if(base!==root)return {text:'Simulation only. No recovery action is required.'};
    return {text:bytes(base,'docs/benchmark-recovery.md',1e6).toString().split(/^## /m)[0].split('\n').filter(l=>!l.includes('\x60')&&!l.includes('://')).join('\n').slice(0,800)};
  }
  const match=/^campaigns\/([a-z0-9-]+)\/(snapshot|cases\/([\w-]+))$/.exec(route);
  check(match,'Unknown route');
  const [,name,,id]=match;
  if(id)return inspect(base,name,id,params.snapshot,readOnly);
  const v=snapshot(base,name,params.refresh==='1',readOnly);
  if(v.summary)v.summary.text=report(v.summary);
  const etag='"'+sha(JSON.stringify([v.campaign,v.snapshot,v.lock,v.role,v.review,v.error,v.restricted,v.readOnly,v.closed,v.checkpoint,v.summary?.field]))+'"';
  res.setHeader('ETag',etag);
  if(req.headers['if-none-match']===etag&&!v.error){res.writeHead(304);res.end();return}
  return v;
}
function create({base=root,campaign='primary',examples=false,readOnly=false}={}){
  check(!examples||!readOnly,'Choose either recordings or examples');
  const token=randomBytes(32).toString('hex');
  const demo=examples?require('./demo.cjs').demo(Date.now()).base:null;
  const server=http.createServer((req,res)=>{
    res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Cache-Control','no-store');
    const host='127.0.0.1:'+server.address().port;
    const h=req.headers;
    if(req.method!=='GET'||h.host!==host||(h.origin&&h.origin!=='http://'+host)||
      (h['sec-fetch-site']&&!['same-origin','none'].includes(h['sec-fetch-site']))){
      res.writeHead(403);res.end();return;
    }
    try{
      const url=new URL(req.url,'http://'+host);
      const path=url.pathname;
      if(Object.hasOwn(assets,path)){
        const asset=assets[path];
        res.setHeader('Content-Type',mime[asset.split('.')[1]]+'; charset=utf-8');
        return res.end(bytes(__dirname,'public/'+asset));
      }
      if(h.authorization!=='Bearer '+token){res.writeHead(401);res.end();return}
      res.setHeader('Content-Type','application/json');
      const test=path.startsWith('/examples/');
      check((!test||demo)&&path.startsWith(test?'/examples/':'/api/v1/'),'Unknown route');
      const route=path.slice(test?10:8);
      const data=route==='config'?{campaign,examples,readOnly}:api(test?demo:base,route,url,req,res,readOnly);
      if(!res.writableEnded)res.end(JSON.stringify(data));
    }catch(e){
      res.writeHead(e.public?409:503);
      res.end(JSON.stringify({schema:1,error:e.public?e.message:'Cannot read published files'}));
    }
  });
  return {server,token};
}
if(require.main===module){
  const {values}=parseArgs({options:{'read-only':{type:'boolean'},campaign:{type:'string'},port:{type:'string'},examples:{type:'boolean'},open:{type:'boolean'}}});
  const {server,token}=create({...values,readOnly:values['read-only']});
  server.on('error',e=>{console.error('Viewer could not listen ('+e.code+')');process.exitCode=1});
  server.listen(Number(values.port||0),'127.0.0.1',()=>{
    const url='http://127.0.0.1:'+server.address().port+'/';
    console.log('Benchmark viewer '+url);
    const link=url+'#'+token;
    if(values.open&&process.platform==='win32'){
      const shell=require('node:child_process').spawn('powershell.exe',['-NoProfile','-NonInteractive','-Command','Start-Process -FilePath ([Console]::ReadLine())'],{windowsHide:true,stdio:['pipe','ignore','inherit']});
      shell.stdin.end(link+'\n');
    }else if(process.stdout.isTTY)console.log('Private tab '+link);
    else console.error('Use an interactive terminal or --open to authenticate a tab.');
  });
}
module.exports={create};
