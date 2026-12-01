import React from 'react';
const h=React.createElement;
export function TaskFilters({filters, onChange, categories}) {
  const statuses=[['','Все'],['false','В работе'],['true','Завершенные']];
  const control=(field,value)=>onChange({...filters,[field]:value});
  return h('section',{'aria-label':'Фильтрация задач'},
    h('div',{className:'segmented'},statuses.map(([value,name])=>h('button',{
      key:name,type:'button','data-filter':value||'all','aria-pressed':filters.completed===value,
      onClick:()=>control('completed',value)},name))),
    h('div',{className:'filter-grid'},
      h('input',{'aria-label':'Поиск задачи',placeholder:'Поиск по названию…',value:filters.q,onChange:e=>control('q',e.target.value)}),
      h('select',{'aria-label':'Приоритет',value:filters.priority,onChange:e=>control('priority',e.target.value)},
        [['','Любой приоритет'],['high','Высокий'],['medium','Средний'],['low','Низкий']].map(([v,n])=>h('option',{value:v,key:v},n))),
      h('select',{'aria-label':'Категория',value:filters.categoryId,onChange:e=>control('categoryId',e.target.value)},
        h('option',{value:''},'Все категории'),categories.map(c=>h('option',{key:c.id,value:c.id},c.name))),
      h('button',{className:'btn ghost',onClick:()=>onChange({q:'',completed:'',priority:'',categoryId:''})},'Сбросить фильтры')));
}
