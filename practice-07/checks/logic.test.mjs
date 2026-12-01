import test from 'node:test';import assert from 'node:assert/strict';
import {tasks,categories} from '../src/data.js';
import {selectTasks,validateDraft,addTask,toggleTask,updateTask,deleteTask} from '../src/task-service.js';
test('filter completed, variant6',()=>{const a=selectTasks(tasks,{q:'',completed:'true',priority:'',categoryId:''});assert.ok(a.length>0);assert.ok(a.every(x=>x.completed));});
test('filter combination',()=>{const a=selectTasks(tasks,{q:'',completed:'false',priority:'high',categoryId:'2'});assert.deepEqual(a.map(x=>x.id),[4,34]);});
test('invalid title',()=>assert.equal(validateDraft({title:' ',priority:'high',categoryId:2},categories).ok,false));
test('create and edit',()=>{const a=addTask(tasks,{title:' Новая ',priority:'high',categoryId:2},categories);assert.equal(a.tasks.length,13);assert.equal(a.tasks.at(-1).title,'Новая');const b=updateTask(a.tasks,a.tasks.at(-1).id,{title:'Готово',priority:'low',categoryId:1},categories);assert.equal(b.tasks.at(-1).title,'Готово');});
test('toggle and delete immutably',()=>{const a=toggleTask(tasks,4);assert.equal(a.find(x=>x.id===4).completed,true);assert.equal(tasks.find(x=>x.id===4).completed,false);assert.equal(deleteTask(a,4).length,11);});
