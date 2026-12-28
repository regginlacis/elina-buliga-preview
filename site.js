(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s)};
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e}

/* Galvene: augšā tā ir daļa no pirmā bloka, ritinot dabū baltu fonu */
var nav=$("#nav");
function top(){nav.classList.toggle("stuck",scrollY>24)}
addEventListener("scroll",top,{passive:true});top();

/* Telefona josla, kad nav redzams ne sākums, ne forma */
if("IntersectionObserver" in window){
  var bar=$("#bar"),seen={};
  var bo=new IntersectionObserver(function(es){es.forEach(function(e){seen[e.target.id]=e.isIntersecting});var v=!seen.sakums&&!seen.pieteikties;bar.classList.toggle("on",v);document.body.classList.toggle("has-bar",v)});
  bo.observe($("#sakums"));bo.observe($("#pieteikties"));
}

/* Izvēlne telefonā */
var menu=$(".menu",nav);
function shut(){nav.classList.remove("open");menu.setAttribute("aria-expanded","false")}
menu.addEventListener("click",function(){menu.setAttribute("aria-expanded",String(nav.classList.toggle("open")))});
$("nav",nav).addEventListener("click",shut);
document.addEventListener("click",function(e){if(!nav.contains(e.target))shut()});

/* Piedāvājums: vienu reizi apmeklējumā, pēc 15 s vai kad lapa patīta uz leju */
var f=$("#form"),inForm=false;
new IntersectionObserver(function(e){inForm=e[0].isIntersecting;if(inForm&&!offer.hidden)hideOffer()}).observe(f);
var offer=$("#offer"),shown=false,t0=Date.now();
try{shown=!!sessionStorage.getItem("offer")}catch(e){}
function hideOffer(){offer.classList.remove("on");setTimeout(function(){offer.hidden=true},350)}
function showOffer(){
  if(shown||document.hidden||f.contains(document.activeElement)||f.getBoundingClientRect().top<innerHeight)return;
  shown=true;try{sessionStorage.setItem("offer","1")}catch(e){}
  offer.hidden=false;offer.offsetWidth;offer.classList.add("on");
}
setTimeout(showOffer,15000);
addEventListener("scroll",function(){if(!shown&&scrollY>innerHeight*1.2&&Date.now()-t0>4000)showOffer()},{passive:true});
$(".x",offer).addEventListener("click",hideOffer);
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!offer.hidden)hideOffer()});
[].forEach.call(document.querySelectorAll('a[href="#pieteikties"]'),function(a){a.addEventListener("click",function(){shown=true;hideOffer()})});

/* Forma. Ieraksti SUTIT_UZ adresi, un pieteikumi sāk pienākt:
   "/" ja lapa ir Netlify (e-pastu norāda Netlify paneļa Forms sadaļā), vai cita formu servisa adrese.
   KLIENTA E-PASTS / ADRESE JĀIELIEK ŠEIT PIRMS PALAIŠANAS. Kamēr tukšs, forma atver paldies lapu, bet nekas netiek nosūtīts. */
var SUTIT_UZ="";
var out=$("#status");
function err(id,el,msg){$("#"+id).textContent=msg;el.setAttribute("aria-invalid",msg?"true":"false");return !msg}
f.addEventListener("submit",function(ev){
  ev.preventDefault();
  var n=$("#f-name"),t=$("#f-tel"),d=t.value.replace(/\D/g,"");
  var a=err("e-name",n,n.value.trim()?"":"Ieraksti vārdu."),
      b=err("e-tel",t,d.length>=8&&d.length<=15&&/^[+\d\s().-]+$/.test(t.value.trim())?"":"Ieraksti tālruņa numuru, piemēram, 2X XXX XXX.");
  if(!(a&&b)){(!a?n:t).focus();return}
  if(!SUTIT_UZ){location.href="paldies.html";return}
  var btn=$("button[type=submit]",f);btn.disabled=true;out.className="";out.textContent="Sūta…";
  var stop=new AbortController(),tm=setTimeout(function(){stop.abort()},12000);
  fetch(SUTIT_UZ,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded",Accept:"application/json"},body:new URLSearchParams(new FormData(f)).toString(),signal:stop.signal})
  .then(function(r){if(!r.ok)throw 0;location.href="paldies.html"})
  .catch(function(){out.className="bad";out.textContent="Pieteikumu neizdevās nosūtīt. Zvani 22 333 681.";btn.disabled=false;out.focus()})
  .then(function(){clearTimeout(tm)});
});

/* Virsraksts: burti iznirst pa vienam */
var h=$("h1"),k=0;
(function split(el){[].slice.call(el.childNodes).forEach(function(c){
  if(c.nodeType===1)return split(c);
  var fr=document.createDocumentFragment();
  c.textContent.split(/(\s+)/).forEach(function(w){
    if(!w.trim()){fr.append(w);return}
    var s=document.createElement("span");s.className="w";s.setAttribute("aria-hidden","true");
    w.split("").forEach(function(ch){var i=document.createElement("i");i.textContent=ch;i.style.setProperty("--i",k++);s.append(i)});
    fr.append(s)});
  c.replaceWith(fr)})})(h);
/* Bildes viegli seko peles kustībai */
var sc=$(".scene");
if(matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)").matches)$("#sakums").addEventListener("pointermove",function(e){sc.style.setProperty("--x",(e.clientX/innerWidth-.5).toFixed(3));sc.style.setProperty("--y",(e.clientY/innerHeight-.5).toFixed(3))});
})();
