import {tasks as seedTasks, categories as seedCategories} from './data.js';
export function createMemoryStore() {
  let tasks=seedTasks.map(t=>({...t}));
  let nextId=Math.max(...seedTasks.map(t=>t.id))+1;
  const clone=t=>t?{...t}:null;
  return {
    listCategories:()=>seedCategories.map(clone),
    listTasks(filters={}) {
      const q=(filters.q||'').toLocaleLowerCase('ru');
      return tasks.filter(t=>(filters.completed==null||t.completed===filters.completed)
        &&(filters.priority==null||t.priority===filters.priority)
        &&(filters.categoryId==null||t.categoryId===filters.categoryId)
        &&(!q||t.title.toLocaleLowerCase('ru').includes(q))).map(clone).sort((a,b)=>a.id-b.id);
    },
    getTask:id=>clone(tasks.find(t=>t.id===id)),
    createTask(draft) {
      const t={id:nextId++,title:draft.title,completed:false,priority:draft.priority,categoryId:draft.categoryId};
      tasks.push(t);return clone(t);
    },
    updateTask(id,changes) {
      const idx=tasks.findIndex(t=>t.id===id);
      if(idx<0)return null;
      tasks[idx]={...tasks[idx],...changes,id};return clone(tasks[idx]);
    },
    deleteTask(id) {
      const idx=tasks.findIndex(t=>t.id===id);
      if(idx<0)return false;
      tasks.splice(idx,1);return true;
    },
    reset(){tasks=seedTasks.map(clone);nextId=Math.max(...seedTasks.map(t=>t.id))+1;return tasks.length;}
  };
}
