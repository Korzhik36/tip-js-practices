import {useCallback,useEffect,useRef,useState} from 'react';
const EMPTY={tasks:[],categories:[],meta:{total:0}};
/** Получает данные с API, отменяет устаревшие запросы и управляет CRUD-операциями. */
export function useTaskData({api,filters}) {
  const [snapshot,setSnapshot]=useState(EMPTY);
  const [status,setStatus]=useState('loading');
  const [error,setError]=useState(null);
  const [mutationError,setMutationError]=useState(null);
  const [pending,setPending]=useState(false);
  const [revision,setRevision]=useState(0);
  const mounted=useRef(false),mutation=useRef(null);
  const {q,completed,priority,categoryId}=filters;
  const refresh=useCallback(()=>setRevision(value=>value+1),[]);
  useEffect(()=>{
    mounted.current=true;
    return ()=>{mounted.current=false;mutation.current?.abort();};
  },[]);
  useEffect(()=>{
    let active=true;
    const controller=new AbortController();
    setStatus('loading');setError(null);
    const requestFilters={};
    if(q.trim())requestFilters.q=q.trim();
    if(completed==='true'||completed==='false')requestFilters.completed=completed==='true';
    if(priority)requestFilters.priority=priority;
    if(categoryId)requestFilters.categoryId=Number(categoryId);
    async function load(){
      try{
        const [result,categories]=await Promise.all([
          api.getTasks(requestFilters,{signal:controller.signal}),
          api.getCategories({signal:controller.signal})]);
        if(!active||controller.signal.aborted)return;
        setSnapshot({tasks:result.tasks,categories,meta:result.meta});setStatus('ready');
      }catch(err){if(!active||controller.signal.aborted||err.kind==='aborted')return;
        setError(err);setStatus('error');}
    }
    void load();
    return ()=>{active=false;controller.abort();};
  },[api,q,completed,priority,categoryId,revision]);
  const mutate=useCallback(async operation=>{
    if(!mounted.current||mutation.current)return false;
    const controller=new AbortController();mutation.current=controller;
    setMutationError(null);setPending(true);
    try{
      await operation(controller.signal);
      if(!mounted.current||controller.signal.aborted)return false;
      setRevision(i=>i+1);return true;
    }catch(err){if(mounted.current&&!controller.signal.aborted)setMutationError(err);return false;}
    finally{if(mutation.current===controller)mutation.current=null;
      if(mounted.current)setPending(false);}
  },[]);
  const saveTask=useCallback((id,value)=>mutate(signal=>id==null
    ?api.createTask(value,{signal}):api.updateTask(id,value,{signal})),[api,mutate]);
  const toggleTask=useCallback(task=>mutate(signal=>api.setTaskCompleted(task.id,!task.completed,{signal})),[api,mutate]);
  const deleteTask=useCallback(id=>mutate(signal=>api.deleteTask(id,{signal})),[api,mutate]);
  const resetData=useCallback(()=>mutate(signal=>api.resetDemoData({signal})),[api,mutate]);
  return {snapshot,tasks:snapshot.tasks,isLoading:status==='loading',status,error,mutationError,pending,
    refresh,saveTask,toggleTask,deleteTask,resetData};
}
