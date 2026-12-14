/* Presentation-only helpers. No study data or learning rules are changed. */
(function(){
 const button=document.getElementById("theme");
 const sync=()=>button.setAttribute("aria-pressed",String(document.documentElement.classList.contains("dark")));
 sync();button.onclick=()=>{const on=document.documentElement.classList.toggle("dark");try{localStorage.setItem("buildiq-testing-theme",on?"dark":"light")}catch{}sync()};
})();
function academyEnhance(root){
 const nav=document.querySelector('#nav [aria-current="page"]');
 document.getElementById("academyRoute").textContent=nav?.dataset.route||"Studijní přehled";
 const dashboard=!!root.querySelector(".hero")&&!!root.querySelector(".dashgrid");
 const rail=document.getElementById("studyRail"),route=nav?.dataset.route;
 const show=typeof dataStatus!=="undefined"&&dataStatus==="ready"&&(dashboard||route==="Nauč mě to"||route==="Studijní plán");
 rail.hidden=!show;rail.parentElement.classList.toggle("with-study-rail",show);if(show)academyRefreshProgress();
 root.classList.toggle("academy-dashboard",dashboard);
 const note=root.querySelector(':scope > aside[role="note"]');
 if(note){note.classList.add("academy-content-notice");if(dashboard)root.append(note)}
 if(dashboard){const stats=root.querySelector(":scope > .panel > .statgrid")?.parentElement;if(stats){stats.classList.add("academy-dashboard-stats");stats.hidden=show}}
 const lists=[...root.querySelectorAll(".lessonlist")];if(!lists.length)return;
 const wrap=document.createElement("div");wrap.className="academy-search";
 const input=document.createElement("input");input.type="search";input.placeholder="Hledat název nebo kód kapitoly…";input.setAttribute("aria-label","Hledat kapitolu");
 const status=document.createElement("small");status.setAttribute("role","status");wrap.append(input,status);root.querySelector(".pagehead")?.after(wrap);
 const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
 const rows=lists.flatMap(list=>[...list.querySelectorAll(".lessonrow")]);
 function filter(){const q=norm(input.value),groups=new Map();let count=0;for(const row of rows){const panel=row.closest(".panel");const found=!q||norm(row.textContent+" "+(panel?.querySelector(".row strong")?.textContent||"")).includes(q);row.hidden=!found;if(found)count++;groups.set(panel,(groups.get(panel)||false)||found)}for(const [panel,show] of groups)if(panel)panel.hidden=!show;for(const heading of root.querySelectorAll(".academy-part")){let n=heading.nextElementSibling,show=false;while(n&&!n.classList.contains("academy-part")){if(n.querySelector(".lessonlist")&&!n.hidden)show=true;n=n.nextElementSibling}heading.hidden=!!q&&!show}status.textContent=count+" / "+rows.length+" kapitol";}input.addEventListener("input",filter);filter();
}
