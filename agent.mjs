import fs from 'node:fs';import {R,step} from './engine.mjs';import {render} from './render.mjs';
const dir='ledger',files=fs.readdirSync(dir).filter(x=>/^\d{4}-\d{2}-\d{2}\.json$/.test(x)).sort();
const g=JSON.parse(fs.readFileSync(dir+'/genesis.json','utf8'));
if(g.cash!==R||g.qty!==0)throw Error('Invalid genesis; never reset');
const entries=files.map(x=>JSON.parse(fs.readFileSync(dir+'/'+x,'utf8'))),s=entries.at(-1)||g;
if(s.status!=='TERMINATED'){
 const res=await fetch('https://stooq.com/q/d/l/?s=spy.us&i=d',{signal:AbortSignal.timeout(20000)});
 if(!res.ok)throw Error('Feed unavailable '+res.status);
 const [head,...lines]=(await res.text()).trim().split(/\r?\n/);
 if(head!=='Date,Open,High,Low,Close,Volume')throw Error('Unexpected feed format');
 const bars=lines.map(l=>{const [date,o,h,lo,c,v]=l.split(',');return {date,close:Math.round(Number(c)*100)}}).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&Number.isSafeInteger(x.close)&&x.close>0).sort((a,b)=>a.date.localeCompare(b.date));
 if(new Set(bars.map(b=>b.date)).size!==bars.length)throw Error('Duplicate bars');
 const result=step(s,bars,new Date());
 if(result){fs.writeFileSync(dir+'/'+result.lastDate+'.json',JSON.stringify(result,null,2)+'\n',{flag:'wx'});entries.push(result);console.log(JSON.stringify(result))}
}
render(g,entries);