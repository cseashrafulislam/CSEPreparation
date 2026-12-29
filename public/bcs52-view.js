import { revisionPanel, revisionAction, makeRevision } from './bcs52-revision.js';
import {archive,related,evidence,linked} from './bcs52-archive.js';
import {goalPanel} from './bcs52-goal.js';
import { escapeHtml as h } from './core.js';
import { BCS52_SOURCE, BCS52_EXAM, BCS52_SUBJECTS, BCS52_QUESTIONS, BCS52_BY_ID } from './data/bcs52.js';
import { createBcs52Mock, bcs52SecondsLeft, scoreBcs52, normalizeBcs52, practiceStats } from './bcs52-core.js';

const subjectLabel = id => BCS52_SUBJECTS.find(s=>s.id===id)?.label || '';
const pct = (n,d) => d ? Math.round(n*100/d) : 0;
const count = n => n.toLocaleString('en-US');
const time = s => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
const btn = (label,action,extra='',className='') => `<button type="button" class="button ${className}" data-action="bcs52-${action}" ${extra}>${label}</button>`;
const stat = (label,value,detail) => `<article class="stat"><div class="stat-head">${label}</div><div class="stat-value">${value}</div><div class="stat-foot">${detail}</div></article>`;

export function createBcs52View({ getState, save, rerender, notify }) {
  const initial = { tab:'overview', subject:'bangla', subtopic:'all', mode:'all', index:0, review:null, exam:0, area:0, repeats:false, page:0, lookup:"", back:[], goal:[130,82,40] };
  const ui={...initial};
  const groups=new Map(BCS52_SUBJECTS.map(({id})=>[id,BCS52_QUESTIONS.filter(q=>q.subject===id)]));
  const ordinal=new Map([...groups.values()].flatMap(list=>list.map((q,i)=>[q.id,i+1])));
  let owner = null, data = null;
  const state = () => {
    const next = getState();
    if (owner !== next || data !== next.bcs52) { owner=next; data=normalizeBcs52(next.bcs52); next.bcs52=data;
      Object.assign(ui,initial,data.last,{back:[]});
      const target=data.last.card||data.positions[ui.subject];
      if(target)ui.index=Math.max(0,selectedPool().findIndex(q=>q.id===target));
    }
    return data;
  };
  function update(){
    const s=state();
    const {tab,subject,mode,subtopic,read,exam,area,page,repeats,lookup,category}=ui;
    let card=s.last.card;
    if(tab==='practice'){
      const pool=selectedPool();
      ui.index=Math.max(0,Math.min(ui.index,pool.length-1));
      card=pool[ui.index]?.id;
      if(card&&mode==='all'&&subtopic==='all'&&!ui.back.length)s.positions[subject]=card;
    }
    s.last={tab,subject,mode,subtopic,card,read,exam,area,page,repeats,lookup,category};
    save();rerender();
  }
  function resume(subject){
    const saved=state().positions[subject];
    Object.assign(ui,{tab:'practice',subject,subtopic:'all',mode:'all',index:(ordinal.get(saved)||1)-1,back:[]});
    update();
  }
  function jump(raw){
    const digits=String(raw).trim().replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d));
    const total=groups.get(ui.subject).length;
    if(!/^\d+$/.test(digits)||Number(digits)<1||Number(digits)>total){
      notify('১ থেকে '+total.toLocaleString('bn-BD')+' পর্যন্ত একটি পূর্ণ প্রশ্ন নম্বর দিন।');return;
    }
    Object.assign(ui,{mode:'all',subtopic:'all',back:[],index:Number(digits)-1});
    update();
  }
  const selectedPool = () => { const s=state(),bookmarks=new Set(s.bookmarks); return BCS52_QUESTIONS.filter(q => q.subject===ui.subject && (ui.subtopic==='all'||q.subtopic===ui.subtopic) && (
    ui.mode==='all' || (ui.mode==='linked'&&linked(q)) || (ui.mode==='unseen'&&!Object.hasOwn(s.practice,q.id)) ||
    (ui.mode==='wrong'&&Object.hasOwn(s.practice,q.id)&&s.practice[q.id]!==q.answer) ||
    (ui.mode==='bookmarks'&&bookmarks.has(q.id)) || (ui.mode==='authored'&&q.sourceKind==='Original concept/scenario') ||
    (ui.mode==='supplemental'&&q.origin==='supplemental')
  )); };
  const labels = { overview:'প্রস্তুতি', practice:'MCQ অনুশীলন', revision:'শেষ ৫ / ১০ দিন', archive:'বিগত প্রশ্নোত্তর', mock:'১৫০ নম্বরের মডেল টেস্ট',goal:'২৫০+ লক্ষ্য ও ভাইভা' };
  function overview() {
    const s=state(), rows=practiceStats(s), total=rows.reduce((a,x)=>a+x.attempted,0), correct=rows.reduce((a,x)=>a+x.correct,0);
    const written=BCS52_QUESTIONS.filter(q=>q.subject!=='iq').length;

    return `<div class="stats-grid compact-stats">${stat('পাঁচ বিষয়ের MCQ',count(written),'আলাদা ১,০০০ বুদ্ধিমত্তা অনুশীলন')}${stat('IQ সহ অনুশীলিত',count(total),`${count(BCS52_QUESTIONS.length-total)} বাকি`)}${stat('অনুশীলনের নির্ভুলতা',total?`${pct(correct,total)}%`:'—',`${correct}/${total} সঠিক`)}${stat('মডেল টেস্ট',s.attempts.length, 'স্বতন্ত্র পরীক্ষার ইতিহাস')}</div>
      <div class="s52-start mb"><div><h3>শেষ ৫ বা ১০ দিনের রিভিশন</h3><span>প্রতিদিন ৫০টি বাছাই করা প্রশ্ন। শেষ দিন ভুল ও চিহ্নিত প্রশ্নসহ ৩০টি আবার পড়ুন।</span></div><div class="heading-actions">${btn(s.revision?'চালিয়ে যান · দিন '+(s.revision.day+1).toLocaleString('bn-BD'):'রিভিশন শুরু →','tab','data-id="revision"','primary')}</div></div>
      <div class="s52-start mb"><div><h3>বিগত প্রশ্ন থেকে অনুশীলন</h3><span>১০ম–৫১তমের নির্বাচিত প্রশ্নোত্তর একই পাতায় পড়ুন। নিজের অগ্রগতি রাখতে বিষয় বেছে নিন।</span></div><div class="heading-actions">${btn('প্রশ্নোত্তর পড়ুন','tab','data-id="archive"','soft')}${btn('অনুশীলন শুরু →','subject','data-id="bangla"','primary')}</div></div>
      <section class="panel mb"><div class="panel-header"><div><h3>সরকারি পরীক্ষার কাঠামো</h3><p class="panel-subtitle">২৯ ডিসেম্বর ২০২৬-এর বিজ্ঞপ্তি অনুযায়ী</p></div><a class="button small" href="${BCS52_SOURCE}" target="_blank" rel="noopener noreferrer">বিজ্ঞপ্তি PDF ↗</a></div>
      <div class="topic-chip"><span>পাঁচটি বিষয়ের MCQ</span><strong>১৫০ নম্বর · ৯০ মিনিট</strong></div><div class="topic-chip"><span>ভুল উত্তরে</span><strong>−০.৫০ নম্বর</strong></div><div class="topic-chip"><span>মৌখিক / বুদ্ধিমত্তা</span><strong>১০০ / ৫০ নম্বর</strong></div><p class="side-tip">সম্ভাব্য MCQ: মার্চ ২০২৭, তারিখ চূড়ান্ত নয়। নিচের অধ্যায়গুলো সাধারণ বিসিএসের ভিত্তিতে প্রস্তুতির নির্দেশনা; বিশেষ বিসিএসের চূড়ান্ত বিস্তারিত সিলেবাসের সঙ্গে মিলিয়ে নিন।</p></section>
      <section class="panel mb"><h3>বিষয়ভিত্তিক অগ্রগতি</h3><p class="side-tip">প্রতি বিষয়ে ৩,০০০টি অনুশীলন। একই তথ্য ও সূত্রের ভিন্ন প্রয়োগ আছে। আর্কাইভের প্রশ্নসংখ্যা আলাদা। একই প্রশ্ন পুনরায় অনুশীলন করলে নতুন প্রশ্ন হিসেবে গণনা হয় না।</p><div class="unit-grid">${rows.map(r=>`<article class="unit-card ${s.completed.includes(r.id)?'done':''}"><div class="unit-header"><span class="badge">${r.marks?`${r.marks} নম্বর`:'আলাদা IQ practice'}</span><span class="subtle">${count(r.attempted)}/${count(r.total)} · ${r.attempted?pct(r.correct,r.attempted)+'% accuracy':'—'}</span></div><h3>${h(r.label)}</h3><div class="progress-track"><div class="progress-fill" style="width:${pct(r.attempted,r.total)}%"></div></div><div class="unit-detail"><ul>${r.topics.map(t=>`<li>${h(t)}</li>`).join('')}</ul><p class="side-tip">বাকি ${count(r.total-r.attempted)}টি · ভুল ${count(r.attempted-r.correct)}টি</p></div><div class="unit-actions">${btn(s.positions[r.id]?'চালিয়ে যান · '+ordinal.get(s.positions[r.id]).toLocaleString('bn-BD'):'MCQ শুরু →','subject',`data-id="${r.id}"`,'small primary')}${btn(s.completed.includes(r.id)?'✓ Checklist complete':'✓ Mark studied','complete',`data-id="${r.id}"`,'small soft')}</div></article>`).join('')}</div></section>
      <section class="panel"><h3>৬০ দিনের রোডম্যাপ</h3><p class="side-tip">প্রতিদিন পাঁচ বিষয় থেকে ৫০টি করে নিলে ৬০ দিনে ১৫,০০০টি অনুশীলন হয়। সময় কম হলে আগে ভুলগুলো ব্যাখ্যাসহ আবার করুন।</p><div class="topic-chip"><span>দিন ১–৩০</span><strong>প্রতিদিন ৫ বিষয়ের ভিত্তি + অনুশীলন</strong></div><div class="topic-chip"><span>দিন ৩১–৪৫</span><strong>অধ্যায়ভিত্তিক দুর্বলতা + IQ</strong></div><div class="topic-chip"><span>দিন ৪৬–৬০</span><strong>৯০ মিনিটের মক + ভুলের রিভিশন</strong></div><p class="side-tip">সাম্প্রতিক জাতীয় ও আন্তর্জাতিক ঘটনাবলি সরকারি/নির্ভরযোগ্য হালনাগাদ উৎস থেকে পড়ুন; এই offline bank-এ live current affairs দাবি করা হচ্ছে না।</p></section>`;
  }
  function practice() {
    const s=state(), pool=selectedPool(); ui.index=Math.min(Math.max(0,ui.index),Math.max(0,pool.length-1));
    const q=pool[ui.index]; const selected=q?s.practice[q.id]:undefined; const answered=selected!==undefined;
    const total=groups.get(ui.subject).length;
    const pos=ordinal.get(q?.id);
    const controls=`<div class="toolbar"><label class="form-field"><span class="subtle">বিষয়</span><select id="bcs52-subject" class="select">${BCS52_SUBJECTS.map(x=>`<option value="${x.id}" ${ui.subject===x.id?'selected':''}>${h(x.label)}</option>`).join('')}</select></label><label class="form-field"><span class="subtle">অধ্যায়</span><select id="bcs52-subtopic" class="select"><option value="all">সব অধ্যায়</option>${[...new Set(BCS52_QUESTIONS.filter(q=>q.subject===ui.subject).map(q=>q.subtopic))].map(x=>`<option value="${h(x)}" ${ui.subtopic===x?'selected':''}>${h(x)}</option>`).join('')}</select></label><label class="form-field"><span class="subtle">ফিল্টার</span><select id="bcs52-mode" class="select">${[['all','সব প্রশ্ন'],['linked','উৎসের ধারণা বা শব্দে মিল'],['unseen','নতুন প্রশ্ন'],['wrong','ভুল উত্তর'],['bookmarks','বুকমার্ক'],['authored','মূল concept প্রশ্ন'],['supplemental','প্রাথমিক সংযোজন']].map(([id,label])=>`<option value="${id}" ${ui.mode===id?'selected':''}>${label}</option>`).join('')}</select></label></div>
      <div class="s52-jump"><strong>${pos?'প্রশ্ন '+pos.toLocaleString('bn-BD')+' / '+total.toLocaleString('bn-BD'):'কোনো প্রশ্ন নেই'}</strong>
      <div class="s52-position"><label for="s52-jump">প্রশ্ন নম্বর</label><input id="s52-jump" type="text" inputmode="numeric" autocomplete="off" maxlength="6" placeholder="যেমন ৫০০" aria-label="বিষয়ের প্রশ্ন নম্বর">
      ${btn('যান','jump','','small primary')}</div>
      ${btn(ui.read?'MCQ সমাধান করুন':'উত্তরসহ পড়ুন','read','aria-pressed="'+ui.read+'"','small soft')}
      ${ui.subtopic!=='all'||ui.mode!=='all'?'<small>নম্বর দিলে পুরো বিষয়ের সেই প্রশ্ন খুলবে।</small>':''}</div>`;
    if(!q) return `${controls}<div class="empty"><strong>এই ফিল্টারে প্রশ্ন নেই</strong><p>অন্য বিষয় বা ফিল্টার নির্বাচন করুন।</p></div>`;
    const rel=related(q);
    const more=answered||ui.read?`<section class="panel mt"><h3>${rel.label}</h3>${rel.items.map(x=>`<div class="s52-row"><div>${h(x.prompt)}</div><details class="s52-inline"><summary>উত্তর ও ব্যাখ্যা</summary><strong>${h(x.options[x.answer])}</strong><p>${h(x.bn)}</p></details></div>`).join('')}</section>`:'';
    const options=q.options.map((x,i)=>`<button type="button" class="option ${answered||ui.read?(i===q.answer?'correct':i===selected?'wrong':''):''}" data-action="bcs52-answer" data-id="${h(q.id)}" data-index="${i}" ${answered||ui.read?'disabled':''}><span class="letter">${'ABCD'[i]}</span><span>${h(x)}</span></button>`).join('');
    // Feedback remains on screen, even if an answer changes filter membership.
    return `${ui.back.length?btn('← আগের তালিকায় ফিরুন','back','','small mb'):''}${controls}<article class="question-card"><div class="question-top"><span class="badge">${h(subjectLabel(q.subject))} · ${h(q.subtopic||'')}</span>${btn(s.bookmarks.includes(q.id)?'★ বুকমার্ক করা':'☆ বুকমার্ক','bookmark',`data-id="${h(q.id)}"`,'small soft')}</div><p class="caption">${q.origin==='existing'?'বিদ্যমান প্রশ্নব্যাংক':q.origin==='case'?'বিগত ধারণার নতুন প্রয়োগ':q.origin==='series'?'একই ধারণার ভিন্ন প্রয়োগ':'নিজস্ব অনুশীলন'}</p><h2>${h(q.prompt)}</h2><div class="options">${options}</div>${answered||ui.read?`<div class="explanation ${!answered||selected===q.answer?'':'wrong'}"><strong>${answered&&selected!==q.answer?'ভুল হয়েছে। ':''}সঠিক উত্তর · ${h(q.options[q.answer])}</strong><p>${h(q.bn)}</p>${evidence(q)}${q.explain!==q.bn?`<p>${h(q.explain)}</p>`:''}</div>`:''}<div class="question-bottom"><span class="counter">${ui.index+1}/${pool.length}</span><div class="heading-actions">${btn('← আগের','prev',ui.index===0?'disabled':'')}${answered&&!ui.read?btn('আবার চেষ্টা','retry',`data-id="${h(q.id)}"`,'soft'):''}${btn('পরের প্রশ্ন →','next',ui.index===pool.length-1?'disabled':'','primary')}</div></div></article>${more}`;
  }
  function finish(expired=false) {
    const s=state(); if(!s.mock)return;
    const attempt={ id:`bcs52-attempt-${Date.now()}`,at:new Date().toISOString(),ids:[...s.mock.ids],answers:{...s.mock.answers},expired };
    s.attempts=[attempt,...s.attempts].slice(0,30); s.mock=null; ui.review=attempt.id; update(); notify(expired?'সময় শেষ; ফল প্রস্তুত।':'BCS মডেল টেস্ট জমা হয়েছে।');
  }
  function mock() {
    const s=state(), m=s.mock;
    if(m && bcs52SecondsLeft(m)===0){queueMicrotask(()=>{if(state().mock===m)finish(true)});return '<div class="panel">সময় শেষ; ফল প্রস্তুত হচ্ছে…</div>'}
    if(m){const q=BCS52_BY_ID.get(m.ids[m.index]);const selected=m.answers[q.id];
      return `<div class="mock-status"><span class="badge">BCS 52 mock · ১৫০ প্রশ্ন</span><span class="timer" id="bcs52-clock">${time(bcs52SecondsLeft(m))}</span><span class="muted">${Object.keys(m.answers).length}/150 answered</span>${btn('বাতিল করুন','discard','','small danger')}</div><div class="learning-layout"><article class="question-card"><div class="question-top"><span class="badge">${h(subjectLabel(q.subject))}</span><span class="counter">প্রশ্ন ${m.index+1}/১৫০</span></div><h2>${h(q.prompt)}</h2><div class="options">${q.options.map((x,i)=>`<button class="option ${selected===i?'chosen':''}" data-action="bcs52-mock-answer" data-index="${i}"><span class="letter">${'ABCD'[i]}</span><span>${h(x)}</span></button>`).join('')}</div><div class="question-bottom"><div class="heading-actions">${btn('← আগের','mock-prev',m.index===0?'disabled':'')}${btn('পরের →','mock-next',m.index===149?'disabled':'')}${btn('উত্তর মুছুন','clear','', 'soft')}${btn('জমা দিন','submit','','primary')}</div></div></article><aside class="panel"><h3>প্রশ্ন তালিকা</h3><div class="mock-palette">${m.ids.map((id,i)=>`<button class="palette-button ${i===m.index?'active':''} ${Object.hasOwn(m.answers,id)?'answered':''}" data-action="bcs52-mock-jump" data-index="${i}" aria-label="প্রশ্ন ${i+1}">${i+1}</button>`).join('')}</div><p class="side-tip mt">নেভিগেশন বা রিফ্রেশেও নির্ধারিত সময় চলতে থাকবে।</p></aside></div>`;
    }
    const recent=s.attempts.find(a=>a.id===ui.review);
    if(recent){const result=scoreBcs52(recent.ids,recent.answers);
      return `<div class="result-banner"><strong>Net ${result.net}/150</strong><p>${result.correct} সঠিক · ${result.wrong} ভুল · ${result.skipped} অনুত্তরিত · ভুলে −০.৫০</p></div><div class="heading-actions mb">${btn('নতুন মডেল টেস্ট','new','','primary')}${btn('ইতিহাস','history')}</div><section class="panel mb"><h3>বিষয়ভিত্তিক ফলাফল</h3><div class="analytics-table"><div class="analytics-head"><strong>বিষয়</strong><span>সঠিক</span><span>ভুল</span><span>Net</span></div>${Object.entries(result.groups).map(([id,g])=>`<div class="analytics-row"><strong>${h(subjectLabel(id))}</strong><span>${g.correct}/${g.total}</span><span>${g.wrong}</span><span>${g.net}</span></div>`).join('')}</div></section><section class="panel"><h3>উত্তর ও ব্যাখ্যা</h3>${recent.ids.map((id,i)=>{const q=BCS52_BY_ID.get(id),chosen=recent.answers[id],correct=chosen===q.answer;return `<div class="review-item"><span class="badge ${correct?'open':'review'}">Q${i+1} · ${correct?'Correct':chosen===undefined?'Skipped':'Wrong'}</span><p><strong>${h(q.prompt)}</strong></p><p>আপনার উত্তর: ${chosen===undefined?'অনুত্তরিত':h(q.options[chosen])}</p><p>সঠিক: <strong>${h(q.options[q.answer])}</strong></p><p class="muted">${h(q.bn)}</p>${correct?'':btn('ব্যাখ্যা ও অনুরূপ প্রশ্ন','go','data-id="'+id+'"','small soft')}</div>`}).join('')}</section>`;
    }
    return `<div class="section-grid"><section class="panel"><h3>৫২তম বিসিএস পূর্ণাঙ্গ মডেল টেস্ট</h3><p class="side-tip">বাংলা, ইংরেজি, বাংলাদেশ, আন্তর্জাতিক ও গাণিতিক যুক্তি—প্রতি বিষয়ে ঠিক ৩০টি। IQ আলাদা অনুশীলন, এই MCQ মকে অন্তর্ভুক্ত নয়।</p><div class="topic-chip"><span>প্রশ্ন / সময়</span><strong>১৫০ / ৯০ মিনিট</strong></div><div class="topic-chip"><span>সঠিক / ভুল</span><strong>+১ / −০.৫০</strong></div><div class="topic-chip"><span>অনুত্তরিত</span><strong>০</strong></div>${btn('মডেল টেস্ট শুরু করুন →','start','','primary full mt')}<p class="side-tip mt">নিজস্ব practice bank; official previous question paper নয়, সাফল্যের নিশ্চয়তা নয়।</p></section><aside class="panel"><h3>আগের পরীক্ষার ফল</h3>${s.attempts.length?s.attempts.map(a=>`<div class="attempt-row"><div><strong>${scoreBcs52(a.ids,a.answers).net}/150</strong><br><small>${h(a.at.slice(0,10))}</small></div>${btn('Review','review',`data-id="${h(a.id)}"`,'small')}</div>`).join(''):'<p class="side-tip mt">এখনো কোনো মডেল টেস্ট দেওয়া হয়নি।</p>'}</aside></div>`;
  }
  function render(){const s=state();return `<div class="page-heading"><div><h1>৫২তম বিসিএস প্রস্তুতি</h1><p>বিশেষ বিসিএস–২০২৬ · বিষয়ভিত্তিক অনুশীলন, সিলেবাস ও ১৫০ নম্বরের টাইমড মক</p></div></div><div class="job-category-tabs" role="group" aria-label="BCS preparation section">${Object.entries(labels).map(([id,label])=>btn(label,'tab',`data-id="${id}" aria-pressed="${ui.tab===id}"`,ui.tab===id?'selected':'soft')).join('')}</div>${ui.tab==='revision'?revisionPanel(s,btn,ordinal):ui.tab==='archive'?archive(ui,btn,getState().previousQuestions):ui.tab==='goal'?goalPanel(ui,s,btn):ui.tab==='practice'?practice():ui.tab==='mock'?mock():overview()}`}
  function click(action, dataset={}){
    const s=state(), id=dataset.id,index=Number(dataset.index),m=s.mock;
    if(action.startsWith('rev-')&&ui.tab==='revision'){
      revisionAction(s,action.slice(4),dataset);
      update();
      if(action==='rev-move')globalThis.document?.getElementById('rv-card')?.scrollIntoView?.({block:'start'});
      return;
    }
    if(action==='tab'&&id==='revision')s.revision??=makeRevision(s);
    if(action==='jump'){jump(dataset.value??document.getElementById('s52-jump').value);return;}
    if(action==='read'){ui.read=!ui.read;update();return;}
    if(action==='reset-reading'){Object.assign(ui,{lookup:'',area:0,exam:0,page:0,repeats:false});update();return;}
    if(action==='lookup'){ui.page=0;ui.lookup=document.getElementById('s52-query').value.trim().slice(0,1600);update();return;}
    if(action==='repeats'){ui.repeats=!ui.repeats;ui.page=0;update();return;}
    if(action==='page'){ui.page+=index;update();globalThis.window?.scrollTo?.(0,0);return;}
    if(action==='latest'&&s.attempts.length){const last=s.attempts[0];ui.goal[0]=scoreBcs52(last.ids,last.answers).net;update();return;}
    if(action==='go'&&BCS52_BY_ID.has(id)){
      const {tab,subject,subtopic,mode,index}=ui;
      ui.back.push({tab,subject,subtopic,mode,index});if(ui.back.length>25)ui.back.shift();
      Object.assign(ui,{tab:'practice',subject:BCS52_BY_ID.get(id).subject,subtopic:'all',mode:'all'});
      ui.index=selectedPool().findIndex(x=>x.id===id);update();globalThis.window?.scrollTo?.(0,0);return;
    }
    if(action==='back'&&ui.back.length){Object.assign(ui,ui.back.pop());update();return;}
    if(action==='tab'||action==='subject')ui.back=[];
    if(action==='tab'&&Object.hasOwn(labels,id)){ui.tab=id;update();return;}
    if(action==='subject'&&BCS52_SUBJECTS.some(x=>x.id===id)){resume(id);return;}
    if(action==='complete'&&BCS52_SUBJECTS.some(x=>x.id===id)){s.completed=s.completed.includes(id)?s.completed.filter(x=>x!==id):[...s.completed,id];update();return;}
    if(action==='bookmark'&&BCS52_BY_ID.has(id)){s.bookmarks=s.bookmarks.includes(id)?s.bookmarks.filter(x=>x!==id):[...s.bookmarks,id];update();return;}
    if(action==='answer'&&!ui.read&&selectedPool()[ui.index]?.id===id&&Number.isInteger(index)&&index>=0&&index<4&&!Object.hasOwn(s.practice,id)){
      s.practice[id]=index;
      // If the current answer would disappear from a filtered list, retain it
      // in All mode so the learner can read feedback before moving on.
      if(ui.mode==='unseen'||(ui.mode==='wrong'&&index===BCS52_BY_ID.get(id).answer)){ui.mode='all';ui.index=selectedPool().findIndex(q=>q.id===id);}
      update();return;
    }
    if(action==='retry'&&BCS52_BY_ID.has(id)){delete s.practice[id];if(ui.mode==='wrong'){ui.mode='all';ui.index=selectedPool().findIndex(q=>q.id===id);}update();return;}
    if(action==='next'||action==='prev'){ui.index+=action==='next'?1:-1;update();globalThis.document?.getElementById('s52-jump')?.closest?.('.s52-jump')?.scrollIntoView?.({block:'nearest'});return;}
    if(action==='start'&&!m){s.mock=createBcs52Mock();ui.review=null;update();return;}
    if(m&&bcs52SecondsLeft(m)===0&&(action.startsWith('mock-')||['clear','submit','discard'].includes(action))){finish(true);return;}
    if(action==='mock-answer'&&m&&Number.isInteger(index)&&index>=0&&index<4){m.answers[m.ids[m.index]]=index;update();return;}
    if(action==='mock-jump'&&m&&Number.isInteger(index)&&index>=0&&index<150){m.index=index;update();return;}
    if((action==='mock-prev'||action==='mock-next')&&m){m.index=Math.min(149,Math.max(0,m.index+(action==='mock-next'?1:-1)));update();return;}
    if(action==='clear'&&m){delete m.answers[m.ids[m.index]];update();return;}
    if(action==='submit'&&m){if(confirm('৫২তম বিসিএস মডেল টেস্ট জমা দেবেন?'))finish(bcs52SecondsLeft(m)===0);return;}
    if(action==='discard'&&m){if(confirm('চলমান BCS মক বাতিল করবেন?')){s.mock=null;update();}return;}
    if(action==='review'&&s.attempts.some(a=>a.id===id)){ui.review=id;update();return;}
    if(action==='new'||action==='history'){ui.review=null;update();}
  }
  function change(id,value){
    if(id==='s52-category'){ui.category=Number(value);update();return true;}
    if(id==='s52-exam'||id==='s52-area'){ui[id==='s52-exam'?'exam':'area']=Number(value);ui.page=0;update();return true;}
    if(/^s52-goal-[012]$/.test(id)){const n=Number(id.slice(-1));ui.goal[n]=Math.min([150,100,50][n],Math.max(n===0?-75:0,Math.round((Number(value)||0)*2)/2));update();return true;}
    if(id==='bcs52-subject'&&BCS52_SUBJECTS.some(x=>x.id===value)){resume(value);return true;}if(id==='bcs52-subtopic'&&(value==='all'||BCS52_QUESTIONS.some(q=>q.subject===ui.subject&&q.subtopic===value))){ui.subtopic=value;ui.index=0;update();return true;}if(id==='bcs52-mode'&&['all','linked','unseen','wrong','bookmarks','authored','supplemental'].includes(value)){ui.mode=value;ui.index=0;update();return true;}return false;}
  function tick(el){const m=state().mock;if(!m||ui.tab!=='mock')return;const seconds=bcs52SecondsLeft(m);if(el){el.textContent=time(seconds);el.classList.toggle('danger',seconds<=60);}if(seconds===0)finish(true);}
  return { render, click, change, tick, hasActiveMock:()=>ui.tab==='mock'&&Boolean(state().mock) };
}
