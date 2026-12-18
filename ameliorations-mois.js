/* CAP OUEST - améliorations de la vue Mois, sans changer le calendrier source. */
(() => {
 'use strict';
 const style=document.createElement('style');
 style.textContent=`
 .week-day.today-cell{background:#d9efff!important;box-shadow:inset 0 0 0 2px #0874c7}
 .week-day.today-cell>span{display:inline-flex;align-items:center;justify-content:center;border-radius:50%;background:#075296;color:#fff;min-width:1.7em;height:1.7em}
 .span-event{position:absolute}
 .month-availability{position:absolute;right:3px;top:2px;width:9px;height:9px;border-radius:50%;border:1px solid white;pointer-events:none;box-shadow:0 0 0 1px #ffffff77}
 .month-availability.available{background:#28b463}.month-availability.limited{background:#f6ae2d}.month-availability.full{background:#e24a4a}
 .month-preview{
 position:fixed;
 z-index:9999;
 max-width:min(520px,calc(100vw - 20px));
 background:#fff;
 color:#123d72;
 border:1px solid #a4c9e1;
 border-radius:12px;
 padding:22px 26px;
 box-shadow:0 9px 26px #0004;
 font:clamp(20px,1.5vw,25px)/1.5 Arial,sans-serif;
 pointer-events:none;
 white-space:pre-line;
 overflow-wrap:anywhere;
}

.month-preview strong{
 display:block;
 font-size:clamp(26px,2vw,34px);
 margin-bottom:12px;
}
 .more-event{min-height:17px;min-width:32px;font-size:12px;padding:1px 3px}
 #dayDialog .day-event{padding:14px 10px;min-height:48px;border-radius:5px;margin:3px 0}
 @media(max-width:700px){.more-event{min-height:17px;min-width:26px;font-size:11px;padding:1px 2px}}
 `;
 document.head.append(style);
 const preview=document.createElement('div');preview.className='month-preview';preview.hidden=true;document.body.append(preview);
 const fine=()=>matchMedia('(hover:hover) and (pointer:fine)').matches;
 function resolveEvent(button){
  if(typeof events==='undefined'||typeof icons==='undefined')return null;
  return events.find(e=>(icons[e.category]||'📌')+' '+e.title===button.textContent.trim())||null;
 }
 function status(title){
  const m=String(title).match(/\b(?:reste|restent)\s*[:\-]?\s*(\d+)\s*places?\b/i);
  if(m){const n=Number(m[1]);return {kind:n===0?'full':n<=2?'limited':'available',text:n===0?'Complet':n+' place'+(n>1?'s':'')+' restante'+(n>1?'s':'')}}
  if(/\bcomplet(?:e|s|es)?\b/i.test(title))return {kind:'full',text:'Complet'};
  return null;
 }
 function format(e){
  const lines=[e.title];
  if(typeof range==='function'&&typeof fmt==='function'){const r=range(e);lines.push('📅 '+fmt(r.a)+(r.b>r.a?' au '+fmt(r.b):''))}
  const loc=String(e.extendedProps?.location||'').trim();if(loc)lines.push('📍 '+loc);
  if(typeof listFields==='function'){
   const f=listFields(e);if(f.skipper)lines.push('Skipper : '+f.skipper);if(f.equipe)lines.push('Équipage : '+f.equipe);
  }
  const s=status(e.title);if(s)lines.push('● '+s.text);
  return lines;
 }
 let timer=0,active=null;
 function hide(){clearTimeout(timer);active=null;preview.hidden=true}
 function move(ev){if(preview.hidden)return;const w=preview.offsetWidth,h=preview.offsetHeight;preview.style.left=Math.max(8,Math.min(innerWidth-w-8,ev.clientX+16))+'px';preview.style.top=Math.max(8,Math.min(innerHeight-h-8,ev.clientY+18))+'px'}
 function enhance(){
  const month=document.querySelector('#months .month');if(!month)return;
  const date=typeof today!=='undefined'?today:new Date();
  month.querySelectorAll('.week-grid').forEach(week=>{
   const cells=[...week.querySelectorAll('.week-day')];
   cells.forEach((cell,i)=>{
    const label=cell.querySelector('span')?.textContent.trim();
    if(!label||cell.classList.contains('muted'))return;
    const displayed=month.querySelector('h2 span')?.textContent||'';
    const currentLabel=date.toLocaleDateString('fr-FR',{month:'long',year:'numeric'});
    if(displayed.toLocaleLowerCase('fr-FR')===currentLabel.toLocaleLowerCase('fr-FR')&&Number(label)===date.getDate())cell.classList.add('today-cell');
   });
  });
  month.querySelectorAll('.span-event').forEach(button=>{
   if(button.dataset.enhancedMonth==='1')return;
   button.dataset.enhancedMonth='1';
   const e=resolveEvent(button);if(!e)return;
   const s=status(e.title);
   if(s){button.style.paddingRight='17px';const dot=document.createElement('span');dot.className='month-availability '+s.kind;dot.setAttribute('aria-hidden','true');button.append(dot);button.setAttribute('aria-label',button.textContent+' - '+s.text)}
   if(fine()){
    button.addEventListener('mouseenter',ev=>{hide();active=button;timer=setTimeout(()=>{if(active!==button)return;const lines=format(e);preview.replaceChildren();const heading=document.createElement('strong');heading.textContent=lines.shift();preview.append(heading,document.createTextNode(lines.join('\n')));preview.hidden=false;move(ev)},300)});
    button.addEventListener('mousemove',move);
    button.addEventListener('mouseleave',hide);
    button.addEventListener('click',hide);
   }
  });
 }
 const months=document.getElementById('months');if(!months)return;
 const observer=new MutationObserver(()=>{hide();enhance()});observer.observe(months,{childList:true,subtree:false});
 enhance();
 document.getElementById('monthTab')?.addEventListener('click',hide);
 document.getElementById('listTab')?.addEventListener('click',hide);
 window.addEventListener('scroll',hide,{passive:true});
 window.addEventListener('resize',hide);
})();
