import {buildListTasksQuery} from '../src/query-builders.js';
const sql=buildListTasksQuery({completed:false});
console.log('ПР12 / SQL builder / completed=false');
console.log('SQL:   '+sql.text);
console.log('values:',JSON.stringify(sql.values));
