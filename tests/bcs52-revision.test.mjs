import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BCS52_QUESTIONS as bank, BCS52_SUBJECTS as subjects, BCS52_BY_ID as byId } from '../public/data/bcs52.js';
import { makeRevision, restoreRevision, revisionAction } from '../public/bcs52-revision.js';
import { createBcs52View } from '../public/bcs52-view.js';
import { normalizeBcs52, createBcs52Mock } from '../public/bcs52-core.js';
import { normalizeState } from '../public/core.js';

const clean=normalizeBcs52({});
const plan=makeRevision(clean);
const copy=x=>JSON.parse(JSON.stringify(x));
test('5 and 10 day plans use balanced subject blocks with distinct families and separate IQ',()=>{
  assert.deepEqual(restoreRevision(copy(plan)),plan);
  assert.deepEqual(makeRevision(clean,10).blocks,plan.blocks);
  const all=plan.blocks.flat();
  assert.equal(new Set(all).size,495);
  assert.equal(new Set(all.map(k=>{const q=byId.get(k);return q.subject+(q.family||q.bn.normalize('NFC'))})).size,495);
  for(const ids of plan.blocks){
    for(const {id} of subjects)assert.equal(ids.filter(k=>byId.get(k).subject===id).length,id==='iq'?5:10);
  }
  assert.equal(all.filter(k=>['q12503','bcs52-international-001'].includes(k)||byId.get(k).family==='offices-0').length,1);
  assert.ok(new Set(all.filter(k=>byId.get(k).tag==='algebra').map(k=>k.slice(-1))).size>=3);
  assert.ok(readFileSync('public/sw.js','utf8').includes('/bcs52-revision.js'));
});
test('latest answered mock, errors and stars affect ordering even for later variants',()=>{
  const q=bank.filter(x=>x.subject==='bangla').at(-1);
  const m=createBcs52Mock(()=>0.27),id=m.ids.find(k=>byId.get(k).subject==='math');
  const star=bank.filter(x=>x.subject==='international').at(-1);
  const s=normalizeBcs52({practice:{[q.id]:(q.answer+1)%4},bookmarks:[star.id],attempts:[{ids:m.ids,answers:{[id]:(byId.get(id).answer+1)%4},at:new Date().toISOString()}]});
  const r=makeRevision(s);
  assert.equal(r.blocks[0][0],q.id);assert.equal(r.blocks[0][30],star.id);assert.equal(r.blocks[0][40],id);
  assert.deepEqual(restoreRevision(r),r);
});
test('regular position 500, answers, plan cursor and progress persist across app reload and plan switches',()=>{
  let owner=normalizeState({}),saved;
  const build=()=>createBcs52View({getState:()=>owner,save(){saved=copy(owner)},rerender(){},notify(){}});
  let view=build();
  const click=(name,index,id)=>view.click('rev-'+name,{id,index});
  view.click('subject',{id:'bangla'});view.click('jump',{value:'৫০০'});
  const pos=owner.bcs52.positions.bangla;
  view.click('tab',{id:'revision'});
  click('move',24);
  const id=owner.bcs52.revision.blocks[0][24];
  click('answer',(byId.get(id).answer+1)%4,id);
  assert.match(view.render(),/ভুল হয়েছে/);
  click('duration',10);
  owner=normalizeState(saved);view=build();
  assert.match(view.render(),/শেষ ১০ দিনের রিভিশন/);
  assert.match(view.render(),/ভুল হয়েছে/);
  assert.equal(owner.bcs52.revision.index,24);
  click('day',9);
  assert.equal(owner.bcs52.revision.finals[10].ids[0],id);
  assert.doesNotMatch(view.render(),/সঠিক হয়েছে/);
  click('show',null,id);
  assert.match(view.render(),/পড়া হয়েছে/);
  click('duration',5);
  click('day',4);
  assert.equal(owner.bcs52.revision.finals[5].ids[0],id);
  assert.deepEqual(owner.bcs52.revision.finals[5].results,{});
  click('weak',null,id);click('retry',null,id);click('answer',byId.get(id).answer,id);
  assert.match(view.render(),/সঠিক হয়েছে/);
  assert.deepEqual(owner.bcs52.practice,{});
  assert.equal(owner.bcs52.positions.bangla,pos);
  view.click('tab',{id:'practice'});assert.match(view.render(),/প্রশ্ন ৫০০ /);
});
test('last day includes later mistakes and marked entries ahead of strong answers, never IQ',()=>{
  for(const days of [5,10]){
    const s=normalizeBcs52({revision:{...copy(plan),days}});
    const r=s.revision;
    for(const block of r.blocks.slice(0,days-1)) for(const k of block)r.results[k]=byId.get(k).answer;
    const [wrong,marked,iq]=r.blocks[days-2].slice(48);
    r.results[wrong]=(byId.get(wrong).answer+1)%4;
    r.results[marked]=r.results[iq]='again';
    revisionAction(s,'day',{index:days-1});
    const f=r.finals[days];assert.equal(f.ids.length,30);
    assert.deepEqual(new Set(f.ids.slice(0,2)),new Set([wrong,marked]));
    assert.ok(f.ids.every(id=>byId.get(id).subject!=='iq'));
    assert.deepEqual(restoreRevision(copy(r)),r);
  }
});
test('invalid restore and stale controls cannot inject IDs or overwrite a different answer',()=>{
  const r=copy(plan);r.blocks[0][1]=r.blocks[0][0];assert.equal(restoreRevision(r),null);
  const s=normalizeBcs52({revision:{...plan,day:4,index:-22,results:{invalid:3},finals:{5:{ids:['x']}}}});
  assert.equal(s.revision.day,0);assert.equal(s.revision.index,0);
  revisionAction(s,'answer',{index:0,id:r.blocks[0][4]});
  revisionAction(s,'move',{index:100});
  assert.deepEqual(s.revision.results,{});assert.equal(s.revision.index,0);
});
test('all five written subjects get six places on the final day without personal signals',()=>{
  const s=normalizeBcs52({revision:plan});
  revisionAction(s,'day',{index:4});
  for(const {id} of subjects.slice(0,5)){
    assert.equal(s.revision.finals[5].ids.filter(k=>byId.get(k).subject===id).length,6);
  }
  assert.ok(!plan.blocks.flat().some(k=>k==='bcs52-english-004')||!plan.blocks.flat().some(k=>byId.get(k).family==='booksEN-0'));
});
