import test from 'node:test';
import assert from 'node:assert/strict';
import {createPostgresStore} from '../../src/store.js';
import {withTransaction} from '../../src/transaction.js';
function poolFrom(commands,{errorOn}={}){
 let released=0; const client={async query(sql,params){commands.push({sql,params});if(errorOn?.(sql))throw Error('intentional fault');return {rows:[]}},release(){released++;}};
 return {pool:{query:client.query.bind(client),connect:async()=>client},get releases(){return released;}};
}
test('store requires Pool.query',()=>assert.throws(()=>createPostgresStore({}),/Pool/));
test('ping checks SELECT 1',async()=>{
 const store=createPostgresStore({query:async()=>({rows:[{ok:1}]})});assert.equal(await store.ping(),true);
});
test('ping returns false on unexpected result',async()=>{
 const store=createPostgresStore({query:async()=>({rows:[{ok:0}]})});assert.equal(await store.ping(),false);
});
test('getTask uses a bound id',async()=>{
 let args;const s=createPostgresStore({query:async(...a)=>(args=a,{rows:[{id:5}]})});
 assert.equal((await s.getTask(5)).id,5);assert.deepEqual(args[1],[5]);
});
test('getTask returns null when not found',async()=>assert.equal(await createPostgresStore({query:async()=>({rows:[]})}).getTask(9),null));
test('delete returns true only for rowCount one',async()=>{
 const s=createPostgresStore({query:async()=>({rowCount:1})});assert.equal(await s.deleteTask(1),true);
});
test('transaction COMMITs successful callback and releases',async()=>{
 const commands=[],ref=poolFrom(commands);const value=await withTransaction(ref.pool,async client=>{await client.query('WRITE A');await client.query('WRITE B');return 42;});
 assert.equal(value,42);assert.deepEqual(commands.map(c=>c.sql),['BEGIN','WRITE A','WRITE B','COMMIT']);assert.equal(ref.releases,1);
});
test('transaction ROLLBACKs failure after first write',async()=>{
 const commands=[],ref=poolFrom(commands,{errorOn:sql=>sql==='WRITE B'});
 await assert.rejects(withTransaction(ref.pool,async client=>{await client.query('WRITE A');await client.query('WRITE B');}),/intentional fault/);
 assert.deepEqual(commands.map(c=>c.sql),['BEGIN','WRITE A','WRITE B','ROLLBACK']);assert.equal(ref.releases,1);
});
test('reset runs BEGIN and COMMIT',async()=>{
 const commands=[],ref=poolFrom(commands);const count=await createPostgresStore(ref.pool).reset();
 assert.equal(count,12);assert.equal(commands.at(0).sql,'BEGIN');assert.equal(commands.at(-1).sql,'COMMIT');assert.equal(ref.releases,1);
});
test('reset ROLLBACK on error and releases',async()=>{
 const commands=[],ref=poolFrom(commands,{errorOn:sql=>sql==='DELETE FROM public.tasks'});
 await assert.rejects(createPostgresStore(ref.pool).reset(),/intentional fault/);
 assert.deepEqual(commands.map(c=>c.sql),['BEGIN','DELETE FROM public.tasks','ROLLBACK']);assert.equal(ref.releases,1);
});
