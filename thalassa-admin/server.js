/* ============================================================================
   THALASSA HOTELS - SERVEUR (Node.js + Express)
   Ce fichier gère: l'administration, l'envoi des photos/vidéos, la compression,
   les ZIP, et fournit les données au site public (/site.js).

   PLAN DU FICHIER (chercher ces repères avec Ctrl+F)
     1. Configuration et données ...... "const D=" / "let db="   (dossier data/)
     2. Migration des anciennes données  "NEW=" / "db.order"
     3. Données publiques (site.js) ... "function pub()"
     4. Routes publiques .............. "/site.js", "/media", "/zip/..."
     5. Authentification .............. "/api/login", "/api/setup", "/api/password"
     6. Textes et hôtels .............. "/api/h/:h", "/api/groupe"
     7. Catégories et photos .......... "/api/h/:h/c", ".../photos"   (taille: 1920, qualité: 80)
     8. Vidéos ........................ "/api/h/:h/videos", "hero"   (720p, crf 27)
     9. Logos ......................... "/api/logos"
    10. Démarrage .................... "app.listen"
   ============================================================================ */
const express=require('express'),session=require('express-session'),multer=require('multer'),sharp=require('sharp'),archiver=require('archiver'),
bcrypt=require('bcryptjs'),fs=require('fs'),path=require('path'),os=require('os'),crypto=require('crypto'),{spawn}=require('child_process');
const D=process.env.DATA_DIR||path.join(__dirname,'data'),M=path.join(D,'media'),PORT=process.env.PORT||3000;
fs.mkdirSync(M,{recursive:true});
const AC=require('./defaults');
const J=path.join(D,'site.json'),A=path.join(D,'admin.json'),rid=()=>crypto.randomBytes(5).toString('hex');
const H=(nom,ville,accroche,description,chiffres,services,map,court)=>({nom,ville,court:court||nom,accroche,description,chiffres,services,map,email:'',tel:'',facebook:'',instagram:'',linkedin:'',lieu:'',cats:[],videos:[]});
let Q=Promise.resolve();
let db=fs.existsSync(J)?JSON.parse(fs.readFileSync(J,'utf8')):{
 groupe:{nom:'Thalassa Hotels',email:'contact@thalassa-hotels.net',tel:'+216 00 000 000',whatsapp:'21600000000'},logos:[],
 hotels:{
 sousse:H('Royal Elyssa Thalasso et Spa','Sousse','Le spa face à la baie de Sousse','Un hôtel balnéaire pensé pour le bien-être.',[['300','chambres'],['4','restaurants']],[],'Royal Elyssa Thalasso Spa Sousse','Royal Elyssa'),
 monastir:H('Royal Thalassa Monastir','Monastir','Les pieds dans l’eau, au calme','Au bord d’une des plus belles plages de Monastir.',[['300','chambres'],['3','restaurants']],[],'Royal Thalassa Monastir','Royal Thalassa'),
 mahdia:H('Thalassa Mahdia Aquapark','Mahdia','L’aquapark qui fait le séjour','Un hôtel pour les familles, construit autour de son parc aquatique.',[['300','chambres'],['12','toboggans']],[],'Thalassa Mahdia Aquapark','Thalassa Mahdia'),
  'sousse-aquapark':H('Thalassa Sousse Aquapark','Sousse','Le parc aquatique de Sousse','Un parc aquatique pour toute la famille.',[['12','toboggans']],[],'Thalassa Sousse Aquapark','Aquapark Sousse'),
  aquasplash:H('Aquasplash Thalassa Sousse','Sousse','Sensations et fous rires','Un parc aquatique rempli de sensations fortes.',[['10','toboggans']],[],'Aquasplash Thalassa Sousse','Aquasplash')}};
/* Accueil: valeurs par défaut pour les clés manquantes */
function fillAcc(){const d=AC.DEF(),a=db.accueil=db.accueil||d;a.t=a.t||{};for(const l of Object.keys(d.t)){a.t[l]=Object.assign({},d.t[l],a.t[l]||{})}
 const ids=(a.menu||[]).map(m=>m.id);a.menu=(a.menu||[]).concat(d.menu.filter(m=>!ids.includes(m.id)));a.links=Object.assign({},d.links,a.links||{});a.colors=Object.assign({},d.colors,a.colors||{});a.slides=a.slides||[]}
