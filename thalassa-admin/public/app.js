/* ============================================================================
   THALASSA HOTELS - SITE PUBLIC
   Tous les textes, images, liens et couleurs de l'accueil viennent de l'admin
   (window.SITE.accueil, fourni par /site.js). Repères: LANGUES, ICONES, MENU,
   ACCUEIL (hero, cartes, agences, pied de page), HOTEL (page d'un hôtel).
   ============================================================================ */
(function(){
var S=window.SITE,H=S.hotels,A=S.accueil||{t:{},menu:[],links:{},colors:{}},$=function(s){return document.querySelector(s)};
var COL={sousse:["#0e6a8a","#bfe3ea"],monastir:["#2d8c86","#d3ece6"],mahdia:["#c98a3c","#f3dcb3"]};
function ph(el,id){var c=COL[id]||COL.sousse;el.classList.add("ph");el.style.setProperty("--c1",c[0]);el.style.setProperty("--c2",c[1])}
function hero(id){var M=(window.MEDIA||{})[id];return M&&M.hero?M.hero:{mp4:"media/"+id+"/hero.mp4",jpg:"media/"+id+"/hero.jpg"}}
function enc(p){return p?encodeURI(p):p}
function dl(p){if(!p)return p;var c=p.indexOf("res.cloudinary.com/")>-1&&p.indexOf("/upload/")>-1&&!/\/upload\/[^/]*fl_attachment/.test(p);return enc(c?p.replace("/upload/","/upload/fl_attachment/"):p)}
function wa(n){var d=String(n||'').replace(/\D/g,'');return d?'https://wa.me/'+d:''}
var ST=document.documentElement.style;if(A.colors){if(A.colors.gold)ST.setProperty("--gold",A.colors.gold);if(A.colors.navy)ST.setProperty("--navy",A.colors.navy)}
/* LANGUES */
var LANGS=[["fr","FR","Français"],["en","EN","English"],["de","DE","Deutsch"],["ru","RU","Русский"]];
var TR={
fr:{photos:"Photos",videos:"Vidéos",services:"Services",where:"Où nous trouver",dlz:"Téléchargez",dlAll:"Télécharger les {n} photos (ZIP, {mb} Mo)",dl:"Télécharger",mo:"Mo",dlVideo:"Télécharger la vidéo",dlPhoto:"Télécharger cette photo",close:"Fermer",prev:"Précédente",next:"Suivante",preview:"Aperçu: les photos apparaîtront ici après le traitement des médias.",pres:"Présentation",lang:"Langue",docs:"Documents",open:"Ouvrir",menu:"Menu",wa:"WhatsApp",chambres:"chambres",restaurants:"restaurants",toboggans:"toboggans"},
en:{photos:"Photos",videos:"Videos",services:"Services",where:"Find us",dlz:"Download",dlAll:"Download all {n} photos (ZIP, {mb} MB)",dl:"Download",mo:"MB",dlVideo:"Download the video",dlPhoto:"Download this photo",close:"Close",prev:"Previous",next:"Next",preview:"Preview: photos will appear here once the media has been processed.",pres:"Presentation",lang:"Language",docs:"Documents",open:"Open",menu:"Menu",wa:"WhatsApp",chambres:"rooms",restaurants:"restaurants",toboggans:"water slides"},
de:{photos:"Fotos",videos:"Videos",services:"Leistungen",where:"So finden Sie uns",dlz:"Herunterladen",dlAll:"Alle {n} Fotos herunterladen (ZIP, {mb} MB)",dl:"Herunterladen",mo:"MB",dlVideo:"Video herunterladen",dlPhoto:"Dieses Foto herunterladen",close:"Schließen",prev:"Zurück",next:"Weiter",preview:"Vorschau: Die Fotos erscheinen hier nach der Medienverarbeitung.",pres:"Präsentation",lang:"Sprache",docs:"Dokumente",open:"Öffnen",menu:"Menü",wa:"WhatsApp",chambres:"Zimmer",restaurants:"Restaurants",toboggans:"Wasserrutschen"},
ru:{photos:"Фото",videos:"Видео",services:"Услуги",where:"Как нас найти",dlz:"Скачать",dlAll:"Скачать все фото: {n} (ZIP, {mb} МБ)",dl:"Скачать",mo:"МБ",dlVideo:"Скачать видео",dlPhoto:"Скачать это фото",close:"Закрыть",prev:"Назад",next:"Далее",preview:"Предпросмотр: фотографии появятся здесь после обработки медиафайлов.",pres:"Презентация",lang:"Язык",docs:"Документы",open:"Открыть",menu:"Меню",wa:"WhatsApp",chambres:"номеров",restaurants:"ресторана",toboggans:"горок"}
};
var LG="fr";try{LG=new URLSearchParams(location.search).get("lang")||localStorage.getItem("lang")||(navigator.language||"fr").slice(0,2)}catch(e){}
if(!TR[LG])LG="fr";
try{localStorage.setItem("lang",LG)}catch(e){}
document.documentElement.lang=LG;
function t(k,v){var s=(TR[LG]&&TR[LG][k])||TR.fr[k]||k;if(v)for(var x in v)s=s.replace("{"+x+"}",v[x]);return s}
function tr(w){var k=String(w).toLowerCase().trim();return TR.fr[k]&&TR[LG][k]?TR[LG][k]:w}
function X(k){var T=A.t||{};return(T[LG]&&T[LG][k])||(T.fr&&T.fr[k])||""}  /* texte de l'accueil, éditable dans l'admin */
function langbox(){return '<div class="langs" role="group" aria-label="'+t("lang")+'">'+LANGS.map(function(l){return '<button type="button" data-l="'+l[0]+'" title="'+l[2]+'" aria-pressed="'+(l[0]==LG)+'">'+l[1]+'</button>'}).join("")+'</div>'}
function bindLang(){document.querySelectorAll(".langs button").forEach(function(b){b.onclick=function(){try{localStorage.setItem("lang",b.dataset.l)}catch(e){}var u=new URL(location.href);u.searchParams.delete("lang");location.href=u.toString()}})}
/* ICONES */
var IC={home:'<path d="M3 11.5 12 4l9 7.5M5.5 10v10h13V10"/>',pin:'<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',down:'<path d="M12 5v14m-6-6 6 6 6-6"/>',cal:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4m6-4v4"/>',
fb:'<path d="M14 8h2V5h-2.5C11.5 5 10 6.5 10 8.5V11H8v3h2v6h3v-6h2.2l.4-3H13V9a1 1 0 0 1 1-1z"/>',ig:'<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.8" cy="7.2" r=".6"/>',
yt:'<rect x="3" y="6" width="18" height="12" rx="4"/><path d="m10 9.5 5 2.5-5 2.5z"/>',li:'<path d="M7 10v7M7 7v.01M11 17v-7m0 3c0-2 4-3 4 0v4"/>'};
function ic(n,c){return '<svg class="ic '+(c||"")+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+IC[n]+'</svg>'}
function pic(src,id,cls,alt){var i=new Image();i.className=cls||"";i.alt=alt||"";i.loading="lazy";
 i.onerror=function(){var d=document.createElement("div");d.className=cls||"";ph(d,id);i.replaceWith(d)};i.src=src;return i}
/* MENU */
var ISHOTEL=!!$("#hotel");
function lnk(u){return enc(ISHOTEL&&u=="#hotels"?"index.html#hotels":u)}
var LW=A.logoWhite!==false?"lw":"";  /* logo en blanc sur fond bleu (réglable dans l'admin) */
function logoImg(c){if(!A.logo)return '<span class="brandtxt">'+S.groupe.nom+'</span>';return '<img class="mainlogo '+(c||"")+'" src="'+enc(A.logo)+'" alt="'+S.groupe.nom+'" onerror="this.replaceWith(document.createTextNode(\''+S.groupe.nom.replace(/[\'"\\]/g,"")+'\'))">'}
 function bar(mode){var it=(A.menu||[]).filter(function(m){return m.show});
  var nav=it.filter(function(m){return m.id=="hotels"||m.url}).map(function(m){
   if(m.id=="hotels")return '<div class="dd"><a href="'+lnk(m.url||"#hotels")+'">'+X("nav_hotels")+' <span class="car">▾</span></a><div class="dm">'+Object.keys(H).map(function(k){return '<a href="hotel.html?h='+k+'">'+H[k].nom+'</a>'}).join("")+'</div></div>';
   return '<a href="'+lnk(m.url)+'">'+X("nav_"+m.id)+'</a>'}).join("");
  return '<header class="bar '+(mode||"over")+'"><a class="logo" href="index.html" aria-label="'+S.groupe.nom+'">'+logoImg(LW)+'</a>'+
   '<button class="burger" type="button" aria-label="'+t("menu")+'" aria-expanded="false"><span></span><span></span><span></span></button>'+
   '<div class="navbox"><nav><a class="homebtn" href="index.html" aria-label="Accueil">'+ic("home")+'</a>'+nav+'</nav>'+langbox()+'</div></header>'}
function navInit(){var b=$(".burger"),n=$(".navbox");if(!b)return;b.onclick=function(){var o=n.classList.toggle("open");b.setAttribute("aria-expanded",o)}}
/* BANNIÈRE AGENCES */
function agences(h){var g=S.groupe,mail=h?h.email:g.email,link=wa(h?h.tel:g.whatsapp),bg=A.agBg?' style="background-image:linear-gradient(90deg,rgba(11,42,85,.88),rgba(11,42,85,.25)),url(\''+enc(A.agBg)+'\')"':"";
  return '<section class="wrap agwrap" id="agences"><div class="agban"'+bg+'><div><h2>'+X("ag_title")+'</h2><p>'+X("ag_text")+'</p><div class="agbtn">'+
   (mail?'<a class="btn ghost" href="mailto:'+mail+'">'+X("ag_mail")+'</a>':'')+(link?'<a class="btn ghost" href="'+link+'" target="_blank" rel="noopener">'+t("wa")+'</a>':'')+'</div></div></div></section>'}
/* PIED DE PAGE */
function foot(h){var g=S.groupe,L=A.links||{},C=h?{email:h.email,tel:h.tel,fb:h.facebook,ig:h.instagram,yt:'',li:h.linkedin}:{email:g.email,tel:g.tel,fb:L.fb,ig:L.ig,yt:L.yt,li:L.li};
 var soc=[["fb","Facebook"],["ig","Instagram"],["yt","YouTube"],["li","LinkedIn"]].filter(function(s){return C[s[0]]}).map(function(s){return '<a href="'+enc(C[s[0]])+'" aria-label="'+s[1]+'" target="_blank" rel="noopener">'+ic(s[0])+'</a>'}).join("");
 function lg(k,n){var x=X(k);return x?(L[n]?'<a href="'+enc(L[n])+'">'+x+'</a>':'<span>'+x+'</span>'):""}
 var mail=C.email?'<p>'+ic("mail")+'<a href="mailto:'+C.email+'">'+C.email+'</a></p>':'',tel=C.tel?'<p class="tel">'+C.tel+'</p>':'';
 var place=h?(h.nom+(h.lieu||h.ville?' — '+(h.lieu||h.ville):'')):X("foot_place");
 return '<footer id="contact"><div class="fw wrap"><div class="fc">'+logoImg(LW)+'</div><div class="fc">'+(place?'<p>'+ic("pin")+place+'</p>':"")+mail+tel+'</div>'+
  (soc?'<div class="fc"><b>'+X("foot_follow")+'</b><div class="soc">'+soc+'</div></div>':"")+
  '<div class="fc small"><p>© '+new Date().getFullYear()+' '+g.nom+'. '+X("foot_rights")+'</p><p>'+lg("foot_legal1","legal1")+(X("foot_legal1")&&X("foot_legal2")?" | ":"")+lg("foot_legal2","legal2")+'</p></div></div></footer>'}
/* ACCUEIL */
if($("#home")){
 var stars=function(n){return n>0?'<span class="stars" aria-label="'+n+'/5">'+new Array(n+1).join("★")+'</span>':""};
  var bl=(A.links||{}).brand_url;
 $("#home").innerHTML=bar("over")+
 '<section class="hero"><div class="slides"></div><div class="shade"></div><div class="hwrap wrap"><p class="eyebrow">'+X("hero_eyebrow")+'</p><h1>'+X("hero_title")+'</h1><span class="rule"></span><p class="hp">'+X("hero_text")+'</p>'+
 '<a class="btn gold" href="#hotels">'+X("hero_btn")+' '+ic("arrow")+'</a></div><div class="dots"></div><a class="down" href="#hotels" aria-label="↓">'+ic("down")+'</a></section>'+
 (X("welcome")?'<p class="welcome wrap">'+X("welcome")+'</p>':"")+
 '<section class="wrap secH" id="hotels"><p class="eyebrow dark">'+X("sec_eyebrow")+'</p><h2>'+X("sec_title")+'</h2><p class="sub">'+X("sec_text")+'</p><div class="cards">'+
 Object.keys(H).map(function(k){var h=H[k];return '<a class="card" href="hotel.html?h='+k+'" data-id="'+k+'"><div class="imw"><div class="im"></div><span class="pin">'+ic("pin")+h.ville+'</span></div><div class="cb"><div><h3>'+h.nom+'</h3>'+stars(h.stars)+'</div><span class="go">'+ic("arrow")+'</span></div></a>'}).join("")+
  '<a class="card logo-card" id="logos-card" href="logos.html"><div class="im logo-im">'+logoImg()+'</div><div class="cb"><div><h3>Logos</h3></div><span class="go">'+ic("arrow")+'</span></div></a>'+
  '<div class="card brand">'+logoImg()+'<p>'+X("brand_tag")+'</p>'+(bl?'<a class="btn dark" href="'+enc(bl)+'">'+X("brand_btn")+' '+ic("arrow")+'</a>':"")+'</div></div></section>'+agences()+foot();
 bindLang();navInit();
 document.querySelectorAll(".card[data-id]").forEach(function(c){var id=c.dataset.id,hj=hero(id).jpg,box=c.querySelector(".im");if(hj)box.append(pic(hj,id,"",""));else{var d=document.createElement("div");ph(d,id);box.append(d)}});
 /* diaporama du haut de page: images de l'admin, sinon couverture des hôtels */
 (function(){var box=$(".slides"),dots=$(".dots"),src=(A.slides&&A.slides.length)?A.slides:Object.keys(H).map(function(k){var m=(window.MEDIA||{})[k];return m&&m.hero&&m.hero.jpg}).filter(Boolean),res=[],n=0,cur=0,tm;
  if(!src.length){box.classList.add("ph");return}
  function go(){var ok=res.filter(Boolean);if(!ok.length){box.classList.add("ph");return}
   ok.forEach(function(u,i){var d=document.createElement("div");d.className="sl"+(i?"":" on");d.style.backgroundImage='url("'+enc(u)+'")';box.append(d);
    if(ok.length>1){var b=document.createElement("button");b.type="button";b.setAttribute("aria-label",(i+1)+"/"+ok.length);b.className=i?"":"on";b.onclick=function(){show(i);play()};dots.append(b)}});
   function show(i){cur=i;box.querySelectorAll(".sl").forEach(function(e,j){e.classList.toggle("on",j==i)});dots.querySelectorAll("button").forEach(function(e,j){e.classList.toggle("on",j==i)})}
   function play(){clearInterval(tm);if(ok.length>1&&!matchMedia("(prefers-reduced-motion:reduce)").matches)tm=setInterval(function(){show((cur+1)%ok.length)},6000)}play()}
  src.forEach(function(u,i){var im=new Image();im.onload=function(){res[i]=u;if(++n==src.length)go()};im.onerror=function(){if(++n==src.length)go()};im.src=enc(u)})})();
}
/* LOGOS */
if($("#logos")){
 var LS=(window.LOGOS||[]).filter(function(x){return x.published!==false});
  function fileRow(name,src){return '<div class="lf"><span>'+name+'</span><a class="btn" href="'+dl(src)+'" download>'+t("dlz")+'</a></div>'}
 function fileCard(title,rows){return '<div class="card logo-file"><div class="im"><span class="ftext">'+title+'</span></div><div class="cb"><h3>'+title+'</h3><div class="lfbox">'+rows+'</div></div></div>'}
  var jpg=LS.filter(function(x){return /\.jpe?g$/i.test(x.ext)}),pdf=LS.filter(function(x){return /\.pdf$/i.test(x.ext)});
  document.title='Logos — '+S.groupe.nom;
  $("#logos").innerHTML=bar("solid")+'<section class="wrap secH logosec"><p class="eyebrow dark">LOGOS</p><h2>Logos</h2><div class="cards">'+
   fileCard('JPG',jpg.length?jpg.map(function(x){return fileRow(x.name,x.src)}).join(''):'<small>Aucun JPG.</small>')+
   fileCard('PDF',pdf.length?pdf.map(function(x){return fileRow(x.name,x.src)}).join(''):(window.MEDIA&&window.MEDIA._pdf?fileRow('Thalassa Hotels.pdf','/logo.pdf'):'<small>Aucun PDF.</small>'))+
  '</div></section>'+agences()+foot();bindLang();navInit();
}
/* HOTEL */
if($("#hotel")){
  var id=new URLSearchParams(location.search).get("h");if(!H[id])id="sousse";var h=H[id];
  document.title=h.nom+" — "+S.groupe.nom;
 var others=Object.keys(H).filter(function(k){return k!=id}).map(function(k){return '<a href="hotel.html?h='+k+'">'+H[k].nom+'</a>'}).join("");
 $("#hotel").innerHTML=bar("solid")+
  '<header class="head wrap"><p class="city">'+h.ville+'</p><h1>'+h.nom+'</h1></header>'+
 '<div class="media wrap"><div class="frame"></div></div>'+
 '<section class="wrap facts"><div class="stats">'+h.chiffres.map(function(c){return '<div><b>'+c[0]+'</b><span>'+tr(c[1])+'</span></div>'}).join("")+'</div><p>'+h.description+'</p></section>'+
 '<section class="sec" id="docsec"><div class="wrap"><h2>'+t("docs")+'</h2><div id="docs"></div></div></section>'+
 '<section class="sec" id="galerie"><div class="wrap"><h2>'+t("photos")+'</h2><div class="tabs" id="tabs"></div><div id="zipbar"></div><div class="grid" id="grid"></div></div></section>'+
 '<section class="sec" id="vidsec"><div class="wrap"><h2>'+t("videos")+'</h2><div id="vids"></div></div></section>'+
  ((h.services&&h.services.length)?'<section class="sec srv"><div class="wrap"><h2>'+t("services")+'</h2><ul>'+h.services.map(function(s){return '<li>'+s+'</li>'}).join("")+'</ul></div></section>':'')+
 '<section class="sec loc"><div class="wrap"><h2>'+t("where")+'</h2><iframe loading="lazy" title="Carte" src="https://www.google.com/maps?q='+encodeURIComponent(h.map)+'&output=embed"></iframe></div></section>'+
  '<div class="others">'+others+'</div>'+agences(h)+foot(h);bindLang();navInit();
 var fr=$(".frame"),v=document.createElement("video");v.className="bg";v.autoplay=v.muted=v.loop=v.playsInline=true;v.setAttribute("muted","");
 var hh=hero(id);v.poster=hh.jpg;v.src=hh.mp4;
 v.onerror=function(){var p;if(hh.jpg)p=pic(hh.jpg,id,"bg");else{p=document.createElement("div");p.className="bg";ph(p,id)}v.replaceWith(p)};
 if(hh.mp4)fr.append(v);else if(hh.jpg)fr.append(pic(hh.jpg,id,"bg"));else{var d0=document.createElement("div");d0.className="bg";ph(d0,id);fr.append(d0)}
 if(matchMedia("(prefers-reduced-motion:reduce)").matches){v.removeAttribute("autoplay");v.pause()}
 /* galerie */
 var M=(window.MEDIA||{})[id]||{},real=M.cats&&M.cats.length,cats=real?M.cats:h.categories,list=[],thumbs=[],FD=true;
 function show(ci){var c=cats[ci];list=[];thumbs=[];FD=true;
  document.querySelectorAll("#tabs button").forEach(function(b,i){b.setAttribute("aria-pressed",i==ci)});
  var g=$("#grid");g.innerHTML="";
  $("#zipbar").innerHTML=real&&c.zip?'<a class="btn" href="'+enc(c.zip)+'" download>'+t("dlAll",{n:c.photos.length,mb:c.zipMB})+'</a>':'';
  var n=real?c.photos.length:c[2];
  for(var i=0;i<n;i++){(function(i){var f=document.createElement("figure");f.className="tile";
   var b=document.createElement("button");b.type="button";b.setAttribute("aria-label",(real?c.label:c[0])+" "+(i+1));
   var big=real?c.photos[i].w:"media/"+id+"/"+c[1]+"/"+(i+1)+".jpg",small=real?c.photos[i].t:big;list.push(big);thumbs.push(small);
   var im=pic(enc(small),id,"",real?c.label:c[0]);im.onerror=function(){im.remove();f.classList.add("ph-tile");ph(f,id)};b.append(im);b.onclick=function(){open(i)};f.append(b);
    if(real){var cap=document.createElement("figcaption"),a=document.createElement("a");a.className="dl";a.href=dl(big);a.download="";a.textContent=t("dl")+(c.photos[i].mb?" · "+c.photos[i].mb+" "+t("mo"):"");cap.append(a);f.append(cap)}
   g.append(f)})(i)}}
 $("#tabs").innerHTML=cats.map(function(c){return '<button type="button" aria-pressed="false">'+(real?c.label:c[0])+'</button>'}).join("");
 document.querySelectorAll("#tabs button").forEach(function(b,i){b.onclick=function(){show(i)}});show(0);
 /* documents et PDF */
 var ds=M.docs||[];
 if(!ds.length)$("#docsec").remove();else $("#docs").innerHTML=ds.map(function(d){return '<div class="doc"><span class="ft">'+(d.type||d.ext.toUpperCase())+'</span><div class="dt"><b>'+d.title+'</b><small>'+d.mb+' '+t("mo")+'</small></div><div class="da">'+(d.ext=="pdf"?'<a class="btn ghost2" href="'+enc(d.src)+'" target="_blank" rel="noopener">'+t("open")+'</a>':"")+'<a class="btn" href="'+dl(d.src)+'" download="'+d.title.replace(/["<>]/g,"")+"."+d.ext+'">'+t("dl")+'</a></div></div>'}).join("");
 /* vidéos */
 var vs=M.videos&&M.videos.length?M.videos:[{title:t("pres"),src:"media/"+id+"/presentation.mp4",poster:"media/"+id+"/hero.jpg",mb:""}];
 $("#vids").innerHTML=vs.map(function(v){return '<figure><video controls preload="none" poster="'+enc(v.poster)+'"><source src="'+enc(v.src)+'" type="video/mp4"></video><figcaption><span>'+v.title+'</span>'+
  (v.mb?'<a class="dl" href="'+dl(v.src)+'" download>Télécharger la vidéo · '+v.mb+' Mo</a>':'')+'</figcaption></figure>'}).join("");
 if((window.MEDIA||{})[id]){if(!real)$("#galerie").remove();if(!(M.videos&&M.videos.length))$("#vidsec").remove()}
 /* lightbox */
 var lb=document.createElement("div");lb.id="lb";lb.setAttribute("role","dialog");lb.innerHTML='<button class="x" aria-label="'+t("close")+'">×</button><button class="p" aria-label="'+t("prev")+'">‹</button><img alt=""><button class="n" aria-label="'+t("next")+'">›</button><a class="dlx" download>'+t("dlPhoto")+'</a><span class="cnt"></span><div class="film" role="listbox"></div>';document.body.append(lb);var film=lb.querySelector(".film");
 function buildFilm(){film.innerHTML="";thumbs.forEach(function(u,i){var b=document.createElement("button");b.type="button";b.setAttribute("aria-label",(i+1)+" / "+thumbs.length);var m=new Image();m.alt="";m.loading="lazy";m.onerror=function(){b.classList.add("miss")};m.src=enc(u);b.append(m);b.onclick=function(){open(i)};film.append(b)});FD=false}
 var k=0;function open(n){k=(n+list.length)%list.length;var im=lb.querySelector("img");im.onerror=function(){lb.classList.remove("on")};im.src=enc(list[k]);
  var d=lb.querySelector(".dlx");d.href=dl(list[k]);d.style.display=real?"":"none";lb.classList.add("on");
  if(FD)buildFilm();[].forEach.call(film.children,function(b,i){b.classList.toggle("on",i==k);if(i==k)b.setAttribute("aria-current","true");else b.removeAttribute("aria-current")});
  lb.querySelector(".cnt").textContent=(k+1)+" / "+list.length;
  var a=film.children[k];if(a)film.scrollTo({left:a.offsetLeft-film.clientWidth/2+a.clientWidth/2,behavior:"smooth"})}
 var tx=null,main=lb.querySelector("img");main.addEventListener("touchstart",function(e){tx=e.touches[0].clientX},{passive:true});
 main.addEventListener("touchend",function(e){if(tx==null)return;var dx=e.changedTouches[0].clientX-tx;tx=null;if(Math.abs(dx)>50)open(k+(dx<0?1:-1))});
 lb.addEventListener("click",function(e){if(e.target==lb)lb.classList.remove("on")});
 lb.querySelector(".x").onclick=function(){lb.classList.remove("on")};
 lb.querySelector(".p").onclick=function(){open(k-1)};lb.querySelector(".n").onclick=function(){open(k+1)};
 document.addEventListener("keydown",function(e){if(!lb.classList.contains("on"))return;if(e.key=="Escape")lb.classList.remove("on");if(e.key=="ArrowLeft")open(k-1);if(e.key=="ArrowRight")open(k+1)});
}
})();
