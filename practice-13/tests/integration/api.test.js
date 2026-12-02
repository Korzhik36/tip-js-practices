import test from 'node:test';
import assert from 'node:assert/strict';
import {createApp} from '../../src/app.js';
const baseline=[{id:4,title:'Проверка',priority:'high',categoryId:2,completed:false}];
function fakeStore(){
 let tasks=baseline.map(t=>({...t}));
 return {ping:async()=>true,listCategories:async()=>[{id:2,name:'Работа'}],listTasks:async(filters)=>tasks.filter(t=>(filters.completed===null||t.completed===filters.completed)&&(!filters.priority||t.priority===filters.priority)),
 getTask:async id=>tasks.find(t=>t.id===id)??null,
 createTask:async data=>{const task={...data,id:35,completed:false};tasks.push(task);return task;},
 updateTask:async(id,d)=>{const t=tasks.find(x=>x.id===id);if(!t)return null;Object.assign(t,d);return {...t};},
 deleteTask:async id=>{const n=tasks.length;tasks=tasks.filter(t=>t.id!==id);return tasks.length!==n;},reset:async()=>12};
}
async function withHttp(run,store=fakeStore()){
 const logger={info(){},error(){}};
 const server=createApp(store,{logger}).listen(0,'127.0.0.1');
 await new Promise(ok=>server.once('listening',ok));
 const base=`http://127.0.0.1:${server.address().port}`;
 try{await run(base);}finally{await new Promise(ok=>server.close(ok));}
}
test('GET tasks returns data and total',async()=>withHttp(async base=>{
 const r=await fetch(base+'/api/tasks');const j=await r.json();assert.equal(r.status,200);assert.equal(j.meta.total,1);
}));
test('GET query completed=true filters server-side',async()=>withHttp(async base=>{
 const r=await fetch(base+'/api/tasks?completed=true');const j=await r.json();assert.deepEqual(j.data,[]);
}));
test('GET missing task returns 404 envelope',async()=>withHttp(async base=>{
 const r=await fetch(base+'/api/tasks/999');const j=await r.json();assert.equal(r.status,404);assert.equal(j.error.code,'TASK_NOT_FOUND');
}));
test('POST valid task creates row with status 201',async()=>withHttp(async base=>{
 const r=await fetch(base+'/api/tasks',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title:'Тест',priority:'high',categoryId:2})});
 assert.equal(r.status,201);assert.equal((await r.json()).data.title,'Тест');
}));
test('POST with blank title returns safe 400',async()=>withHttp(async base=>{
 const r=await fetch(base+'/api/tasks',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title:' ',priority:'high',categoryId:2})});
 assert.equal(r.status,400);assert.ok((await r.json()).error.details.title);
}));
test('variant 6 invalid JSON returns JSON 400 (not HTML)',async()=>withHttp(async base=>{
 const r=await fetch(base+'/api/tasks',{method:'POST',headers:{'Content-Type':'application/json'},body:'{"title":'});
 const body=await r.text();assert.equal(r.status,400);assert.match(r.headers.get('content-type'),/application\/json/);assert.doesNotMatch(body,/<html/i);
 assert.equal(JSON.parse(body).error.code,'INVALID_JSON');
}));
test('variant 6 empty body returns JSON 400',async()=>withHttp(async base=>{
 const r=await fetch(base+'/api/tasks',{method:'POST',headers:{'Content-Type':'application/json'}});
 assert.equal(r.status,400);assert.match(r.headers.get('content-type'),/json/);
}));
test('unsupported content type returns 415',async()=>withHttp(async base=>{
 const r=await fetch(base+'/api/tasks',{method:'POST',headers:{'Content-Type':'text/plain'},body:'hey'});
 assert.equal(r.status,415);
}));
test('PATCH updates false into true and DELETE returns 204',async()=>withHttp(async base=>{
 const r=await fetch(base+'/api/tasks/4',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({completed:true})});
 assert.equal(r.status,200);assert.equal((await r.json()).data.completed,true);
 assert.equal((await fetch(base+'/api/tasks/4',{method:'DELETE'})).status,204);
}));
test('live and ready endpoints return 200',async()=>withHttp(async base=>{
 const a=await fetch(base+'/health/live');const b=await fetch(base+'/health/ready');
 assert.equal(a.status,200);assert.equal(b.status,200);assert.equal((await b.json()).status,'ready');
}));
test('readiness hides a failing database',async()=>withHttp(async base=>{
 const r=await fetch(base+'/health/ready');assert.equal(r.status,503);assert.ok(!(await r.text()).includes('secret'));
},{...fakeStore(),ping:async()=>{throw Error('secret database failure');}}));
test('health API includes uptime and memory',async()=>withHttp(async base=>{
 const r=await fetch(base+'/api/health');const x=await r.json();assert.equal(r.status,200);assert.equal(x.status,'ok');assert.equal(typeof x.memory,'number');
}));
