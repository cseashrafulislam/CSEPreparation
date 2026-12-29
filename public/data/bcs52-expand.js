import * as facts from './bcs52-facts.js';
import { worldFacts } from './reference-facts.js';

function hash(s){
  let h=2166136261;
  for(const ch of s)h=Math.imul(h^ch.codePointAt(0),16777619);
  return h>>>0;
}
const fmt=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
const key=s=>s.normalize('NFC').toLowerCase().replace(/\s+/g,' ').trim();
const join=([a,b])=>a+' — '+b;
const pair=(a,b)=>a+' / '+b;
const catalogue=[
 ['bangla','booksBN','বাংলা সাহিত্য • গ্রন্থ ও লেখক','গ্রন্থ বা রচনা','লেখক',8],
 ['bangla','compounds','ব্যাকরণ • সমাস','সমাসবদ্ধ পদ','সমাসের ধরন',8],
 ['english','booksEN','English literature • Authors','Work','Author',8],
 ['bangladesh','yearsBD','বাংলাদেশের ইতিহাস • কালক্রম','ঘটনা','খ্রিষ্টাব্দ',10],
 ['bangladesh','articles','সংবিধান • অনুচ্ছেদ','সাংবিধানিক বিষয়','অনুচ্ছেদ',8],
 ['bangladesh','sites','ঐতিহ্য ও স্থাপনা','স্থান বা স্থাপনা','জেলা',7],
 ['bangladesh','districts','প্রশাসনিক ভূগোল','জেলা','বিভাগ',6],
 ['bangladesh','areas','স্থান পরিচিতি','এলাকা','জেলা',2],
 ['international','yearsWorld','বিশ্ব ইতিহাস ও চুক্তি','ঘটনা','খ্রিষ্টাব্দ',10],
 ['international','offices','আন্তর্জাতিক সংস্থা • সদর দপ্তর','সংস্থা','সদর দপ্তরের শহর',8],
 ['international','tasks','আন্তর্জাতিক সংস্থা • দায়িত্ব','সংস্থা','কাজের ক্ষেত্র',7],
 ['international','countries','রাজধানী ও অঞ্চল','দেশ','রাজধানী',7],
];
// A family tests the same fact through forward/reverse recall, matching,
// inversion and ordering. Each comparison has four distinct right-hand values.
function relations(emit,subject,name,topic,left,right,cap){
 const rows=name==='countries'?worldFacts.map(([x,y])=>[x,y]):facts[name];
 const en=subject==='english', title=left+' → '+right;
 const years=name.startsWith('years');
 const say=(bn,eng)=>en?eng:bn;
 const small=right==='খ্রিষ্টাব্দ'?'সাল':right;
 const ordered=years;
 for(let i=0;i<rows.length;i++){
   const current=rows[i], [x,y]=current;
   const seed=hash(name+i), set=[current], used=new Set([y]);
   for(let j=0;j<rows.length&&set.length<4;j++){
     const next=rows[(seed+j)%rows.length];
     if(!used.has(next[1])){used.add(next[1]);set.push(next)}
   }
   if(set.length!==4)throw new Error(name);
   const family=name+'-'+i;
   const mix=items=>[...items].sort((r,t)=>hash(r+seed)-hash(t+seed)).join(' • ');
   const [a,b,c,d]=set.map(r=>r[0]), [u,v,w,z]=set.map(r=>r[1]);
   const all=set.map(join).join('। ')+'।';
   const direct=title+' | '+join(current);
   const ask = {
    booksBN:'‘'+x+'’ কার রচনা?', compounds:'‘'+x+'’ কোন ধরনের সমাস?',
    yearsBD:x+' কোন খ্রিষ্টাব্দের ঘটনা?', yearsWorld:x+' কোন খ্রিষ্টাব্দের ঘটনা?',
    areas:'জাতীয় তথ্য বাতায়নের তালিকায় ‘'+x+'’ কোন জেলার অন্তর্ভুক্ত?',
    districts:x+' জেলা কোন বিভাগে অবস্থিত?', sites:x+' কোন জেলায় অবস্থিত?',
    articles:'বাংলাদেশের সংবিধানে ‘'+x+'’ প্রসঙ্গটি কোন অনুচ্ছেদে আছে?',
    countries:x+' এর রাজধানী কোনটি?', tasks:x+' সংস্থার কাজের ক্ষেত্র কোনটি?',
    offices:x+' এর সদর দপ্তর কোন শহরে?'
   }[name];
   const send=(n,p,o,ex=all)=>{
    if(n>=cap)return;
    if(years)n=[0,1,8,9,2,3,4,5,6,7][n];
    emit(subject,topic,family,n,p,o,ex,name,x,y);
   };
   send(0,say(ask,`Who wrote “${x}”?`),[u,v,w,z],direct);
   send(1,say(`${title}। ‘${y}’-এর সঙ্গে কোনটি মেলে? তালিকা — ${[c,b,d,a].slice(seed%4).concat([c,b,d,a].slice(0,seed%4)).join(" • ")}`,`Which listed work is by ${y}? Choose from ${[c,b,d,a].slice(seed%4).concat([c,b,d,a].slice(0,seed%4)).join(" • ")}.`),[a,b,c,d],direct);
   const choices=[join(current),join([b,w]),join([c,z]),join([d,v])];
   const fifth=rows.find(e=>!used.has(e[1]))?.[1]||w;
   send(2,say(`${title}। ${mix([a,b,c,d])} থেকে একমাত্র সঠিক জোড়া বাছুন।`,`Find the correct attribution among the works ${mix([a,b,c,d])}.`),choices);
   send(3,say(`${title}। ${mix([a,b,c,d])} নিয়ে তৈরি তালিকায় কোন জোড়াটি সংশোধন করতে হবে?`,`Which attribution needs correction in a catalogue containing ${mix([a,b,c,d])}?`),[join([a,fifth]),...set.slice(1).map(join)]);
   send(4,say(`ক্রম ধরে ${small} মেলান — ‘${x}’ এবং ‘${b}’।`,`Select the authors of “${x}” and “${b}”, in that order.`),[pair(u,v),pair(v,u),pair(u,w),pair(z,v)]);
   send(5,say(`${title}। প্রথমে ‘${w}’, পরে ‘${u}’ — কোন ক্রমটি ঠিক?`,`Identify works by ${w} and ${u}, respectively.`),[pair(c,a),pair(a,c),pair(b,a),pair(c,d)]);
   const list=[d,b,a].join(' • '), seq=(...l)=>l.join(' → ');
   send(6,say(`${title}। ‘${list}’ ক্রমে ডান পাশের মানগুলো সাজান।`,`Match the authors in this order — ${list}.`),[seq(z,v,u),seq(z,u,v),seq(u,v,z),seq(v,z,u)]);
   send(7,say(`${title}। ১) ${join([a,seed%2?u:v])}  ২) ${join([c,seed%3?w:z])}। কোন বক্তব্য সঠিক?`,`Check 1) ${join([a,seed%2?u:v])}  2) ${join([c,seed%3?w:z])}. Which attribution is correct?`),
     [0,1,2,3].map(i=>say(['কোনোটিই নয়','শুধু ১','শুধু ২','দুটিই'][i^((seed%2?1:0)+(seed%3?2:0))],['Neither','Only 1','Only 2','Both'][i^((seed%2?1:0)+(seed%3?2:0))])));
   if(ordered){
    const sorted=[...set].sort((a,b)=>a[1].localeCompare(b[1]));
    const [p,q,r,t]=sorted.map(e=>e[0]);
    send(8,`নিচের ঘটনাগুলোর মধ্যে কোনটি সবার আগে? ${[c,a,b,d].join(' • ')}`,[p,q,r,t],sorted.map(join).join('। '));
    send(9,`পুরোনো থেকে নতুন ক্রম কোনটি? ১. ${a} ২. ${d} ৩. ${c} ৪. ${b}`,
     [[p,q,r,t],[q,p,r,t],[t,r,q,p],[p,r,q,t]].map(row=>row.map(s=>fmt([a,d,c,b].indexOf(s)+1)).join(' → ')),sorted.map(join).join('। '));
   }
 }
}

