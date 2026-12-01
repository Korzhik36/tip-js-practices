import test from 'node:test';import assert from 'node:assert/strict';
import {createPostgresStore} from '../src/store.js';
test('Store: save и следующий getTask (запросы через один пул)',async()=>{
  let saved=null;let calls=[];
  const fakePool={async query(sql,values=[]){calls.push({sql,values});
    if(sql.startsWith('INSERT INTO public.tasks')){
      saved={id:35,title:values[0],priority:values[1],categoryId:values[2],completed:false};
      return {rows:[saved],rowCount:1};
    }
    if(sql.startsWith('SELECT id, title, completed'))return {rows:saved?[saved]:[],rowCount:saved?1:0};
    return {rows:[],rowCount:0};
  }};
  const store=createPostgresStore(fakePool);
  const created=await store.createTask({title:'Проверка сохранения',priority:'high',categoryId:2});
  const reloaded=await createPostgresStore(fakePool).getTask(created.id);
  assert.deepEqual(reloaded,created);assert.equal(calls.length,2);
  assert.deepEqual(calls[0].values,['Проверка сохранения','high',2]);
});
test('Store reset выполняет BEGIN/COMMIT и release в одном клиенте',async()=>{
  const commands=[],client={async query(sql){commands.push(sql);return {rows:[]};},release(){commands.push('RELEASE');}};
  const pool={query:async()=>({rows:[]}),connect:async()=>client};
  assert.equal(await createPostgresStore(pool).reset(),12);
  assert.equal(commands[0],'BEGIN');assert.equal(commands.at(-2),'COMMIT');assert.equal(commands.at(-1),'RELEASE');
});
test('Store reset откатывает ошибку и освобождает client',async()=>{
  const commands=[],client={async query(sql){commands.push(sql);if(sql.startsWith('DELETE FROM public.tasks'))throw Error('test');},release(){commands.push('RELEASE');}};
  const pool={query:async()=>({rows:[]}),connect:async()=>client};
  await assert.rejects(createPostgresStore(pool).reset(),/test/);
  assert.deepEqual(commands,['BEGIN','DELETE FROM public.tasks','ROLLBACK','RELEASE']);
});
