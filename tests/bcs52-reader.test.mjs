import test from 'node:test';
import assert from 'node:assert/strict';
import {BCS52_QUESTIONS as bank} from '../public/data/bcs52.js';
import {historyIndex} from '../public/data/bcs52-history.js';
import {reading} from '../public/data/bcs52-reading.js';
import {vivaGroups} from '../public/bcs52-goal.js';
import {createBcs52View} from '../public/bcs52-view.js';
import {normalizeState} from '../public/core.js';
import {readFileSync} from 'node:fs';

function setup(){
 let owner=normalizeState({}),stored='',error;
 const newView=()=>createBcs52View({getState:()=>owner,save(){stored=JSON.stringify(owner)},rerender(){},notify(m){error=m}});
 return {get owner(){return owner},get error(){return error},v:newView(),reload(){owner=normalizeState(JSON.parse(stored));this.v=newView();return this.v.render()}};
}
test('reader restores question 500 by stable ID after reload, Enter path and per-subject bookmarks',()=>{
 const t=setup(),q=bank.filter(x=>x.subject==='bangla')[499];
 t.v.click('subject',{id:'bangla'});t.v.click('jump',{value:'৫০০'});
 assert.equal(t.owner.bcs52.positions.bangla,q.id);
 assert.match(t.reload(),/প্রশ্ন ৫০০ /);
 t.v.click('read');assert.match(t.reload(),/সঠিক উত্তর/);assert.deepEqual(t.owner.bcs52.practice,{});
 t.v.change('bcs52-subject','english');t.v.click('jump',{value:'2708'});
 t.v.change('bcs52-subject','bangla');assert.match(t.reload(),/প্রশ্ন ৫০০ /);
 t.v.click('next');assert.match(t.reload(),/প্রশ্ন ৫০১ /);
 t.v.click('prev');assert.match(t.reload(),/প্রশ্ন ৫০০ /);
 t.v.change('bcs52-subject','english');assert.match(t.reload(),/প্রশ্ন ২,৭০৮ /);
 t.v.change('bcs52-mode','bookmarks');t.v.click('jump',{value:'3000'});
 assert.match(t.reload(),/প্রশ্ন ৩,০০০ /);
 for(const value of ['0','০','-১','3001','1.5','1e2','abc','']){ t.v.click('jump',{value});assert.ok(t.error);assert.match(t.v.render(),/প্রশ্ন ৩,০০০ /); }
 t.v.click('subject',{id:'iq'});t.v.click('jump',{value:'১১০০'});assert.match(t.v.render(),/প্রশ্ন ১ /);
});
test('old answers, filters and backup survive across separate views',()=>{
 const t=setup(),q=bank.filter(x=>x.subject==='bangla')[499];
 t.owner.bcs52={practice:{[q.id]:q.answer}};
 t.v.click('subject',{id:'bangla'});assert.match(t.v.render(),/প্রশ্ন ৫০০ /);
 t.v.click('bookmark',{id:q.id});t.v.change('bcs52-mode','bookmarks');
 assert.match(t.reload(),/প্রশ্ন ৫০০ /);assert.match(t.v.render(),/উত্তর ও ব্যাখ্যা/);
 t.v.click('tab',{id:'overview'});assert.match(t.reload(),/চালিয়ে যান · ৫০০/);
});
test('inline answer cards across 42 sets and all viva sections are accessible offline',()=>{
 const t=setup();t.v.click('tab',{id:'archive'});
 assert.equal(new Set(reading.flatMap(x=>x.refs.map(r=>r[0]))).size,42);
 assert.equal(new Set(reading.map(c=>c.question)).size,reading.length);
 for(const c of reading){assert.ok(c.question&&c.answer&&c.why);for(const [n,i] of c.refs)assert.ok(historyIndex[n].items[i-1]);}
 for(let n=10;n<=51;n++){
  t.v.change('s52-exam',String(n));const html=t.v.render();
  assert.match(html,/class="s52-reading"/);assert.match(html,/<strong>উত্তর<\/strong>/);
  assert.doesNotMatch(html,/href=|মূল সেট|বিসিএস · প্রশ্ন/);
 }
 t.v.click('page',{index:1});assert.match(t.reload(),/ITLOS/);
 t.v.click('tab',{id:'goal'});assert.equal(vivaGroups.flatMap(g=>g[1]).length,52);
 t.v.change('s52-category','6');assert.match(t.reload(),/Why do you want/);
 assert.ok(readFileSync('public/sw.js','utf8').includes('/data/bcs52-reading.js'));
});
const number=t=>Number(t.replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d)).replaceAll(',',''));
test('independent calculations for generated numerical reasoning and earlier arithmetic',()=>{
 let checked=0;
 for(const q of bank.filter(x=>['math','iq'].includes(x.subject))){
   let expected;
   const [a,b,c,d,e]=q.prompt.match(/[0-9]+/g)?.map(Number)||[];
   const index=Number(q.id.split('-').at(-1));
   switch(q.tag){
    case 'algebra':expected=[(c-b)/a,c-a*b,a*a-2*b][index];break;
    case 'rectangle':expected=[a*b,a/2-b,2*(a/b+b)][index];break;
    case 'sequence':expected=[a+(d-1)*(b-a),1+(c-a)/b,(a+c)*b/2][index];break;
    case 'sets':expected=[a+b-c,b+c-a,a-b-c+d][index];break;
    case 'counting':expected=[a*(a-1),a*(a-1)/2,a*(a-1)*(a-2)][index];break;
    case 'percent':expected=[a-a*b/100,b*100/(100-a),(a-b)*100/a][index];break;
    case 'speed':expected=index?a/b:a*b;break;
    case 'rank':expected=index?a-b+1:a+b-1;break;
    case 'clock':expected=index?a*2:a*6;break;
    case 'cycles':expected=index?a%12+1:(a-1)%7+1;break;
    case 'codes':expected=index?(a+b)/3:b+(d-b)*(e-a)/(c-a);break;
    case 'direction':expected=index?a-b:Math.hypot(a,b);break;
    default:
     if(q.id.startsWith('bcs52-iq-drill'))expected=d+(b-a);
     if(q.prompt.startsWith('Price Tk '))expected=a*(100-b)*(100+c)/10000;
     if(q.prompt.startsWith('Find SIMPLE interest'))expected=a*b*c/100;
     if(q.prompt.startsWith('Split Tk '))expected=a*b/(b+c);
     if(q.prompt.startsWith('Worker A takes '))expected=a*b/(a+b);
     if(/^Choose [0-9]+ people from/.test(q.prompt)){expected=1;for(let i=1;i<=a;i++)expected*= (b+1-i)/i;}
   }
   if(expected===undefined)continue;
   const answer=number(q.options[q.answer]);
   assert.ok(Math.abs(answer-expected)<0.00501,JSON.stringify([q.id,q.prompt,expected,answer]));checked++;
 }
 console.log('Math and IQ independently recomputed:',checked);assert.ok(checked>3800);
});

