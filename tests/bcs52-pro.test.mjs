import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {BCS52_QUESTIONS as bank,BCS52_BY_ID as ids,BCS52_SUBJECTS as subjects} from '../public/data/bcs52.js';
import {createBcs52View} from '../public/bcs52-view.js';
import {historyIndex,mentions,digest} from '../public/data/bcs52-history.js';
import {related,evidence,archiveMatches} from '../public/bcs52-archive.js';
import {createBcs52Mock,scoreBcs52} from '../public/bcs52-core.js';
test('15k written and separate IQ bank have distinct wording and valid explanations',()=>{
 assert.deepEqual(subjects.map(s=>bank.filter(q=>q.subject===s.id).length),[3000,3000,3000,3000,3000,1000]);
 assert.equal(new Set(bank.map(q=>q.prompt.trim().normalize('NFC').toLowerCase())).size,16000);
 assert.equal(ids.size,16000);
 for(const q of bank){
  assert.equal(new Set(q.options.map(x=>x.trim().normalize('NFC'))).size,4,q.id);
  assert.ok(q.options[q.answer]?.trim()&&q.bn.trim());
  assert.ok(![q.prompt,...q.options,q.bn].some(x=>/\bNaN\b/.test(x)),q.id);
  assert.ok(related(q).items.every(r=>r.id!==q.id&&r.subject===q.subject));
 }
});
test('index has 42 sets, references resolve, normalized matching distinguishes numeric values',()=>{
 assert.equal(Object.keys(historyIndex).length,42);
 assert.equal(Object.values(historyIndex).flatMap(x=>x.items).filter(x=>x[2]).length,5505);
 assert.equal(Object.values(historyIndex).reduce((a,x)=>a+x.items.length,0),5550);
 for(const [n,j] of [...Object.values(mentions).flat(),...bank.flatMap(q=>q.refs||[])])assert.ok(historyIndex[n].items[j-1]);
 assert.notEqual(digest('Calculate 3.00 x 20'),digest('Calculate 300 x 20'));
 assert.equal(digest('  Some Words? '),digest('some words'));
 assert.deepEqual(archiveMatches(''),[]);
 assert.ok(evidence(bank[0]).includes('৪৬তম · প্রশ্ন ১০২'));
});
test('follow-ups, history filters, scoring planner and returning to the original question',()=>{
 const owner={previousQuestions:[]};
 const v=createBcs52View({getState:()=>owner,save(){},rerender(){},notify(){}});
 v.click('subject',{id:'bangla'});
 const q=bank[0];
 assert.doesNotMatch(v.render(),/৪৬তম · প্রশ্ন ১০২/);
 v.click('answer',{id:q.id,index:q.answer});
 assert.match(v.render(),/৪৬তম · প্রশ্ন ১০২/);
 v.click('go',{id:related(q).items[0].id});assert.match(v.render(),/ফিরুন/);
 v.click('back');assert.ok(v.render().includes(q.prompt));
 v.click('tab',{id:'archive'});assert.match(v.render(),/৫,৫৫০/);
 v.change('s52-exam','51');assert.match(v.render(),/২০০টি রেফারেন্স/);
 v.click('page',{index:1});assert.match(v.render(),/প্রশ্ন ২১/);
 v.change('s52-area','8');assert.match(v.render(),/গণিত/);
 v.click('repeats');assert.match(v.render(),/একাধিক সেটে মিল/);
 v.click('tab',{id:'goal'});assert.match(v.render(),/252 \/ 300/);
 v.change('s52-goal-0','128');assert.match(v.render(),/250 \/ 300/);
 v.change('s52-goal-2','200');assert.match(v.render(),/260 \/ 300/);
});
test('mock avoids repeating siblings, and the target example yields net 130',()=>{
 for(let i=0;i<12;i++){
  const {ids:list}=createBcs52Mock();
  assert.equal(new Set(list.map(id=>{const q=ids.get(id);return q.subject+'|'+(q.family||q.bn)})).size,150);
  const a=Object.fromEntries(list.slice(0,148).map((id,n)=>[id,(ids.get(id).answer+Number(n>=136))%4]));
  assert.equal(scoreBcs52(list,a).net,130);
 }
});
test('all new modules are available in offline cache',()=>{
 const sw=readFileSync('public/sw.js','utf8');
 for(const m of ['bcs52-core','bcs52-view','bcs52-goal','bcs52-archive','data/bcs52','data/bcs52-expand','data/bcs52-cases','data/bcs52-facts','data/bcs52-history']){
  assert.ok(existsSync('public/'+m+'.js')&&sw.includes('"/'+m+'.js"'));
 }
});
