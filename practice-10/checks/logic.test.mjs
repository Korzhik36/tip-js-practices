import test from 'node:test';import assert from 'node:assert/strict';
import {createMemoryStore} from '../src/store.js';
import {validateTaskInput,parseFilters} from '../src/validation.js';
test('PATCH изменяет completed, не затрагивая другие поля',()=>{
 const store=createMemoryStore();const old=store.getTask(4);
 const validation=validateTaskInput({completed:true},'update');assert.equal(validation.ok,true);
 const updated=store.updateTask(4,validation.value);
 assert.equal(updated.completed,true);assert.equal(updated.title,old.title);assert.equal(store.getTask(4).completed,true);
});
test('POST назначает id 35, DELETE возвращает true',()=>{
 const store=createMemoryStore();const draft=validateTaskInput({title:'Проверить сервер',priority:'high',categoryId:2},'create');
 assert.equal(draft.ok,true);const made=store.createTask(draft.value);assert.equal(made.id,35);
 assert.equal(store.deleteTask(35),true);assert.equal(store.getTask(35),null);
});
test('неверный POST не меняет состояние',()=>{
 const store=createMemoryStore();const bad=validateTaskInput({title:' ',priority:'high',categoryId:2},'create');
 assert.equal(bad.ok,false);assert.ok(bad.errors.title);assert.equal(store.listTasks().length,12);
});
test('фильтр completed=false',()=>{
 const filters=parseFilters(new URLSearchParams('completed=false&priority=high'));
 assert.deepEqual(createMemoryStore().listTasks(filters).map(t=>t.id),[4,13,34]);
});
test('вариант 6: id не расходуется при ошибке',()=>{
 const store=createMemoryStore();assert.equal(validateTaskInput({title:'',priority:'high',categoryId:2},'create').ok,false);
 assert.equal(store.createTask({title:'Новая',priority:'low',categoryId:1}).id,35);
});
