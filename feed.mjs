import {nyDate} from './engine.mjs';
export const stooq='https://stooq.com/q/d/l/?s=spy.us&i=d',yahoo='https://query1.finance.yahoo.com/v8/finance/chart/SPY?range=3mo&interval=1d';
const yahoo2=yahoo.replace('query1.','query2.');
export function validate(rows){
 if(rows.length<3||rows.some(x=>!/^\d{4}-\d{2}-\d{2}$/.test(x.date)||!Number.isSafeInteger(x.close)||x.close<=0))throw Error('Invalid price rows');
 rows.sort((a,b)=>a.date.localeCompare(b.date));
 if(new Set(rows.map(x=>x.date)).size!==rows.length)throw Error('Duplicate bars');
 return rows;
}
export function parseStooq(csv){
 const [head,...lines]=csv.trim().split(/\r?\n/);
 if(head!=='Date,Open,High,Low,Close,Volume')throw Error('Unexpected feed format');
 return validate(lines.map(l=>{const [date,o,h,lo,c]=l.split(',');return {date,close:Math.round(Number(c)*100)}}));
}
export function parseYahoo(json){
 const r=json.chart?.result?.[0],t=r?.timestamp,c=r?.indicators?.quote?.[0]?.close;
 if(json.chart?.error||r?.meta?.symbol!=='SPY'||r?.meta?.currency!=='USD'||!Array.isArray(t)||!Array.isArray(c)||t.length!==c.length)throw Error('Unexpected Yahoo response');
 return validate(t.map((v,i)=>({date:nyDate(new Date(v*1000)),close:typeof c[i]==='number'?Math.round(c[i]*100):null})).filter(x=>x.close!==null));
}
export async function load(s,now=new Date(),get=fetch){
 const urls=s.source?.includes('stooq.com')?[stooq]:s.source?.includes('finance.yahoo.com')?[yahoo,yahoo2]:s.lastDate?[]:[stooq,yahoo,yahoo2];
 const errors=[];
 for(const url of urls){
  try{
   const res=await get(url,{signal:AbortSignal.timeout(20000)});
   if(!res.ok)throw Error('HTTP '+res.status);
   const bars=url===stooq?parseStooq(await res.text()):parseYahoo(await res.json());
   const last=bars.filter(x=>x.date<nyDate(now)).at(-1);
   if(!last||(Date.parse(nyDate(now))-Date.parse(last.date))/86400000>5)throw Error('Stale feed');
   if(s.lastDate){const prior=bars.find(x=>x.date===s.lastDate);if(!prior||prior.close!==s.close)throw Error('Prior close missing or revised; reconcile before trading')}
   return {bars,source:url===stooq?stooq:yahoo};
  }catch(e){errors.push(url+': '+e.message+(e.cause?.code?' ('+e.cause.code+')':''))}
 }
 throw Error('No valid market feed: '+errors.join('; '));
}
