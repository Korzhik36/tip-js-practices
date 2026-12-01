export const emptyFilters={q:'',completed:'',priority:'',categoryId:''};
export function validateDraft(draft,categories){const errors={};const title=typeof draft.title==='string'?draft.title.trim():'';
  if(!title||title.length>100)errors.title='Название должно содержать 1–100 символов.';
  if(!['high','medium','low'].includes(draft.priority)) errors.priority='Неверный приоритет.';
  if(!categories.some(c=>c.id===Number(draft.categoryId)))errors.categoryId='Категория не найдена.';
  return {ok:Object.keys(errors).length===0,errors,value:{title,priority:draft.priority,categoryId:Number(draft.categoryId)}};}
export function selectTasks(tasks,filters){const search=filters.q.trim().toLocaleLowerCase('ru');
  return tasks.filter(t=>(!filters.completed||String(t.completed)===filters.completed)
    &&(!filters.priority||t.priority===filters.priority)
    &&(!filters.categoryId||String(t.categoryId)===String(filters.categoryId))
    &&(!search||t.title.toLocaleLowerCase('ru').includes(search)));}
export function nextTaskId(tasks){return Math.max(0,...tasks.map(t=>t.id))+1;}
export function addTask(tasks,draft,categories){const checked=validateDraft(draft,categories);if(!checked.ok)return {tasks,errors:checked.errors};
  return {tasks:[...tasks,{id:nextTaskId(tasks),...checked.value,completed:false}],errors:{}};}
export function updateTask(tasks,id,draft,categories){const checked=validateDraft(draft,categories);if(!checked.ok)return {tasks,errors:checked.errors};
  return {tasks:tasks.map(t=>t.id===id?{...t,...checked.value}:t),errors:{}};}
export function toggleTask(tasks,id){return tasks.map(t=>t.id===id?{...t,completed:!t.completed}:t);}
export function deleteTask(tasks,id){return tasks.filter(t=>t.id!==id);}
