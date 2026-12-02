import {test} from 'node:test';
import assert from 'node:assert/strict';
import {learn} from './learning.mjs';
const rows=Array.from({length:8},(_,i)=>{const asOf=new Date(Date.UTC(2026,0,i+1)).toISOString();return {asOf,symbol:'SPY',forecast:i<7?{id:'f'+i,issuedAt:asOf,model:'v0',direction:'UP'}:null,evaluation:i?{id:'f'+(i-1),actual:'DOWN'}:null}});
test('learn only from outcomes available at forecast issue',()=>{const r=learn(rows);assert.equal(r.samples.length,7);assert.deepEqual(r.samples.map(x=>x.trainingCount),[0,1,2,3,4,5,6]);assert.deepEqual(r.samples.map(x=>x.candidate),[null,null,null,null,null,'DOWN','DOWN']);assert.equal(r.eligible,2);assert.equal(r.candidateHits,2);assert.equal(r.baselineHits,0)});
test('empty ledger and duplicate outcome',()=>{assert.equal(learn([]).samples.length,0);assert.equal(learn([...rows,rows.at(-1)]).duplicate,1)});
