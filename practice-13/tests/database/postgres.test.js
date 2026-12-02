import test from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';
import {createPostgresStore} from '../../src/store.js';
test('PostgreSQL persists a task and restores seed after check',async()=>{
 const url=process.env.DATABASE_URL;
 if(!url)throw Error('DATABASE_URL required: use a disposable PostgreSQL test database');
 const pool=new pg.Pool({connectionString:url});const store=createPostgresStore(pool);
 try{
  assert.equal(await store.ping(),true);
  await store.reset();
  const task=await store.createTask({title:'DB integration check',priority:'high',categoryId:2});
  assert.equal((await store.getTask(task.id)).title,'DB integration check');
  const changed=await store.updateTask(task.id,{completed:true});assert.equal(changed.completed,true);
  const otherStore=createPostgresStore(pool);assert.equal((await otherStore.getTask(task.id)).completed,true);
  assert.equal(await store.deleteTask(task.id),true);
 }finally{try{await store.reset();}finally{await pool.end();}}
});
