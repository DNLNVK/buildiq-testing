function legalNote(id){
 const n=legalReviewNotes[id];
 if(!n)return '';
 const title=n.status==='blocked'?'Překážka odborného ověření':
  n.status==='difference'?'Rozdíl mezi podkladem ČKAIT a právním zněním':'Upřesnění zkušebního podkladu';
 const period=n.effective?' ('+esc(n.effective)+')':'';
 const sourceLabel=n.source.startsWith('https://e-sbirka.gov.cz/')?'Ověřit v e-Sbírce':'Podklad kontroly';
 return '<aside class="legal-note"><strong>'+title+'</strong>'+
  (n.exam?'<p><b>ČKAIT ('+esc(legalEdition)+'):</b> '+esc(n.exam)+'</p>':'')+
  (n.law?'<p><b>Legislativa'+period+':</b> '+esc(n.law)+'</p>':'')+
  '<p>'+esc(n.note)+'</p><small>'+esc(n.reference)+' · kontrola '+esc(n.checked)+'</small>'+
  '<p><a href="'+esc(n.source)+'" target="_blank" rel="noopener">'+sourceLabel+'</a></p>'+
  (n.supportingSource?'<p><a href="'+esc(n.supportingSource)+'" target="_blank" rel="noopener">Čtený právní podklad</a></p>':'')+'</aside>';
}
function legalReviewOverview(){
 const ledger=typeof contentReview!=='undefined'?contentReview:null;
 const state=row=>row?.pass1?.status==='blocked'||row?.pass2?.status==='blocked'?'blocked':row?.pass1?.status==='accepted'&&row?.pass2?.status==='accepted'?'accepted':'pending';
 const label={accepted:'Dva doložené průchody',blocked:'Ověření blokováno',pending:'Ověření nedokončeno'};
 const all=bank.map(c=>({c,r:reviewedQuestions[c.id],n:legalReviewNotes[c.id],row:ledger?.questions?.[c.id]}));
 const count=group=>Object.values(group||{}).filter(x=>state(x)==='accepted').length;
 const meter=(title,done,total)=>'<div class="row"><strong>'+title+'</strong><span>'+done+' / '+total+' · '+(total?(done/total*100).toFixed(1).replace('.',','):'0,0')+' %</span></div><div class="bar"><i style="width:'+(total?done/total*100:0)+'%"></i></div>';
 const summary=ledger?'<div class="panel">'+meter('Dvojí revize otázek',count(ledger.questions),bank.length)+meter('Dvojí revize přednášek',count(ledger.chapters),lectureData.length)+'<p>'+all.filter(x=>state(x.row)==='blocked').length+' otázek má konkrétní překážku ověření. Pokrytí učivem ani úspěšný technický test nepotvrzuje odbornou správnost.</p></div>':'<p role="status">Evidence ověření není dostupná. Počet ověřených položek nelze určit.</p>';
 view('<div class="pagehead"><span class="eyebrow">ODBORNÁ REVIZE</span><h2>ČKAIT a legislativa</h2><p>Okruh A vychází z 3. vydání ČKAIT z 25. 11. 2026. Ostatní okruhy jsou převzaté z v47. Cvičení hodnotí podle zobrazeného studijního klíče.</p></div>'+summary+'<section><label>Filtrovat <select id="legalFilter"><option value="blocked">Překážky ověření</option><option value="pending">Nedokončené ověření</option><option value="difference">Rozdíly proti podkladu</option><option value="qualification">Upřesnění</option><option value="accepted">Dva doložené průchody</option><option value="all">Všechny otázky</option></select></label><div id="legalRows"></div></section>');
 const evidence=row=>['pass1','pass2'].map((key,i)=>{const r=row?.[key];return '<p><b>Průchod '+(i+1)+':</b> '+(r?esc(r.status==='accepted'?'Přijatý':'Blokovaný')+' · '+esc(r.document)+' · '+esc(r.locator)+'<br>'+esc(r.version)+' · kontrola '+esc(r.checked)+'<br>'+esc(r.findings)+(r.source?.startsWith('https://')?'<br><a href="'+esc(r.source)+'" target="_blank" rel="noopener">Podklad kontroly</a>':''):'Nedoložen')+'</p>'}).join('');
 const draw=()=>{const mode=$('legalFilter').value;const rows=all.filter(x=>mode==='all'||(['blocked','accepted','pending'].includes(mode)?state(x.row)===mode:x.n?.status===mode));$('legalRows').innerHTML=rows.map(({c,r,n,row})=>'<details class="source"><summary>'+esc(c.id+' · '+(r?.q||c.q))+'</summary><p><strong>'+esc(label[state(row)])+'</strong></p><p><b>Studijní klíč:</b> '+esc(r?.options?.[0]||c.a)+'</p><small>'+esc(c.src||'')+'</small>'+legalNote(c.id)+evidence(row)+'</details>').join('')||'<p>Žádné položky pro tento filtr.</p>'};$('legalFilter').onchange=draw;draw();
}
