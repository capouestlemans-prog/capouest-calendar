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

 /* EXTRACTION EQUIPAGE */
 function equipage(e){
  const d=description(e);
  if(!d)return"";

  const lignes=d.split(/\r?\n/);

  const ligne=lignes.find(x=>
   /^ÉQUIPAGE\s*:/i.test(x.trim())
  );

  if(!ligne)return"";

  return ligne.replace(/^ÉQUIPAGE\s*:\s*/i,"").trim();
 }

 /* TELEPHONES CLIQUABLES */
 function telephones(h){
  return h.replace(
   /(?:\+33[\s.\-]?[1-9]|0[1-9])(?:[\s.\-]?\d{2}){4}/g,
   function(n){
    const tel=n.replace(/[\s.\-]/g,"");
    return '<a href="tel:'+tel+'">'+n+"</a>";
   }
  );
 }

 function descHTML(e){
  let d=description(e);
  if(!d)return"";

  d=esc(d).replace(
   /^(SKIPPER\s*:.*)$/gmi,
   "<strong>$1</strong>"
  );

  return telephones(d.replace(/\n/g,"<br>"));
 }

 /* MOIS */
 scheduler.templates.event_bar_date=()=>"";
 scheduler.templates.event_bar_text=(s,e,x)=>titre(x);
 scheduler.templates.event_text=(s,e,x)=>titre(x);

 /* LISTE : TITRE + LIEU + EQUIPAGE */
 scheduler.templates.agenda_text=function(s,e,x){
  const infos=[titre(x)];

  const lieu=typeof x.location==="string"
   ?x.location:(x.location?.text||"");

  if(lieu){
   infos.push("📍 "+esc(lieu));
  }

  const noms=equipage(x);

  if(noms){
   infos.push("👥 "+esc(noms));
  }

  return infos.join(" | ");
 };

 scheduler.templates.agenda_day=function(d){
  const j=["Dim","Lun","Mar","Mer","Jeu","Ven","Sam"];

  return j[d.getDay()]+" "+
   String(d.getDate()).padStart(2,"0")+"/"+
   String(d.getMonth()+1).padStart(2,"0");
 };

 /* POPUP */
 scheduler.templates.quick_info_title=(s,e,x)=>
  '<span style="font-size:16px;font-weight:600;">'+
  titre(x)+"</span>";

 scheduler.templates.quick_info_date=()=>"";

 scheduler.templates.quick_info_content=function(s,e,x){
  let h="";

  if(avecHeures(x)){
   h+="<strong>Horaire :</strong> "+
    heure(x.start_date)+" - "+
    heure(x.end_date)+"<br>";
  }

  const l=typeof x.location==="string"
   ?x.location:x.location?.text||"";

  if(l){
   const maps=
    "https://www.google.com/maps/search/?api=1&query="+
    encodeURIComponent(l);

   h+='<strong>Lieu :</strong> '+
    '<a href="'+maps+
    '" target="_blank" rel="noopener noreferrer">'+
    esc(l)+'</a><br><br>';
  }

  return h+descHTML(x);
 };

 /* TITRE CAP OUEST */
 function titreCapOuest(){
  const t=document.querySelector(".dhx_cal_date");
  if(!t)return;

  const txt=t.textContent.trim();

  if(!txt.startsWith("CAP OUEST")){
   t.textContent="CAP OUEST • "+txt;
  }
 }

 /* JOURS COURTS */
 function joursCourts(){
  const j={
   "Lundi":"Lun",
   "Mardi":"Mar",
   "Mercredi":"Mer",
   "Jeudi":"Jeu",
   "Vendredi":"Ven",
   "Samedi":"Sam",
   "Dimanche":"Dim"
  };

  document.querySelectorAll(".dhx_scale_bar").forEach(e=>{
   const n=e.getAttribute("aria-label");
   if(j[n])e.textContent=j[n];
  });
 }

 /* NUMEROS CENTRES */
 function centrerJours(){
  document.querySelectorAll(".dhx_month_head").forEach(e=>{
   e.style.setProperty("display","flex","important");
   e.style.setProperty("justify-content","center","important");
   e.style.setProperty("align-items","center","important");
   e.style.setProperty("padding","0","important");
  });
 }

 /* AGENDA -> LISTE */
 function renommerListe(){
  const a=document.querySelector(
   '.dhx_cal_tab[name="agenda_tab"]'
  );

  if(a)a.textContent="LISTE";
 }

 /* DOSSIERS */
 function ajouterDossiers(){
  if(document.getElementById("capouest-dossiers"))return;

  const liste=document.querySelector(
   '.dhx_cal_tab[name="agenda_tab"]'
  );

  if(!liste)return;

  const a=document.createElement("a");
  a.id="capouest-dossiers";

  a.href=
   "https://capouest.girofle.cloud/s/p3sBSXWeX2CcgcT?path=/";

  a.target="_blank";
  a.rel="noopener noreferrer";

  a.innerHTML=
   '<span style="font-size:15px;margin-right:5px">▱</span>DOSSIERS';

  a.style.cssText=
   "position:absolute;"+
   "left:"+(liste.offsetLeft+liste.offsetWidth+8)+"px;"+
   "top:"+liste.offsetTop+"px;"+
   "height:"+liste.offsetHeight+"px;"+
   "box-sizing:border-box;padding:0 12px;"+
   "border:1px solid #0795d2;background:#fff;"+
   "color:#0795d2;font:bold 12px Arial,sans-serif;"+
   "text-decoration:none;display:flex;"+
   "align-items:center;justify-content:center;"+
   "white-space:nowrap;z-index:20";

  liste.parentElement.appendChild(a);
 }

 function appliquerAffichage(){
  titreCapOuest();
  renommerListe();
  joursCourts();
  centrerJours();
  ajouterDossiers();
 }

 appliquerAffichage();

 scheduler.attachEvent("onViewChange",function(){
  setTimeout(appliquerAffichage,100);
  return true;
 });

 console.log("CAP OUEST : personnalisation installée");
}

setTimeout(installerCapOuest,1500);
})();
