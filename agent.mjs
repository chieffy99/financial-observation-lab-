import fs from 'node:fs';import {load} from './feed.mjs';import {R,step} from './engine.mjs';import {render} from './render.mjs';
const dir='ledger',files=fs.readdirSync(dir).filter(x=>/^\d{4}-\d{2}-\d{2}\.json$/.test(x)).sort();
const g=JSON.parse(fs.readFileSync(dir+'/genesis.json','utf8'));
if(g.cash!==R||g.qty!==0)throw Error('Invalid genesis; never reset');
const entries=files.map(x=>JSON.parse(fs.readFileSync(dir+'/'+x,'utf8'))),s=entries.at(-1)||g;
if(s.status!=='TERMINATED'){
 const {bars,source}=await load(s);
 const result=step(s,bars,new Date());
 if(result)result.source=source;
 if(result){fs.writeFileSync(dir+'/'+result.lastDate+'.json',JSON.stringify(result,null,2)+'\n',{flag:'wx'});entries.push(result);console.log(JSON.stringify(result))}
}
render(g,entries);