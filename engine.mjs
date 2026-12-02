export const R=100000, feeBps=10, Q=10000;
export const value=(qty,price)=>Math.round(qty*price/Q);
export function observe(a,b,c){
 const prev=a.close,crr=b.close,next=c.close;
 const change=crr!==next,dif=change&&crr!==prev,dup=change&&crr===prev;
 const x=crr-prev,y=next-crr,wh=Math.abs(x)+Math.abs(y);
 return {prev,crr,next,change,dif,dup,delta:y,wh,up:Math.max(x,0)+Math.max(y,0),down:Math.max(-x,0)+Math.max(-y,0)};
}
export function xj(X1,J1,X2,J2,n,r){
 if(!(n>0&&r>0&&X2>X1))throw Error('Invalid observation base');
 return {dif:X2/n+J2/r-1,rate:((J1-J2)/r)/((X2-X1)/n)};
}
export function shared(rows){const m=new Map();for(const row of rows){if(!row.change)continue;if(!m.has(row.pos))m.set(row.pos,new Set());m.get(row.pos).add(row.stream)}return [...m].map(([pos,v])=>({pos,degree:v.size,members:[...v]}))}
export const pair=(m,r)=>({m,base:r-m,collapse:r===m});
export const predict=o=>o.up>o.down?'UP':o.down>o.up?'DOWN':'FLAT';
export function trade(s,direction,price){
 if(s.status==='TERMINATED')return {...s,order:null};
 if(!Number.isSafeInteger(price)||price<=0)throw Error('Invalid price');
 let {cash,qty}=s,order=null;
 const fee=n=>Math.ceil(n*feeBps/10000);
 if(direction==='UP'){
 const q=Math.floor(Math.floor(cash/5)*Q/(price*(1+feeBps/10000)));
 if(q>0&&value(q,price)+fee(value(q,price))<=Math.floor(cash/5)){const cost=value(q,price);cash-=cost+fee(cost);qty+=q;order={side:'BUY',qty:q,price,fee:fee(cost),quantityUnit:Q}}
 }else if(direction==='DOWN'&&qty>0){const proceeds=value(qty,price);cash+=proceeds-fee(proceeds);order={side:'SELL',qty,price,fee:fee(proceeds),quantityUnit:Q};qty=0}
 return {...s,cash,qty,order};
}
export const nyDate=d=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
export function step(s,bars,now){
 const day=nyDate(now),eligible=bars.filter(b=>b.date<day);
 if(eligible.length<3)throw Error('Insufficient completed bars');
 const [a,b,c]=eligible.slice(-3);
 if(s.status==='TERMINATED'||s.lastDate>=c.date)return null;
 if((Date.parse(day)-Date.parse(c.date))/86400000>5)throw Error('Stale feed');
 let evaluation=null,order=null;
 if(s.forecast){
 const f=s.forecast,fill=eligible.find(b=>b.date>f.issuedNY);
 if(fill){
 const actual=fill.close>f.reference?'UP':fill.close<f.reference?'DOWN':'FLAT';
 evaluation={id:f.id,date:fill.date,actual,correct:actual===f.direction,price:fill.close};
 // No retroactive fills if agent missed a session: evaluate forecast only.
 if(fill.date===c.date){const t=trade(s,f.direction,fill.close);s=t;order=t.order?{...t.order,date:fill.date,forecastId:f.id}:null}
 }
 }
 const equity=s.cash+value(s.qty,c.close),peak=Math.max(s.peak,equity),status=equity<=0?'TERMINATED':'ACTIVE';
 const observation=observe(a,b,c);
 const forecast=status==='TERMINATED'?null:s.forecast&&!evaluation?s.forecast:{id:'SPY-'+day+'-'+c.date,issuedAt:now.toISOString(),issuedNY:day,reference:c.close,direction:predict(observation),horizon:'first completed US session strictly after issue date',model:'directional-delta-v0',decision:{rule:'directional-delta-v0',dates:[a.date,b.date,c.date],prices:[a.close,b.close,c.close],up:observation.up,down:observation.down,action:predict(observation)==='UP'?'BUY':predict(observation)==='DOWN'?'SELL_IF_HELD':'HOLD',budgetBps:2000,feeBps,hypothesis:'net movement continues',alternatives:['BUY','SELL_IF_HELD','HOLD'],limitation:'SPY only; direction from two completed price changes; no calibrated confidence'}};
 return {cash:s.cash,qty:s.qty,equity,peak,drawdown:peak?1-equity/peak:0,status,lastDate:c.date,asOf:now.toISOString(),source:'https://stooq.com/q/d/l/?s=spy.us&i=d',symbol:'SPY',close:c.close,observation,forecast,evaluation,order};
}