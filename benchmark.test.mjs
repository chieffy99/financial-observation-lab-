import {test} from 'node:test';import assert from 'node:assert/strict';import {run,parse} from './benchmark.mjs';
const rows=Array.from({length:80},(_,i)=>({date:new Date(Date.UTC(2020,0,i+1)).toISOString().slice(0,10),p:[1,2,3,4,5].map(k=>100+k*i)}));
test('deterministic training and finite results',()=>{const a=run(rows,'2020-01-01');assert.deepEqual(a,run(rows,'2020-01-01'));for(const r of a.results){assert.equal(r.parameters,12);assert.ok(r.weightChange>0);assert.ok(Number.isFinite(r.holdoutLoss));assert.equal(r.models.BuyHold.n,66)}});
test('reject malformed source',()=>assert.throws(()=>parse('bad')));
