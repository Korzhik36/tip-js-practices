import {categories} from './data.js';
const allowed=new Set(['completed','priority','categoryId','q']);
const priorities=new Set(['low','medium','high']);
export class HttpError extends Error{
  constructor(status,code,message,details=null){super(message);this.status=status;this.code=code;this.details=details;}
}
export function parsePositiveId(value){if(!/^[1-9]\d*$/.test(String(value)))throw new HttpError(400,'INVALID_ID','Идентификатор должен быть положительным целым числом.');
  const n=Number(value);if(!Number.isSafeInteger(n))throw new HttpError(400,'INVALID_ID','Слишком большой идентификатор.');return n;}
export function parseFilters(searchParams){
  const filters={completed:null,priority:null,categoryId:null,q:''};
  for(const key of searchParams.keys()){
    if(!allowed.has(key))throw new HttpError(400,'INVALID_QUERY',`Неизвестный параметр ${key}.`);
    if(searchParams.getAll(key).length!==1)throw new HttpError(400,'INVALID_QUERY',`Параметр ${key} повторяется.`);
  }
  if(searchParams.has('completed')){
    const c=searchParams.get('completed');if(c!=='true'&&c!=='false')throw new HttpError(400,'INVALID_QUERY','completed должен быть true или false.');
    filters.completed=c==='true';
  }
  if(searchParams.has('priority')){
    const p=searchParams.get('priority');if(!priorities.has(p))throw new HttpError(400,'INVALID_QUERY','Недопустимый приоритет.');filters.priority=p;
  }
  if(searchParams.has('categoryId'))filters.categoryId=parsePositiveId(searchParams.get('categoryId'));
  if(searchParams.has('q')){
    const q=searchParams.get('q').trim();if(q.length>100)throw new HttpError(400,'INVALID_QUERY','q должен быть не длиннее 100 символов.');filters.q=q;
  }
  return filters;
}
export function validateTaskDraft(draft){
  const errors={};
  if(!draft||typeof draft!=='object'||Array.isArray(draft))return {ok:false,errors:{body:'Ожидается JSON-объект.'},value:null};
  for(const name of Object.keys(draft)){if(!['title','priority','categoryId'].includes(name))errors[name]='Неизвестное поле.';}
  const title=typeof draft.title==='string'?draft.title.trim():'';
  if(!title||title.length>100) errors.title='Название должно быть непустой строкой длиной до 100 символов.';
  if(!priorities.has(draft.priority)) errors.priority='Допустимые приоритеты: low, medium, high.';
  if(!Number.isSafeInteger(draft.categoryId)||!categories.some(x=>x.id===draft.categoryId)) errors.categoryId='Категория не существует.';
  return {ok:Object.keys(errors).length===0,errors,value:{title,priority:draft.priority,categoryId:draft.categoryId}};
}
