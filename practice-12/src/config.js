import {existsSync,readFileSync} from 'node:fs';
export function loadConfig(){
  // Node без dotenv: локальный .env необязателен, переменные окружения имеют приоритет.
  if(existsSync('.env')){
    for(const line of readFileSync('.env','utf8').split(/\r?\n/)){
      const match=line.match(/^([A-Z_][A-Z_0-9]*)=(.*)$/);
      if(match && process.env[match[1]]===undefined)process.env[match[1]]=match[2].replace(/^['"]|['"]$/g,'');
    }
  }
  const databaseUrl=process.env.DATABASE_URL;
  if(!databaseUrl || databaseUrl.includes('REPLACE_ME'))throw new Error('Укажите DATABASE_URL в локальном .env');
  const port=Number(process.env.PORT||5505);
  if(!Number.isInteger(port)||port<1024||port>65535)throw new Error('Неверный PORT');
  return {databaseUrl,port,enableDebugReset:process.env.ENABLE_DEBUG_RESET==='true'};
}
