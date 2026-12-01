import React,{useMemo,useState} from 'react';
import {categories, tasks as seedTasks} from './data.js';
import {emptyFilters,selectTasks,addTask,updateTask,toggleTask,deleteTask} from './task-service.js';
import {TaskList} from './components/TaskList.jsx';
import {TaskFilters} from './components/TaskFilters.jsx';
import {TaskForm} from './components/TaskForm.jsx';
import {VARIANT} from './variant.js';
const h=React.createElement;
export default function App(){
  const [tasks,setTasks]=useState(()=>seedTasks.map(t=>({...t})));
  const [filters,setFilters]=useState(emptyFilters);
  const [editing,setEditing]=useState(null);
  const [message,setMessage]=useState('');
  const visibleTasks=useMemo(()=>selectTasks(tasks,filters),[tasks,filters]);
  const completed=tasks.filter(t=>t.completed).length;
  function save(value){const result=editing?updateTask(tasks,editing.id,value,categories):addTask(tasks,value,categories);
    if(Object.keys(result.errors).length)return false;
    setTasks(result.tasks);setEditing(null);setMessage(editing?'Задача обновлена.':'Новая задача добавлена.');return true;}
  function del(task){if(window.confirm(`Удалить задачу «${task.title}»?`)){
     setTasks(previous=>deleteTask(previous,task.id));if(editing?.id===task.id)setEditing(null);setMessage('Задача удалена.');}}
  return h('main',{className:'page'},
    h('header',{className:'hero'},h('div',null,h('div',{className:'kicker'},'Технологии индустриального программирования · ПР7'),
      h('h1',null,'Мои задачи'),h('p',{className:'lead'},'React-компоненты, управляемые формы и мгновенная фильтрация без сервера. Вариант '+VARIANT+'.')),
      h('div',{className:'hero-mark'},'07')),
    h('section',{className:'stats'},[['Всего',tasks.length],['В работе',tasks.length-completed],['Завершено',completed],['Показано',visibleTasks.length]].map(([label,value])=>
      h('div',{className:'stat',key:label},h('span',null,label),h('strong',null,String(value))))),
    h('div',{className:'layout'},
      h('aside',{className:'panel'},h(TaskForm,{categories,editing,onSave:save,onCancel:()=>setEditing(null)}),
        h('p',{className:'tip'},'Все изменения хранятся в useState. После обновления страницы исходные задачи восстановятся.')),
      h('section',{className:'panel'},h('h2',null,'Список задач'),h(TaskFilters,{filters,onChange:setFilters,categories}),
        message&&h('div',{className:'notice',role:'status'},message),
        h(TaskList,{tasks:visibleTasks,categories,onToggle:t=>setTasks(old=>toggleTask(old,t.id)),onEdit:t=>setEditing({...t}),onDelete:del}))));
}
