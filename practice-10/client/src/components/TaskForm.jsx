import React,{useEffect,useState,useRef} from 'react';
const h=React.createElement;
const empty={title:'',priority:'medium',categoryId:'1'};
export function TaskForm({categories,editing,onSave,onCancel,pending=false}) {
  const [draft,setDraft]=useState(empty); const [error,setError]=useState(''); const sending=useRef(false);
  useEffect(()=>{setDraft(editing?{title:editing.title,priority:editing.priority,categoryId:String(editing.categoryId)}:{...empty});setError('');},[editing?.id]);
  const set=(name,value)=>setDraft(value0=>({...value0,[name]:value}));
  async function submit(e){e.preventDefault(); if(pending||sending.current)return;
    const title=draft.title.trim();
    if(!title||title.length>100){setError('Введите название задачи от 1 до 100 символов.');return;}
    if(!['low','medium','high'].includes(draft.priority)||!categories.some(x=>String(x.id)===draft.categoryId)){
      setError('Выберите приоритет и существующую категорию.');return;}
    sending.current=true;setError('');
    try {const ok=await onSave({title,priority:draft.priority,categoryId:Number(draft.categoryId)});
      if(ok&&!editing)setDraft({...empty}); if(!ok)setError('Не удалось сохранить задачу. Проверьте сообщение сервера.');}
    finally{sending.current=false;}
  }
  return h('form',{onSubmit:submit,novalidate:true},
    h('h2',null,editing?'Редактирование задачи':'Новая задача'),
    h('div',{className:'field'},h('label',{htmlFor:'task-title'},'Название'),
      h('input',{id:'task-title',name:'title',maxLength:100,required:true,value:draft.title,onChange:e=>set('title',e.target.value)})),
    h('div',{className:'field'},h('label',{htmlFor:'task-priority'},'Приоритет'),
      h('select',{id:'task-priority',value:draft.priority,onChange:e=>set('priority',e.target.value)},
        [['low','Низкий'],['medium','Средний'],['high','Высокий']].map(([v,n])=>h('option',{value:v,key:v},n)))),
    h('div',{className:'field'},h('label',{htmlFor:'task-category'},'Категория'),
      h('select',{id:'task-category',value:draft.categoryId,onChange:e=>set('categoryId',e.target.value)},
        categories.map(c=>h('option',{key:c.id,value:String(c.id)},c.name)))),
    error&&h('p',{className:'error',role:'alert'},error),
    h('div',{className:'actions'},h('button',{className:'btn primary',type:'submit',disabled:pending},pending?'Сохранение…':editing?'Сохранить':'Добавить задачу'),
      editing&&h('button',{className:'btn',type:'button',disabled:pending,onClick:onCancel},'Отмена')));
}
