import {reading} from './data/bcs52-reading.js';
import {historyIndex,mentions,digest} from './data/bcs52-history.js';
import {BCS52_QUESTIONS as bank} from './data/bcs52.js';
import {escapeHtml as h} from './core.js';
const subjects=['','বাংলা','ইংরেজি','বাংলাদেশ','আন্তর্জাতিক','ভূগোল','বিজ্ঞান','প্রযুক্তি','গণিত','মানসিক দক্ষতা','নৈতিকতা','বিশেষায়িত অংশ'];
const families=new Map(),chapters=new Map(),byText=new Map();
const family=q=>q.family||q.subject+'-'+q.subtopic+'-'+q.bn;
const chapter=q=>q.subject+'-'+q.subtopic;
function push(map,k,value){if(!map.has(k))map.set(k,[]);map.get(k).push(value)}
for(const q of bank){
 push(families,family(q),q);push(chapters,chapter(q),q);

}

for(const exam of Object.keys(historyIndex).map(Number).reverse()){
 historyIndex[exam].items.forEach(([subject,tag,key],i)=>{
   const item={exam,number:i+1,subject,tag,key};

   if(key)push(byText,key,item);

 });
}
export function related(q){
 const close=families.get(family(q)).filter(x=>x.id!==q.id);
 if(close.length)return {items:close.slice(0,3),label:'একই ধারণা • অন্যভাবে প্রশ্ন'};
 const group=chapters.get(chapter(q));
 const peers=group.length>1?group:bank.filter(x=>x.subject===q.subject);
 const index=peers.indexOf(q);
 return {items:Array.from({length:Math.min(3,peers.length-1)},(_,i)=>peers[(index+1+i)%peers.length]),label:group.length>1?'একই অধ্যায়ের আরও প্রশ্ন':'একই বিষয়ের আরও প্রশ্ন'};
}
const bn=n=>Number(n).toLocaleString('bn-BD',{useGrouping:false});
const examLabel=n=>bn(n)+(Number(n)===10?'ম':'তম');
const matchMap=new Map();
for(const card of reading)for(const [n,j] of card.refs)matchMap.set(n+':'+j,card);
const cache=new WeakMap();
const matched=q=>{
 if(!cache.has(q))cache.set(q,byText.get(digest(q.prompt))||[]);
 return cache.get(q);
};
export const archiveMatches=text=>byText.get(digest(text))||[];
export const linked=q=>Boolean(q.refs||mentions[q.family]||matched(q).length);
const labels=refs=>[...new Set(refs.map(([n])=>n))].map(examLabel).join(', ')+' বিসিএস';
function cardHTML(card){
 const {question,answer,why,refs}=card;
 return `<article class="s52-reading"><p class="s52-source">${h(card.local?'নিজের ফাইল · '+card.local:labels(refs)+' · '+subjects[historyIndex[refs[0][0]].items[refs[0][1]-1][0]])}</p>
 <h3>${h(question)}</h3><p><strong>উত্তর</strong> ${h(answer)}</p>${why?`<p class="s52-why">${h(why)}</p>`:''}</article>`;
}
export function evidence(q){
 const refs=q.refs||mentions[q.family]||matched(q).map(x=>[x.exam,x.number]);
 if(!refs.length)return '';
 const cards=[...new Set(refs.map(([n,i])=>matchMap.get(n+':'+i)).filter(Boolean))];
 const reason=q.refs?'এই ধারণার অনুশীলন':mentions[q.family]?'একই নামের উল্লেখ':'প্রশ্নের লেখায় মিল';
 return `<div class="s52-evidence">${h(reason)} · ${h(labels(refs))}${cards.length?`<details><summary>সম্পর্কিত প্রশ্ন ও উত্তর</summary>${cards.map(cardHTML).join('')}</details>`:''}</div>`;
}
const opt=(v,t,chosen)=>`<option value="${v}" ${v==chosen?'selected':''}>${h(t)}</option>`;
function importedCards(input){
 return input.flatMap(q=>{
  if(q?.type!=='MCQ'||typeof q.question!=='string'||!Array.isArray(q.options)||q.options.length!==4||!Number.isInteger(q.answer)||q.answer<0||q.answer>3||!q.options[q.answer])return [];
  const refs=archiveMatches(q.question).map(a=>[a.exam,a.number]);
  if(!refs.length&&!/বিসিএস|bcs/i.test(q.examName||''))return [];
  return [{question:q.question,answer:q.options[q.answer],why:q.explanation||'',refs,local:String(q.examName||'আমদানি করা প্রশ্ন')}];
 });
}
export function archive(ui,btn,userQuestions=[]){
 const local=importedCards(userQuestions),query=ui.lookup.trim().normalize('NFC').toLowerCase();
 const hits=query?archiveMatches(query):[];
 const list=[...reading,...local].filter(c=>{
   const qualified=c.refs.some(([n,k])=>(!ui.exam||ui.exam===n)&&(!ui.area||historyIndex[n].items[k-1][0]===ui.area));
   if((ui.exam||ui.area)&&!qualified)return false;
   if(ui.repeats&&new Set(c.refs.map(r=>r[0])).size<2)return false;
   return !query||[c.question,c.answer,c.why].join(' ').normalize('NFC').toLowerCase().includes(query)||c.refs.some(([n,k])=>hits.some(t=>t.exam===n&&t.number===k));
 });
 const max=Math.max(0,Math.ceil(list.length/10)-1);
 ui.page=Math.max(0,Math.min(max,ui.page));
 const pager=`<div class="question-bottom">${btn('← আগের','page','data-index="-1" '+(ui.page===0?'disabled':''),'small')}<span>${bn(ui.page+1)} / ${bn(max+1)}</span>${btn('পরের →','page','data-index="1" '+(ui.page===max?'disabled':''),'small')}</div>`;
 const areas=new Set([...reading,...local].flatMap(c=>c.refs.map(([n,k])=>historyIndex[n].items[k-1][0])));
 return `<section class="panel mb"><div class="panel-header"><div><h3>বিগত পরীক্ষার বিষয় ধরে প্রশ্নোত্তর</h3><p class="panel-subtitle">১০ম–৫১তম থেকে নির্বাচিত বিষয়। নিজের ভাষায় সাজানো প্রশ্ন ও ব্যাখ্যা।</p></div><strong>${bn(list.length)}টি প্রশ্ন</strong></div>
 <div class="toolbar"><label class="form-field">পরীক্ষা<select id="s52-exam" class="select">${opt(0,'সব পরীক্ষা',ui.exam)}${Object.keys(historyIndex).reverse().map(n=>opt(n,examLabel(+n)+' বিসিএস',ui.exam)).join('')}</select></label>
 <label class="form-field">বিষয়<select id="s52-area" class="select">${subjects.map((x,i)=>!i||areas.has(i)?opt(i,x||'সব বিষয়',ui.area):'').join('')}</select></label>
 ${btn('একাধিক পরীক্ষায় এসেছে','repeats','aria-pressed="'+ui.repeats+'"',ui.repeats?'primary':'soft')}</div>
 <div class="toolbar"><input id="s52-query" class="input" aria-label="প্রশ্ন বা উত্তর খুঁজুন" placeholder="প্রশ্ন, উত্তর বা বিষয় লিখুন" value="${h(ui.lookup)}" maxlength="1600">${btn('খুঁজুন','lookup','','primary')}${btn('সব দেখুন','reset-reading','','soft')}</div>
 ${hits.length?`<p>সূচিতে লেখার মিল · ${h(labels(hits.map(x=>[x.exam,x.number])))}</p>`:''}
 ${list.length?list.slice(ui.page*10,ui.page*10+10).map(cardHTML).join('')+(max?pager:''):'<p>এই নির্বাচনে পূর্ণ প্রশ্নোত্তর নেই। অন্য বিষয় বা পরীক্ষা বেছে নিন।</p>'}
 <small>সূচির ৫,৫৫০টি রেফারেন্সের সবগুলোতে সম্পূর্ণ প্রশ্ন নেই। এখানে শুধু উত্তরসহ কার্ড দেখানো হয়। নিজের ফাইলের উত্তর আলাদাভাবে যাচাই করা হয়নি।</small></section>`;
}
