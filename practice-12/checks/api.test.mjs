import test from 'node:test';import assert from 'node:assert/strict';
import {validateTaskInput} from '../src/validation.js';
test('API валидация не пропускает пустой title',()=>{
 const bad=validateTaskInput({title:'   ',priority:'high',categoryId:2});
 assert.equal(bad.ok,false);assert.ok(bad.errors.title);
});
test('API PATCH принимает completed:false',()=>{
 const good=validateTaskInput({completed:false},'update');
 assert.equal(good.ok,true);assert.deepEqual(good.value,{completed:false});
});
