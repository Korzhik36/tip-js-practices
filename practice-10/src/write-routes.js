import {HttpError, parsePositiveId, validateTaskInput} from './validation.js';
import {parseJsonBody} from './json-body.js';
const asyncRoute = fn=>(req,res,next)=>Promise.resolve().then(()=>fn(req,res,next)).catch(next);
function validate(req,mode) {
  if(req.body===undefined) throw new HttpError(400,'INVALID_JSON','Нужно JSON-тело запроса.');
  const result=validateTaskInput(req.body,mode);
  if(!result.ok)throw new HttpError(400,'VALIDATION_ERROR','Данные не прошли проверку.',result.errors);
  return result.value;
}
export function registerWriteRoutes(router,store) {
  router.post('/tasks',parseJsonBody,asyncRoute((req,res)=>{
    const task=store.createTask(validate(req,'create'));
    res.status(201).location(`/api/tasks/${task.id}`).json({data:task});
  }));
  router.patch('/tasks/:id',asyncRoute((req,res,next)=>{
    const id=parsePositiveId(req.params.id);
    if(!store.getTask(id))throw new HttpError(404,'TASK_NOT_FOUND','Задача не найдена.',{id});
    next();
  }),parseJsonBody,asyncRoute((req,res)=>{
    const id=parsePositiveId(req.params.id);
    const task=store.updateTask(id,validate(req,'update'));
    if(!task)throw new HttpError(404,'TASK_NOT_FOUND','Задача не найдена.',{id});
    res.status(200).json({data:task});
  }));
  router.delete('/tasks/:id',asyncRoute((req,res)=>{
    const id=parsePositiveId(req.params.id);
    if(!store.deleteTask(id))throw new HttpError(404,'TASK_NOT_FOUND','Задача не найдена.',{id});
    res.status(204).end();
  }));
}
