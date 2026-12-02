import {HttpError,parsePositiveId,validateTaskInput} from './validation.js';
import {parseJsonBody} from './json-body.js';
const asyncRoute=fn=>(req,res,next)=>Promise.resolve().then(()=>fn(req,res,next)).catch(next);
async function validate(req,mode,store) {
  if(req.body===undefined)throw new HttpError(400,'INVALID_JSON','Требуется JSON-тело.');
  const categories=await store.listCategories();
  const r=validateTaskInput(req.body,mode,categories);
  if(!r.ok)throw new HttpError(400,'VALIDATION_ERROR','Неверные данные.',r.errors);
  return r.value;
}
export function registerWriteRoutes(router,store){
  router.post('/tasks',parseJsonBody,asyncRoute(async(req,res)=>{
    const task=await store.createTask(await validate(req,'create',store));
    res.status(201).location(`/api/tasks/${task.id}`).json({data:task});
  }));
  router.patch('/tasks/:id',asyncRoute(async(req,_res,next)=>{
    const id=parsePositiveId(req.params.id);
    if(!await store.getTask(id))throw new HttpError(404,'TASK_NOT_FOUND','Задача не найдена.',{id});
    next();
  }),parseJsonBody,asyncRoute(async(req,res)=>{
    const id=parsePositiveId(req.params.id), changes=await validate(req,'update',store);
    const task=await store.updateTask(id,changes);
    if(!task)throw new HttpError(404,'TASK_NOT_FOUND','Задача не найдена.',{id});
    res.json({data:task});
  }));
  router.delete('/tasks/:id',asyncRoute(async(req,res)=>{
    const id=parsePositiveId(req.params.id);
    if(!await store.deleteTask(id))throw new HttpError(404,'TASK_NOT_FOUND','Задача не найдена.',{id});
    res.status(204).end();
  }));
}
