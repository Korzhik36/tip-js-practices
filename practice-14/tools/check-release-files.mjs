import {readFileSync,existsSync} from 'node:fs';
for(const f of ['README.md','CHANGELOG.md','docs/OPERATIONS.md','docs/DEMO.md','Dockerfile','compose.yaml','.github/workflows/quality.yml']){
 if(!existsSync(f))throw Error(`Missing release file: ${f}`);
 const s=readFileSync(f,'utf8');if(!s.trim()||/TODO PR14|_заполнить_/i.test(s))throw Error(`Incomplete: ${f}`);
}
console.log('Release files: OK');
