/* CAP OUEST - Open Web Calendar */
(function(){
"use strict";

function installerCapOuest(){

 if(typeof scheduler==="undefined"||!scheduler.templates){
  console.error("CAP OUEST : Scheduler indisponible");
  return;
 }

 if(window.capOuestInstalle)return;
 window.capOuestInstalle=true;

 function esc(t){
  const d=document.createElement("div");
  d.textContent=String(t??"");
  return d.innerHTML;
 }

 function heure(d){
  return String(d.getHours()).padStart(2,"0")+":"+
   String(d.getMinutes()).padStart(2,"0");
 }

 function normaliser(t){
  return String(t||"")
   .normalize("NFD")
   .replace(/[\u0300-\u036f]/g,"")
   .toLowerCase();
 }

 function cats(e){
  const c=e.categories||[];
  return (Array.isArray(c)?c:[c]).map(normaliser);
 }

 function emoji(e){
  const c=cats(e);
  if(c.includes("voyage"))return"⛵";
  if(c.includes("education"))return"🔧";
  if(c.includes("reunion"))return"📅";
  return"";
 }

 function titre(e){
  const x=emoji(e);
  const t=esc(e.text||"");
  return x?x+" "+t:t;
 }

 function lieu(e){
  return typeof e.location==="string"
   ?e.location:(e.location?.text||"");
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

 /* EQUIPAGE */
 function equipage(e){
  const d=description(e);
  if(!d)return"";

  const ligne=d.split(/\r?\n/).find(x=>
   /^equipage\s*:/i.test(normaliser(x.trim()))
  );

  return ligne
   ?ligne.replace(/^[^:]*:\s*/,"").trim()
   :"";
 }

 /* TELEPHONES CLIQUABLES */
 function telephones(h){
  return h.replace(
   /(?:\+33[\s.\-]?[1-9]|0[1-9])(?:[\s.\-]?\d{2}){4}/g,
   n=>'<a href="tel:'+
    n.replace(/[\s.\-]/g,"")+'">'+n+"</a>"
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

 /* VUE MOIS */
 scheduler.templates.event_bar_date=()=>"";
 scheduler.templates.event_bar_text=(s,e,x)=>titre(x);
 scheduler.templates.event_text=(s,e,x)=>titre(x);

 /* VUE LISTE */
 scheduler.templates.agenda_text=function(s,e,x){
  const infos=[titre(x)];

  const l=lieu(x);
  if(l)infos.push("📍 "+esc(l));

  const noms=equipage(x);
  if(noms)infos.push("👥 "+esc(noms));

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

  const l=lieu(x);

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

  if(a&&a.textContent!=="LISTE"){
   a.textContent="LISTE";
  }
 }

 /* DOSSIERS */
 function ajouterDossiers(){
  const liste=document.querySelector(
   '.dhx_cal_tab[name="agenda_tab"]'
  );

  if(!liste||!liste.parentElement)return;

  const parent=liste.parentElement;
  let a=document.getElementById("capouest-dossiers");

  if(!a){
   a=document.createElement("a");
   a.id="capouest-dossiers";
   a.href=
    "https://capouest.girofle.cloud/s/p3sBSXWeX2CcgcT?path=/";
   a.target="_blank";
   a.rel="noopener noreferrer";

   a.innerHTML=
    '<span style="font-size:15px;margin-right:5px">▱</span>DOSSIERS';
  }

  if(a.parentElement!==parent){
   parent.appendChild(a);
  }

  const css=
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

  if(a.style.cssText!==css){
   a.style.cssText=css;
  }
 }

 /* GESTION DES DATES */
 function dateCourte(d){
  return String(d.getDate()).padStart(2,"0")+"/"+
   String(d.getMonth()+1).padStart(2,"0");
 }

 function finIncluse(e){
  const d=new Date(e.end_date);
  d.setDate(d.getDate()-1);
  return d;
 }

 function estSortieMulti(e){
  if(!e||!cats(e).includes("voyage"))return false;

  if(!(e.start_date instanceof Date)||
     !(e.end_date instanceof Date))return false;

  if(!e.ical||
     !/DTSTART;VALUE=DATE:/i.test(e.ical))return false;

  return finIncluse(e)>e.start_date;
 }

 function cleDate(d){
  return d.getFullYear()+"-"+
   String(d.getMonth()+1).padStart(2,"0")+"-"+
   String(d.getDate()).padStart(2,"0");
 }

 function clePeriode(e){
  return cleDate(e.start_date)+"_"+
   cleDate(finIncluse(e));
 }

 function libellePeriode(e){
  return dateCourte(e.start_date)+
   " → "+dateCourte(finIncluse(e));
 }

 /* REGROUPEMENT */
 let regroupementEnCours=false;

 function regrouperSorties(){
  if(regroupementEnCours)return;

  const data=document.querySelector(".dhx_cal_data");
  if(!data)return;

  const jours=[...data.querySelectorAll(
   ".dhx_cal_agenda_day:not([data-capouest-groupe])"
  )];

  if(!jours.length)return;

  const groupes=new Map();
  const vus=new Set();

  /* Préparer les regroupements */
  jours.forEach(jour=>{
   const lignes=[...jour.querySelectorAll(
    ".dhx_cal_agenda_event_line[data-event-id]"
   )];

   lignes.forEach(ligne=>{
    const id=ligne.dataset.eventId;

    let ev;
    try{
     ev=scheduler.getEvent(id);
    }catch(err){
     return;
    }

    if(!estSortieMulti(ev))return;

    const cle=clePeriode(ev);

    if(!groupes.has(cle)){
     groupes.set(cle,{
      ev:ev,
      elements:[]
     });
    }

    if(!vus.has(id)){
     vus.add(id);
     groupes.get(cle).elements.push({
      ligne:ligne,
      jour:jour
     });
    }else{
     ligne.dataset.capouestDoublon="1";
    }
   });
  });

  if(!groupes.size)return;

  regroupementEnCours=true;

  try{

   /* Créer les groupes par période */
   groupes.forEach(groupe=>{
    const elements=groupe.elements;
    if(!elements.length)return;

    const premier=elements[0];
    const jour=premier.jour;
    const parent=jour.parentElement;

    if(!parent)return;

    const header=jour.querySelector(
     ".dhx_cal_agenda_day_header"
    );

    const zone=jour.querySelector(
     ".dhx_cal_agenda_day_events"
    );

    if(!header||!zone)return;

    const nouveau=jour.cloneNode(false);
    nouveau.removeAttribute("id");
    nouveau.dataset.capouestGroupe="1";

    const h=header.cloneNode(false);
    h.textContent=libellePeriode(groupe.ev);

    const z=zone.cloneNode(false);

    elements.forEach(item=>{
     z.appendChild(item.ligne);
    });

    nouveau.appendChild(h);
    nouveau.appendChild(z);

    parent.insertBefore(nouveau,jour);
   });

   /* Masquer les doublons */
   jours.forEach(jour=>{
    jour.querySelectorAll(
     '[data-capouest-doublon="1"]'
    ).forEach(ligne=>{
     ligne.style.display="none";
    });

    const lignes=[...jour.querySelectorAll(
     ".dhx_cal_agenda_event_line"
    )];

    if(lignes.length&&
       lignes.every(l=>l.style.display==="none")){
     jour.style.display="none";
    }

    if(!lignes.length){
     jour.style.display="none";
    }
   });

  }finally{
   regroupementEnCours=false;
  }
 }

 /* APPLICATION DES PERSONNALISATIONS */
 function appliquerAffichage(){
  titreCapOuest();
  renommerListe();
  joursCourts();
  centrerJours();
  ajouterDossiers();
  regrouperSorties();
 }

 /* ACTUALISATION DIFFERÉE */
 let minuterie=null;

 function planifierAffichage(){
  clearTimeout(minuterie);

  minuterie=setTimeout(function(){
   appliquerAffichage();
  },120);
 }

 /* PREMIER AFFICHAGE */
 planifierAffichage();

 /* CHANGEMENT DE VUE */
 scheduler.attachEvent("onViewChange",function(){
  planifierAffichage();
  return true;
 });

 /* OBSERVATION DES RENDUS */
 const data=document.querySelector(".dhx_cal_data");

 if(data){
  const observer=new MutationObserver(function(mutations){
   if(regroupementEnCours)return;

   const nouveauRendu=mutations.some(m=>
    [...m.addedNodes].some(n=>
     n.nodeType===1 &&
     (
      n.matches?.(".dhx_cal_agenda_day")||
      n.querySelector?.(".dhx_cal_agenda_day")
     )
    )
   );

   if(nouveauRendu){
    planifierAffichage();
   }
  });

  observer.observe(data,{
   childList:true,
   subtree:true
  });
 }

 /* OBSERVATION NAVIGATION */
 const container=document.querySelector(
  ".dhx_cal_container"
 );

 if(container){
  const navObserver=new MutationObserver(function(){
   const liste=document.querySelector(
    '.dhx_cal_tab[name="agenda_tab"]'
   );

   if(liste){
    const b=document.getElementById(
     "capouest-dossiers"
    );

    if(!b||b.parentElement!==liste.parentElement){
     planifierAffichage();
    }
   }
  });

  navObserver.observe(container,{
   childList:true,
   subtree:true
  });
 }

 console.log(
  "CAP OUEST : personnalisation installée"
 );
}

setTimeout(installerCapOuest,1500);
})();
