import test from 'node:test';import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {setTimeout as sleep} from 'node:timers/promises';
import {createApiClient} from '../src/api-client.js';import {createTaskApi} from '../src/task-api.js';
const port=5548,base=`http://127.0.0.1:${port}/api`;
test('учебный API: чтение, создание, обновление и удаление',async()=>{
  const child=spawn(process.execPath,['api/server.mjs',String(port)],{cwd:process.cwd(),stdio:'ignore'});
  try{
    let ok=false;for(let i=0;i<35;i++){try{const res=await fetch(`${base}/health`);if(res.ok){ok=true;break;}}catch{}await sleep(90);}assert.equal(ok,true);
    const api=createTaskApi(createApiClient({baseUrl:base,timeoutMs:3000}));
    const result=await api.getTasks({completed:false,priority:'high'});assert.deepEqual(result.tasks.map(x=>x.id),[4,13,34]);
    const newTask=await api.createTask({title:'Новая тестовая задача',priority:'medium',categoryId:2});
    assert.ok(newTask.id>34);
    const updated=await api.updateTask(newTask.id,{completed:true});assert.equal(updated.completed,true);
    await api.deleteTask(newTask.id);
    await api.resetDemoData();
  }finally{child.kill();}
});
