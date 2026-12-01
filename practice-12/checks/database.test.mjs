import test from 'node:test';import assert from 'node:assert/strict';
// Интеграционный тест реально подключается к PostgreSQL при наличии DATABASE_URL.
// Без переменной он честно пропускается (не имитирует реальную БД).
const {existsSync,readFileSync}=await import('node:fs');
let url=process.env.DATABASE_URL;
if(!url && existsSync('.env')){
  const entry=readFileSync('.env','utf8').split(/\r?\n/).find(line=>line.startsWith('DATABASE_URL='));
  if(entry)url=entry.slice('DATABASE_URL='.length).trim().replace(/^['\"]|['\"]$/g,'');
}
test('PostgreSQL: создание → чтение → изменение → удаление', {skip:!url && 'DATABASE_URL не задан'}, async()=>{
  const {Pool}=await import('pg');const {createPostgresStore}=await import('../src/store.js');
  const pool=new Pool({connectionString:url});const store=createPostgresStore(pool);
  let id=null;
  try {
    assert.equal(await store.ping(),true);
    const inserted=await store.createTask({title:'Интеграционный тест',priority:'high',categoryId:2});
    id=inserted.id;assert.equal((await store.getTask(id)).title,'Интеграционный тест');
    const updated=await store.updateTask(id,{completed:true});assert.equal(updated.completed,true);
    // Новая обертка Store с тем же пулом читает сохраненную строку из БД.
    assert.equal((await createPostgresStore(pool).getTask(id)).completed,true);
  } finally {if(id!==null)await store.deleteTask(id);await pool.end();}
});
