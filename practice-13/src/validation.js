import {categories} from './data.js';
export class HttpError extends Error {
  constructor(status, code, message, details) { super(message); Object.assign(this, {status,code,details}); }
}
const priorities = new Set(['low','medium','high']);
const queryKeys = new Set(['completed','priority','categoryId','q']);
export function parsePositiveId(value) {
  if (!/^[1-9]\d*$/.test(String(value)) || !Number.isSafeInteger(Number(value)))
    throw new HttpError(400,'INVALID_ID','Некорректный положительный id.');
  return Number(value);
}
export function parseFilters(params = new URLSearchParams()) {
  const filters = {completed:null,priority:null,categoryId:null,q:''};
  for (const key of params.keys()) {
    if (!queryKeys.has(key) || params.getAll(key).length!==1)
      throw new HttpError(400,'INVALID_QUERY',`Неизвестный или повторяющийся фильтр: ${key}`);
  }
  if (params.has('completed')) {
    const v=params.get('completed');
    if(v!=='true' && v!=='false') throw new HttpError(400,'INVALID_QUERY','completed: true или false');
    filters.completed=(v==='true');
  }
  if (params.has('priority')) {
    if(!priorities.has(params.get('priority'))) throw new HttpError(400,'INVALID_QUERY','Недопустимый priority');
    filters.priority=params.get('priority');
  }
  if (params.has('categoryId')) filters.categoryId=parsePositiveId(params.get('categoryId'));
  if (params.has('q')) {
    const q=params.get('q').trim();
    if(q.length>100) throw new HttpError(400,'INVALID_QUERY','q слишком длинный');
    filters.q=q;
  }
  return filters;
}
const allowed = new Set(['title','priority','categoryId','completed']);
export function validateTaskInput(body, mode = 'create', availableCategories = categories) {
  const details=Object.create(null);
  if (body===null || typeof body!=='object' || Array.isArray(body))
    return {ok:false,errors:{body:'Ожидается JSON-объект.'}};
  const keys=Object.keys(body);
  const permitted=mode==='create'?new Set(['title','priority','categoryId']):allowed;
  for (const key of keys) if(!permitted.has(key)) details[key]='Поле не разрешено.';
  if(mode==='update' && keys.length===0) details.body='PATCH требует хотя бы одно поле.';
  const value={};
  for(const name of ['title','priority','categoryId']) {
    if(mode==='create' || Object.hasOwn(body,name)) {
      if(name==='title') {
        if(typeof body.title!=='string' || !body.title.trim() || body.title.trim().length>100)
          details.title='Название обязательно: строка от 1 до 100 символов.';
        else value.title=body.title.trim();
      } else if(name==='priority') {
        if(!priorities.has(body.priority)) details.priority='low, medium или high';
        else value.priority=body.priority;
      } else {
        if(!Number.isSafeInteger(body.categoryId) || !availableCategories.some(c=>c.id===body.categoryId))
          details.categoryId='Неизвестная категория.';
        else value.categoryId=body.categoryId;
      }
    }
  }
  if(mode==='update' && Object.hasOwn(body,'completed')) {
    if(typeof body.completed!=='boolean') details.completed='Ожидается boolean.';
    else value.completed=body.completed;
  }
  return {ok:Object.keys(details).length===0, value, errors:details};
}
