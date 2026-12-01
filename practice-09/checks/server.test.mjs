import test from 'node:test';import assert from 'node:assert/strict';
import {getTasks,getTaskById,createTask,resetData} from '../src/task-service.js';
import {parseFilters,validateTaskDraft} from '../src/validation.js';
test('GET completed=true возвращает только выполненные задачи',()=>{const result=getTasks(new URLSearchParams('completed=true'));
  assert.equal(result.meta.total,5);assert.ok(result.data.every(t=>t.completed));});
test('Фильтры учитывают все условия и исключают повторы',()=>{
  assert.deepEqual(getTasks(new URLSearchParams('completed=false&priority=high')).data.map(t=>t.id),[4,13,34]);
  assert.throws(()=>parseFilters(new URLSearchParams('completed=true&completed=false')));});
test('GET несуществующей задачи отдаёт 404',()=>{assert.throws(()=>getTaskById(999),{status:404});});
test('POST без названия отклоняется 400 и JSON-деталями',()=>{
  assert.equal(validateTaskDraft({title:' ',priority:'high',categoryId:2}).ok,false);
  try{createTask({title:'   ',priority:'high',categoryId:2});assert.fail('Expected error');}
  catch(error){assert.equal(error.status,400);assert.ok(error.details.title);}
});
test('POST с валидной задачей возвращает новую запись',()=>{const result=createTask({title:'Тестовая задача',priority:'high',categoryId:2});
  assert.ok(result.data.id>34);assert.equal(result.data.title,'Тестовая задача');resetData();});
