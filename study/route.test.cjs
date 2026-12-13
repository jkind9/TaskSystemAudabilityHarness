'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { decide, settle } = require('./route.cjs');
const job = {id:'Q', rev:'r1', attempt:1, role:'repair', risk:'high', boundary:'local',
  tools:['git'], context:100, until:2000, cents:20, effort:'fixed', review:true, approved:['A','B']};
function fixture() {
  const options = ['A','B'].map((id,i) => ({id, pool:id, effort:'fixed', role:'repair',
    risk:'high', boundary:'local', tools:['git'], context:200, validUntil:2000, graded:true,
    duration:50, cents:i ? 9 : 3, forecast:i ? 6 : 4, includesReview:true}));
  const pool = (used,held) => ({at:950, required:['session','week'],
    windows:used.map((value,i) => ({id:i?'week':'session',used:value,held,reserve:10,reset:1500})), reflected:[]});
  return {now:1000, options, pools:{A:pool([50,88],0),B:pool([66,70],4)}, ledger:{}};
}
test('disabled, pinned and active assignments never switch providers', () => {
  const f = fixture();
  assert.equal(decide(f,job).reason,'disabled');
  for (const lock of [{pin:'A'}, {active:'A'}, {approved:['A']}]) {
    assert.equal(decide(f,{...job,...lock},'room').choice,null);
  }
  const decision = decide(f,job,'room');
  console.log(JSON.stringify(decision));
  assert.equal(decision.choice,'B');
  assert.deepEqual(decision.trace.map(x=>x.room),[[36,-2],[14,10]]);
  assert.equal(decision.trace[0].reason,'week');
  assert.equal(decision.trace[0].refresh,1250);
  assert.equal(decide(f,job,'room').reservation,decision.reservation);
  assert.equal(Object.keys(f.ledger).length,1);
  assert.equal(decide(f,{...job,rev:'r2'},'room').choice,null);
});
test('refusals name missing quality, permission, tools, budget, stale and conflicting windows', () => {
  for (const patch of [{graded:false},{risk:'low'},{role:'judge'},{effort:'other'},{validUntil:900},
    {tools:[]},{boundary:'other'},{context:5},{duration:1001},{cents:21},{forecast:null},{includesReview:false}]) {
    const f = fixture();
    Object.assign(f.options[1],patch);
    const d = decide(f,job,'room');
    assert.equal(d.choice,null);
    assert.ok(d.trace.every(row=>row.reason));
  }
  for (const change of [p=>p.at=700,p=>p.at=1001,p=>p.windows[0].reset=1000,p=>p.windows.pop(),
    p=>p.windows.push({...p.windows[0],used:0}),p=>p.windows[0].used=-1,p=>p.windows[1].used=101,
    p=>p.windows[0].held=undefined,p=>p.windows[1].reserve=NaN]) {
    const f = fixture();
    change(f.pools.B);
    assert.equal(decide(f,job,'room').choice,null);
  }
});
test('two waiting attempts recheck the same pool and settle only once', () => {
  const f = fixture();
  f.options.push({...f.options[1],id:'copy'});
  const ask = id => decide(f,{...job,id,approved:['B','copy']},'room');
  assert.equal(ask('x').choice,'B');
  assert.equal(ask('y').trace[1].room[1],4);
  assert.equal(ask('z').choice,null);
  const id = Object.keys(f.ledger)[0];
  assert.equal(settle(f,id,{model:'copy',effort:'fixed',points:3}),false);
  assert.equal(ask('z').choice,null);
  assert.equal(settle(f,id,{model:'B',effort:'fixed',points:3}),true);
  f.pools.B.windows.forEach(w=>w.used+=3);
  f.pools.B.reflected.push(id);
  f.pools.B.at=1000;
  assert.equal(ask('z').trace[1].room[1],1);
});
test('same arrivals under four policies expose the cost and room trade-off', () => {
  for (const policy of ['fixed','eligible','cost','room']) {
    const f = fixture();
    f.pools.A.windows[1].used=85;
    const choices = ['X','Y'].map(id=>decide(f,{...job,id},policy).choice);
    console.log(policy, choices);
    assert.deepEqual(choices,policy==='room'?['B','B']:policy==='fixed'?['A',null]:['A','B']);
  }
});
