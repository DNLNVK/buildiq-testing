/* Read-only statistics; no new storage or study rules. */
function academyProgressStats(profile,chapters,masteredIndices,now=new Date()){
 const dayKey=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
 const count=x=>Number.isFinite(x)?Math.max(0,Math.floor(x)):0;
 const completed=new Set(masteredIndices.filter(i=>Number.isInteger(i)&&i>=0&&i<chapters.length));
 let blocks=0,checked=0;
 for(const [i,ch] of chapters.entries())for(const [j,b] of ch.blocks.entries()){
  blocks++;if(completed.has(i)||count(profile.lectureConcepts?.[ch.code+":"+j]?.right)>0)checked++;
 }
 const days=profile.adaptive?.days||{},today=days[dayKey(now)]||{};
 const active=k=>count(days[k]?.answers)>0||count(days[k]?.chapters)>0;
 const date=new Date(now);date.setHours(12,0,0,0);
 if(!active(dayKey(date)))date.setDate(date.getDate()-1);
 let streak=0;while(active(dayKey(date))){streak++;date.setDate(date.getDate()-1)}
 const history=(profile.history||[]).filter(h=>Number.isFinite(h.score)&&h.score>=0&&h.score<=100&&Number.isFinite(Date.parse(h.date))).slice().sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
 const last=history[0]||null;
 const questions=count(today.answers),dailyChapters=count(today.chapters),goals=Number(questions>=10)+Number(dailyChapters>=1);
 return {done:completed.size,total:chapters.length,percent:chapters.length?Math.round(completed.size/chapters.length*100):0,blocks,checked,streak,last,questions,dailyChapters,goals,weak:Object.values(profile.adaptive?.items||{}).filter(x=>count(x.wrong)>0&&x.streak===0).length};
}
const academyProgressIcons={
 book:'<path d="M3 5c4-1 6 0 9 2 3-2 5-3 9-2v13c-4-1-6 0-9 2-3-2-5-3-9-2zM12 7v13"/>',
 layers:'<path d="m3 8 9-5 9 5-9 5zm0 5 9 5 9-5M3 18l9 5 9-5"/>',
 flame:'<path d="M12 3c2 4 5 6 5 10 2-1 2-3 2-4 5 7 0 13-7 13S2 16 6 10c0 3 2 4 2 4 0-5 3-6 4-11z"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="m12 12 9-9m-4 0h4v4"/>',
 chart:'<path d="M4 20v-6h3v6zm6 0V9h3v11zm6 0V4h3v16z"/>',
 cards:'<rect x="4" y="6" width="13" height="15" rx="2"/><path d="M8 3h10a2 2 0 0 1 2 2v13M7 11h7M7 15h5"/>'
};
function academyProgressIcon(name){return '<svg class="study-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+academyProgressIcons[name]+'</svg>'}
function academyRefreshProgress(){
 const host=document.getElementById("studyRail");if(!host||host.hidden||typeof dataStatus==="undefined"||dataStatus!=="ready"||!profile)return;
 const s=academyProgressStats(profile,lectureData,mastered());
 const last=s.last?new Intl.NumberFormat("cs-CZ",{maximumFractionDigits:2}).format(s.last.score)+" % · "+new Date(s.last.date).toLocaleDateString("cs-CZ"):"Zatím žádný test";
 const link=(icon,title,sub,route)=>'<button type="button" class="study-link" data-study-route="'+route+'">'+academyProgressIcon(icon)+'<span><strong>'+title+'</strong><small>'+sub+'</small></span><span class="study-chevron" aria-hidden="true"></span></button>';
 host.innerHTML='<section class="study-panel"><h3>Můj postup v Academy</h3><div class="study-overview"><div class="study-ring" role="img" aria-label="'+s.percent+' procent zvládnutých kapitol"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" class="study-ring-track"/><circle cx="50" cy="50" r="42" pathLength="100" class="study-ring-value" stroke-dasharray="'+s.percent+' 100" transform="rotate(-90 50 50)"'+(s.percent===0?' visibility="hidden"':'')+'/></svg><div><strong>'+s.percent+' %</strong><small>zvládnuto</small></div></div><div class="study-counts"><div>'+academyProgressIcon("book")+'<span><strong>'+s.done+' z '+s.total+'</strong><small>kapitol</small></span></div><div>'+academyProgressIcon("layers")+'<span><strong>'+s.checked+' z '+s.blocks+'</strong><small>ověřených bloků</small></span></div></div></div><div class="study-streak">'+academyProgressIcon("flame")+'<div><small>Studijní série</small><strong>'+s.streak+(s.streak===1?' den':s.streak>=2&&s.streak<=4?' dny':' dní')+' v řadě</strong></div><small title="Dny se zaznamenanou odpovědí nebo zvládnutou kapitolou">ⓘ</small></div></section><section class="study-panel"><h3>Rychlé odkazy</h3>'+link("target","Slabá místa",s.weak?s.weak+" otázek k upevnění":"Témata k procvičení","Studijní plán")+link("chart","Poslední test",last,"Můj pokrok")+link("cards","Kartičky","Opakování otázek","Kartičky")+'</section><section class="study-panel study-goal"><div class="study-goal-title">'+academyProgressIcon("target")+'<h3>Dnešní cíl</h3></div><p>Zvládnout 1 kapitolu a zodpovědět 10 sledovaných otázek.</p><div class="study-goal-detail"><span>Kapitoly</span><strong>'+s.dailyChapters+' / 1</strong></div><div class="study-goal-detail"><span>Otázky</span><strong>'+s.questions+' / 10</strong></div><div class="study-goal-detail"><small>Splněno</small><strong>'+s.goals+' z 2</strong></div><progress max="2" value="'+s.goals+'" aria-label="Splněné dnešní cíle"></progress></section>';
 host.querySelectorAll("[data-study-route]").forEach(b=>b.onclick=()=>go(b.dataset.studyRoute));
}
