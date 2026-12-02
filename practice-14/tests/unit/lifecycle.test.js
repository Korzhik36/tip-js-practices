import test from 'node:test';
import assert from 'node:assert/strict';
import {createShutdown} from '../../src/lifecycle.js';
import {createActiveRequestTracker} from '../../src/active-requests.js';
function make(){const actions=[];return {actions,
 server:{close:cb=>{actions.push('close');cb();}},pool:{end:async()=>{actions.push('pool.end');}},logger:{info:(...a)=>actions.push('info'),error:(...a)=>actions.push('error')}};}
test('shutdown closes server then pool',async()=>{
 const x=make();await createShutdown(x)('SIGTERM');assert.deepEqual(x.actions,['close','pool.end','info']);
});
test('shutdown is idempotent',async()=>{
 const x=make(),fn=createShutdown(x),a=fn('SIGTERM'),b=fn('SIGTERM');assert.strictEqual(a,b);await a;
 assert.equal(x.actions.filter(v=>v==='close').length,1);
});
test('variant 6 active request counter tracks enter and leave',()=>{
 const t=createActiveRequestTracker();t.enter();t.enter();t.leave();assert.equal(t.count,1);t.leave();assert.equal(t.count,0);
});
test('variant 6 waits for zero active requests',async()=>{
 const t=createActiveRequestTracker();t.enter();let ended=false;const wait=t.waitForZero().then(()=>{ended=true;});
 await Promise.resolve();assert.equal(ended,false);t.leave();await wait;assert.equal(ended,true);
});
test('shutdown waits for requests to finish',async()=>{
 const x=make(),t=createActiveRequestTracker();t.enter();const fn=createShutdown({...x,tracker:t});
 const p=fn();await Promise.resolve();assert.ok(!x.actions.includes('pool.end'));t.leave();await p;
 assert.ok(x.actions.includes('pool.end'));
});
test('shutdown timeout is reported without process.exit',async()=>{
 const x=make(),t=createActiveRequestTracker();t.enter();
 await assert.rejects(createShutdown({...x,tracker:t,timeoutMs:5})(),/timeout/);assert.ok(x.actions.includes('error'));
});
