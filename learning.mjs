// Research only. Read committed forecast/outcome pairs without changing trading state.
export function learn(entries,min=5){
 const pending=new Map(),seen=new Set(),groups=new Map(),samples=[];
 let missing=0,duplicate=0,eligible=0,candidateHits=0,baselineHits=0;
 let prev=-Infinity;
 for(const row of entries){
  const asOf=Date.parse(row.asOf),f=row.forecast,issued=f?Date.parse(f.issuedAt):null;
  if(!Number.isFinite(asOf))throw Error('Invalid observation timestamp');
  if(asOf<prev)throw Error('Observation timestamps out of order');
  if(f&&!Number.isFinite(issued))throw Error('Invalid forecast timestamp');
  if(f&&issued>asOf)throw Error('Forecast issued after observation');
  if(f&&issued<asOf&&!seen.has(f.id)&&!pending.has(f.id))throw Error('Forecast issue missing from ledger');
  prev=asOf;
  const e=row.evaluation;
  if(e){
   if(seen.has(e.id))duplicate++;
   else if(!pending.has(e.id))missing++;
   else{
    const p=pending.get(e.id),f=p.forecast;
    if(asOf<=Date.parse(f.issuedAt))throw Error('Outcome not after forecast');
    if(!['UP','DOWN','FLAT'].includes(e.actual))throw Error('Invalid outcome');
    const g=groups.get(p.key)||{UP:0,DOWN:0,FLAT:0};
    const correct=f.direction===e.actual;
    if(p.candidate!==null){eligible++;candidateHits+=Number(p.candidate===e.actual);baselineHits+=Number(correct)}
    samples.push({forecast:f,observation:p.observation,outcome:e,observedAt:row.asOf,candidate:p.candidate,trainingCount:p.n,correct});
    g[e.actual]++;groups.set(p.key,g);pending.delete(e.id);seen.add(e.id);
   }
  }
  if(f&&issued===asOf&&!seen.has(f.id)&&!pending.has(f.id)){
   const key=JSON.stringify([row.symbol,f.model,f.direction]),g=groups.get(key)||{UP:0,DOWN:0,FLAT:0};
   const n=g.UP+g.DOWN+g.FLAT,best=Math.max(g.UP,g.DOWN,g.FLAT),choices=Object.keys(g).filter(k=>g[k]===best);
   pending.set(f.id,{forecast:f,observation:row.observation,key,n,candidate:n>=min&&choices.length===1?choices[0]:null});
  }
 }
 return {samples,groups:Object.fromEntries(groups),pending:pending.size,missing,duplicate,eligible,candidateHits,baselineHits,min,mode:'research-only'};
}
