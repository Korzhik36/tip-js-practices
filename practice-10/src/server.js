import {createApp} from './app.js';
const port=Number(process.env.PORT||5505);
if(!Number.isInteger(port)||port<1024||port>65535)throw new Error('Неверный порт');
createApp().listen(port,'127.0.0.1',()=>console.log(`ПР10 API: http://127.0.0.1:${port}/api/tasks`));
