import fs from 'node:fs';
import {render} from './render.mjs';
const dir='ledger',files=fs.readdirSync(dir).filter(x=>/^\d{4}-\d{2}-\d{2}\.json$/.test(x)).sort();
const g=JSON.parse(fs.readFileSync(dir+'/genesis.json','utf8'));
const rows=files.map(x=>JSON.parse(fs.readFileSync(dir+'/'+x,'utf8')));
render(g,rows);
