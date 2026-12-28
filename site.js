(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
var RGB={r:[255,92,74],y:[255,200,70],g:[117,247,184]};

/* LED lampa: punktu režģis, kas iedegas no centra uz malām */
function Lamp(c){
  var x=c.getContext("2d"),on=0,to=0,col=RGB.g,raf=0,dots=[],S=0,step=0;
  function size(){
    var w=c.getBoundingClientRect().width; if(!w)return;
    var d=Math.min(devicePixelRatio||1,2); S=c.width=c.height=Math.round(w*d);
    var n=w<100?9:15; step=S/n; dots=[];
    for(var j=-n;j<=n;j++)for(var i=-n;i<=n;i++){
      var px=(i+(j%2?.5:0))*step,py=j*step*.866,q=Math.hypot(px,py)/(S/2);
      if(q<.93)dots.push([S/2+px,S/2+py,q]);
    }
    draw();
  }
  function draw(){
    x.clearRect(0,0,S,S);
    if(on>.01){x.fillStyle="rgba("+col+","+(.2*on)+")";x.beginPath();x.arc(S/2,S/2,S/2,0,7);x.fill()}
    for(var k=0;k<dots.length;k++){
      var p=dots[k],l=Math.max(0,Math.min(1,on*1.9-p[2]*.9));
      x.fillStyle=l>.02?"rgba("+col+","+(.14+.86*l)+")":"rgba(190,220,205,.13)";
      x.beginPath();x.arc(p[0],p[1],step*(.27+.12*l),0,7);x.fill();
    }
  }
  function tick(){on+=(to-on)*.14;if(Math.abs(to-on)<.008){on=to;draw();raf=0;return}draw();raf=requestAnimationFrame(tick)}
  this.set=function(k,v){if(k)col=RGB[k];to=v;if(calm){on=to;draw()}else if(!raf)raf=requestAnimationFrame(tick)};
  this.flash=function(k){col=RGB[k];on=calm?1:.25;this.set(k,1)};
  size(); addEventListener("resize",size);
}

var hero=new Lamp($("#heroLamp"));
if(calm)hero.flash("g");
else{hero.flash("r");setTimeout(function(){hero.flash("y")},650);setTimeout(function(){hero.flash("g")},1300)}

/* Tests */
var sig={};$$("[data-lamp]").forEach(function(c){sig[c.dataset.lamp]=new Lamp(c)});
function light(k){["r","y","g"].forEach(function(n){sig[n].set(n,n===k?1:0)})}
var Q=[
 {t:"Cik laika nedēļā vari tam atvēlēt?",a:[["Dažas stundas vai vairāk",2],["Vēl nezinu",1],["Gandrīz nemaz",0]]},
 {t:"Kā jūties, uzrunājot cilvēkus?",a:[["Man patīk iepazīties un runāt",2],["Jāpierod, bet gribu iemācīties",1],["Negribu to darīt",0]],stop:1},
 {t:"Ienākumi šeit nav garantēti. Vai tas tev der?",a:[["Jā, saprotu",2],["Gribu vispirms saprast, kā tos aprēķina",1],["Nē, man vajag drošu algu",0]],stop:1},
 {t:"Ko tu meklē?",a:[["Savu biznesu ar komandu",2],["Papildu ienākumus",2],["Tikai produktus sev",0]]}
];
var R={
 g:["Zaļā gaisma.","Tev ir laiks, tu gribi runāt ar cilvēkiem un saproti, ka rezultāts jānopelna. Nākamais solis ir saruna.","Pieteikties bezmaksas sarunai"],
 y:["Dzeltenā gaisma.","Tev vēl ir jautājumi, un tas ir labi. Izrunāsim tos, pirms ko izlem. Saruna ne pie kā nesaista.","Uzdot jautājumus Elīnai"],
 r:["Sarkanā gaisma.","Izskatās, ka šobrīd tas nav tev, un labāk to zināt jau tagad. Ja kas mainās, vari pārbaudīt vēlreiz.","Tomēr gribu parunāt"]
};
var quiz=$("#quiz"),i=0,ans=[];
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e}
function show(focus){
  quiz.textContent="";var q=Q[i];
  quiz.append(el("p","q-n",(i+1)+". jautājums no "+Q.length));
  var h=el("h3","q-t",q.t);h.tabIndex=-1;quiz.append(h);
  var o=el("div","opts");
  q.a.forEach(function(a){var b=el("button","",a[0]);b.type="button";b.onclick=function(){ans[i]=a;light("ryg"[a[1]]);i++;i<Q.length?show(1):result()};o.append(b)});
  quiz.append(o);
  if(i){var b=el("button","back","Iepriekšējais jautājums");b.type="button";b.onclick=function(){i--;light(i?"ryg"[ans[i-1][1]]:"");show(1)};quiz.append(b)}
  if(focus)h.focus({preventScroll:true});
}
function result(){
  var sum=0,stop=false;ans.forEach(function(a,n){sum+=a[1];if(Q[n].stop&&a[1]===0)stop=true});
  var k=stop||sum<=3?"r":sum>=7?"g":"y";
  /* zaļo gaismu nedod, ja kaut viena atbilde bija "nē" */
  if(k==="g"&&ans.some(function(a){return a[1]===0}))k="y";
  light(k);quiz.textContent="";
  var w=el("div","res"),h=el("h3","q-t",R[k][0]);h.tabIndex=-1;w.append(h,el("p","",R[k][1]));
  var ac=el("div","acts"),go=el("a","btn",R[k][2]);go.href="#pieteikties";
  var again=el("button","back","Atbildēt vēlreiz");again.type="button";again.onclick=function(){i=0;ans=[];light("");$("#f-test").value="";$("#picked").hidden=true;show(1)};
  ac.append(go,again);w.append(ac);quiz.append(w);h.focus({preventScroll:true});
  $("#f-test").value=R[k][0]+" "+ans.map(function(a,n){return Q[n].t+" "+a[0]}).join(" | ");
  var p=$("#picked");p.textContent="Pieteikumam pievienosim tavas testa atbildes: "+R[k][0].toLowerCase();p.hidden=false;
}
show();

