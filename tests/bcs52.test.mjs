import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BCS52_QUESTIONS, BCS52_MCQ_SUBJECTS, BCS52_BY_ID, BCS52_EXAM } from '../public/data/bcs52.js';
import { questions } from '../public/data/questions.js';
import { createBcs52Mock, bcs52SecondsLeft, scoreBcs52, normalizeBcs52, practiceStats } from '../public/bcs52-core.js';
import { normalizeState } from '../public/core.js';

test('BCS bank maps five subjects without editing the existing bank or including science/ICT',()=>{
  assert.ok(BCS52_QUESTIONS.length>4500);
  assert.equal(BCS52_BY_ID.size,BCS52_QUESTIONS.length);
  for(const q of BCS52_QUESTIONS){assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);assert.ok(q.answer>=0&&q.answer<4);assert.ok(q.bn);assert.ok(q.prompt);}
  assert.ok(!BCS52_QUESTIONS.some(q=>['সাধারণ বিজ্ঞান — মৌল','দেশের ISO কোড','বিশ্ব ও বিজ্ঞান'].includes(q.subtopic)));
  const oldById=new Map(questions.map(q=>[q.id,q]));
  for(const q of BCS52_QUESTIONS.filter(q=>q.origin==='existing')){assert.equal(q.answer,oldById.get(q.id).answer);assert.deepEqual(q.options,oldById.get(q.id).options);assert.equal(q.prompt,oldById.get(q.id).prompt);}
  assert.ok(BCS52_QUESTIONS.filter(q=>q.subject==='iq').length>=50);
});
test('fixed mock uses 30 per subject, no IQ, 90 minutes and 0.5 penalty',()=>{
  const m=createBcs52Mock(()=>0.43,100000);assert.equal(m.ids.length,150);assert.equal(new Set(m.ids).size,150);
  for(const s of BCS52_MCQ_SUBJECTS)assert.equal(m.ids.filter(id=>BCS52_BY_ID.get(id).subject===s.id).length,30);
  assert.equal(BCS52_EXAM.minutes,90);assert.equal(bcs52SecondsLeft(m,100000),5400);
  assert.equal(bcs52SecondsLeft(m,100000+5400000),0);
  const [a,b]=m.ids;const answers={[a]:BCS52_BY_ID.get(a).answer,[b]:(BCS52_BY_ID.get(b).answer+1)%4};
  const r=scoreBcs52(m.ids,answers);assert.deepEqual([r.correct,r.wrong,r.skipped,r.net],[1,1,148,0.5]);
  assert.equal(scoreBcs52(m.ids,{}).net,0);
  assert.equal(scoreBcs52(m.ids,Object.fromEntries(m.ids.map(id=>[id,(BCS52_BY_ID.get(id).answer+1)%4]))).net,-75);
});
test('BCS state stays separate and backups retain legacy state',()=>{
  const old={version:1,answers:{q001:{correct:true}},trackId:'developer',bookmarks:['q001'],activeMock:{ids:['q001'],answers:{},index:0}};
  const m=createBcs52Mock(()=>0.23,100000),id=m.ids[0];
  const bcs=normalizeBcs52({practice:{[id]:BCS52_BY_ID.get(id).answer,invalid:6},bookmarks:[id,id,'bad'],completed:['bangla','bogus'],mock:m});
  const restored=normalizeState(JSON.parse(JSON.stringify({...old,bcs52:bcs})));
  assert.deepEqual(restored.answers,old.answers);assert.equal(restored.trackId,'developer');assert.deepEqual(restored.activeMock,old.activeMock);assert.deepEqual(restored.bookmarks,old.bookmarks);
  assert.deepEqual(normalizeBcs52(restored.bcs52),bcs);assert.equal(practiceStats(bcs).reduce((sum,row)=>sum+row.attempted,0),1);assert.deepEqual(bcs.bookmarks,[id]);
  assert.equal(normalizeBcs52({mock:{ids:['bad'],startedAt:0}}).mock,null);
});
test('BCS sidebar and offline cache include all new modules',()=>{
  const html=readFileSync('public/index.html','utf8'),sw=readFileSync('public/sw.js','utf8');assert.match(html,/href="#bcs52" data-nav="bcs52"/);
  for(const path of ['/bcs52-core.js','/bcs52-view.js','/data/bcs52.js'])assert.ok(sw.includes(`"${path}"`));
});

test('isolated view practice, bookmarks, mock navigation and submission work without modifying legacy data', async()=>{
  const {createBcs52View}=await import('../public/bcs52-view.js');
  const owner=normalizeState({answers:{q001:{correct:true}},trackId:'developer',activeMock:{ids:['q001'],answers:{}}});
  let saved=0,rendered=0;const oldConfirm=globalThis.confirm;globalThis.confirm=()=>true;
  try {
    const view=createBcs52View({getState:()=>owner,save:()=>saved++,rerender:()=>rendered++,notify() {}});
    assert.match(view.render(),/৫২তম বিসিএস প্রস্তুতি/);
    view.click('subject',{id:'bangla'});assert.ok(view.change('bcs52-mode','supplemental'));
    const first=BCS52_QUESTIONS.find(q=>q.subject==='bangla'&&q.origin==='supplemental');
    assert.match(view.render(),new RegExp(first.id));view.click('answer',{id:first.id,index:first.answer});assert.match(view.render(),/সঠিক উত্তর/);
    view.click('bookmark',{id:first.id});assert.deepEqual(owner.bcs52.bookmarks,[first.id]);
    view.click('tab',{id:'mock'});view.click('start');assert.equal(owner.bcs52.mock.ids.length,150);assert.equal(view.hasActiveMock(),true);
    const mockId=owner.bcs52.mock.ids[0];view.click('mock-answer',{index:BCS52_BY_ID.get(mockId).answer});view.click('mock-next');assert.equal(owner.bcs52.mock.index,1);
    view.click('mock-prev');view.click('submit');assert.equal(owner.bcs52.mock,null);assert.equal(owner.bcs52.attempts.length,1);assert.match(view.render(),/Net 1\/150/);
    assert.deepEqual(owner.answers,{q001:{correct:true}});assert.deepEqual(owner.activeMock,{ids:['q001'],answers:{}});assert.equal(owner.trackId,'developer');assert.ok(saved>0&&rendered>0);
  } finally {globalThis.confirm=oldConfirm;}
});
