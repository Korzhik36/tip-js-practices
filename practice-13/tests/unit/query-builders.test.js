import test from 'node:test';
import assert from 'node:assert/strict';
import {buildListTasksQuery,buildUpdateTaskQuery,escapeLikePattern} from '../../src/query-builders.js';
test('empty filters generate ordered select',()=>{
 const q=buildListTasksQuery();assert.match(q.text,/SELECT/);assert.match(q.text,/ORDER BY id/);assert.deepEqual(q.values,[]);
});
test('completed false is a parameter',()=>{
 const q=buildListTasksQuery({completed:false});assert.match(q.text,/completed = \$1/);assert.deepEqual(q.values,[false]);
});
test('priority and category retain parameter order',()=>{
 const q=buildListTasksQuery({priority:'high',categoryId:2});assert.match(q.text,/priority = \$1/);assert.match(q.text,/category_id = \$2/);assert.deepEqual(q.values,['high',2]);
});
test('search string cannot be interpolated into SQL',()=>{
 const q=buildListTasksQuery({q:"x' OR 1=1--"});assert.ok(!q.text.includes('1=1'));assert.equal(q.values[0],"%x' OR 1=1--%");
});
test('LIKE escape protects percent and underscore (variant 6 legacy)',()=>{
 const q=buildListTasksQuery({q:'%_\\'});assert.equal(q.values[0],'%\\%\\_\\\\\\\\%'.replace('\\\\\\\\','\\\\'));assert.match(q.text,/ESCAPE/);
});
test('escapeLikePattern escapes percent',()=>assert.equal(escapeLikePattern('%'),'\\%'));
test('escapeLikePattern escapes underscore',()=>assert.equal(escapeLikePattern('_'),'\\_'));
test('escapeLikePattern escapes slash',()=>assert.equal(escapeLikePattern('\\'),'\\\\'));
test('UPDATE can set completed=false',()=>{
 const q=buildUpdateTaskQuery(4,{completed:false});assert.deepEqual(q.values,[false,4]);assert.match(q.text,/RETURNING/);
});
test('UPDATE builds stable order',()=>{
 const q=buildUpdateTaskQuery(4,{priority:'high',completed:true});assert.deepEqual(q.values,[true,'high',4]);
});
test('UPDATE rejects empty change object',()=>assert.throws(()=>buildUpdateTaskQuery(4,{}),/PATCH/));
