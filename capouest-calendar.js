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
   .normalize("NFD")
   .replace(/[\u0300-\u036f]/g,"")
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
   /^ÉQUIPAGE\s*:/i.test(x.trim())
  );

  return ligne
   ?ligne.replace(/^ÉQUIPAGE\s*:\s*/i,"").trim()
   :"";
 }

 /* TELEPHONES */
 function telephones(h){
  return h.replace(
   /(?:\+33[\s.\-]?[1-9]|0[1-9])(?:[\s.\-]?\d{2}){4}/g,
   n=>'<a href="tel:'+
    n.replace(/[\s.\-]/g,"")+'">'+n+"</a>"
