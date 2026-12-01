import {tasks as initialTasks,categories} from './data.js';
import {HttpError,parseFilters,parsePositiveId,validateTaskDraft} from './validation.js';
let tasks=initialTasks.map(t=>({...t}));
export function getHealth(){return {data:{status:'ok'}};}
export function listCategories(){return {data:categories.map(c=>({...c})),meta:{total:categories.length}};}
export function getTasks(rawQuery=new URLSearchParams()){
  const filters=parseFilters(rawQuery);
  const needle=filters.q.toLocaleLowerCase('ru');
  const filtered=tasks.filter(t=>(filters.completed===null||t.completed===filters.completed)
    &&(filters.priority===null||t.priority===filters.priority)
    &&(filters.categoryId===null||t.categoryId===filters.categoryId)
    &&(!needle||t.title.toLocaleLowerCase('ru').includes(needle)));
  return {data:filtered.map(t=>({...t})),meta:{total:filtered.length,filters}};
}
export function getTaskById(rawId){const id=parsePositiveId(rawId);const task=tasks.find(t=>t.id===id);
  if(!task)throw new HttpError(404,'TASK_NOT_FOUND',`Задача ${id} не найдена.`);return {data:{...task}};}
export function createTask(draft){const checked=validateTaskDraft(draft);
  if(!checked.ok)throw new HttpError(400,'VALIDATION_ERROR','Ошибка валидации задачи.',checked.errors);
  const nextId=Math.max(0,...tasks.map(t=>t.id))+1;
  const task={id:nextId,...checked.value,completed:false};tasks=[...tasks,task];return {data:{...task}};
}
export function resetData(){tasks=initialTasks.map(t=>({...t}));return {data:{reset:true,total:tasks.length}};}
