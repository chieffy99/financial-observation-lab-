// Independent historical research. Never writes the investment ledger.
export function parse(csv){
 const [head,...lines]=csv.trim().split(/\r?\n/);
 if(head.replaceAll('"','')!=='MSFT,IBM,SBUX,AAPL,GSPC,Date')throw Error('Unexpected source');
 const rows=lines.map(l=>{const a=l.replaceAll('"','').split(',');return {date:a[5],p:a.slice(0,5).map(Number)}});
 if(rows.some((r,i)=>!/^\d{4}-\d{2}-\d{2}$/.test(r.date)||r.p.length!==5||r.p.some(p=>!Number.isFinite(p)||p<=0)||(i&&r.date<=rows[i-1].date)))throw Error('Invalid row');
 return rows;
}
const sign=Math.sign, names=['MSFT','IBM','SBUX','AAPL','GSPC'];
const methods=['Cash','BuyHold','Momentum2','SMA12','CountIf12','Transition2','TinyLinear'];
export function run(rows,start='2011-01-01'){
 const results=[];
 for(let a=0;a<names.length;a++){
  const P=rows.map(r=>r.p[a]), n=P.length, W=Array.from({length:3},()=>[0,0,0,0]), M=new Map();
  const features=i=>{let u=0,d=0;for(let j=i-11;j<=i;j++){u+=P[j]>P[j-1];d+=P[j]<P[j-1]}return [1,sign(P[i]-P[i-1]),sign(P[i-1]-P[i-2]),(u-d)/12]};
  const probs=f=>{const z=W.map(w=>w.reduce((s,v,k)=>s+v*f[k],0)),m=Math.max(...z),e=z.map(v=>Math.exp(v-m)),s=e.reduce((a,b)=>a+b,0);return e.map(v=>v/s)};
  const arg=v=>v.indexOf(Math.max(...v));
  const target=i=>sign(P[i+2]-P[i+1])+1;
  const key=f=>f[1]+','+f[2];
  const stat=Object.fromEntries(methods.map(k=>[k,{n:0,answered:0,correct:0,changes:0,equity:1000,peak:1000,drawdown:0,pos:0}]));
  let trained=0,loss=0,holdoutLoss=0,holdoutN=0,weightChange=0;
  for(let i=12;i<n-2;i++){
   // At close i, target of issue i-2 is first available. Update before issuing next forecast.
   if(i>=14){const f=features(i-2),y=target(i-2),p=probs(f),row=M.get(key(f))||[0,0,0];row[y]++;M.set(key(f),row);loss-=Math.log(p[y]);for(let c=0;c<3;c++)for(let k=0;k<4;k++){const d=.025*((c===y?1:0)-p[c])*f[k];W[c][k]+=d;weightChange+=Math.abs(d)}trained++}
   if(rows[i+1].date<start)continue;
   const f=features(i),p=probs(f),m=M.get(key(f))||[0,0,0],v=Math.max(...m),unique=m.filter(x=>x===v).length===1,actual=target(i)-1;
   const pred={Cash:null,BuyHold:1,Momentum2:sign(P[i]-P[i-2]),SMA12:sign(P[i]-P.slice(i-11,i+1).reduce((s,x)=>s+x,0)/12),CountIf12:sign(f[3]),Transition2:m.reduce((s,x)=>s+x,0)>=5&&unique?arg(m)-1:null,TinyLinear:arg(p)-1};
   holdoutLoss-=Math.log(p[actual+1]);holdoutN++;
   for(const k of methods){const s=stat[k],x=pred[k],pos=+(x===1);s.n++;if(x!==null){s.answered++;s.correct+=+(x===actual)}if(pos!==s.pos){s.equity*=.999;s.changes++}s.equity*=1+pos*(P[i+2]/P[i+1]-1);s.peak=Math.max(s.peak,s.equity);s.drawdown=Math.max(s.drawdown,1-s.equity/s.peak);s.pos=pos}
  }
  results.push({symbol:names[a],trained,parameters:12,weightChange,prequentialTrainLoss:loss/trained,holdoutLoss:holdoutLoss/holdoutN,weights:W,models:stat});
 }
 return {version:'daily-research-v1',start,sourceRows:rows.length,first:rows[0].date,last:rows.at(-1).date,source:'https://github.com/plotly/datasets/blob/master/stockdata.csv',sourceBlob:'9d4655da97273228b9e1ab0005ca6a4665eaf1e4',execution:'issue close i; enter proxy close i+1; outcome close i+2; 0.1% per position change; no dividends/cash yield/slippage modeled separately; source adjustments not independently verified; no terminal liquidation; abstain maps to cash in benchmark only',learning:'TinyLinear: 3-class linear softmax SGD, 12 weights; causal prequential update; no Transformer. Transition2 is an adapted count baseline, not verbatim private source.',results};
}