const save=()=>{fs.writeFileSync(J+'.tmp',JSON.stringify(db,null,1));fs.renameSync(J+'.tmp',J)};
const NEW={'sousse-aquapark':H('Thalassa Sousse Aquapark','Sousse','Le parc aquatique de Sousse','Un parc aquatique pour toute la famille.',[['12','toboggans']],[],'Thalassa Sousse Aquapark','Aquapark Sousse'),aquasplash:H('Aquasplash Thalassa Sousse','Sousse','Sensations et fous rires','Un parc aquatique rempli de sensations fortes.',[['10','toboggans']],[],'Aquasplash Thalassa Sousse','Aquasplash')};
if(!db.v){const x=db.hotels.sousse;if(x&&x.nom=='Royal Elyssa Thalasso & Spa')x.nom='Royal Elyssa Thalasso et Spa';
 const sh={sousse:'Royal Elyssa',monastir:'Royal Thalassa',mahdia:'Thalassa Mahdia'};for(const k in sh)if(db.hotels[k]&&!db.hotels[k].court)db.hotels[k].court=sh[k];
 for(const k in NEW)if(!db.hotels[k])db.hotels[k]=NEW[k];db.v=2}
if(!db.order)db.order=['sousse','monastir','mahdia','sousse-aquapark','aquasplash'];
fillAcc();db.order=db.order.filter(k=>db.hotels[k]).concat(Object.keys(db.hotels).filter(k=>!db.order.includes(k)));
for(const[id,h]of Object.entries(db.hotels)){if(h.heroVid===undefined&&fs.existsSync(path.join(M,id,'hero.mp4')))h.heroVid='old';if(h.heroImg===undefined&&fs.existsSync(path.join(M,id,'hero.jpg')))h.heroImg='old'}
for(const l of db.logos)if(l.published===undefined)l.published=true;
for(const k in db.hotels)for(const f of ['email','tel','facebook','instagram','linkedin','lieu'])if(db.hotels[k][f]===undefined)db.hotels[k][f]='';save();
const adm=()=>fs.existsSync(A)?JSON.parse(fs.readFileSync(A,'utf8')):null;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const mbf=f=>Math.max(0.1,+(fs.statSync(f).size/1048576).toFixed(1));
const slug=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'').toLowerCase()||'x';
const safeUrl=u=>{u=String(u||'').trim().slice(0,300);return /^(https?:\/\/|mailto:|tel:|#|\/(?!\/))/i.test(u)?u:''};
const socialUrl=u=>{u=String(u||'').trim();if(!u)return '';if(!/^https?:\/\//i.test(u))u='https://'+u.replace(/^\/+/,'');return safeUrl(u)};
const remoteUrl=v=>{const u=String(v||'').trim().slice(0,1000);if(!/^https?:\/\//i.test(u)||/[\s<>"']/.test(u))return '';try{const x=new URL(u);return x.hostname?u:''}catch(e){return ''}};
const mediaUrl=(v,dir,fb)=>v?(remoteUrl(v)?v:dir+v):(fb||'');
const delLocal=(v,dir)=>{if(v&&!remoteUrl(v))rm(path.join(dir,path.basename(v)))};
const urlList=b=>Array.isArray(b.urls)?b.urls:[b.url];
const urlName=u=>{try{return decodeURIComponent(new URL(u).pathname.split('/').pop()||'logo').slice(0,120)}catch(e){return 'logo'}};
const hex=(c,d)=>/^#[0-9a-f]{6}$/i.test(c)?c:d;
function pubAcc(){const a=db.accueil,t={};for(const l of Object.keys(a.t)){t[l]={};for(const k of AC.KEYS)t[l][k]=esc(a.t[l][k])}
  return{t,menu:a.menu.map(m=>({id:m.id,show:!!m.show,url:safeUrl(m.url)})),
  links:Object.fromEntries(Object.entries(a.links).map(([k,v])=>[k,safeUrl(v)])),colors:{gold:hex(a.colors.gold,'#c9a24d'),navy:hex(a.colors.navy,'#0b2a55')},
  logo:a.logoOff?'':mediaUrl(a.logo,'media/site/','logo-principal.png'),logoWhite:a.logoWhite!==false,slides:a.slides.map(x=>x.url||`media/site/slides/${x.id}.jpg?v=${x.id}`),agBg:a.agBg?mediaUrl(a.agBg,'media/site/'):''}}
const DOCT={'.pdf':'PDF','.doc':'Word','.docx':'Word','.xls':'Excel','.xlsx':'Excel','.ppt':'PowerPoint','.pptx':'PowerPoint','.txt':'TXT','.csv':'CSV'};
function pub(){const S={accueil:pubAcc(),groupe:{...db.groupe,nom:esc(db.groupe.nom),email:esc(db.groupe.email),tel:esc(db.groupe.tel),whatsapp:esc(db.groupe.whatsapp)},hotels:{}},MM={};
 for(const id of db.order){const h=db.hotels[id];
      S.hotels[id]={logo:'',nom:esc(h.nom),ville:esc(h.ville),court:esc(h.court||h.nom),accroche:esc(h.accroche),description:esc(h.description),chiffres:h.chiffres.map(c=>[esc(c[0]),esc(c[1])]),services:h.services.map(esc),map:h.map,email:esc(h.email),tel:esc(h.tel),facebook:socialUrl(h.facebook),instagram:socialUrl(h.instagram),linkedin:socialUrl(h.linkedin),lieu:esc(h.lieu||h.ville),stars:Math.max(0,Math.min(5,h.stars==null?5:+h.stars||0)),categories:[['Photos','photos',0]]};
   MM[id]={cats:h.cats.filter(c=>c.photos.length).map(c=>({label:esc(c.label),zip:c.photos.some(p=>p.url)?'':`/zip/${id}/${c.id}`,zipMB:+c.photos.reduce((s,p)=>s+(p.url?0:p.mb||0),0).toFixed(1),
     photos:c.photos.map(p=>({t:p.url||`media/${id}/photos/${c.id}/thumb/${p.id}.webp`,w:p.url||`media/${id}/photos/${c.id}/web/${p.id}.jpg`,mb:p.mb||0}))})),
    docs:(h.docs||[]).map(d=>({title:esc(d.title),ext:d.ext.slice(1),type:DOCT[d.ext]||'',src:`media/${id}/docs/${d.id}${d.ext}`,mb:d.mb})),
    hero:{mp4:h.heroVid?`media/${id}/hero.mp4?v=${h.heroV||0}`:'',jpg:h.heroUrl||(h.heroImg?`media/${id}/hero.jpg?v=${h.heroV||0}`:'')},videos:h.videos.filter(v=>v.ready).map(v=>({title:esc(v.title),src:`media/${id}/videos/${v.id}.mp4`,poster:`media/${id}/videos/${v.id}.jpg`,mb:v.mb}))}}
   MM._logos=db.logos.some(l=>!l.url)?'/zip/logos':'';
   MM._pdf=db.logos.some(l=>/\.jpe?g$/i.test(l.ext)&&!l.url);
   const LS=db.logos.filter(l=>l.published).map(l=>({name:esc(l.name),ext:l.ext,src:l.url||`media/logos/${l.id}${l.ext}`}));
  return `window.SITE=${JSON.stringify(S)};window.MEDIA=${JSON.stringify(MM)};window.LOGOS=${JSON.stringify(LS)};`}
const ff=a=>new Promise(r=>{const p=spawn('ffmpeg',a,{stdio:'ignore'});p.on('error',()=>r(false));p.on('close',c=>r(c===0))});
const rm=f=>fs.rmSync(f,{recursive:true,force:true});
const bin=s=>Buffer.from(s,'latin1');
async function makeLogoPdf(){const src=db.logos.find(l=>/\.jpe?g$/i.test(l.ext)&&!l.url);if(!src)return null;
 const f=path.join(M,'logos',src.id+src.ext);if(!fs.existsSync(f))return null;
 const jpg=await sharp(f).rotate().resize({width:1200,height:1200,fit:'inside',withoutEnlargement:true}).jpeg({quality:90}).toBuffer();
 const {width,height}=await sharp(jpg).metadata(),content=bin(`q\n${width} 0 0 ${height} 0 0 cm\n/Im0 Do\nQ\n`);
 let out=bin('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');const at=[0];
 const obj=(n,body)=>{at[n]=out.length;out=Buffer.concat([out,bin(`${n} 0 obj\n`),body,bin('\nendobj\n')])};
 obj(1,bin('<< /Type /Catalog /Pages 2 0 R >>'));obj(2,bin('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'));
 obj(3,bin(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>`));
 obj(4,Buffer.concat([bin(`<< /Length ${content.length} >>\nstream\n`),content,bin('endstream')]));
 obj(5,Buffer.concat([bin(`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`),jpg,bin('\nendstream')]));
 const xref=out.length;let x=bin('xref\n0 6\n0000000000 65535 f \n');
 for(let i=1;i<=5;i++)x=Buffer.concat([x,bin(String(at[i]).padStart(10,'0')+' 00000 n \n')]);
 return Buffer.concat([out,x,bin(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`)])}
const app=express();app.set('trust proxy',1);app.use(express.json({limit:'1mb'}));
app.use(session({name:'tadm',secret:(adm()||{}).secret||crypto.randomBytes(16).toString('hex'),resave:false,saveUninitialized:false,cookie:{httpOnly:true,sameSite:'strict',maxAge:12*3600e3,secure:'auto'}}));
/* En-têtes de sécurité sur toutes les réponses */
app.use((q,r,n)=>{r.set({'X-Content-Type-Options':'nosniff','X-Frame-Options':'SAMEORIGIN','Referrer-Policy':'same-origin','Permissions-Policy':'camera=(), microphone=(), geolocation=()'});if(q.secure)r.set('Strict-Transport-Security','max-age=31536000');if(q.path.startsWith('/api/')||q.path=='/admin')r.set('Cache-Control','no-store');n()});
const auth=(q,r,n)=>q.session.ok?n():r.status(401).json({error:'Connexion requise'});
const up=multer({dest:path.join(os.tmpdir(),'thalassa')});
const hot=q=>db.hotels[q.params.h],cat=q=>hot(q)&&hot(q).cats.find(c=>c.id==q.params.c);
app.get('/site.js',(q,r)=>{r.type('js').set('Cache-Control','no-store').send(pub())});
app.get('/logo.pdf',async(q,r)=>{try{const b=await makeLogoPdf();if(!b)return r.sendStatus(404);r.attachment('Thalassa-Hotels.pdf').type('application/pdf').set('Cache-Control','no-store').send(b)}catch(e){r.status(500).json({error:'PDF indisponible'})}});
app.use('/media',express.static(M,{maxAge:'7d',setHeaders:(res,p)=>{if(/hero\.(mp4|jpg)$/.test(p))res.setHeader('Cache-Control','no-cache');if(/\.svg$/i.test(p))res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'unsafe-inline'; sandbox")}}));
  app.get('/zip/logos',(q,r)=>{const L=db.logos.filter(l=>!l.url);if(!L.length)return r.sendStatus(404);r.attachment('logos-thalassa.zip');const z=archiver('zip');z.pipe(r);L.forEach(l=>z.file(path.join(M,'logos',l.id+l.ext),{name:l.name}));z.finalize()});
app.get('/zip/:h/:c',(q,r)=>{const c=cat(q);if(!c)return r.sendStatus(404);const P=c.photos.filter(p=>!p.url);if(!P.length)return r.sendStatus(404);r.attachment(`${q.params.h}-${slug(c.label)}.zip`);
  const z=archiver('zip',{store:true});z.pipe(r);P.forEach((p,i)=>z.file(path.join(M,q.params.h,'photos',c.id,'web',p.id+'.jpg'),{name:String(i+1).padStart(3,'0')+'.jpg'}));z.finalize()});
/* auth */
app.get('/api/me',(q,r)=>r.json({setup:!adm(),ok:!!q.session.ok}));
/* Mot de passe: jamais stocké en clair. bcrypt (coût 12) + sel automatique, fichier data/admin.json en lecture réservée.
   Blocage 15 min après 5 essais ratés (par adresse IP). La session est renouvelée à la connexion. */
const ROUNDS=12,FAILS=new Map(),strong=p=>p.length>=10&&p.length<=200&&/[A-Za-z]/.test(p)&&/\d/.test(p),PWMSG='10 caractères minimum, avec au moins une lettre et un chiffre';
const lockedMin=ip=>{const f=FAILS.get(ip);return f&&f.until>Date.now()?Math.ceil((f.until-Date.now())/60000):0};
const failed=ip=>{const f=FAILS.get(ip)||{n:0};f.n++;if(f.n>=5){f.until=Date.now()+15*60e3;f.n=0}FAILS.set(ip,f)};
const writeAdm=a=>fs.writeFileSync(A,JSON.stringify(a),{mode:0o600});
app.post('/api/setup',(q,r)=>{if(adm())return r.sendStatus(403);const p=String(q.body.password||'');if(!strong(p))return r.status(400).json({error:PWMSG});
 writeAdm({hash:bcrypt.hashSync(p,ROUNDS),secret:crypto.randomBytes(16).toString('hex')});q.session.regenerate(()=>{q.session.ok=1;r.json({ok:1})})});
app.post('/api/login',(q,r)=>{const a=adm();if(!a)return r.status(400).json({error:'Mot de passe non créé'});
 const m=lockedMin(q.ip);if(m)return r.status(429).json({error:`Trop de tentatives. Réessayez dans ${m} min.`});
 setTimeout(()=>{const p=String(q.body.password||'').slice(0,200);if(bcrypt.compareSync(p,a.hash)){FAILS.delete(q.ip);
  if(bcrypt.getRounds(a.hash)<ROUNDS){a.hash=bcrypt.hashSync(p,ROUNDS);writeAdm(a)}  /* ancien hash: renforcé automatiquement */
  q.session.regenerate(()=>{q.session.ok=1;r.json({ok:1})})}else{failed(q.ip);r.status(401).json({error:'Mot de passe incorrect'})}},700)});
app.post('/api/logout',(q,r)=>q.session.destroy(()=>r.json({ok:1})));
app.post('/api/password',auth,(q,r)=>{const p=String(q.body.password||''),a=adm();
 const m=lockedMin(q.ip);if(m)return r.status(429).json({error:`Trop de tentatives. Réessayez dans ${m} min.`});
 if(!bcrypt.compareSync(String(q.body.current||'').slice(0,200),a.hash)){failed(q.ip);return r.status(401).json({error:'Mot de passe actuel incorrect'})}
 if(!strong(p))return r.status(400).json({error:PWMSG});a.hash=bcrypt.hashSync(p,ROUNDS);a.secret=crypto.randomBytes(16).toString('hex');writeAdm(a);r.json({ok:1})});
/* données */
app.get('/api/data',auth,(q,r)=>r.json(db));
app.put('/api/groupe',auth,(q,r)=>{for(const k of['nom','email','tel','whatsapp'])db.groupe[k]=String(q.body[k]||'');save();r.json({ok:1})});
app.post('/api/h',auth,(q,r)=>{const nom=String(q.body.nom||'').trim();if(!nom)return r.status(400).json({error:'Nom requis'});const id='h'+rid();
 db.hotels[id]=H(nom,'','','',[],[],nom);db.order.push(id);save();r.json({id})});
app.delete('/api/h/:h',auth,(q,r)=>{if(!hot(q))return r.sendStatus(404);if(db.order.length<2)return r.status(400).json({error:'Il faut garder au moins un hôtel'});
 rm(path.join(M,q.params.h));delete db.hotels[q.params.h];db.order=db.order.filter(k=>k!=q.params.h);save();r.json({ok:1})});
app.put('/api/h/:h',auth,(q,r)=>{const h=hot(q);if(!h)return r.sendStatus(404);const b=q.body;
  for(const k of['nom','court','ville','accroche','description','map','email','tel','facebook','instagram','linkedin','lieu'])h[k]=String(b[k]||'').trim().slice(0,300);
 h.stars=Math.max(0,Math.min(5,parseInt(b.stars,10)||0));h.chiffres=(b.chiffres||[]).map(c=>[String(c[0]||''),String(c[1]||'')]).filter(c=>c[0]||c[1]);h.services=(b.services||[]).map(String).filter(Boolean);save();r.json({ok:1})});
app.post('/api/h/:h/c',auth,(q,r)=>{const h=hot(q);if(!h)return r.sendStatus(404);h.cats.push({id:rid(),label:String(q.body.label||'Nouvelle catégorie'),photos:[]});save();r.json(h)});
app.put('/api/h/:h/c/:c',auth,(q,r)=>{const c=cat(q);if(!c)return r.sendStatus(404);c.label=String(q.body.label||c.label);save();r.json({ok:1})});
app.delete('/api/h/:h/c/:c',auth,(q,r)=>{const h=hot(q);if(!cat(q))return r.sendStatus(404);rm(path.join(M,q.params.h,'photos',q.params.c));h.cats=h.cats.filter(c=>c.id!=q.params.c);save();r.json({ok:1})});
app.post('/api/h/:h/c/:c/photos',auth,(q,r)=>{const c=cat(q);if(!c)return r.sendStatus(404);const L=urlList(q.body||{}).map(remoteUrl).filter(Boolean).slice(0,200);
 if(!L.length)return r.status(400).json({error:'URL d’image invalide'});L.forEach(url=>c.photos.push({id:rid(),url}));save();r.json({added:L.length})});
app.delete('/api/h/:h/c/:c/photos/:p',auth,(q,r)=>{const c=cat(q);if(!c)return r.sendStatus(404);const d=path.join(M,q.params.h,'photos',c.id),p=c.photos.find(x=>x.id==q.params.p);
 if(p&&!p.url){rm(path.join(d,'web',q.params.p+'.jpg'));rm(path.join(d,'thumb',q.params.p+'.webp'))}
 if(p&&hot(q).heroUrl==p.url){hot(q).heroUrl='';hot(q).heroImg=null;hot(q).heroV=Date.now()}
 c.photos=c.photos.filter(x=>x.id!=q.params.p);save();r.json({ok:1})});
app.post('/api/h/:h/c/:c/photos/:p/cover',auth,(q,r)=>{const c=cat(q);if(!c)return r.sendStatus(404);const p=c.photos.find(x=>x.id==q.params.p),u=remoteUrl((q.body||{}).url);
 if(u){hot(q).heroUrl=u;hot(q).heroImg='photo';hot(q).heroV=Date.now();save();return r.json({ok:1})}
 if(!p||p.url)return r.status(400).json({error:'URL d’image invalide'});
 const src=path.join(M,q.params.h,'photos',c.id,'web',q.params.p+'.jpg');if(!fs.existsSync(src))return r.sendStatus(404);
 fs.copyFileSync(src,path.join(M,q.params.h,'hero.jpg'));hot(q).heroUrl='';hot(q).heroImg='photo';hot(q).heroV=Date.now();save();r.json({ok:1})});
async function hero(h,v){const dir=path.join(M,h);await ff(['-y','-ss','1','-t','8','-i',path.join(dir,'videos',v+'.mp4'),'-an','-vf',"scale=-2:'min(720,ih)'",'-c:v','libx264','-crf','30','-movflags','+faststart',path.join(dir,'hero.mp4')]);
 const H_=db.hotels[h];H_.heroVid=v;H_.heroV=Date.now();if(fs.existsSync(path.join(dir,'videos',v+'.jpg'))){fs.copyFileSync(path.join(dir,'videos',v+'.jpg'),path.join(dir,'hero.jpg'));H_.heroImg='video:'+v}save()}
app.post('/api/h/:h/videos',auth,up.single('file'),(q,r)=>{const h=hot(q);if(!h||!q.file)return r.sendStatus(400);
 const v={id:rid(),title:String(q.body.title||q.file.originalname.replace(/\.[^.]+$/,'')),ready:false,mb:0};h.videos.push(v);save();r.json(v);
 const dir=path.join(M,q.params.h,'videos');fs.mkdirSync(dir,{recursive:true});const out=path.join(dir,v.id+'.mp4');
 Q=Q.catch(()=>{}).then(()=>ff(['-y','-i',q.file.path,'-vf',"scale=-2:'min(720,ih)'",'-c:v','libx264','-crf','27','-preset','medium','-c:a','aac','-b:a','96k','-movflags','+faststart',out]).then(async ok=>{
  if(ok){await ff(['-y','-ss','1','-i',out,'-frames:v','1','-vf','scale=1280:-2',out.replace(/\.mp4$/,'.jpg')]);v.mb=mbf(out);v.ready=true;
   if(!fs.existsSync(path.join(M,q.params.h,'hero.mp4')))await hero(q.params.h,v.id)}else v.failed=true;
  save();fs.unlink(q.file.path,()=>{})}));});
app.put('/api/h/:h/videos/:v',auth,(q,r)=>{const v=hot(q)&&hot(q).videos.find(x=>x.id==q.params.v);if(!v)return r.sendStatus(404);v.title=String(q.body.title||v.title);save();r.json({ok:1})});
app.post('/api/h/:h/videos/:v/hero',auth,async(q,r)=>{await hero(q.params.h,q.params.v);r.json({ok:1})});
app.delete('/api/h/:h/hero',auth,(q,r)=>{const h=hot(q);if(!h)return r.sendStatus(404);rm(path.join(M,q.params.h,'hero.mp4'));h.heroVid=null;h.heroV=Date.now();
  h.heroUrl='';if(h.heroImg){rm(path.join(M,q.params.h,'hero.jpg'));h.heroImg=null}save();r.json({ok:1})});
app.delete('/api/h/:h/videos/:v',auth,(q,r)=>{const h=hot(q);if(!h)return r.sendStatus(404);for(const e of['.mp4','.jpg'])rm(path.join(M,q.params.h,'videos',q.params.v+e));
 if(h.heroVid==q.params.v){rm(path.join(M,q.params.h,'hero.mp4'));h.heroVid=null;h.heroV=Date.now()}
 if(h.heroImg=='video:'+q.params.v){rm(path.join(M,q.params.h,'hero.jpg'));h.heroImg=null;h.heroV=Date.now()}
 h.videos=h.videos.filter(v=>v.id!=q.params.v);save();r.json({ok:1})});

app.post('/api/logos',auth,(q,r)=>{const b=q.body||{},k=b.kind||q.query.kind,kind=k==='pdf'?'pdf':k==='jpg'?'jpg':'';
 if(!kind)return r.status(400).json({error:'Type de logo invalide'});
 const L=urlList(b).map(remoteUrl).filter(Boolean).slice(0,100);if(!L.length)return r.status(400).json({error:'URL invalide'});
 const ext=kind==='jpg'?'.jpg':'.pdf',name=String(b.name||'').trim().slice(0,120);
 L.forEach((url,i)=>db.logos.push({id:rid(),ext,name:name&&L.length==1?name:urlName(url),url,published:false}));save();r.json({added:L.length})});
app.post('/api/logos/:id/publish',auth,(q,r)=>{const l=db.logos.find(x=>x.id==q.params.id);if(!l)return r.sendStatus(404);l.published=!l.published;save();r.json({ok:1,published:l.published})});
app.delete('/api/logos/:id',auth,(q,r)=>{const l=db.logos.find(x=>x.id==q.params.id);if(l&&!l.url)rm(path.join(M,'logos',l.id+l.ext));db.logos=db.logos.filter(x=>x.id!=q.params.id);save();r.json({ok:1})});


/* ---- DOCUMENTS ET PDF (par hôtel): PDF, Word, Excel, PowerPoint, TXT, CSV - 60 Mo max par fichier ---- */
const upDoc=multer({dest:path.join(os.tmpdir(),'thalassa'),limits:{fileSize:60*1048576}});
const fixName=n=>Buffer.from(String(n),'latin1').toString('utf8');
app.post('/api/h/:h/docs',auth,(q,r,n)=>upDoc.array('files')(q,r,e=>e?r.status(400).json({error:'Fichier trop volumineux (60 Mo maximum)'}):n()),(q,r)=>{
 const h=hot(q);if(!h){(q.files||[]).forEach(f=>fs.unlink(f.path,()=>{}));return r.sendStatus(404)}
 h.docs=h.docs||[];const dir=path.join(M,q.params.h,'docs');fs.mkdirSync(dir,{recursive:true});const bad=[];let n=0;const L=q.files||[];
 for(const f of L){const name=fixName(f.originalname),ext=path.extname(name).toLowerCase();
  if(!DOCT[ext]){bad.push(name);fs.unlink(f.path,()=>{});continue}
  const id=rid();fs.copyFileSync(f.path,path.join(dir,id+ext));fs.unlink(f.path,()=>{});
  h.docs.push({id,ext,title:String((L.length==1&&q.body.title)||name.replace(/\.[^.]+$/,'')).slice(0,150),mb:+(f.size/1048576).toFixed(2)});n++}
 save();r.json({added:n,rejected:bad})});
app.put('/api/h/:h/docs/:d',auth,(q,r)=>{const d=hot(q)&&(hot(q).docs||[]).find(x=>x.id==q.params.d);if(!d)return r.sendStatus(404);d.title=String(q.body.title||d.title).slice(0,150);save();r.json({ok:1})});
app.delete('/api/h/:h/docs/:d',auth,(q,r)=>{const h=hot(q);if(!h)return r.sendStatus(404);const d=(h.docs||[]).find(x=>x.id==q.params.d);if(d)rm(path.join(M,q.params.h,'docs',d.id+d.ext));h.docs=(h.docs||[]).filter(x=>x.id!=q.params.d);save();r.json({ok:1})});
/* ---- ACCUEIL (textes, menu, liens, couleurs, images) ---- */
const SITE_DIR=path.join(M,'site');
app.put('/api/accueil',auth,(q,r)=>{const a=db.accueil,b=q.body||{};
 if(b.t)for(const l of Object.keys(a.t))if(b.t[l])for(const k of AC.KEYS)if(typeof b.t[l][k]=='string')a.t[l][k]=b.t[l][k].slice(0,400);
 if(Array.isArray(b.menu))for(const m of a.menu){const x=b.menu.find(y=>y.id==m.id);if(x){m.show=!!x.show;m.url=String(x.url||'').slice(0,300)}}
 if(b.links)for(const k of Object.keys(a.links))if(typeof b.links[k]=='string')a.links[k]=b.links[k].slice(0,300);
 if(typeof b.logoWhite=='boolean')a.logoWhite=b.logoWhite;
 if(b.colors)for(const k of Object.keys(a.colors))a.colors[k]=hex(b.colors[k],a.colors[k]);
 save();r.json({ok:1})});
app.post('/api/accueil/logo',auth,(q,r)=>{const u=remoteUrl((q.body||{}).url);if(!u)return r.status(400).json({error:'URL d’image invalide'});
 delLocal(db.accueil.logo,SITE_DIR);db.accueil.logo=u;db.accueil.logoOff=false;save();r.json({ok:1})});
app.delete('/api/accueil/logo',auth,(q,r)=>{delLocal(db.accueil.logo,SITE_DIR);db.accueil.logo=null;db.accueil.logoOff=q.query.off=='1';save();r.json({ok:1})}); /* ?off=1: aucun logo (le nom du groupe s'affiche) */
app.post('/api/accueil/slides',auth,(q,r)=>{const L=urlList(q.body||{}).map(remoteUrl).filter(Boolean).slice(0,100);if(!L.length)return r.status(400).json({error:'URL d’image invalide'});
 L.forEach(url=>db.accueil.slides.push({id:rid(),url}));save();r.json({added:L.length})});
app.delete('/api/accueil/slides/:id',auth,(q,r)=>{const s=db.accueil.slides.find(x=>x.id==q.params.id);if(s&&!s.url)rm(path.join(SITE_DIR,'slides',path.basename(q.params.id)+'.jpg'));db.accueil.slides=db.accueil.slides.filter(x=>x.id!=q.params.id);save();r.json({ok:1})});
app.post('/api/accueil/agbg',auth,(q,r)=>{const u=remoteUrl((q.body||{}).url);if(!u)return r.status(400).json({error:'URL d’image invalide'});
 delLocal(db.accueil.agBg,SITE_DIR);db.accueil.agBg=u;save();r.json({ok:1})});
app.delete('/api/accueil/agbg',auth,(q,r)=>{delLocal(db.accueil.agBg,SITE_DIR);db.accueil.agBg=null;save();r.json({ok:1})});
app.get('/admin',(q,r)=>r.sendFile(path.join(__dirname,'public','admin.html')));
app.use(express.static(path.join(__dirname,'public')));
app.use((e,q,r,n)=>r.status(500).json({error:'Erreur serveur'}));
const srv=app.listen(PORT,()=>console.log(`Site: http://localhost:${PORT}   Admin: http://localhost:${PORT}/admin`));
srv.requestTimeout=0;srv.timeout=0;
