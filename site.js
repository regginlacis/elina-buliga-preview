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

/* Forma */
var f=$("#form"),out=$("#status");
function err(id,inp,m){$("#"+id).textContent=m;inp.setAttribute("aria-invalid",m?"true":"false");if(m)inp.setAttribute("aria-describedby",id);return !m}
f.addEventListener("submit",function(ev){
  ev.preventDefault();
  var n=$("#f-name"),t=$("#f-tel"),ok=$("#f-ok"),d=t.value.replace(/\D/g,"");
  var a=err("e-name",n,n.value.trim()?"":"Ieraksti vārdu."),
      b=err("e-tel",t,d.length>=8&&d.length<=15?"":"Ieraksti tālruņa numuru, piemēram, 2X XXX XXX."),
      c=err("e-ok",ok,ok.checked?"":"Bez piekrišanas nevaram ar tevi sazināties.");
  if(!(a&&b&&c)){(!a?n:!b?t:ok).focus();return}
  var btn=$("button[type=submit]",f);btn.disabled=true;out.className="";out.textContent="Sūta…";
  var body=new URLSearchParams(new FormData(f)).toString();
  (location.protocol==="file:"||location.protocol==="about:"?Promise.reject():fetch("/",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:body}))
  .then(function(r){if(!r.ok)throw 0;f.reset();out.textContent="Paldies! Pieteikums nosūtīts. Es ar tevi sazināšos."})
  .catch(function(){
    out.className="bad";out.textContent="Pieteikumu neizdevās nosūtīt. Nosūti to WhatsApp vai zvani +371 22 333 681. ";
    var m="Sveika, Elīna! Mani sauc "+n.value.trim()+", tālrunis "+t.value.trim()+". Vēlos pieteikties bezmaksas sarunai."+(f.mekle.value?" Meklēju: "+f.mekle.value.toLowerCase()+".":"")+($("#f-msg").value.trim()?" "+$("#f-msg").value.trim():"");
    var l=el("a","btn","Nosūtīt WhatsApp");l.href="https://wa.me/37122333681?text="+encodeURIComponent(m);l.target="_blank";l.rel="noopener";out.append(l);
  }).then(function(){btn.disabled=false;out.focus()});
});
})();
