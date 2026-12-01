import {categories as seedCategories, tasks as seedTasks} from './data.js';
import {TASK_COLUMNS,buildListTasksQuery,buildUpdateTaskQuery} from './query-builders.js';
export function createPostgresStore(pool) {
  if(!pool || typeof pool.query!=='function')throw new TypeError('Необходим pg Pool.');
  return {
    async ping(){const r=await pool.query('SELECT 1 AS ok');return r.rows[0]?.ok===1;},
    async listCategories(){const r=await pool.query('SELECT id, name FROM public.categories ORDER BY id');return r.rows;},
    async listTasks(filters={}){const q=buildListTasksQuery(filters);const r=await pool.query(q.text,q.values);return r.rows;},
    async getTask(id){const r=await pool.query(`SELECT ${TASK_COLUMNS} FROM public.tasks WHERE id=$1`,[id]);return r.rows[0]??null;},
    async createTask(draft){
      const q=`INSERT INTO public.tasks (title,priority,category_id) VALUES ($1,$2,$3) RETURNING ${TASK_COLUMNS}`;
      const r=await pool.query(q,[draft.title,draft.priority,draft.categoryId]);return r.rows[0]??null;
    },
    async updateTask(id,changes){const q=buildUpdateTaskQuery(id,changes);
      const r=await pool.query(q.text,q.values);return r.rows[0]??null;},
    async deleteTask(id){const r=await pool.query('DELETE FROM public.tasks WHERE id=$1',[id]);return r.rowCount===1;},
    async reset(){
      const client=await pool.connect();
      try {
        await client.query('BEGIN');
        await client.query('DELETE FROM public.tasks');
        await client.query('DELETE FROM public.categories');
        for(const c of seedCategories) await client.query('INSERT INTO public.categories (id,name) VALUES ($1,$2)',[c.id,c.name]);
        for(const t of seedTasks) await client.query(
          'INSERT INTO public.tasks (id,title,completed,priority,category_id) VALUES ($1,$2,$3,$4,$5)',
          [t.id,t.title,t.completed,t.priority,t.categoryId]);
        await client.query("SELECT setval(pg_get_serial_sequence('public.categories','id'),(SELECT max(id) FROM public.categories),true)");
        await client.query("SELECT setval(pg_get_serial_sequence('public.tasks','id'),(SELECT max(id) FROM public.tasks),true)");
        await client.query('COMMIT');return seedTasks.length;
      } catch(error){await client.query('ROLLBACK');throw error;}
      finally {client.release();}
    }
  };
}
