(function(){
var S=window.SITE,H=S.hotels,$=function(s){return document.querySelector(s)};
var COL={sousse:["#0e6a8a","#bfe3ea"],monastir:["#2d8c86","#d3ece6"],mahdia:["#c98a3c","#f3dcb3"]};
function ph(el,id){var c=COL[id]||COL.sousse;el.classList.add("ph");el.style.setProperty("--c1",c[0]);el.style.setProperty("--c2",c[1])}
function hero(id){var M=(window.MEDIA||{})[id];return M&&M.hero?M.hero:{mp4:"media/"+id+"/hero.mp4",jpg:"media/"+id+"/hero.jpg"}}
function enc(p){return p?encodeURI(p):p}
function pic(src,id,cls,alt){var i=new Image();i.className=cls||"";i.alt=alt||"";i.loading="lazy";
 i.onerror=function(){var d=document.createElement("div");d.className=cls||"";ph(d,id);i.replaceWith(d)};i.src=src;return i}
function bar(){return '<header class="bar"><a class="logo" href="index.html">'+S.groupe.nom+'</a><nav>'+
 Object.keys(H).map(function(k){return '<a href="hotel.html?h='+k+'">'+(H[k].court||H[k].ville)+'</a>'}).join("")+'<a href="#agences">Agences</a></nav></header>'}
function agences(){var L=(window.MEDIA||{})._logos,g=S.groupe;
 return '<section class="wrap agences pro" id="agences"><h2>Pour les agences de voyage</h2><div><p>Photos, vidéos et logos libres de droits. Téléchargement direct, sans compte. Pour un devis ou un besoin particulier, écrivez-nous.</p>'+
 (L?'<a class="btn" href="'+enc(L)+'" download>Télécharger les logos</a>':'')+'<a class="btn alt" href="mailto:'+g.email+'">Nous écrire</a><a class="btn alt" href="https://wa.me/'+g.whatsapp+'">WhatsApp</a></div></section>'}
function foot(){var g=S.groupe;return '<footer><span>© '+new Date().getFullYear()+' '+g.nom+'</span><span>'+g.tel+' · '+g.email+'</span></footer>'}
function villes(){var V=[];Object.keys(H).forEach(function(k){if(H[k].ville&&V.indexOf(H[k].ville)<0)V.push(H[k].ville)});return V.join(', ')||S.groupe.nom}
/* ACCUEIL */
if($("#home")){
 $("#home").innerHTML=bar()+'<section class="intro wrap"><h1>'+villes()+'.</h1><p class="lead">Nos hôtels et parcs aquatiques en Tunisie. Choisissez-en un pour télécharger ses photos et ses vidéos.</p></section>'+
 '<section class="wrap cards">'+Object.keys(H).map(function(k){var h=H[k];return '<a class="card" href="hotel.html?h='+k+'" data-id="'+k+'"><div class="im"></div><h2>'+h.nom+'</h2><p>'+h.accroche+'</p></a>'}).join("")+'</section>'+agences()+foot();
 document.querySelectorAll(".card").forEach(function(c){var id=c.dataset.id;var hj=hero(id).jpg,box=c.querySelector(".im");if(hj)box.append(pic(hj,id,"",""));else{var d=document.createElement("div");ph(d,id);box.append(d)}});
}
/* HOTEL */
if($("#hotel")){
 var id=new URLSearchParams(location.search).get("h");if(!H[id])id="sousse";var h=H[id];
 document.title=h.nom+" — "+S.groupe.nom;
 var others=Object.keys(H).filter(function(k){return k!=id}).map(function(k){return '<a href="hotel.html?h='+k+'">'+H[k].nom+'</a>'}).join("");
 $("#hotel").innerHTML=bar()+
 '<header class="head wrap"><p class="city">'+h.ville+'</p><h1>'+h.nom+'</h1></header>'+
 '<div class="media wrap"><div class="frame"></div></div>'+
 '<section class="wrap facts"><div class="stats">'+h.chiffres.map(function(c){return '<div><b>'+c[0]+'</b><span>'+c[1]+'</span></div>'}).join("")+'</div><p>'+h.description+'</p></section>'+
 '<section class="sec" id="galerie"><div class="wrap"><h2>Photos</h2><div class="tabs" id="tabs"></div><div id="zipbar"></div><div class="grid" id="grid"></div></div></section>'+
 '<section class="sec" id="vidsec"><div class="wrap"><h2>Vidéos</h2><div id="vids"></div></div></section>'+
 '<section class="sec srv"><div class="wrap"><h2>Services</h2><ul>'+h.services.map(function(s){return '<li>'+s+'</li>'}).join("")+'</ul></div></section>'+
 '<section class="sec loc"><div class="wrap"><h2>Où nous trouver</h2><iframe loading="lazy" title="Carte" src="https://www.google.com/maps?q='+encodeURIComponent(h.map)+'&output=embed"></iframe></div></section>'+
 '<div class="others">'+others+'</div>'+agences()+foot();
 var fr=$(".frame"),v=document.createElement("video");v.className="bg";v.autoplay=v.muted=v.loop=v.playsInline=true;v.setAttribute("muted","");
 var hh=hero(id);v.poster=hh.jpg;v.src=hh.mp4;
 v.onerror=function(){var p;if(hh.jpg)p=pic(hh.jpg,id,"bg");else{p=document.createElement("div");p.className="bg";ph(p,id)}v.replaceWith(p)};
 if(hh.mp4)fr.append(v);else if(hh.jpg)fr.append(pic(hh.jpg,id,"bg"));else{var d0=document.createElement("div");d0.className="bg";ph(d0,id);fr.append(d0)}
 if(matchMedia("(prefers-reduced-motion:reduce)").matches){v.removeAttribute("autoplay");v.pause()}
 /* galerie */
 var M=(window.MEDIA||{})[id]||{},real=M.cats&&M.cats.length,cats=real?M.cats:h.categories,list=[];
 function show(ci){var c=cats[ci];list=[];
  document.querySelectorAll("#tabs button").forEach(function(b,i){b.setAttribute("aria-pressed",i==ci)});
  var g=$("#grid");g.innerHTML="";
  $("#zipbar").innerHTML=real?'<a class="btn" href="'+enc(c.zip)+'" download>Télécharger les '+c.photos.length+' photos (ZIP, '+c.zipMB+' Mo)</a>':'<p class="note">Aperçu: les photos apparaîtront ici après le traitement des médias.</p>';
  var n=real?c.photos.length:c[2];
  for(var i=0;i<n;i++){(function(i){var f=document.createElement("figure");f.className="tile";
   var b=document.createElement("button");b.type="button";b.setAttribute("aria-label",(real?c.label:c[0])+" "+(i+1));
   var big=real?c.photos[i].w:"media/"+id+"/"+c[1]+"/"+(i+1)+".jpg",small=real?c.photos[i].t:big;list.push(big);
   var im=pic(enc(small),id,"",real?c.label:c[0]);im.onerror=function(){im.remove();f.classList.add("ph-tile");ph(f,id)};b.append(im);b.onclick=function(){open(i)};f.append(b);
   if(real){var cap=document.createElement("figcaption"),a=document.createElement("a");a.className="dl";a.href=enc(big);a.download="";a.textContent="Télécharger · "+c.photos[i].mb+" Mo";cap.append(a);f.append(cap)}
   g.append(f)})(i)}}
 $("#tabs").innerHTML=cats.map(function(c){return '<button type="button" aria-pressed="false">'+(real?c.label:c[0])+'</button>'}).join("");
 document.querySelectorAll("#tabs button").forEach(function(b,i){b.onclick=function(){show(i)}});show(0);
 /* vidéos */
 var vs=M.videos&&M.videos.length?M.videos:[{title:"Présentation",src:"media/"+id+"/presentation.mp4",poster:"media/"+id+"/hero.jpg",mb:""}];
 $("#vids").innerHTML=vs.map(function(v){return '<figure><video controls preload="none" poster="'+enc(v.poster)+'"><source src="'+enc(v.src)+'" type="video/mp4"></video><figcaption><span>'+v.title+'</span>'+
  (v.mb?'<a class="dl" href="'+enc(v.src)+'" download>Télécharger la vidéo · '+v.mb+' Mo</a>':'')+'</figcaption></figure>'}).join("");
 if((window.MEDIA||{})[id]){if(!real)$("#galerie").remove();if(!(M.videos&&M.videos.length))$("#vidsec").remove()}
 /* lightbox */
 var lb=document.createElement("div");lb.id="lb";lb.setAttribute("role","dialog");lb.innerHTML='<button class="x" aria-label="Fermer">×</button><button class="p" aria-label="Précédente">‹</button><img alt=""><button class="n" aria-label="Suivante">›</button><a class="dlx" download>Télécharger cette photo</a>';document.body.append(lb);
 var k=0;function open(n){k=(n+list.length)%list.length;var im=lb.querySelector("img");im.onerror=function(){lb.classList.remove("on")};im.src=enc(list[k]);
  var d=lb.querySelector(".dlx");d.href=enc(list[k]);d.style.display=real?"":"none";lb.classList.add("on")}
 lb.querySelector(".x").onclick=function(){lb.classList.remove("on")};
 lb.querySelector(".p").onclick=function(){open(k-1)};lb.querySelector(".n").onclick=function(){open(k+1)};
 document.addEventListener("keydown",function(e){if(!lb.classList.contains("on"))return;if(e.key=="Escape")lb.classList.remove("on");if(e.key=="ArrowLeft")open(k-1);if(e.key=="ArrowRight")open(k+1)});
}
})();
