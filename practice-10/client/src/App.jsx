import React,{useEffect,useState} from 'react';
import {api} from './config.js';
import {useTaskData} from './hooks/useTaskData.js';
import {TaskList} from './components/TaskList.jsx';
import {TaskFilters} from './components/TaskFilters.jsx';
import {TaskForm} from './components/TaskForm.jsx';
import {VARIANT} from './variant.js';
const h=React.createElement;
const initialFilters={q:'',completed:'',priority:'',categoryId:'2'};
export default function App(){
  const [filters,setFilters]=useState(initialFilters);const [editing,setEditing]=useState(null);
  const {snapshot,tasks,isLoading,status,error,mutationError,pending,refresh,saveTask,toggleTask,deleteTask,resetData}=
    useTaskData({api,filters});
  // Отладка переходов: сначала true/0, затем false/число задач после ответа API.
  useEffect(()=>{console.log('useTaskData:',isLoading,tasks.length);},[isLoading,tasks.length]);
  const disabled=pending||status!=='ready';
  async function save(value){const id=editing?.id??null;const ok=await saveTask(id,value);if(ok)setEditing(null);return ok;}
  async function del(task){if(!window.confirm(`Удалить задачу «${task.title}»?`))return;
    const ok=await deleteTask(task.id);if(ok&&editing?.id===task.id)setEditing(null);}
  async function reset(){if(window.confirm('Восстановить исходный набор задач?'))await resetData();}
  return h('main',{className:'page'},
    h('header',{className:'hero'},h('div',null,h('div',{className:'kicker'},'Технологии индустриального программирования · ПР10'),
      h('h1',null,'Мои задачи'),h('p',{className:'lead'},'React + асинхронный HTTP API. Фильтры отправляются на сервер. Вариант '+VARIANT+'.')),
      h('div',{className:'hero-mark'},'10')),
    h('section',{className:'stats'},[['Получено с сервера',snapshot.meta.total],['В работе',tasks.filter(t=>!t.completed).length],
       ['Завершено',tasks.filter(t=>t.completed).length],['Статус',status==='loading'?'…':status==='ready'?'OK':'Ошибка']].map(([label,value])=>
      h('div',{className:'stat',key:label},h('span',null,label),h('strong',null,String(value))))),
    h('div',{className:'layout'},h('aside',{className:'panel'},
      h(TaskForm,{categories:snapshot.categories,editing,onSave:save,onCancel:()=>setEditing(null),pending:disabled}),
      h('div',{className:'actions',style:{marginTop:16}},
        h('button',{className:'btn small',type:'button',onClick:refresh},'Обновить'),
        h('button',{className:'btn small ghost',type:'button',disabled:pending,onClick:reset},'Сбросить данные')),
      h('p',{className:'tip'},'Данные живут в памяти сервера. После перезагрузки страницы задачи сохраняются.')),
      h('section',{className:'panel'},h('h2',null,'Список задач'),
        h(TaskFilters,{filters,onChange:setFilters,categories:snapshot.categories}),
        isLoading&&h('p',{className:'notice',role:'status'},'Загрузка…'),
        error&&h('div',{className:'notice error',role:'alert'},'Ошибка загрузки: '+error.message,
          h('button',{className:'btn small',type:'button',onClick:refresh,style:{marginLeft:14}},'Повторить')),
        mutationError&&h('p',{className:'notice error',role:'alert'},'Ошибка сохранения: '+mutationError.message),
        h(TaskList,{tasks,categories:snapshot.categories,disabled,onToggle:toggleTask,onEdit:setEditing,onDelete:del}))));
}
