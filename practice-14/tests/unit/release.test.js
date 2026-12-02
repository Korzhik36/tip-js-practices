import test from 'node:test';
import assert from 'node:assert/strict';
import {readConfig} from '../../src/config.js';
import {createActiveRequestTracker} from '../../src/active-requests.js';
import {createShutdown} from '../../src/lifecycle.js';
import {createLogger} from '../../src/logger.js';
const env={DATABASE_URL:'postgresql://example/test'};
test('production disables debug reset by default',()=>assert.equal(readConfig({...env,NODE_ENV:'production'}).enableDebugReset,false));
test('production rejects debug reset',()=>assert.throws(()=>readConfig({...env,NODE_ENV:'production',ENABLE_DEBUG_RESET:'true'})));
test('development allows explicit reset for local work',()=>assert.equal(readConfig({...env,ENABLE_DEBUG_RESET:'true'}).enableDebugReset,true));
test('release config returns version',()=>assert.equal(readConfig({...env,RELEASE_VERSION:'1.0.0'}).releaseVersion,'1.0.0'));
test('active counter starts at zero',()=>assert.equal(createActiveRequestTracker().count,0));
test('new tracking is blocked after draining',()=>{const t=createActiveRequestTracker();t.startDraining();assert.equal(t.enter(),false);});
test('active tracker does not go negative',()=>{const t=createActiveRequestTracker();t.leave();assert.equal(t.count,0);});
test('draining resolves waiters after request completion',async()=>{const t=createActiveRequestTracker();t.enter();const wait=t.waitForZero();t.startDraining();t.leave();await wait;assert.equal(t.count,0);});
test('logger redacts mixed-case connection strings',()=>{
 const lines=[];const l=createLogger({output:{write:t=>lines.push(t)}});
 l.info('event',{nested:{ConnectionString:'secret'}});assert.ok(!lines[0].includes('secret'));
});
test('logger retains non-secret request status',()=>{
 const lines=[];createLogger({output:{write:t=>lines.push(t)}}).info('event',{status:200});assert.equal(JSON.parse(lines[0]).status,200);
});
test('shutdown closes a pool exactly once (variant 6)',async()=>{
 let n=0;const fn=createShutdown({server:{close:cb=>cb()},pool:{end:async()=>{n++;}}});
 await fn('SIGTERM');await fn('SIGINT');assert.equal(n,1);
});
test('shutdown waits for an active request before pool closure (variant 6)',async()=>{
 const t=createActiveRequestTracker();t.enter();let closed=false;
 const fn=createShutdown({server:{close:cb=>cb()},pool:{end:async()=>{closed=true;}},tracker:t});
 const p=fn();await Promise.resolve();assert.equal(closed,false);t.leave();await p;assert.equal(closed,true);
});
test('release version rejects spaces',()=>assert.throws(()=>readConfig({...env,RELEASE_VERSION:'a b'})));
test('release log level accepts debug',()=>assert.equal(readConfig({...env,LOG_LEVEL:'debug'}).logLevel,'debug'));