function grammar(emit){
 const verbs='write wrote written writing|choose chose chosen choosing|take took taken taking|give gave given giving|drive drove driven driving|speak spoke spoken speaking|break broke broken breaking|eat ate eaten eating|see saw seen seeing|begin began begun beginning|sing sang sung singing|drink drank drunk drinking|swim swam swum swimming|go went gone going|draw drew drawn drawing|throw threw thrown throwing|know knew known knowing|grow grew grown growing|fly flew flown flying|rise rose risen rising|fall fell fallen falling|forget forgot forgotten forgetting|wear wore worn wearing|tear tore torn tearing|hide hid hidden hiding|freeze froze frozen freezing|shake shook shaken shaking|steal stole stolen stealing|ride rode ridden riding|ring rang rung ringing|show showed shown showing|wake woke woken waking|blow blew blown blowing|forgive forgave forgiven forgiving|do did done doing|become became become becoming|run ran run running'.split('|');
 for(const [i,row] of verbs.entries()){
   const [v,past,part,ing]=row.split(' '),forms=[v,past,part,ing];
   if(new Set(forms).size!==4)continue;
   ['base form','past simple','past participle','-ing form'].forEach((f,j)=>emit('english','Grammar • Verb forms','verbs-'+i,j,`For the verb “${v}”, which form belongs in the ${f} column?`,[forms[j],...forms.filter(x=>x!==forms[j])],`Base → past → participle → -ing: ${forms.join(' → ')}।`,'verbs',v));
 }
 const nouns='documents reports essays proposals contracts letters maps notices books forms tickets invoices scripts notes records applications files folders schedules certificates diagrams articles receipts drawings plans answers photographs samples requests tables'.split(' ');
 for(const [i,n] of nouns.entries()){
   const family='agreement-'+i,tip='Each, neither ও the number একবচন। A number of এবং both বহুবচন। মূল কর্তা দেখে verb বাছুন।';
   [`Each of the ${n} ___ ready now.`,`Neither of the two ${n} ___ available yesterday. (Formal agreement)`,`A number of ${n} ___ missing today.`,`The number of ${n} ___ increased since May.`,`Both ${n} ___ checked yesterday.`,`Every one of the ${n} ___ been reviewed so far.`].forEach((p,j)=>{
    const options=[['is','are','be','being'],['was','were','be','being'],['are','is','be','being'],['has','have','having','to have'],['were','was','is','being'],['has','have','having','to have']][j];
    emit('english','Grammar • Agreement',family,j,p,options,tip+' '+p.replace('___',options[0]),'agreement',n);
   });
 }
}
function numerical(emit){
 const emitSeries=(subject,label,kind,n,variants)=>{
   for(const [j,[p,answer,why,delta=1]] of variants.entries()){
     const offsets=[[1,-1,-2],[-1,2,1],[1,2,3],[-3,-2,-1]][hash(kind+n+'-'+j)%4];
     const wrong=[...new Set([...offsets,1,-1,2,-2,3])].map(k=>answer+k*delta).filter(x=>x>0&&x!==answer);
     emit(subject,label,kind+'-'+n,j,p,[answer,...wrong.slice(0,3)].map(fmt),why,kind);
   }
 };
 for(let i=0;i<100;i++){
  const a=i+3,b=2+i%9,c=3+i%6,d=2+i%5, s=a+b,prod=a*b, n=5+i%12,area=a*(a+d),k=a+d;
  const add=(label,kind,...rows)=>emitSeries('math',label,kind,i,rows);
  add('বীজগণিত • সমীকরণ','algebra',
   [`${b}x + ${c} = ${prod+c} হলে x কত?`,a,`x = (${prod+c} − ${c}) ÷ ${b} = ${a}`],
   [`x = ${a} যদি ${b}x + k = ${prod+c} সমীকরণের মূল হয়, k কত?`,c,`k = ${prod+c} − ${b} × ${a} = ${c}`],
   [`x + y = ${s} এবং xy = ${prod} হলে x² + y² কত?`,s*s-2*prod,`(x+y)² − 2xy = ${s}² − 2×${prod} = ${a*a+b*b}`,2]);
  add('জ্যামিতি • আয়তক্ষেত্র','rectangle',
   [`আয়তক্ষেত্রের দৈর্ঘ্য ${k} ও প্রস্থ ${a} মিটার। ক্ষেত্রফল কত বর্গমিটার?`,area,`দৈর্ঘ্য × প্রস্থ = ${k} × ${a} = ${area}`,a],
   [`আয়তক্ষেত্রের পরিসীমা ${2*(a+k)} মিটার ও দৈর্ঘ্য ${k} মিটার। প্রস্থ কত মিটার?`,a,`অর্ধপরিসীমা − দৈর্ঘ্য = ${a+k} − ${k} = ${a}`],
   [`${area} বর্গমিটারের একটি আয়তক্ষেত্রের প্রস্থ ${a} মিটার। চারদিকে একবার বেড়া দিতে কত মিটার লাগবে?`,2*(a+k),`দৈর্ঘ্য = ${area}/${a} = ${k}। পরিসীমা = 2 × (${k} + ${a})।`,2]);
  const term=a+(n-1)*b,sum=n*(term+a)/2;
  add('সমান্তর ধারা','sequence',
   [`${a}, ${a+b}, ${a+2*b}, … সমান্তর ধারার ${n} নম্বর পদ কত?`,term,`a + (n−1)d = ${a} + ${n-1} × ${b} = ${term}`,b],
   [`প্রথম পদ ${a}, সাধারণ অন্তর ${b}। ${term} কত নম্বর পদ?`,n,`(${term} − ${a})/${b} + 1 = ${n}`],
   [`সমান্তর ধারার প্রথম পদ ${a} ও ${n} নম্বর পদ ${term}। প্রথম ${n} পদের যোগফল কত?`,sum,`n(a+l)/2 = ${n} × ${term+a}/2 = ${sum}`,n]);
  add('সেট • দুই দলের হিসাব','sets',
   [`${a+b} জন বাংলা ও ${c+b} জন ইংরেজি পড়ে। উভয়টি পড়ে ${b} জন। অন্তত একটি পড়ে কতজন?`,a+b+c,`দুই দলের যোগফল থেকে ছেদ বাদ দিন। ${a+b} + ${c+b} − ${b} = ${a+b+c}।`,b],
   [`${a+b+c} জনের সবাই অন্তত একটি ক্লাবে। নাটকে ${a+b}, গানে ${c+b} জন। দুই ক্লাবেই কতজন?`,b,`ছেদ = ${a+b} + ${c+b} − ${a+b+c} = ${b}।`],
   [`মোট ${a+b+c+d} জন। ক্রিকেটে ${a+b}, ফুটবলে ${c+b}, উভয় খেলায় ${b} জন। কোনোটিতেই নেই কতজন?`,d,`মোট − (ক্রিকেট + ফুটবল − উভয়) = ${d}।`]);
  add('বিন্যাস ও সমাবেশ','counting',
   [`${a} জনের দল থেকে সভাপতি ও সম্পাদক পদে দুজন বাছার উপায় কয়টি?`,a*(a-1),`পদ দুটি আলাদা। ${a} × ${a-1}।`,a],
   [`${a} জন প্রত্যেকে অন্য সবার সঙ্গে একবার করে করমর্দন করলে সংখ্যা কত?`,a*(a-1)/2,`প্রতিটি জোড়া একবার। ${a} × ${a-1} ÷ 2।`,a-1],
   [`${a}টি ভিন্ন বই থেকে তিনটি নিয়ে ক্রমানুসারে সাজাবেন। মোট বিন্যাস কত?`,a*(a-1)*(a-2),`প্রথমে ${a}, তারপর ${a-1}, শেষে ${a-2}টি পছন্দ। গুণ করুন।`,a]);
  const price=100*a,rate=5*d,net=(100-rate)*a;
  add('শতকরা • মূল্য পরিবর্তন','percent',
   [`${price} টাকায় ${rate}% ছাড় দিলে কত টাকা দিতে হবে?`,net,`দিতে হবে মূল্যের ${100-rate}% অর্থাৎ ${net}।`,a*5],
   [`${rate}% ছাড়ের পরে মূল্য ${net} টাকা। আগের মূল্য কত টাকা?`,price,`${net} × 100 / ${100-rate} = ${price}।`,50],
   [`একটি পণ্যের দাম ${price} টাকা থেকে ${net} টাকা হলো। কত শতাংশ কমেছে?`,rate,`হ্রাস ÷ আগের মূল্য × 100 = ${price-net}/${price} × 100 = ${rate}।`,5]);
  const dist=a*(b+12);
  add('গতি ও দূরত্ব','speed',
   [`একটি সাইকেল প্রতি ঘণ্টায় ${b+12} কিমি যায়। একই গতিতে ${a} ঘণ্টায় কত কিমি যাবে?`,dist,`দূরত্ব = বেগ × সময় = ${dist} কিমি।`,b+12],
   [`ট্রেনটি ${dist*4} কিমি যেতে ${a} ঘণ্টা নেয়। গড় গতি কত কিমি/ঘণ্টা?`,(b+12)*4,`দূরত্ব ÷ সময় = ${dist*4}/${a}।`,4]);
  emitSeries('iq','মানসিক দক্ষতা • ক্রম ও অবস্থান','rank',i,[
   [`এক সারিতে রিমা সামনে থেকে ${a} এবং পেছন থেকে ${b} নম্বরে। মোট কতজন?`,s-1,`একই ব্যক্তিকে দুবার গুনবেন না। ${a} + ${b} − 1।`],
   [`${s-1} জনের সারিতে সামনে থেকে ${a} নম্বরের মানুষটি পেছন থেকে কত নম্বরে?`,b,`মোট − সামনের অবস্থান + 1 = ${b}।`]]);
  emitSeries('iq','মানসিক দক্ষতা • ঘড়ি ও সময়','clock',i,[
   [`দুপুর ১২টার ${a} মিনিট পর মিনিটের কাঁটা শুরু থেকে মোট কত ডিগ্রি ঘুরবে?`,a*6,`প্রতি মিনিটে 360/60 = 6 ডিগ্রি। মোট ${a} × 6।`,6],
   [`ঘণ্টার কাঁটা ${a} ডিগ্রি ঘুরতে কত মিনিট লাগে?`,2*a,`ঘণ্টার কাঁটা প্রতি মিনিটে অর্ধ ডিগ্রি ঘোরে। ${a} × 2 মিনিট।`,2]]);
  emitSeries('iq','মানসিক দক্ষতা • চক্র','cycles',i,[
   [`সাতটি রঙ ক্রমে ঘুরে আসে। প্রথম রঙ ১ নম্বরে। ${a} নম্বর স্থানে কত নম্বর রঙ?`,1+(a-1)%7,`(${a} − 1) কে 7 দিয়ে ভাগের অবশিষ্টের সঙ্গে 1 যোগ করুন।`],
   [`জানুয়ারি থেকে ঠিক ${a} মাস পরে বছরের কত নম্বর মাস হবে?`,1+a%12,`প্রতি 12 মাসে চক্র ফেরে। 1 + (${a} mod 12)।`]]);
  emitSeries('iq','মানসিক দক্ষতা • সংকেত','codes',i,[
   [`সংকেতে ${a} → ${2*a+b}, ${a+1} → ${2*a+2+b}। একই রৈখিক নিয়মে ${a+4} → কত?`,2*a+8+b,`প্রতি 1 বৃদ্ধিতে ফল 2 বাড়ে। সূত্র 2x + ${b}।`,2],
   [`একটি যন্ত্র ইনপুটের তিনগুণ থেকে ${b} বাদ দেয়। ফল ${3*a-b} হলে ইনপুট কত?`,a,`বিপরীত পথে (${3*a-b} + ${b}) ÷ 3।`]]);
  emitSeries('iq','মানসিক দক্ষতা • দিক','direction',i,[
   [`কেউ উত্তরে ${3*a} মিটার ও পূর্বে ${4*a} মিটার গেল। শুরু থেকে সরল দূরত্ব কত মিটার?`,5*a,`লম্ব দুই পথের অনুপাত 3 : 4। অতিভুজ 5 × ${a}।`,a],
   [`পূর্বে ${a+b} ধাপ, পশ্চিমে ${b} ধাপ এবং উত্তরে ${c} ধাপ গেলে পূর্বদিকে নিট সরণ কত ধাপ?`,a,`উত্তরের পদক্ষেপ পূর্বের সরণ বদলায় না। ${a+b} − ${b}।`]]);
 }
}