/* Soļu lampas iedegas, kad kļūst redzamas */
var st=$$("[data-step]").map(function(c){return[c,new Lamp(c)]});
if("IntersectionObserver" in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;
    st.forEach(function(s,n){if(s[0]===e.target)setTimeout(function(){s[1].set(s[0].dataset.step,1)},calm?0:n*280)});io.unobserve(e.target)})},{threshold:.6});
  st.forEach(function(s){io.observe(s[0])});
  var bar=$("#bar"),seen={};
  var bo=new IntersectionObserver(function(es){es.forEach(function(e){seen[e.target.id]=e.isIntersecting});var v=!seen.sakums&&!seen.pieteikties;bar.classList.toggle("on",v);document.body.classList.toggle("has-bar",v)});
  bo.observe($("#sakums"));bo.observe($("#pieteikties"));
}else st.forEach(function(s){s[1].set(s[0].dataset.step,1)});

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
  .then(function(r){if(!r.ok)throw 0;f.reset();$("#picked").hidden=true;$("#f-test").value="";out.textContent="Paldies! Pieteikums nosūtīts. Elīna ar tevi sazināsies."})
  .catch(function(){
    out.className="bad";out.textContent="Pieteikumu neizdevās nosūtīt. Nosūti to WhatsApp vai zvani +371 22 333 681. ";
    var m="Sveika, Elīna! Mani sauc "+n.value.trim()+", tālrunis "+t.value.trim()+". Vēlos pieteikties bezmaksas sarunai."+($("#f-msg").value.trim()?" "+$("#f-msg").value.trim():"");
    var l=el("a","btn","Nosūtīt WhatsApp");l.href="https://wa.me/37122333681?text="+encodeURIComponent(m);l.target="_blank";l.rel="noopener";out.append(l);
  }).then(function(){btn.disabled=false;out.focus()});
});
})();
