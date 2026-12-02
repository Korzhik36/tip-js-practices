import test from 'node:test';
import assert from 'node:assert/strict';
import {createLogger,redact,requestLogger} from '../../src/logger.js';
function capture(level='debug'){
 const lines=[];return {lines,logger:createLogger({level,output:{write:t=>lines.push(t)},clock:()=>new Date('2026-12-02T00:00:00Z')})};
}
test('logger emits one valid JSON record per line',()=>{
 const {lines,logger}=capture();logger.info('event',{code:200});assert.equal(lines.length,1);
 assert.equal(lines[0].endsWith('\n'),true);assert.equal(JSON.parse(lines[0]).event,'event');
});
test('logger filters events below configured level',()=>{
 const {lines,logger}=capture('warn');logger.debug('hidden');logger.info('hidden');logger.warn('visible');assert.equal(lines.length,1);
});
test('logger protects nested case-insensitive secrets',()=>{
 const obj=redact({password:'secret',child:{AUTHORIZATION:'abc',list:[{Cookie:'xyz'}]}});
 assert.equal(obj.password,'[REDACTED]');assert.equal(obj.child.AUTHORIZATION,'[REDACTED]');assert.equal(obj.child.list[0].Cookie,'[REDACTED]');
});
test('logger rejects invalid level',()=>assert.throws(()=>createLogger({level:'verbose'}),/log level/));
test('request logger passes request id and path only',()=>{
 const {lines,logger}=capture();let cb;
 const req={path:'/api/tasks',originalUrl:'/api/tasks?q=secret',method:'GET'};
 const res={statusCode:200,setHeader:(k,v)=>assert.equal(v,'fixed'),on:(event,fn)=>{if(event==='finish')cb=fn;}};
 const middleware=requestLogger({logger,createRequestId:()=> 'fixed',clock:()=>10});
 let next=false;middleware(req,res,()=>{next=true;});cb();assert.equal(next,true);
 assert.ok(!lines[0].includes('secret'));assert.equal(JSON.parse(lines[0]).status,200);
});
