import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {benchmarkHtml} from './render-benchmark.mjs';
const r=JSON.parse(fs.readFileSync('docs/benchmark/results.json','utf8'));
test('benchmark page is generated from saved results',()=>{assert.equal(benchmarkHtml(r),fs.readFileSync('docs/benchmark/index.html','utf8'));for(const x of r.results)for(const [k,s] of Object.entries(x.models)){assert.ok(benchmarkHtml(r).includes('<tr><td>'+k+'</td><td>$'+s.equity.toFixed(2)+'</td><td>'+(s.drawdown*100).toFixed(2)+'%</td><td>'+s.correct+' / '+s.answered+'</td><td>'+(100*s.answered/s.n).toFixed(1)+'%</td></tr>'))}});
test('updated result changes graph and table without rerunning learning',()=>{const a=structuredClone(r);a.results[0].models.Cash.equity=1234.56;const h=benchmarkHtml(a);assert.ok(h.includes('value="1234.56"'));assert.ok(h.includes('<tr><td>Cash</td><td>$1234.56</td>'));assert.ok(h.includes('Prequential evaluation log loss'))});
