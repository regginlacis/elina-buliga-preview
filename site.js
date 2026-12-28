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

/* Pieteikuma logs: atveras tikai no pogām */
var logs=$("#logs");
[].forEach.call(document.querySelectorAll('a[href="#pieteikties"]'),function(a){a.addEventListener("click",function(e){if(!logs.showModal)return logs.setAttribute("open","");e.preventDefault();shut();if(!logs.open)logs.showModal()})});
$(".x",logs).addEventListener("click",function(){logs.close?logs.close():logs.removeAttribute("open")});
logs.addEventListener("click",function(e){if(e.target===logs)logs.close()});

/* Piedāvājums: vienu reizi apmeklējumā, pēc 15 s vai kad lapa patīta uz leju */
var offer=$("#offer"),seen=false,t0=Date.now();
try{seen=!!sessionStorage.getItem("offer")}catch(e){}
function hideOffer(){offer.classList.remove("on");setTimeout(function(){offer.hidden=true},350)}
function showOffer(){
  if(seen||logs.open||document.hidden)return;
  seen=true;try{sessionStorage.setItem("offer","1")}catch(e){}
  offer.hidden=false;offer.offsetWidth;offer.classList.add("on");
}
setTimeout(showOffer,15000);
addEventListener("scroll",function(){if(!seen&&scrollY>innerHeight*1.2&&Date.now()-t0>4000)showOffer()},{passive:true});
$(".x",offer).addEventListener("click",hideOffer);
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!offer.hidden)hideOffer()});
[].forEach.call(document.querySelectorAll('a[href="#pieteikties"]'),function(a){a.addEventListener("click",function(){seen=true;hideOffer()})});

/* Forma. Netlify to saņem pats (data-netlify). GitHub priekšskatījumā nav, kas saņem, tāpēc uzreiz piedāvā WhatsApp */
var canSend=/^https?:$/.test(location.protocol)&&!/\.github\.io$/.test(location.hostname);
var f=$("#form"),out=$("#status");
function err(id,inp,m){$("#"+id).textContent=m;inp.setAttribute("aria-invalid",m?"true":"false");if(m)inp.setAttribute("aria-describedby",id);return !m}
f.addEventListener("submit",function(ev){
  ev.preventDefault();
  var n=$("#f-name"),t=$("#f-tel"),ok=$("#f-ok"),d=t.value.replace(/\D/g,"");
  var a=err("e-name",n,n.value.trim()?"":"Ieraksti vārdu."),
      b=err("e-tel",t,d.length>=8&&d.length<=15&&/^[+\d\s().-]+$/.test(t.value.trim())?"":"Ieraksti tālruņa numuru, piemēram, 2X XXX XXX."),
      c=err("e-ok",ok,ok.checked?"":"Bez piekrišanas nevaram ar tevi sazināties.");
  if(!(a&&b&&c)){(!a?n:!b?t:ok).focus();return}
  var btn=$("button[type=submit]",f);btn.disabled=true;out.className="";out.textContent="Sūta…";
  var body=new URLSearchParams(new FormData(f)).toString();
  var stop=window.AbortController?new AbortController():null,tm=setTimeout(function(){stop&&stop.abort()},12000);
  (!canSend?Promise.reject():fetch("/",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:body,signal:stop?stop.signal:undefined}))
  .then(function(r){if(!r.ok)throw 0;f.reset();out.textContent="Paldies! Pieteikums nosūtīts. Es ar tevi sazināšos."})
  .catch(function(){
    out.className=canSend?"bad":"";out.textContent=canSend?"Pieteikumu neizdevās nosūtīt. Nosūti to WhatsApp vai zvani 22 333 681.":"Pieteikums ir sagatavots. Nosūti to Elīnai WhatsApp vai zvani 22 333 681.";
    var m="Sveika, Elīna! Mani sauc "+n.value.trim()+", tālrunis "+t.value.trim()+". Vēlos pieteikties bezmaksas sarunai."+(f.mekle.value?" Meklēju: "+f.mekle.value.toLowerCase()+".":"")+($("#f-msg").value.trim()?" "+$("#f-msg").value.trim():"");
    var l=el("a","btn","Nosūtīt WhatsApp");l.href="https://wa.me/37122333681?text="+encodeURIComponent(m);l.target="_blank";l.rel="noopener";out.append(l);
  }).then(function(){clearTimeout(tm);btn.disabled=false;out.focus()});
});
})();
