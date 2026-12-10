import fs from 'node:fs';
import {learn} from './learning.mjs';
const rows=fs.readdirSync('ledger').filter(x=>/^\d{4}-\d{2}-\d{2}\.json$/.test(x)).sort().map(x=>JSON.parse(fs.readFileSync('ledger/'+x,'utf8')));
const result=learn(rows);
const out=JSON.stringify({ledgerRows:rows.length,lastDate:rows.at(-1)?.lastDate??null,asOf:rows.at(-1)?.asOf??null,...result},null,2)+'\n';
if(process.argv.includes('--write')){fs.mkdirSync('docs/research',{recursive:true});fs.writeFileSync('docs/research/learning.json',out)}
console.log(out);