export function expand(base){
 const seen=new Set(base.map(q=>key(q.prompt))), out=[...base], bins=new Map();
 function emit(subject,subtopic,family,n,prompt,o,bn,tag,term='',value=''){
   const id='s52-'+family+'-'+n;
   if(seen.has(key(prompt)))return;
   seen.add(key(prompt));
   const options=o.slice(), correct=options[0];
   if(tag==='cycles'){
     const max=n===0?7:12;
     const answer=Number(correct.replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d)));
     options.splice(1,3,...[1,max-1,3].map(step=>fmt((answer-1+step)%max+1)));
   }
   let seed=hash(id+'|'+prompt);
   for(let i=3;i>0;i--){seed=(Math.imul(1664525,seed)+1013904223)>>>0;const j=Math.floor(seed/4294967296*(i+1));[options[i],options[j]]=[options[j],options[i]]}
   if(!bins.has(subject))bins.set(subject,new Map());
   const groups=bins.get(subject);
   if(!groups.has(family))groups.set(family,[]);
   groups.get(family).push({priority:n,id,subject,subtopic,prompt,options,answer:options.indexOf(correct),bn,explain:bn,origin:'series',sourceKind:'সম্পর্কিত অনুশীলন',family,tag,term,value});
 }
 for(const spec of catalogue)relations(emit,...spec);
 grammar(emit);
 numerical(emit);
 for(const [subject,groups] of bins){
   for(const group of groups.values())group.sort((a,b)=>a.priority-b.priority);
   const pool=[...groups.values()].sort((a,b)=>hash('order'+a[0].family+'!')-hash('order'+b[0].family+'!'));
   let remaining=(subject==='iq'?1000:3000)-base.filter(q=>q.subject===subject).length;
   for(let n=0;n<10&&remaining;n++)for(const g of pool)if(remaining&&g[n]){out.push(g[n]);remaining--}
   if(remaining)throw new Error('Insufficient '+subject+' '+remaining);
 }
 return out;
}
