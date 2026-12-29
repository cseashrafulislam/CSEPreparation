import { restoreRevision } from './bcs52-revision.js';
// Isolated exam-specific state & rules. Existing CSE answers, mock, IDs and
// preferences are never edited by this module. Its state travels in the same backup.
import { shuffle } from './core.js';
import { BCS52_SUBJECTS, BCS52_MCQ_SUBJECTS, BCS52_QUESTIONS, BCS52_BY_ID, BCS52_EXAM } from './data/bcs52.js';

export function createBcs52Mock(random = Math.random, now = Date.now()) {
  const picked = [];
  for (const subject of BCS52_MCQ_SUBJECTS) {
    const groups = new Map();
    for (const q of shuffle(BCS52_QUESTIONS.filter(q => q.subject === subject.id), random)) {
      if (!groups.has(q.subtopic)) groups.set(q.subtopic, []);
      groups.get(q.subtopic).push(q);
    }
    // Prioritize independently authored prompts within each subtopic, while
    // still balancing topics to avoid a mock full of vocabulary drill variants.
    const buckets = shuffle([...groups.values()], random).map(group => group.sort((a,b) =>
      Number(b.sourceKind === 'Original concept/scenario') - Number(a.sourceKind === 'Original concept/scenario')));
    const selected = [], used = new Set();
    while (selected.length < subject.marks) {
      let added = false;
      for (const bucket of buckets) if (bucket.length && selected.length < subject.marks) { const next=bucket.shift(),key=next.family||next.bn;
        if(used.has(key)) { added=true;continue; }
        used.add(key);selected.push(next);added=true; }
      if (!added) throw new Error(`Insufficient ${subject.label} questions`);
    }
    picked.push(...shuffle(selected,random).map(q => q.id));
  }
  return { ids: picked, answers: {}, index: 0, startedAt: now };
}
export function bcs52SecondsLeft(mock, now = Date.now()) {
  return mock ? Math.max(0, Math.ceil((mock.startedAt + BCS52_EXAM.minutes * 60000 - now) / 1000)) : 0;
}
export function scoreBcs52(ids, answers = {}) {
  const groups = Object.fromEntries(BCS52_MCQ_SUBJECTS.map(s => [s.id,{ total: 0, correct: 0, wrong: 0, skipped: 0, net: 0 }]));
  const total = { total: 0, correct: 0, wrong: 0, skipped: 0, net: 0 };
  for (const id of ids) {
    const question = BCS52_BY_ID.get(id); const group = groups[question?.subject];
    if (!group) continue;
    const result = !Object.hasOwn(answers,id) ? 'skipped' : answers[id] === question.answer ? 'correct' : 'wrong';
    for (const row of [group,total]) { row.total++; row[result]++; }
  }
  for (const row of [...Object.values(groups),total]) row.net = row.correct - 0.5*row.wrong;
  return { ...total, groups };
}
const isChoice = n => Number.isInteger(n) && n>=0 && n<4;
const object = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
function validMockIds(ids) {
  if (!Array.isArray(ids) || ids.length !== 150 || new Set(ids).size !== 150) return false;
  return BCS52_MCQ_SUBJECTS.every(s => ids.filter(id => BCS52_BY_ID.get(id)?.subject === s.id).length === 30);
}
function safeAnswers(ids, input) {
  return Object.fromEntries(ids.filter(id => isChoice(object(input)[id])).map(id => [id,input[id]]));
}
export function normalizeBcs52(input) {
  const value = object(input);
  const scores = Object.fromEntries(Object.entries(object(value.practice)).filter(([id,n]) => BCS52_BY_ID.has(id)&&isChoice(n)));
  const bookmarks = [...new Set(Array.isArray(value.bookmarks) ? value.bookmarks.filter(id => BCS52_BY_ID.has(id)) : [])];
  const completed = [...new Set(Array.isArray(value.completed) ? value.completed.filter(id => BCS52_SUBJECTS.some(s => s.id === id)) : [])];
  const rawMock = object(value.mock);
  const mock = validMockIds(rawMock.ids) && Number.isFinite(rawMock.startedAt) && rawMock.startedAt > 0 ? {
    ids: [...rawMock.ids], answers: safeAnswers(rawMock.ids,rawMock.answers), index: Math.min(149,Math.max(0,Number.isInteger(rawMock.index)?rawMock.index:0)), startedAt: rawMock.startedAt
  } : null;
  const attempts = (Array.isArray(value.attempts) ? value.attempts : []).filter(a => a && validMockIds(a.ids) && Number.isFinite(Date.parse(a.at))).slice(0,30).map(a => ({
    id: String(a.id).slice(0,80), at: a.at, ids: [...a.ids], answers: safeAnswers(a.ids,a.answers), expired: Boolean(a.expired)
  }));
  const positions={};
  const saved=object(value.positions);
  for(const {id} of BCS52_SUBJECTS){
    const key=saved[id];
    if(BCS52_BY_ID.get(key)?.subject===id)positions[id]=key;
  }
  // Older backups only recorded answers. Resume at the latest recorded item.
  for(const key of Object.keys(scores).reverse()){
    const id=BCS52_BY_ID.get(key).subject;
    positions[id]??=key;
  }
  const last=object(value.last);
  const subject=BCS52_SUBJECTS.some(s=>s.id===last.subject)?last.subject:'bangla';
  const cursor={
    subject,tab:['overview','practice','revision','archive','mock','goal'].includes(last.tab)?last.tab:'overview',
    mode:['all','linked','unseen','wrong','bookmarks','authored','supplemental'].includes(last.mode)?last.mode:'all',
    subtopic:BCS52_QUESTIONS.some(q=>q.subject===subject&&q.subtopic===last.subtopic)?last.subtopic:'all',
    card:BCS52_BY_ID.get(last.card)?.subject===subject?last.card:positions[subject],
    read:Boolean(last.read),exam:Number.isInteger(last.exam)&&last.exam>=10&&last.exam<=51?last.exam:0,
    area:Number.isInteger(last.area)&&last.area>=0&&last.area<=11?last.area:0,
    page:Number.isInteger(last.page)&&last.page>=0?last.page:0,repeats:Boolean(last.repeats),
    lookup:typeof last.lookup==='string'?last.lookup.slice(0,1600):'',
    category:Number.isInteger(last.category)&&last.category>=0&&last.category<10?last.category:0
  };
  return { practice:scores, bookmarks, completed, attempts, mock,positions,revision:restoreRevision(value.revision),last:cursor };

}
export function practiceStats(state) {
  return BCS52_SUBJECTS.map(s => {
    const pool = BCS52_QUESTIONS.filter(q => q.subject === s.id);
    const attempted = pool.filter(q => Object.hasOwn(state.practice,q.id));
    return { ...s, total: pool.length, attempted: attempted.length, correct: attempted.filter(q => state.practice[q.id] === q.answer).length };
  });
}
