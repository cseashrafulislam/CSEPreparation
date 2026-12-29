import {historyIndex,mentions,digest} from './data/bcs52-history.js';
import {BCS52_QUESTIONS as bank} from './data/bcs52.js';
import {escapeHtml as h} from './core.js';
const subjects=['','বাংলা','ইংরেজি','বাংলাদেশ','আন্তর্জাতিক','ভূগোল','বিজ্ঞান','প্রযুক্তি','গণিত','মানসিক দক্ষতা','নৈতিকতা','বিশেষায়িত অংশ'];
const topics={compounds:'সমাস',synBN:'সমার্থক শব্দ',antBN:'বিপরীত শব্দ',phraseBN:'বাগধারা',booksBN:'বাংলা সাহিত্য',lang:'বাংলা ব্যাকরণ',synEN:'Synonyms',antEN:'Antonyms',phraseEN:'Idioms',booksEN:'English literature',verbs:'Verb forms',agreement:'Agreement',grammar:'English grammar',articles:'সংবিধান',yearsBD:'বাংলাদেশের ইতিহাস',sites:'ঐতিহ্য',districts:'প্রশাসনিক ভূগোল',offices:'সদর দপ্তর',tasks:'সংস্থা',countries:'রাজধানী',yearsWorld:'বিশ্ব ইতিহাস ও চুক্তি',sequence:'ধারা',counting:'বিন্যাস ও সমাবেশ',percent:'শতকরা',rectangle:'ক্ষেত্রফল',speed:'গতি',sets:'সেট',algebra:'বীজগণিত',clock:'ঘড়ি',rank:'অবস্থান',direction:'দিক',cycles:'চক্র',codes:'সংকেত'};
const oldTags={'সমার্থক শব্দ':'synBN','বিপরীত শব্দ':'antBN','বাগধারা':'phraseBN',Synonyms:'synEN',Antonyms:'antEN','Idioms and Phrases':'phraseEN','Grammar and Usage':'grammar',Grammar:'grammar',Literature:'booksEN','বাংলাদেশের ইতিহাস':'yearsBD','বিশ্বদেশ ও রাজধানী':'countries','আন্তর্জাতিক সংস্থা':'offices','সাহিত্য':'booksBN','ব্যাকরণ':'lang','সংখ্যা ধারা':'sequence','সময়, কাজ ও গতি':'speed','জ্যামিতি ও পরিমিতি':'rectangle'};
const tagOf=q=>q.tag==='areas'?'districts':q.tag||oldTags[q.subtopic];
const families=new Map(),chapters=new Map(),tagged=new Map(),byText=new Map(),byTag=new Map();
const family=q=>q.family||q.subject+'-'+q.subtopic+'-'+q.bn;
const chapter=q=>q.subject+'-'+q.subtopic;
function push(map,k,value){if(!map.has(k))map.set(k,[]);map.get(k).push(value)}
for(const q of bank){
 push(families,family(q),q);push(chapters,chapter(q),q);
 if(tagOf(q))push(tagged,tagOf(q),q);
}
const entries=[];
for(const exam of Object.keys(historyIndex).map(Number).reverse()){
 historyIndex[exam].items.forEach(([subject,tag,key],i)=>{
   const item={exam,number:i+1,subject,tag,key};
   entries.push(item);
   if(key)push(byText,key,item);
   if(tag)push(byTag,tag,item);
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
const source=n=>n===51?'https://examinerpro.com/bcs-preliminary-question-solution/51st-bcs-preliminary':'https://github.com/SangbitDas/bcs-dataset/blob/d27782829212daacaea461025a00a20b55a080f4/data/processed/json/'+historyIndex[n].slug+'.json';
const link=(n,label)=>`<a class="button small" href="${source(n)}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
const showRef=({exam:n,number:k})=>link(n,examLabel(n)+' · প্রশ্ন '+bn(k));
const references=pairs=>pairs.map(([exam,number])=>({exam,number}));
const cache=new WeakMap();
const matched=q=>{
 if(!cache.has(q))cache.set(q,byText.get(digest(q.prompt))||[]);
 return cache.get(q);
};
export function evidence(q){
 const same=matched(q), terms=mentions[q.family],tag=tagOf(q);
 const [name,items]=same.length?['প্রশ্নের লেখা মেলে • বিকল্প যাচাই করুন',same]:q.refs?['যে প্রশ্নগুলোর ধারণা নিয়ে এই অনুশীলন',references(q.refs)]:terms?['প্রশ্নে ‘'+h(q.term)+'’ নামের উল্লেখ আছে',references(terms)]:['একই অধ্যায়ের উদাহরণ • '+h(topics[tag]),byTag.get(tag)];
 if(!items?.length)return '<p class="side-tip">এই অনুশীলনের জন্য আগের পরীক্ষার নির্দিষ্ট সূত্র মেলেনি।</p>';
 return `<div class="s52-evidence"><strong>${name}</strong><div class="unit-actions">${items.slice(0,4).map(showRef).join('')}</div><small>সংকলনের প্রশ্নক্রম। ${same.length?'শুধু লেখা মিলেছে।':'এটি নতুন অনুশীলন, হুবহু বিগত প্রশ্ন নয়।'}</small></div>`;
}
export const archiveMatches=text=>byText.get(digest(text))||[];
export const linked=q=>Boolean(q.refs||mentions[q.family]||matched(q).length);
const casesOnly=bank.filter(q=>q.refs);
const byMention=new Map();
for(const [family,refs] of Object.entries(mentions)){
 const q=families.get(family)?.[0];
 if(q)for(const [exam,n] of refs)push(byMention,exam+':'+n,q);
}
const candidates=(item)=>{
 const narrow=casesOnly.filter(q=>q.refs?.some(([n,k])=>n===item.exam&&k===item.number));
 if(narrow.length)return narrow;
 const termMatches=byMention.get(item.exam+':'+item.number);
 if(termMatches)return termMatches;
 return tagged.get(item.tag)||[];
};
const repeats=item=>item.key?(byText.get(item.key)||[]).filter(r=>r.exam!==item.exam):[];
const opt=(v,t,chosen)=>`<option value="${v}" ${v==chosen?'selected':''}>${h(t)}</option>`;
export function archive(ui,btn,userQuestions=[]){
 const imported=new Map();
 for(const q of userQuestions){
   if(q?.type!=='MCQ'||typeof q.question!=='string'||!Array.isArray(q.options)||q.options.length!==4)continue;
   const key=digest(q.question);
   if(key&&byText.has(key))imported.set(key,q);
 }
 const supplied=(row)=>{
   const q=imported.get(row.key);
   if(!q)return '';
   return `<details class="s52-viva"><summary>আপনার আর্কাইভের লেখা · ${h(q.examName)}</summary>
   <p>${h(q.question)}</p><ol type="A">${q.options.map(o=>`<li>${h(o)}</li>`).join('')}</ol>
   <details><summary>আপনার ফাইলের উত্তর</summary><strong>${h(q.options[q.answer])}</strong><p>${h(q.explanation)}</p></details></details>`;
 };
 const list=entries.filter(row=>(!ui.exam||row.exam===ui.exam)&&(!ui.area||row.subject===ui.area)&&(!ui.repeats||repeats(row).length));
 const hits=ui.lookup?archiveMatches(ui.lookup):[];
 const ex=historyIndex[ui.exam];
 const chart=[...byTag].map(([tag,rows])=>[tag,rows.filter(e=>(!ui.exam||ui.exam===e.exam)&&(!ui.area||ui.area===e.subject))]).filter(([tag,rows])=>rows.length&&tagged.has(tag)).sort((a,b)=>b[1].length-a[1].length).slice(0,6);
 const max=Math.max(0,Math.ceil(list.length/20)-1);
 ui.page=Math.max(0,Math.min(max,ui.page));
 const pager=`<div class="question-bottom">${btn('← আগের','page','data-index="-1" '+(ui.page===0?'disabled':''),'small')}<span>${bn(ui.page+1)} / ${bn(max+1)}</span>${btn('পরের →','page','data-index="1" '+(ui.page===max?'disabled':''),'small')}</div>`;
 return `<section class="panel mb"><div class="panel-header"><div><h3>কোন বিসিএসে এসেছিল?</h3><p class="panel-subtitle">১০ম–৫১তম • ৪২টি সেটের ৫,৫৫০টি প্রশ্নের সূচি</p></div></div>
 <div class="toolbar"><input id="s52-query" class="input" aria-label="প্রশ্নের সম্পূর্ণ লেখা" placeholder="অপশন ছাড়া পুরো প্রশ্ন লিখুন" value="${h(ui.lookup)}" maxlength="1600">${btn('মিল খুঁজুন','lookup','','primary')}</div>
 ${ui.lookup?hits.length?`<strong>প্রশ্নের ভাষা মেলে</strong><div class="unit-actions">${hits.map(showRef).join('')}</div>${supplied(hits[0])}`:'<p>একই লেখা মেলেনি। বানান, অনুবাদ বা সূত্রের বিন্যাস ভিন্ন হতে পারে।</p>':''}
 <p class="side-tip">৫,৫০৫টি প্রশ্নের লেখায় মিল খোঁজা যায়। বাকি ৪৫টিতে লেখা নেই বা খুব ছোট। বড়-ছোট অক্ষর, ফাঁক ও কিছু যতিচিহ্ন উপেক্ষা করা হয়। ছোট বা অসম্পূর্ণ প্রশ্ন এবং অভিন্ন নির্দেশনার ক্ষেত্রে মূল বিকল্প মিলিয়ে নিন।</p><p><a class="button small soft" href="#previous">নিজের অনুমোদিত প্রশ্ন যোগ করুন ↗</a> ${bn(imported.size)}টি লেখা মিলেছে।</p></section>
 <section class="panel mb"><div class="toolbar">
 <label class="form-field">পরীক্ষা<select id="s52-exam" class="select">${opt(0,'সব পরীক্ষা',ui.exam)}${Object.keys(historyIndex).reverse().map(n=>opt(n,examLabel(+n)+' বিসিএস',ui.exam)).join('')}</select></label>
 <label class="form-field">বিষয়<select id="s52-area" class="select">${subjects.map((x,i)=>opt(i,x||'সব বিষয়',ui.area)).join('')}</select></label>
 ${btn(ui.repeats?'✓ একাধিক সেটে মিল':'একাধিক সেটে মিল','repeats','aria-pressed="'+ui.repeats+'"',ui.repeats?'primary':'soft')}
 ${ex?link(ui.exam,'সেট খুলুন '+h(ex.set)):''}</div>
 ${chart.length?`<h3>প্রশ্নের ভাষা থেকে চিহ্নিত অধ্যায়</h3><div class="s52-grid">${chart.map(([tag,rows])=>`<button class="s52-bar" data-action="bcs52-go" data-id="${tagged.get(tag)[0].id}"><span>${topics[tag]} · ${bn(rows.length)} →</span><i style="width:${100*rows.length/chart[0][1].length}%"></i></button>`).join('')}</div>`:''}
 <p class="side-tip">অধ্যায় অনুমান করা হয়েছে কীওয়ার্ড থেকে। চার্টে নির্বাচিত বিষয় ও পরীক্ষার সর্বোচ্চ ছয়টি মিল আছে। অধ্যায়ে চাপলে নতুন প্রশ্ন খুলবে। এগুলো আগামী পরীক্ষার পূর্বাভাস নয়।</p>
 <div class="panel-header"><h3>${bn(list.length)}টি রেফারেন্স</h3></div>
 ${list.slice(20*ui.page,20*ui.page+20).map(item=>{
 const {exam,number,subject,tag}=item,other=repeats(item),pool=candidates(item),q=pool[(number-1)%pool.length];
 return `<div class="s52-row"><div><strong>${examLabel(exam)} বিসিএস · প্রশ্ন ${bn(number)}</strong><div>${subjects[subject]} ${!item.key?' · শুধু সূচি':''} ${tag?' / '+topics[tag]:''}</div>${supplied(item)}${other.length?'<small>লেখায় মিল — '+other.map(r=>examLabel(r.exam)+' #'+bn(r.number)).join(', ')+'</small>':''}</div><div class="heading-actions">${q?btn('সম্পর্কিত অনুশীলন','go','data-id="'+q.id+'"','small soft'):''}${link(exam,'মূল সেট')}</div></div>`;
 }).join('')||'<p>এই ফিল্টারে কোনো মিল নেই।</p>'}
 ${list.length?pager:''}<p class="side-tip">১০ম–৫০তমের তথ্য SangbitDas / Uttoron সংকলন থেকে, ৫১তমের ক্রম ExaminerPro থেকে। সেটভেদে নম্বর বদলাতে পারে। এগুলো কমিশনের প্রত্যয়িত উত্তর নয়। মূল প্রশ্ন দেখতে লিংকের সেটে সংশ্লিষ্ট নম্বর দেখুন।</p></section>`;
}
