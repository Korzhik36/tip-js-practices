const TASK_COLUMNS = 'id, title, completed, priority, category_id AS "categoryId"';
export function escapeLikePattern(q) {
  return q.replace(/[\\%_]/g, ch=>'\\'+ch);
}
export function buildListTasksQuery(filters={}) {
  const conditions=[];const values=[];
  if(filters.completed!==null && filters.completed!==undefined){
    values.push(filters.completed);conditions.push(`completed = $${values.length}`);
  }
  if(filters.priority!==null && filters.priority!==undefined){
    values.push(filters.priority);conditions.push(`priority = $${values.length}`);
  }
  if(filters.categoryId!==null && filters.categoryId!==undefined){
    values.push(filters.categoryId);conditions.push(`category_id = $${values.length}`);
  }
  if(filters.q){
    values.push('%'+escapeLikePattern(filters.q)+'%');
    conditions.push(`title ILIKE $${values.length} ESCAPE '\\'`);
  }
  const where=conditions.length ? ' WHERE '+conditions.join(' AND ') : '';
  return {text:`SELECT ${TASK_COLUMNS} FROM public.tasks${where} ORDER BY id`,values};
}
export function buildUpdateTaskQuery(id,changes) {
  const entries=[['title','title'],['completed','completed'],['priority','priority'],['categoryId','category_id']];
  const values=[];const sets=[];
  for (const [key,col] of entries) {
    if(Object.hasOwn(changes,key)){
      values.push(changes[key]);sets.push(`${col} = $${values.length}`);
    }
  }
  if(!sets.length)throw new TypeError('PATCH требует хотя бы одно изменение.');
  values.push(id);
  return {text:`UPDATE public.tasks SET ${sets.join(', ')} WHERE id = $${values.length} RETURNING ${TASK_COLUMNS}`,values};
}
export {TASK_COLUMNS};