test('remaining 105 quantitative and IQ prompts agree with separately reviewed solutions',()=>{
 const expected=new Map();
 function group(ids,answers){
   assert.equal(ids.length,answers.length);
   ids.forEach((id,i)=>expected.set(id,String(answers[i])));
 }
 const range=(start,n)=>Array.from({length:n},(_,i)=>'q'+String(start+i).padStart(3,'0'));
 group(range(61,6),[250/5,'1/2',11+4,100*2/5,1000*.1*2,Math.log2(64)]);
 group(range(241,8),[15*4,(4+6+8+10)/4,3*2,'1/6','180°',Math.sqrt(49),12*18/6,2**5]);
 group(range(561,5),[8*7*6/6,.7,'4% decrease','7.2 days',(12*5-8+18)/5]);
 for(const q of bank.filter(q=>/^q\d+$/.test(q.id)&&Number(q.id.slice(1))>=462&&Number(q.id.slice(1))<=501)){
   const [a,b,c,d,e]=q.prompt.match(/\d+/g).map(Number);
   const n=Number(q.id.slice(1));
   expected.set(q.id,n<=471?String(a*b/100):n<=481?String((a+b+c+d+e)/5):n<=492?'Tk '+a*b*c/100:String(c*(c+1)/2));
 }
 group(['case52-4-0','case52-4-1','case52-4-2','case52-5-0','case52-5-1','case52-5-2'],[120/4,120/12,3*2,11-2*(31-11)/5,42/2,11*15]);
 for(const [name,values] of [
  ['math',[800*.85,12*6/8,15,96*3/8,5+9*3,(11-2)/3,2**8,Math.log10(1000),7**2,Math.hypot(6,8),14*22/7,'1/2',5*4/2,'{2,3}',1000*.1*3,'150 কিমি','25%',24/.4,4*15,54*3]],
  ['iq',[32,25,'I','Eat','Hive','Triangle','পূর্ব','পূর্ব','EPH','না',5-2,'90°','Night','−2','R','বৃহস্পতিবার','চেয়ার','P','12 ও 21',9]]
 ])group(values.map((_,i)=>'bcs52-'+name+'-'+String(i+1).padStart(3,'0')),values);
 assert.equal(expected.size,105);
 for(const [id,value] of expected){
   const q=bank.find(x=>x.id===id);
   assert.equal(q.options[q.answer].replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d)),value,id);
 }
});
