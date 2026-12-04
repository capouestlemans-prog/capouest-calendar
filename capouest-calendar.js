/* CAP OUEST - Open Web Calendar */
(function(){
"use strict";

function installerCapOuest(){
 if(typeof scheduler==="undefined"||!scheduler.templates){
  console.error("CAP OUEST : Scheduler indisponible");
  return;
 }

 function esc(t){
  const d=document.createElement("div");
  d.textContent=String(t??"");
  return d.innerHTML;
 }

 function heure(d){
  return String(d.getHours()).padStart(2,"0")+":"+
   String(d.getMinutes()).padStart(2,"0");
 }

 function cats(e){
  return(e.categories||[]).map(c=>String(c)
   .normalize("NFD").replace(/[\u0300-\u036f]/g,"")
   .toLowerCase());
 }

 function emoji(e){
  const c=cats(e);
  if(c.includes("voyage"))return"⛵";
  if(c.includes("education"))return"🔧";
  if(c.includes("reunion"))return"📅";
  return"";
 }

 function titre(e){
  const x=emoji(e),t=esc(e.text||"");
  return x?x+" "+t:t;
 }

 function avecHeures(e){
  return !!e.ical &&
   !/DTSTART;VALUE=DATE:/i.test(e.ical) &&
   e.start_date instanceof Date &&
   e.end_date instanceof Date;
 }

 function description(e){
  if(!e.ical)return"";

  const i=e.ical.replace(/\r?\n[ \t]/g,"");
  const m=i.match(
   /(?:^|\r?\n)DESCRIPTION(?:;[^:\r\n]*)?:([^\r\n]*)/i
  );

  if(!m)return"";

  return m[1]
   .replace(/\\n/gi,"\n")
   .replace(/\\,/g,",")
   .replace(/\\;/g,";")
   .replace(/\\\\/g,"\\");
 }

 function descHTML(e){
  let d=description(e);
  if(!d)return"";

  d=esc(d).replace(
   /^(SKIPPER\s*:.*)$/gmi,
   "<strong>$1</strong>"
  );

  return d.replace(/\n/g,"<br>");
 }

 /* GOOGLE AGENDA ANDROID */

 function googleDate(d){
  return d.toISOString()
   .replace(/[-:]/g,"")
   .replace(/\.\d{3}/,"");
 }

 function googleAgenda(e){
  const lieu=typeof e.location==="string"
   ?e.location:(e.location?.text||"");

  let u=
   "https://calendar.google.com/calendar/render?action=TEMPLATE"+
   "&text="+encodeURIComponent(e.text||"")+
   "&dates="+googleDate(e.start_date)+
   "/"+googleDate(e.end_date);

  if(lieu){
   u+="&location="+encodeURIComponent(lieu);
  }

  const d=description(e);

  if(d){
   u+="&details="+encodeURIComponent(d);
  }

  return u;
 }

 function adapterAjoutCalendrier(id){

  if(!/Android/i.test(navigator.userAgent))return;

  setTimeout(function(){

   const boutons=[
    ...document.querySelectorAll("a,button")
   ];

   const b=boutons.find(function(e){

    const t=(e.textContent||"")
     .trim()
     .toLowerCase()
     .normalize("NFD")
     .replace(/[\u0300-\u036f]/g,"");

    return t.includes("ajouter")&&
     (t.includes("calendrier")||
      t.includes("agenda"));
   });

   if(!b||b.dataset.capouestGoogle)return;

   b.dataset.capouestGoogle="1";

   b.addEventListener("click",function(ev){

    let evt=null;

    if(id){
     evt=scheduler.getEvent(id);
    }

    if(!evt){
     const etat=scheduler.getState();
     if(etat.select_id){
      evt=scheduler.getEvent(etat.select_id);
     }
    }

    if(!evt)return;

    ev.preventDefault();
    ev.stopPropagation();
    ev.stopImmediatePropagation();

    window.location.href=googleAgenda(evt);

   },true);

  },150);
 }

 /* VUE MOIS */

 scheduler.templates.event_bar_date=()=>"";

 scheduler.templates.event_bar_text=
  (s,e,x)=>titre(x);

 scheduler.templates.event_text=
  (s,e,x)=>titre(x);

 /* VUE LISTE */

 scheduler.templates.agenda_text=
  (s,e,x)=>titre(x);

 scheduler.templates.agenda_day=function(d){

  const j=[
   "Dim","Lun","Mar","Mer",
   "Jeu","Ven","Sam"
  ];

  return j[d.getDay()]+" "+
   String(d.getDate()).padStart(2,"0")+
   "/"+
   String(d.getMonth()+1).padStart(2,"0");
 };

 /* POPUP */

 scheduler.templates.quick_info_title=
 function(s,e,x){

  return '<span style="font-size:16px;'+
   'font-weight:600;">'+
   titre(x)+
   "</span>";
 };

 scheduler.templates.quick_info_date=()=>"";

 scheduler.templates.quick_info_content=
 function(s,e,x){

  let h="";

  if(avecHeures(x)){
   h+="<strong>Horaire :</strong> "+
    heure(x.start_date)+" - "+
    heure(x.end_date)+"<br>";
  }

  const l=typeof x.location==="string"
   ?x.location:x.location?.text||"";

  if(l){
   h+="<strong>Lieu :</strong> "+
    esc(l)+"<br><br>";
  }

  return h+descHTML(x);
 };

 /* CAP OUEST DANS LE TITRE */

 function titreCapOuest(){

  const t=document.querySelector(
   ".dhx_cal_date"
  );

  if(!t)return;

  const txt=t.textContent.trim();

  if(!txt.startsWith("CAP OUEST")){
   t.textContent="CAP OUEST • "+txt;
  }
 }

 /* JOURS COURTS */

 function joursCourts(){

  const j
