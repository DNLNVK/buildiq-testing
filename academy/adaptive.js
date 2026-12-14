/* Offline adaptive study planner. No external AI or network required. */
const AD_DAY=86400000,AD_INTERVALS=[1,3,7,14,30,60];
const AD_CONTENT_REVISION='ckait-ps-2026-11-25-a-v48';
let adSyncedState=null,adSyncedBank=null,adSyncedReview=null;
let adSignatureBank=null,adSignatureReview=null;
const adSignatureCache=new Map();
function adReady(){return typeof dataStatus!=='undefined'&&dataStatus==='ready'&&Array.isArray(bank)&&bank.length>0&&reviewedQuestions&&typeof reviewedQuestions==='object'}
function adSignature(id){
 if(!adReady())return null;
 if(adSignatureBank!==bank||adSignatureReview!==reviewedQuestions){adSignatureCache.clear();adSignatureBank=bank;adSignatureReview=reviewedQuestions;}
 if(adSignatureCache.has(id))return adSignatureCache.get(id);
 const c=bank.find(x=>x.id===id),r=reviewedQuestions[id];if(!c||!r||r.kind==='reference')return null;
 const assessment=x=>[x.q,x.a[x.correct],[...x.a].sort(),x.why];
 const teaching=lectureData.filter(l=>l.blocks.some(b=>b.ids.includes(id))||l.exam.some(e=>e.id===id)).map(l=>[
  l.code,l.blocks.filter(b=>b.ids.includes(id)).map(b=>[b.title,b.intro,b.paragraphs,b.example,b.key,assessment(b.check),b.table? [b.table.headers,b.table.rows,b.table.caption]:null,b.figure||null,b.figureCaption||null]),l.exam.filter(e=>e.id===id).map(assessment)
 ]);
 const f=flashcardContent(c,r),n=legalReviewNotes[id];
 // This non-security signature detects changed study material. Review evidence
 // uses its separate SHA-256 audit; citation dates/URLs do not reset learning.
 const material=JSON.stringify(['study-content-v1',r.q||c.q,r.options[0],[...r.options].sort(),f.front,f.back,teaching,n?[n.status,n.exam,n.law,n.note]:null]);
 let first=2166136261,second=5381;for(let i=0;i<material.length;i++){const code=material.charCodeAt(i);first=Math.imul(first^code,16777619)>>>0;second=(Math.imul(second,33)^code)>>>0;}
 const signature=first.toString(16).padStart(8,'0')+second.toString(16).padStart(8,'0');adSignatureCache.set(id,signature);return signature;
}
function adHistorySnapshot(deck){const contentSignatures={};for(const c of deck){const signature=adSignature(c.id);if(signature)contentSignatures[c.id]=signature;}return {contentRevision:AD_CONTENT_REVISION,contentSignatures}}
function adHistoryCurrent(h,id){return adReady()&&h.contentRevision===AD_CONTENT_REVISION&&!!h.contentSignatures?.[id]&&h.contentSignatures[id]===adSignature(id)}
function adHistoryIsCurrent(h){return Array.isArray(h.ids)&&h.ids.length>0&&h.ids.every(id=>h.skipped?.includes(id)||adHistoryCurrent(h,id))&&h.contentRevision===AD_CONTENT_REVISION}
function adDate(t=Date.now()){let x=new Date(t);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')}
function adNew(){return {version:1,minutes:30,target:'',items:{},days:{}}}
function adDay(a,t){return a.days[adDate(t)]??={answers:0,correct:0,chapters:0}}
function adApply(a,id,right,t=Date.now()){
 if(!/^[A-Z]+\d+$/.test(id)||!Number.isFinite(t))return;
 const signature=adSignature(id);if(!signature)return;
 if(a.items[id]?.contentSignature!==signature)delete a.items[id];
 let s=a.items[id]??={right:0,wrong:0,streak:0,due:0,last:0,contentSignature:signature};if(t<s.last)return;
 s[right?'right':'wrong']++;if(!right){s.streak=0;s.due=t}else if(!s.streak||t>=s.due){s.streak++;s.due=t+AD_INTERVALS[Math.min(s.streak-1,AD_INTERVALS.length-1)]*AD_DAY} s.last=t;
 let day=adDay(a,t);day.answers++;if(right)day.correct++;
}
function adState(){
 let a=profile.adaptive;
 if(a?.version!==1||!a.items||!a.days){a=adNew();profile.adaptive=a;}
 // Do not infer the meaning of historical IDs, or mutate progress while data
 // is still loading. Reindexed editions cannot safely replay old score lists.
 if(!adReady())return a;
 if(adSyncedState===a&&adSyncedBank===bank&&adSyncedReview===reviewedQuestions)return a;
 let reset=0,concepts=0,changed=false;
 if(a.contentRevision!==AD_CONTENT_REVISION){
  reset=Object.keys(a.items).length;concepts=Object.keys(profile.lectureConcepts||{}).length;
  a.items={};profile.lectureConcepts={};a.contentRevision=AD_CONTENT_REVISION;delete a.legalRevision;changed=true;
  if(reset||concepts||profile.history?.length||profile.lectureResults?.length){
   profile.contentMigration={revision:AD_CONTENT_REVISION,checked:new Date().toISOString(),resetQuestions:reset,resetConcepts:concepts};
   if(typeof contentMigrationMessage!=='undefined')contentMigrationMessage='Učivo bylo aktualizováno a otázky přečíslovány. Historie zůstala zachována; intervaly opakování a záznamy chyb jsme zahájili pro nové znění.';
  }
 }else{
  const invalid=new Set();for(const [id,item] of Object.entries(a.items)){const signature=adSignature(id);if(!signature||item.contentSignature!==signature){delete a.items[id];invalid.add(id);reset++;}}
  if(reset){
   for(const [i,l] of lectureData.entries())for(const [p,b] of l.blocks.entries())if(b.ids.some(id=>invalid.has(id))){const key=chapterCode(i)+':'+p;if(profile.lectureConcepts?.[key]){delete profile.lectureConcepts[key];concepts++;}}
   profile.contentMigration={revision:AD_CONTENT_REVISION,checked:new Date().toISOString(),resetQuestions:reset,resetConcepts:concepts};changed=true;
   if(typeof contentMigrationMessage!=='undefined')contentMigrationMessage='Aktualizované učivo změnilo '+reset+' sledovaných otázek. Jejich opakování začíná znovu; historie výsledků zůstala zachována.';
  }
 }
 profile.contentRevision=AD_CONTENT_REVISION;adSyncedState=a;adSyncedBank=bank;adSyncedReview=reviewedQuestions;
 if(changed)save();return a;
}
function adRecord(id,right){if(!id)return;adApply(adState(),id,right);save()}
function adCompleteChapter(i,wasMastered){if(!wasMastered){adDay(adState(),Date.now()).chapters++;save()}}
function adOrder(a,now=Date.now()){
 return Object.entries(a.items).filter(([id,s])=>s.due<=now).sort((x,y)=>{
 let p=s=>s.streak===0?0:1;
 return p(x[1])-p(y[1])||x[1].due-y[1].due||y[1].wrong-x[1].wrong||x[0].localeCompare(y[0])
 }).map(x=>x[0]);
}
function adDeck(limit=10,now=Date.now()){
 let a=adState(),pool=reviewedPool(),byId=new Map(pool.map(c=>[c.id,c]));
 let due=adOrder(a,now).filter(id=>byId.has(id));
 if(due.length)return due.slice(0,limit).map(id=>byId.get(id));
 // Only introduce untracked questions from completed lessons, unless user explicitly chooses a diagnostic.
 let covered=new Set(lectureData.flatMap((l,i)=>mastered().includes(i)?l.blocks.flatMap(b=>b.ids):[]));
 return shuffle(pool.filter(c=>covered.has(c.id)&&!a.items[c.id])).slice(0,limit);
}
function adConcepts(){
 let a=adState(),out=[];
 for(let [i,l] of lectureData.entries())for(let [p,b] of l.blocks.entries()){
 let st=profile.lectureConcepts?.[chapterCode(i)+':'+p],bad=b.ids.filter(id=>a.items[id]?.streak===0&&a.items[id]?.wrong>0).length;
 let total=(st?.right||0)+(st?.wrong||0),ratio=total?(st.wrong||0)/total:0;
 if((bad||ratio>0)&&chapterUnlocked(i))out.push({i,p,b,bad,ratio,rank:bad*2+ratio});
 }return out.sort((x,y)=>y.rank-x.rank);
}
function adExplanation(id){let matches=lectureData.flatMap((l,i)=>l.blocks.map((b,p)=>({l,i,b,p}))).filter(x=>x.b.ids.includes(id));
 if(!matches.length)return '';
 let {l,b}=matches[0],item=l.exam.find(e=>e.id===id);
 return '<details class="ad-explain"><summary>Proč je to tak? Výklad a příklad</summary>'+(item?'<p>'+esc(item.why)+'</p>':'')+'<p><strong>'+esc(b.title)+'</strong></p><p>'+esc(b.intro)+'</p>'+b.paragraphs.map(p=>'<p>'+esc(p)+'</p>').join('')+'<aside class="example"><strong>Modelový případ</strong><p>'+esc(b.example)+'</p></aside><p><strong>Zapamatuj si:</strong> '+esc(b.key)+'</p></details>';
}
function adPlan(preserveScroll=false){
 let a=adState(),now=Date.now(),day=a.days[adDate(now)]||{answers:0,correct:0,chapters:0},pool=reviewedPool(),available=new Set(pool.map(c=>c.id)),due=adOrder(a,now).filter(id=>available.has(id)),studied=Object.keys(a.items).filter(id=>available.has(id)).length,stable=Object.entries(a.items).filter(([id,s])=>available.has(id)&&s.streak>=3).length;
 let minutes=[15,30,45,60].includes(+a.minutes)?+a.minutes:30,limit=Math.max(5,Math.round(minutes/3)),deck=adDeck(limit,now),i=lectureData.findIndex((_,j)=>!mastered().includes(j)),weak=adConcepts().slice(0,5),remaining=lectureData.reduce((sum,l,j)=>sum+(mastered().includes(j)?0:l.minutes),0),nextDue=Object.values(a.items).filter(s=>s.due>now).sort((x,y)=>x.due-y.due)[0];
 let targetDays=a.target?Math.ceil((Date.parse(a.target+'T23:59:59')-now)/AD_DAY):0;
 let timeline=a.target?(targetDays>=0?'<p>Do cíle zbývá přibližně <strong>'+targetDays+' dní</strong>. Dosud nezvládnuté kapitoly: orientačně '+remaining+' min výkladu; průměrně '+Math.ceil(remaining/Math.max(1,targetDays))+' min výkladu denně, bez opakování a testů.</p>':'<p>Zadané cílové datum již uplynulo.</p>'):'<p class="muted">Cílové datum je volitelné. Časový odhad nezahrnuje opakování a testy.</p>';
 view('<div class="pagehead"><span class="eyebrow">ADAPTIVNÍ STUDIJNÍ PLÁN</span><h2>Studium na míru</h2><p>Nejdřív upevni znalosti, které se začínají zapomínat. Potom pokračuj další kapitolou. Plán funguje i bez AI.</p></div><div class="panel"><div class="row"><strong>Dnešní přehled</strong><small>'+esc(adDate(now))+'</small></div><div class="statgrid"><div><div class="metric">'+due.length+'</div><small>Otázky k opakování</small></div><div><div class="metric">'+day.answers+'</div><small>Dnes zodpovězeno</small></div><div><div class="metric">'+day.chapters+'</div><small>Dnes nové kapitoly</small></div></div><p><small>'+studied+' sledovaných otázek · '+stable+' na 3. nebo vyšším stupni opakování</small></p><div class="bar"><i style="width:'+100*stable/Math.max(1,pool.length)+'%"></i></div></div>'+
 '<section><h3>1. Opakování</h3><p>'+(due.length?'Otázky po chybě nebo po vypršení intervalu mají přednost.':deck.length?'Aktuálně žádné splatné otázky. Doplníme sledování dalších otázek ze zvládnutých kapitol.':studied?'Aktuálně není co opakovat.': 'Zatím nemáš sledované otázky. Začni výkladem a minitestem nebo diagnostickým testem.')+'</p>'+(nextDue&&!due.length?'<p><small>Nejbližší plánované opakování: '+esc(new Date(nextDue.due).toLocaleString('cs-CZ'))+'</small></p>':'')+'<button id="adReview" class="primary" '+(!deck.length?'disabled':'')+'>'+ (due.length?'Zopakovat':'Procvičit')+' '+deck.length+' otázek →</button><button id="adDiagnostic" class="subtle" '+(!pool.length?'disabled':'')+'>Diagnostický test ('+Math.min(limit,pool.length)+' otázek)</button></section>'+
 '<section><h3>2. Nová látka</h3>'+(i<0?'<p>Všechny kapitoly jsou zvládnuté. Pokračuj opakováním a cvičnými testy.</p>':'<p><strong>'+esc(chapterCode(i)+' · '+lectureData[i].title)+'</strong> · '+lectureData[i].minutes+' min výkladu</p><p><small>'+(lectureData[i].minutes>Math.max(0,minutes-deck.length)?'Pokud se kapitola nevejde do dnešního rozpočtu, rozděl ji do více dnů.':'Navazuje na tvůj současný postup.')+'</small></p><button id="adLesson" class="primary">Pokračovat ve výkladu →</button>')+'</section>'+
 '<section><h3>3. Nejslabší výkladová témata</h3>'+(weak.length?weak.map((x,j)=>'<div class="source"><strong>'+esc(chapterCode(x.i)+' · '+x.b.title)+'</strong><p><small>'+x.bad+' dosud nezvládnutých otázek · '+Math.round(x.ratio*100)+' % chyb ve výkladových kontrolách</small></p><button id="adWeak'+j+'" class="subtle">Zopakovat vysvětlení →</button></div>').join(''):'<p class="muted">Zatím nemáme dostatek údajů o chybách.</p>')+'</section>'+
 '<section><h3>Nastavení tempa</h3><label>Čas na den <select id="adMinutes">'+[15,30,45,60].map(m=>'<option value="'+m+'" '+(m===minutes?'selected':'')+'>'+m+' min</option>').join('')+'</select></label><p><label>Cílové datum <input id="adTarget" type="date" value="'+esc(a.target||'')+'"></label></p>'+timeline+'<button id="adSave">Uložit studijní tempo</button><details><summary>Jak aplikace vybírá otázky?</summary><p>Po chybě je otázka ihned k opakování. Po správné odpovědi při splatném opakování se odkládá o 1, 3, 7, 14, 30 a 60 dnů. Správná odpověď před termínem se eviduje, ale interval neprodlužuje. Chyba interval resetuje. Běžné testy a minitesty s identifikátorem otázky se započítávají; starší minitesty bez úplných údajů nepředstírají zvládnutí. Časový rozpočet je orientační, nikoli pevný denní limit.</p></details></section>',{preserveScroll});
 $('adReview').onclick=()=>{if(deck.length)quiz(deck,false,{adaptive:true})};
 $('adDiagnostic').onclick=()=>{if(pool.length)quiz(shuffle(pool).slice(0,limit),false,{adaptive:true})};
 if($('adLesson'))$('adLesson').onclick=()=>{setNav('Nauč mě to');lectureOpen(i,readProgress()[i]||0)};
 weak.forEach((x,j)=>{$('adWeak'+j).onclick=()=>{setNav('Nauč mě to');targetedReview(x.i,[{block:x.p}])}});
 $('adSave').onclick=()=>{a.minutes=+($('adMinutes').value)||30;a.target=$('adTarget').value;save();adPlan(true)};
}
