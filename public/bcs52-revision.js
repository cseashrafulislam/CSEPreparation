import { BCS52_QUESTIONS as bank, BCS52_BY_ID as byId, BCS52_SUBJECTS as subjects } from './data/bcs52.js';
import { historyIndex, mentions } from './data/bcs52-history.js';
import { archiveMatches, evidence, related } from './bcs52-archive.js';
import { escapeHtml as h } from './core.js';

// Broad, automatically tagged topics. Count distinct sets, never variant IDs.
const coverage = new Map();
for (const [exam, {items}] of Object.entries(historyIndex)) {
  for (const [, tag] of items) {
    if (!tag) continue;
    if (!coverage.has(tag)) coverage.set(tag, new Set());
    coverage.get(tag).add(exam);
  }
}
const aliases = {
  'সমার্থক শব্দ':'synBN','বিপরীত শব্দ':'antBN','বাগধারা':'phraseBN',
  'সাহিত্য':'booksBN','ব্যাকরণ':'lang','চরিত্র ও রচনা':'booksBN',
  'Grammar and Usage':'grammar', Grammar:'grammar', Literature:'booksEN',
  Synonyms:'synEN', Antonyms:'antEN', 'Idioms and Phrases':'phraseEN',
  'Drama • Character and setting':'booksEN','মৌলিক অধিকার':'articles',
  'জাতিসংঘ ও বিশেষায়িত সংস্থা':'tasks','আন্তর্জাতিক সংস্থা':'offices',
  'সমান্তর ধারার প্রয়োগ':'sequence','পুনরাবৃত্ত অক্ষরের বিন্যাস':'counting'
};
const focus = {
  bangla:'গ্রন্থ ও লেখক, সমাস, শব্দার্থ ও বাগধারা',
  english:'Grammar, verb forms, vocabulary ও সাহিত্য',
  bangladesh:'সংবিধান, ভাষা আন্দোলন ও মুক্তিযুদ্ধ',
  international:'জাতিসংঘ, সংস্থার কাজ, সদর দপ্তর ও চুক্তি',
  math:'শতকরা, সমীকরণ, ধারা, সেট ও জ্যামিতি',
  iq:'ঘড়ি, দিক, সংকেত ও অবস্থান'
};
const keyTopics = /রাষ্ট্রভাষা|মৌলিক|সমতা|কর্ম কমিশন|সংসদ|নির্বাচন কমিশন|স্বাধীনতা|ভাষা আন্দোলন|মুক্তিযুদ্ধ|মুজিবনগর|ছয় দফা|বঙ্গবন্ধু|৭ মার্চ|সংবিধান|জাতিসংঘ|বিশ্বযুদ্ধ|সনদ|প্রটোকল|বিপ্লব|চুক্তি|রবীন্দ্রনাথ|নজরুল|মধুসূদন|বঙ্কিম|Shakespeare|Keats|Dickens|Austen|\b(UN|UNESCO|ILO|WHO|FAO|WTO|SAARC|IMF|ASEAN)\b/i;
const bn = n=>n.toLocaleString('bn-BD');
const label = id=>subjects.find(s=>s.id===id).label;
// Cross-bank aliases for facts shared by the base and expansion modules.
const officeNames={1:'UN',2:'ICJ',3:'WHO',4:'UNESCO',5:'FAO',7:'SAARC',10:'World Bank',17:'OIC'};
const articleNumbers={2:'২৭',3:'৩',4:'৬৫',5:'৯৪',6:'১১৮'};
const bookKey=text=>'book:'+text.normalize('NFC').toLowerCase().replace(/[’'\s]/g,'');
function concept(q){
  if(q.tag==='booksEN'||q.tag==='booksBN')return bookKey(q.term);
  if(q.subtopic==='Literature')return bookKey(q.prompt.slice(10,-1));
  if(q.subtopic==='সাহিত্য'&&q.id!=='bcs52-bangla-001'){
    return bookKey(q.prompt.split(/ কার | উপন্যাসের | কাব্যগ্রন্থের | কবিতার | কাব্যের | রচয়িতা /)[0]);
  }
  if(q.tag==='offices')return 'office:'+q.term.split(' (')[0].replace(/ Secretariat$/,'');
  if(q.subtopic==='আন্তর্জাতিক সংস্থা'){
    const name=q.prompt.split(' সংস্থার')[0];
    return 'office:'+(name.match(/\(([A-Z]+)\)/)?.[1]||name.replace(/ Secretariat$/,''));
  }
  const suffix=Number(q.id.split('-').at(-1));
  if(q.id.startsWith('bcs52-international-')&&officeNames[suffix])return 'office:'+officeNames[suffix];
  if(q.tag==='articles')return 'article:'+q.value.split(' ').at(-1);
  if(q.id.startsWith('bcs52-bangladesh-')&&articleNumbers[suffix])return 'article:'+articleNumbers[suffix];
  if(q.id==='q12482'||q.id==='q12483')return 'article:'+q.options[q.answer].split(' ').at(-1);
  return q.subject+'|'+(q.family || q.bn.normalize('NFC'));
}
const hint = new WeakMap();
function signal(q) {
  if (!hint.has(q)) {
    const sets = coverage.get(q.tag || aliases[q.subtopic])?.size || 0;
    const refs = q.refs?.length || (q.prompt.length>=35 ? archiveMatches(q.prompt).length : 0);
    const names = new Set((mentions[q.family]||[]).map(r=>r[0])).size;
    const key = keyTopics.test(q.term ? q.term+' '+q.value : q.prompt);
    const score = (refs ? 60 : 0) + Math.min(15, names*5) + sets*0.65 +
      (key ? 10 : 0) + (q.sourceKind==='Original concept/scenario'?6:0) +
      (q.id.endsWith('-0') && q.term && !['verbs','agreement'].includes(q.tag) ? 5 : 0);
    hint.set(q,{sets,refs,names,score,key});
  }
  return hint.get(q);
}
function history(s) {
  const errors = new Map(), seen = new Set();
  // Attempts are newest first. Only the latest submitted answer per ID counts.
  for (const a of s.attempts) for (const [id,n] of Object.entries(a.answers)) {
    if (seen.has(id)) continue;
    seen.add(id);
    if (n!==byId.get(id)?.answer) errors.set(id,'মকে ভুল');
  }
  for (const [id,n] of Object.entries(s.practice)) {
    if (n!==byId.get(id)?.answer) errors.set(id,'অনুশীলনে ভুল');
  }
  return {errors,stars:new Set(s.bookmarks)};
}
function weight(q,ctx) {
  return (ctx.errors.has(q.id)?300:0)+(ctx.stars.has(q.id)?130:0)+signal(q).score;
}
function reason(q,ctx) {
  const {sets,refs,names,key}=signal(q);
  return [ctx.errors.get(q.id),ctx.stars.has(q.id)&&'বুকমার্ক',
    refs?'বিগত প্রশ্নের সঙ্গে মিল':names?'বিগত প্রশ্নে নামের উল্লেখ':key?'মূল তথ্য':'অধ্যায়ভিত্তিক চর্চা',
    sets && 'বিষয়টির কীওয়ার্ড মিলেছে '+bn(sets)+'টি সেটে'].filter(Boolean).join(' · ');
}

// Reserve one representative per family, then balance across chapters. Repeated
// use of a chapter reduces its priority, without hiding the learner's errors.
function pick(pool, size, daily, ctx) {
  const unique = new Map();
  for (const q of pool) {
    const key=concept(q), score=weight(q,ctx);
    const row=unique.get(key);
    if (!row || row.score<score) unique.set(key,{q,score,forms:[q]});
    else if(row.score===score&&q.family)row.forms.push(q);
  }
  const chapters=new Map();
  for (const row of unique.values()) {
    const k=row.q.subtopic;
    if (!chapters.has(k)) chapters.set(k,{items:[],used:0,today:0});
    chapters.get(k).items.push(row);
  }
  const buckets=[...chapters.values()];
  for(const b of buckets) b.items.sort((a,b)=>b.score-a.score);
  const result=[];
  for(let i=0;i<size;i++){
    if(i%daily===0) for(const b of buckets)b.today=0;
    let best, high=-Infinity;
    for(const b of buckets){
      if(b.used>=b.items.length) continue;
      const score=b.items[b.used].score-b.today*21-b.used*1.5;
      if(score>high){best=b;high=score;}
    }
    if(!best) throw new Error('Not enough revision concepts');
    const {forms,q}=best.items[best.used];
    // Rotate equal-ranked formula variants, including inverse problems.
    const variants=q.tag==='verbs'?forms.filter(x=>!x.id.endsWith('-0')):forms;
    result.push((variants[best.used%variants.length]||q).id);
    best.used++;
    best.today++;
  }
  return result;
}
export function makeRevision(s,days=5) {
  const ctx=history(s);
  const lists=subjects.map(({id})=>pick(bank.filter(q=>q.subject===id),id==='iq'?45:90,id==='iq'?5:10,ctx));
  // The shorter plan uses the same first four study days. Switching plans
  // never changes an existing card or overwrites the regular practice cursor.
  const blocks=Array.from({length:9},(_,d)=>lists.flatMap((ids,i)=>{
    const n=i===5?5:10;
    return ids.slice(n*d,n*(d+1));
  }));
  return {blocks,days,day:0,index:0,results:{},finals:{}};
}
const written = (r)=>r.blocks.slice(0,r.days-1).flatMap(ids=>ids.slice(0,50));
const isWrong = (results,id)=>results[id]==='again'||(Number.isInteger(results[id])&&results[id]!==byId.get(id).answer);
function finalSet(r,s){
  const ctx=history(s);
  // Review every open mistake first (up to the cap). Within a tier,
  // take rounds across subjects so large archive categories cannot crowd out math.
  const rows=written(r).map(id=>({
    id, subject:byId.get(id).subject, score:weight(byId.get(id),ctx),
    tier:isWrong(r.results,id)?0:ctx.errors.has(id)||ctx.stars.has(id)?1:Object.hasOwn(r.results,id)?2:3
  })).sort((a,b)=>b.score-a.score);
  const counts=new Map();
  for(const row of rows){
    const key=row.tier+'-'+row.subject;
    row.round=counts.get(key)||0;
    counts.set(key,row.round+1);
  }
  rows.sort((a,b)=>a.tier-b.tier||a.round-b.round||b.score-a.score);
  return {ids:rows.slice(0,30).map(x=>x.id),results:{}};
}
function cleanResults(raw,ids){
  return Object.fromEntries(ids.filter(id=>[0,1,2,3,'read','again'].includes(raw?.[id])).map(id=>[id,raw[id]]));
}
export function restoreRevision(raw){
  if(!Array.isArray(raw?.blocks)||raw.blocks.length!==9)return null;
  const blocks=raw.blocks;
  if(!blocks.every(ids=>Array.isArray(ids)&&ids.length===55&&ids.every((id,i)=>
    byId.get(id)?.subject===subjects[Math.floor(i/10)].id)))return null;
  const all=blocks.flat();
  if(new Set(all.map(id=>concept(byId.get(id)))).size!==495)return null;
  const r={days:raw.days===10?10:5,blocks,results:cleanResults(raw.results,all),finals:{}};
  for(const days of [5,10]){
    const ids=raw.finals?.[days]?.ids;
    const allowed=new Set(written({...r,days}));
    if(Array.isArray(ids)&&ids.length===30&&new Set(ids).size===30&&ids.every(id=>allowed.has(id))){
      r.finals[days]={ids,results:cleanResults(raw.finals[days].results,ids)};
    }
  }
  r.day=Number.isInteger(raw.day)&&raw.day>=0&&raw.day<r.days?raw.day:0;
  if(r.day===r.days-1&&!r.finals[r.days])r.day=0;
  r.index=Number.isInteger(raw.index)&&raw.index>=0&&raw.index<(r.day===r.days-1?30:55)?raw.index:0;
  return r;
}
function current(r){
  return r.day===r.days-1?r.finals[r.days]:{ids:r.blocks[r.day],results:r.results};
}
function selectDay(r,s,day){
  if(!Number.isInteger(day)||day<0||day>=r.days)return;
  r.day=day;
  if(day===r.days-1&&(!r.finals[r.days]||!Object.keys(r.finals[r.days].results).length))r.finals[r.days]=finalSet(r,s);
  const {ids,results}=current(r);
  r.index=Math.max(0,ids.slice(0,50).findIndex(id=>!Object.hasOwn(results,id)));
}
export function revisionAction(s,action,{id,index}){
  const n=Number(index);
  const r=s.revision??=makeRevision(s);
  if(action==='duration'&&[5,10].includes(n)){
    if(n!==r.days){
      const day=r.day===r.days-1||r.day>=n-1?0:r.day;
      r.days=n;
      if(day!==r.day)selectDay(r,s,day);
    }
    return;
  }
  if(action==='day'){selectDay(r,s,n);return;}
  if(action==='rebuild'){
    if(confirm('নতুন ভুল ও বুকমার্ক দিয়ে আবার প্রশ্ন বাছবেন? শুধু এই রিভিশনের অগ্রগতি মুছে যাবে।'))s.revision=makeRevision(s,r.days);
    return;
  }
  if(action==='refinal'&&r.day===r.days-1){
    if(confirm('শেষ দিনের ৩০টি প্রশ্ন আবার বাছবেন? শুধু এই শেষ দিনের উত্তরগুলো মুছে যাবে।')){
      r.finals[r.days]=finalSet(r,s);r.index=0;
    }
    return;
  }
  const {ids,results}=current(r), key=ids[r.index];
  if(action==='weak'&&written(r).includes(id)&&isWrong(r.results,id)){
    r.day=r.blocks.findIndex(list=>list.includes(id));
    r.index=r.blocks[r.day].indexOf(id);
    return;
  }
  if(action==='move'&&Number.isInteger(n)&&n>=0&&n<ids.length)r.index=n;
  if(id!==key)return;
  if(action==='answer'&&!Object.hasOwn(results,key)&&[0,1,2,3].includes(n))results[key]=n;
  if(action==='show'&&!Object.hasOwn(results,key))results[key]='read';
  if(action==='again')results[key]='again';
  if(action==='retry')delete results[key];
}

export function revisionPanel(s,btn,ordinal){
  const r=s.revision??=makeRevision(s);
  const {days,day,index}=r, final=day===days-1;
  const {ids,results}=current(r), id=ids[index], q=byId.get(id);
  const ctx=history(s), selected=results[id], shown=selected!==undefined;
  const wrong=isWrong(results,id), iq=index>=50;
  const completed=(list,answers)=>list.filter(k=>Object.hasOwn(answers,k)).length;
  const daily=ids.slice(0,50), all=written(r);
  const total=completed(all,r.results);
  const earlier=all.find(k=>isWrong(r.results,k)&&!daily.includes(k));
  const done=completed(daily,results);
  const retry=(iq?ids.slice(50):daily).filter(k=>isWrong(results,k));
  const attr='data-id="'+h(id)+'"';
  const action=(text,name,n,style='small soft',extra='')=>btn(text,'rev-'+name,
    (n===null?'':'data-index="'+n+'" ')+extra,style);
  const move=(text,n,style)=>action(text,'move',n,style,n<0||n>=ids.length?'disabled':'');
  const dayTiles=Array.from({length:days},(_,i)=>{
    const last=i===days-1;
    const count=last?Object.keys(r.finals[days]?.results||{}).length:completed(r.blocks[i].slice(0,50),r.results);
    const cap=last?30:50;
    return action('<b>'+(last?'শেষ দিন':'দিন '+bn(i+1))+'</b><span>'+(count===cap?'✓ ':'')+bn(count)+'/'+bn(cap)+'</span>',
      'day',i,'rv-day','aria-pressed="'+(i===day)+'"');
  }).join('');
  const chips=final?'':subjects.map(({id:subject},i)=>{
    const start=10*i,list=ids.slice(start,start+10);
    const open=list.findIndex(k=>!Object.hasOwn(results,k));
    return action(['বাংলা','ইংরেজি','বাংলাদেশ','আন্তর্জাতিক','গণিত','ঐচ্ছিক IQ'][i]+' '+bn(completed(list,results))+'/'+bn(list.length),
      'move',start+Math.max(0,open),q.subject===subject?'small primary':'small soft');
  }).join('');
  const last=iq?54:daily.length-1;
  const pending=ids.slice(iq?50:0,last+1).find(k=>!Object.hasOwn(results,k));
  const next=index<last?move('পরের প্রশ্ন →',index+1,'primary'):
    pending&&pending!==id?move('বাকি প্রশ্নে যান',ids.indexOf(pending),'primary'):
    iq?move('মূল প্রশ্নে ফিরুন',0,'primary'):
    !final&&shown?action(day===days-2?'শেষ দিনের রিভিশন →':'পরের দিন →','day',day+1,'primary'):'';
  const positions=ids.map((k,i)=>{
    const status=isWrong(results,k)?'ভুল বা আবার পড়ব':Object.hasOwn(results,k)?'দেখেছি':'বাকি';
    const style=isWrong(results,k)?'rv-wrong':Object.hasOwn(results,k)?'rv-done':'';
    return action((i>=50?'IQ ':'')+bn(i>=50?i-49:i+1),'move',i,'rv-no '+style,
      'aria-pressed="'+(i===index)+'" aria-label="প্রশ্ন '+bn(i+1)+' · '+status+'"');
  }).join('');
  const options=q.options.map((x,i)=>`<button type="button" class="option ${shown?(i===q.answer?'correct':i===selected?'wrong':''):''}" data-action="bcs52-rev-answer" ${attr} data-index="${i}" ${shown?'disabled':''}><span class="letter">${'ABCD'[i]}</span><span>${h(x)}</span></button>`).join('');
  const feedback=shown?`<div class="explanation ${wrong?'wrong':''}"><strong>${selected==='again'?'আবার পড়বেন':selected==='read'?'পড়া হয়েছে':wrong?'ভুল হয়েছে':'সঠিক হয়েছে'} · উত্তর ${h(q.options[q.answer])}</strong>
    <p>${h(q.bn)}</p>${evidence(q)}</div>
    <div class="heading-actions mt">${action('আবার চেষ্টা','retry',null,'small soft',attr)}
    ${!wrong?action('আবার পড়ব','again',null,'small',attr):''}</div>
    <details class="rv-related"><summary>আরও অনুশীলন</summary>${related(q).items.map(x=>`<details class="s52-reading"><summary>${h(x.prompt)}</summary><strong>${h(x.options[x.answer])}</strong><p>${h(x.bn)}</p></details>`).join('')}</details>`:
    action('উত্তর ও ব্যাখ্যা দেখুন','show',null,'soft mt',attr);
  return `<section class="panel mb rv-plan">
    <div class="s52-row"><div><h3>শেষ ${bn(days)} দিনের রিভিশন</h3>
      <span>পাঁচ বিষয়ে ${bn(total)} / ${bn(all.length)} দেখা হয়েছে · শেষ দিন আরও ৩০টি পুনরাবৃত্তি</span></div>
      <div class="heading-actions">${[5,10].map(n=>action(bn(n)+' দিন','duration',n,n===days?'primary':'soft','aria-pressed="'+(days===n)+'"')).join('')}</div>
    </div>
    <div class="progress-track"><div class="progress-fill" style="width:${100*total/all.length}%"></div></div>
    <div class="rv-days">${dayTiles}</div>
    ${!final&&earlier?`<div class="heading-actions mb">${action('অন্য দিনের ভুল ও চিহ্নিত প্রশ্ন দেখুন','weak',null,'small soft','data-id="'+h(earlier)+'"')}</div>`:''}
    <details><summary>কোনগুলো আগে পড়বেন ও কেন</summary>
    <p>দুই প্ল্যানের প্রথম চার দিন একই। প্রতিদিন পাঁচ বিষয়ে ১০টি করে, চাইলে শেষে আরও ৫টি IQ। শেষ দিন মূল তালিকা থেকে সর্বোচ্চ অগ্রাধিকারের ৩০টি আবার করুন। প্রথমে ভুল ও ‘আবার পড়ব’, তারপর বুকমার্ক, দেখা প্রশ্ন ও অন্য অগ্রাধিকার।</p>
    ${subjects.map(x=>`<p><strong>${h(x.label)}</strong> · ${h(focus[x.id])}</p>`).join('')}
    <p>তালিকা তৈরির সময় অনুশীলন ও মকের ভুল, বুকমার্ক, আগের পরীক্ষায় ধারণা বা নামের মিল এবং অধ্যায়ের বৈচিত্র্য দেখা হয়। ১০ম–৫১তমের সূচিতে কীওয়ার্ড দিয়ে বিষয় শনাক্ত করা হয়েছে। সেটের সংখ্যা দিয়ে একই প্রশ্ন কতবার এসেছে বা এবার আসার সম্ভাবনা বোঝায় না।</p>
    <p>শেষ দিন নতুন কিছু মুখস্থ করার আগে পুরোনো ভুলের কারণ বলার চেষ্টা করুন। সময় কম হলে চিহ্নিত প্রশ্নগুলো আগে দেখুন।</p>
    <p>দিন নিজে বাছুন। উত্তর দেখলে বা দিলে অগ্রগতি সেভ হয়। সাধারণ অনুশীলনের স্কোর আলাদা থাকে। নতুন ভুল ও বুকমার্ক ধরতে তালিকা আবার তৈরি করুন।</p>
    ${action('নতুন করে তালিকা বানান','rebuild',null,'small')}</details>
  </section>
  ${final&&total<all.length?`<p class="rv-reason">মূল তালিকায় ${bn(all.length-total)}টি বাকি। শেষ দিনের ৩০টিতে আগে না দেখা প্রশ্নও থাকতে পারে।</p>`:""}
  <div class="heading-actions mb rv-chips">${chips}</div>
  <article class="question-card rv-card" id="rv-card">
    <div class="s52-row"><strong>${final?'শেষ দিন':('দিন '+bn(day+1))} · ${iq?'IQ ':''}${bn(iq?index-49:index+1)} / ${bn(iq?5:daily.length)} </strong>
    <span>${h(label(q.subject))} · প্রশ্ন ${bn(ordinal.get(id))}</span>
    ${btn(ctx.stars.has(id)?'★ বুকমার্ক করা':'☆ বুকমার্ক','bookmark',attr,'small soft')}</div>
    <p class="rv-reason">${h(q.subtopic)} · ${h(reason(q,ctx))}${final&&isWrong(r.results,id)?' · রিভিশনে ভুল বা চিহ্নিত':''}</p>
    <h2>${h(q.prompt)}</h2><div class="options">${options}</div>${feedback}
    <div class="question-bottom">${move('← আগের',index-1,'small')}
    <span>${bn(iq?completed(ids.slice(50),results):done)}টি দেখা হয়েছে · ${bn(retry.length)}টি আবার পড়বেন</span>${next}</div>
    ${!iq&&done===daily.length?`<p role="status" class="rv-finish">${final?'শেষ দিনের ৩০টি দেখা হয়েছে।':'এই দিনের ৫০টি মূল প্রশ্ন দেখা হয়েছে।'} ${retry.length?'চিহ্নিত প্রশ্নগুলো আবার চেষ্টা করুন।':'ব্যাখ্যাগুলো মিলিয়ে নিন।'}</p>`:''}
    ${retry.length?`<div class="heading-actions mt"><strong>ভুল ও চিহ্নিত</strong>${retry.map(k=>move(bn(ids.indexOf(k)+(iq?-49:1)),ids.indexOf(k))).join('')}</div>`:''}
  </article>
  <section class="panel mt rv-plan"><h3>আজকের প্রশ্ন তালিকা</h3>
    <p>সবুজে দেখা প্রশ্ন, লালে ভুল বা চিহ্নিত প্রশ্ন। নম্বরে চাপলে প্রশ্ন খুলবে।</p>
    <div class="rv-numbers">${positions}</div>
    ${final?`<p>শেষ দিনের তালিকা প্রথমবার খোলার সময় তৈরি হয়। পরে আরও প্রশ্ন পড়লে তালিকা আবার বাছতে পারেন।</p>${action('শেষ দিনের ৩০টি আবার বাছুন','refinal',null,'small')}`:''}
  </section>`;
}
