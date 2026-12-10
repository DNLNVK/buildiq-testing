(()=>{'use strict';const root=document.documentElement,theme=document.querySelector('#portalTheme'),form=document.querySelector('#portalSearch'),q=document.querySelector('#portalQuery'),status=document.querySelector('#portalStatus'),mods=[...document.querySelectorAll('.module[data-keywords]')];
const normalize=v=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const apply=()=>{theme.setAttribute('aria-pressed',String(root.classList.contains('dark')));};apply();theme.addEventListener('click',()=>{let on=root.classList.toggle('dark');try{localStorage.setItem('buildiq-testing-theme',on?'dark':'light')}catch{}apply()});
function search(){const query=normalize(q.value);let n=0;for(const m of mods){m.hidden=!!query&&!query.split(/\s+/).every(t=>normalize(m.dataset.keywords).includes(t));if(!m.hidden)n++}status.textContent=query?(n?`Nalezené oblasti: ${n}. Hledání neprohledává odbornou databázi.`:'Nenalezen žádný modul. Zkuste jiné slovo nebo vymažte hledání.'):'Vyhledávání v rozcestníku modulů.';}
form.addEventListener('submit',e=>{e.preventDefault();search()});q.addEventListener('input',search);
})();
