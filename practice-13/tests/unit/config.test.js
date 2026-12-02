import test from 'node:test';
import assert from 'node:assert/strict';
import {readConfig} from '../../src/config.js';
const env={DATABASE_URL:'postgresql://demo/test'};
test('config provides safe defaults',()=>{
 const c=readConfig(env);assert.equal(c.port,5505);assert.equal(c.host,'127.0.0.1');assert.equal(c.enableDebugReset,false);
});
for (const bad of ['', '   ', 'postgresql://user:CHANGE_ME@db/test', 'postgresql://user:REPLACE_ME@db/test']) {
 test('config rejects absent or placeholder database credentials: '+JSON.stringify(bad),()=>{
  assert.throws(()=>readConfig({...env,DATABASE_URL:bad}),/DATABASE_URL/);
 });
}
for(const bad of ['abc','1.5','01',' 5505','1023','65536','-4']){
 test('config rejects invalid port '+bad,()=>assert.throws(()=>readConfig({...env,API_PORT:bad}),/API_PORT/));
}
for(const ok of ['1024','5505','65535']){
 test('config accepts port '+ok,()=>assert.equal(readConfig({...env,API_PORT:ok}).port,Number(ok)));
}
test('config accepts true and false for debug reset',()=>{
 assert.equal(readConfig({...env,ENABLE_DEBUG_RESET:'true'}).enableDebugReset,true);
 assert.equal(readConfig({...env,ENABLE_DEBUG_RESET:'false'}).enableDebugReset,false);
});
test('config rejects ambiguous debug reset',()=>assert.throws(()=>readConfig({...env,ENABLE_DEBUG_RESET:'yes'}),/ENABLE_DEBUG_RESET/));
test('config prevents dangerous reset in production',()=>assert.throws(()=>readConfig({...env,NODE_ENV:'production',ENABLE_DEBUG_RESET:'true'}),/production/));
test('config validates release version',()=>assert.throws(()=>readConfig({...env,RELEASE_VERSION:'secret / test'}),/RELEASE_VERSION/));
test('config validates log level',()=>assert.throws(()=>readConfig({...env,LOG_LEVEL:'verbose'}),/LOG_LEVEL/));
test('config validates host',()=>assert.throws(()=>readConfig({...env,API_HOST:'bad host'}),/API_HOST/));
