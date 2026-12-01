import test from 'node:test';import assert from 'node:assert/strict';
import {buildListTasksQuery,buildUpdateTaskQuery,escapeLikePattern} from '../src/query-builders.js';
test('SQL builder с completed=false параметризует значение',()=>{
 const q=buildListTasksQuery({completed:false});assert.match(q.text,/completed = \$1/);
 assert.deepEqual(q.values,[false]);assert.match(q.text,/ORDER BY id$/);
});
test('порядок параметров completed/priority/categoryId/q',()=>{
 const q=buildListTasksQuery({q:'ОК',categoryId:2,priority:'high',completed:false});
 assert.deepEqual(q.values,[false,'high',2,'%ОК%']);
 assert.match(q.text,/priority = \$2/);assert.match(q.text,/category_id = \$3/);assert.match(q.text,/title ILIKE \$4/);
});
test('вариант 6: символы % _ и backslash не становятся wildcard',()=>{
 const q=buildListTasksQuery({q:'%_\\'});assert.deepEqual(q.values,['%\\%\\_\\\\%']);
 assert.ok(!q.text.includes('%_'));assert.match(q.text,/ESCAPE/);
});
test('UPDATE передает false и id отдельными параметрами',()=>{
 const q=buildUpdateTaskQuery(4,{priority:'low',completed:false});
 assert.deepEqual(q.values,[false,'low',4]);assert.match(q.text,/WHERE id = \$3/);
});
