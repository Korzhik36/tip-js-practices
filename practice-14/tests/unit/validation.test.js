import test from 'node:test';
import assert from 'node:assert/strict';
import {parsePositiveId,parseFilters,validateTaskInput,HttpError} from '../../src/validation.js';
for(const id of [0,'0','-1','1.5','abc','9007199254740993']){
 test('id rejects '+id,()=>assert.throws(()=>parsePositiveId(id),e=>e instanceof HttpError&&e.code==='INVALID_ID'));
}
for(const id of ['1','35',45]){test('id accepts '+id,()=>assert.equal(parsePositiveId(id),Number(id)));}
test('query completed false is boolean false',()=>{
 assert.equal(parseFilters(new URLSearchParams('completed=false')).completed,false);
});
test('query completed true is boolean true',()=>{
 assert.equal(parseFilters(new URLSearchParams('completed=true')).completed,true);
});
test('query rejects duplicate key',()=>assert.throws(()=>parseFilters(new URLSearchParams('completed=false&completed=true')),/повторяющийся/));
test('query rejects unknown key',()=>assert.throws(()=>parseFilters(new URLSearchParams('unexpected=1')),/Неизвестный/));
test('query rejects invalid priority',()=>assert.throws(()=>parseFilters(new URLSearchParams('priority=urgent')),/priority/));
test('query trims search',()=>assert.equal(parseFilters(new URLSearchParams('q=  demo  ')).q,'demo'));
for(const value of [null,[],12,'x']){
 test('input rejects non-object '+JSON.stringify(value),()=>assert.equal(validateTaskInput(value).ok,false));
}
const good={title:'  Тест  ',priority:'high',categoryId:2};
test('create trims valid title',()=>assert.equal(validateTaskInput(good).value.title,'Тест'));
test('create rejects blank title',()=>assert.ok(validateTaskInput({...good,title:'   '}).errors.title));
test('create rejects long title',()=>assert.ok(validateTaskInput({...good,title:'x'.repeat(101)}).errors.title));
test('create rejects unknown field',()=>assert.ok(validateTaskInput({...good,admin:true}).errors.admin));
test('create rejects missing category',()=>assert.ok(validateTaskInput({...good,categoryId:999}).errors.categoryId));
test('create rejects bad priority',()=>assert.ok(validateTaskInput({...good,priority:'critical'}).errors.priority));
test('patch rejects empty object',()=>assert.ok(validateTaskInput({},'update').errors.body));
test('patch preserves explicit false',()=>assert.deepEqual(validateTaskInput({completed:false},'update').value,{completed:false}));
test('patch rejects wrong completed type',()=>assert.ok(validateTaskInput({completed:'false'},'update').errors.completed));
