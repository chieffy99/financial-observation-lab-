import fs from 'node:fs';
import {learn} from './learning.mjs';
const rows=fs.readdirSync('ledger').filter(x=>/^\d{4}-\d{2}-\d{2}\.json$/.test(x)).sort().map(x=>JSON.parse(fs.readFileSync('ledger/'+x,'utf8')));
console.log(JSON.stringify(learn(rows),null,2));
