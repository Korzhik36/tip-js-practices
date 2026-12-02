import {readdirSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
function all(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(ent=>ent.isDirectory()?all(join(dir,ent.name)):[join(dir,ent.name)]);}
const bad=all('tests').filter(p=>/\.[cm]?js$/.test(p)).filter(p=>/\b(?:test|it|describe)\s*\.\s*(?:todo|skip|only)\s*\(/.test(readFileSync(p,'utf8')));
if(bad.length){console.error('Disabled markers:',bad.join(', '));process.exitCode=1;}
else console.log('Test markers: 0 disabled');
