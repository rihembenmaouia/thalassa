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
const J=path.join(D,'site.json'),A=path.join(D,'admin.json'),rid=()=>crypto.randomBytes(5).toString('hex');
const H=(nom,ville,accroche,description,chiffres,services,map,court)=>({nom,ville,court:court||nom,accroche,description,chiffres,services,map,cats:[],videos:[]});
let Q=Promise.resolve();
let db=fs.existsSync(J)?JSON.parse(fs.readFileSync(J,'utf8')):{
 groupe:{nom:'Thalassa Hotels',email:'contact@thalassa-hotels.net',tel:'+216 00 000 000',whatsapp:'21600000000'},logos:[],
 hotels:{
  sousse:H('Royal Elyssa Thalasso et Spa','Sousse','Le spa face à la baie de Sousse','Un hôtel balnéaire pensé pour le bien-être.',[['300','chambres'],['4','restaurants']],['Thalassothérapie et spa','All inclusive'],'Royal Elyssa Thalasso Spa Sousse','Royal Elyssa'),
  monastir:H('Royal Thalassa Monastir','Monastir','Les pieds dans l’eau, au calme','Au bord d’une des plus belles plages de Monastir.',[['300','chambres'],['3','restaurants']],['All inclusive','Club enfants'],'Royal Thalassa Monastir','Royal Thalassa'),
  mahdia:H('Thalassa Mahdia Aquapark','Mahdia','L’aquapark qui fait le séjour','Un hôtel pour les familles, construit autour de son parc aquatique.',[['300','chambres'],['12','toboggans']],['Aquapark inclus','All inclusive'],'Thalassa Mahdia Aquapark','Thalassa Mahdia'),
  'sousse-aquapark':H('Thalassa Sousse Aquapark','Sousse','Le parc aquatique de Sousse','Un parc aquatique pour toute la famille.',[['12','toboggans']],['Toboggans','Piscines'],'Thalassa Sousse Aquapark','Aquapark Sousse'),
  aquasplash:H('Aquasplash Thalassa Sousse','Sousse','Sensations et fous rires','Un parc aquatique rempli de sensations fortes.',[['10','toboggans']],['Toboggans','Piscines'],'Aquasplash Thalassa Sousse','Aquasplash')}};
const save=()=>{fs.writeFileSync(J+'.tmp',JSON.stringify(db,null,1));fs.renameSync(J+'.tmp',J)};
const NEW={'sousse-aquapark':H('Thalassa Sousse Aquapark','Sousse','Le parc aquatique de Sousse','Un parc aquatique pour toute la famille.',[['12','toboggans']],['Toboggans','Piscines'],'Thalassa Sousse Aquapark','Aquapark Sousse'),aquasplash:H('Aquasplash Thalassa Sousse','Sousse','Sensations et fous rires','Un parc aquatique rempli de sensations fortes.',[['10','toboggans']],['Toboggans','Piscines'],'Aquasplash Thalassa Sousse','Aquasplash')};
if(!db.v){const x=db.hotels.sousse;if(x&&x.nom=='Royal Elyssa Thalasso & Spa')x.nom='Royal Elyssa Thalasso et Spa';
 const sh={sousse:'Royal Elyssa',monastir:'Royal Thalassa',mahdia:'Thalassa Mahdia'};for(const k in sh)if(db.hotels[k]&&!db.hotels[k].court)db.hotels[k].court=sh[k];
 for(const k in NEW)if(!db.hotels[k])db.hotels[k]=NEW[k];db.v=2}
if(!db.order)db.order=['sousse','monastir','mahdia','sousse-aquapark','aquasplash'];
db.order=db.order.filter(k=>db.hotels[k]).concat(Object.keys(db.hotels).filter(k=>!db.order.includes(k)));
for(const[id,h]of Object.entries(db.hotels)){if(h.heroVid===undefined&&fs.existsSync(path.join(M,id,'hero.mp4')))h.heroVid='old';if(h.heroImg===undefined&&fs.existsSync(path.join(M,id,'hero.jpg')))h.heroImg='old'}save();
const adm=()=>fs.existsSync(A)?JSON.parse(fs.readFileSync(A,'utf8')):null;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const mbf=f=>Math.max(0.1,+(fs.statSync(f).size/1048576).toFixed(1));
const slug=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'').toLowerCase()||'x';
function pub(){const S={groupe:{...db.groupe,nom:esc(db.groupe.nom),email:esc(db.groupe.email),tel:esc(db.groupe.tel),whatsapp:esc(db.groupe.whatsapp)},hotels:{}},MM={};
 for(const id of db.order){const h=db.hotels[id];
  S.hotels[id]={nom:esc(h.nom),ville:esc(h.ville),court:esc(h.court||h.nom),accroche:esc(h.accroche),description:esc(h.description),chiffres:h.chiffres.map(c=>[esc(c[0]),esc(c[1])]),services:h.services.map(esc),map:h.map,categories:[['Photos','photos',0]]};
  MM[id]={cats:h.cats.filter(c=>c.photos.length).map(c=>({label:esc(c.label),zip:`/zip/${id}/${c.id}`,zipMB:+c.photos.reduce((s,p)=>s+p.mb,0).toFixed(1),
    photos:c.photos.map(p=>({t:`media/${id}/photos/${c.id}/thumb/${p.id}.webp`,w:`media/${id}/photos/${c.id}/web/${p.id}.jpg`,mb:p.mb}))})),
   hero:{mp4:h.heroVid?`media/${id}/hero.mp4?v=${h.heroV||0}`:'',jpg:h.heroImg?`media/${id}/hero.jpg?v=${h.heroV||0}`:''},videos:h.videos.filter(v=>v.ready).map(v=>({title:esc(v.title),src:`media/${id}/videos/${v.id}.mp4`,poster:`media/${id}/videos/${v.id}.jpg`,mb:v.mb}))}}
 MM._logos=db.logos.length?'/zip/logos':'';
 return `window.SITE=${JSON.stringify(S)};window.MEDIA=${JSON.stringify(MM)};`}
const ff=a=>new Promise(r=>{const p=spawn('ffmpeg',a,{stdio:'ignore'});p.on('error',()=>r(false));p.on('close',c=>r(c===0))});
const rm=f=>fs.rmSync(f,{recursive:true,force:true});
const app=express();app.set('trust proxy',1);app.use(express.json({limit:'1mb'}));
app.use(session({name:'tadm',secret:(adm()||{}).secret||crypto.randomBytes(16).toString('hex'),resave:false,saveUninitialized:false,cookie:{httpOnly:true,sameSite:'strict',maxAge:12*3600e3,secure:'auto'}}));
const auth=(q,r,n)=>q.session.ok?n():r.status(401).json({error:'Connexion requise'});
const up=multer({dest:path.join(os.tmpdir(),'thalassa')});
const hot=q=>db.hotels[q.params.h],cat=q=>hot(q)&&hot(q).cats.find(c=>c.id==q.params.c);
app.get('/site.js',(q,r)=>{r.type('js').set('Cache-Control','no-store').send(pub())});
app.use('/media',express.static(M,{maxAge:'7d',setHeaders:(res,p)=>{if(/hero\.(mp4|jpg)$/.test(p))res.setHeader('Cache-Control','no-cache')}}));
app.get('/zip/logos',(q,r)=>{r.attachment('logos-thalassa.zip');const z=archiver('zip');z.pipe(r);db.logos.forEach(l=>z.file(path.join(M,'logos',l.id+l.ext),{name:l.name}));z.finalize()});
app.get('/zip/:h/:c',(q,r)=>{const c=cat(q);if(!c)return r.sendStatus(404);r.attachment(`${q.params.h}-${slug(c.label)}.zip`);
 const z=archiver('zip',{store:true});z.pipe(r);c.photos.forEach((p,i)=>z.file(path.join(M,q.params.h,'photos',c.id,'web',p.id+'.jpg'),{name:String(i+1).padStart(3,'0')+'.jpg'}));z.finalize()});
/* auth */
app.get('/api/me',(q,r)=>r.json({setup:!adm(),ok:!!q.session.ok}));
app.post('/api/setup',(q,r)=>{if(adm())return r.sendStatus(403);const p=String(q.body.password||'');if(p.length<8)return r.status(400).json({error:'8 caractères minimum'});
 fs.writeFileSync(A,JSON.stringify({hash:bcrypt.hashSync(p,10),secret:crypto.randomBytes(16).toString('hex')}));q.session.ok=1;r.json({ok:1})});
app.post('/api/login',(q,r)=>{const a=adm();if(!a)return r.status(400).json({error:'Mot de passe non créé'});
 setTimeout(()=>{if(bcrypt.compareSync(String(q.body.password||''),a.hash)){q.session.ok=1;r.json({ok:1})}else r.status(401).json({error:'Mot de passe incorrect'})},700)});
app.post('/api/logout',(q,r)=>q.session.destroy(()=>r.json({ok:1})));
app.post('/api/password',auth,(q,r)=>{const p=String(q.body.password||'');if(p.length<8)return r.status(400).json({error:'8 caractères minimum'});const a=adm();a.hash=bcrypt.hashSync(p,10);fs.writeFileSync(A,JSON.stringify(a));r.json({ok:1})});
/* données */
app.get('/api/data',auth,(q,r)=>r.json(db));
app.put('/api/groupe',auth,(q,r)=>{for(const k of['nom','email','tel','whatsapp'])db.groupe[k]=String(q.body[k]||'');save();r.json({ok:1})});
app.post('/api/h',auth,(q,r)=>{const nom=String(q.body.nom||'').trim();if(!nom)return r.status(400).json({error:'Nom requis'});const id='h'+rid();
 db.hotels[id]=H(nom,'','','',[],[],nom);db.order.push(id);save();r.json({id})});
app.delete('/api/h/:h',auth,(q,r)=>{if(!hot(q))return r.sendStatus(404);if(db.order.length<2)return r.status(400).json({error:'Il faut garder au moins un hôtel'});
 rm(path.join(M,q.params.h));delete db.hotels[q.params.h];db.order=db.order.filter(k=>k!=q.params.h);save();r.json({ok:1})});
app.put('/api/h/:h',auth,(q,r)=>{const h=hot(q);if(!h)return r.sendStatus(404);const b=q.body;
 for(const k of['nom','court','ville','accroche','description','map'])h[k]=String(b[k]||'');
 h.chiffres=(b.chiffres||[]).map(c=>[String(c[0]||''),String(c[1]||'')]).filter(c=>c[0]||c[1]);h.services=(b.services||[]).map(String).filter(Boolean);save();r.json({ok:1})});
app.post('/api/h/:h/c',auth,(q,r)=>{const h=hot(q);if(!h)return r.sendStatus(404);h.cats.push({id:rid(),label:String(q.body.label||'Nouvelle catégorie'),photos:[]});save();r.json(h)});
app.put('/api/h/:h/c/:c',auth,(q,r)=>{const c=cat(q);if(!c)return r.sendStatus(404);c.label=String(q.body.label||c.label);save();r.json({ok:1})});
app.delete('/api/h/:h/c/:c',auth,(q,r)=>{const h=hot(q);if(!cat(q))return r.sendStatus(404);rm(path.join(M,q.params.h,'photos',q.params.c));h.cats=h.cats.filter(c=>c.id!=q.params.c);save();r.json({ok:1})});
app.post('/api/h/:h/c/:c/photos',auth,up.array('files'),async(q,r)=>{const c=cat(q);if(!c)return r.sendStatus(404);let n=0;
 const d=path.join(M,q.params.h,'photos',c.id);fs.mkdirSync(path.join(d,'web'),{recursive:true});fs.mkdirSync(path.join(d,'thumb'),{recursive:true});
 for(const f of q.files||[]){const id=rid(),w=path.join(d,'web',id+'.jpg');try{
  await sharp(f.path).rotate().resize({width:1920,height:1920,fit:'inside',withoutEnlargement:true}).jpeg({quality:80,progressive:true}).toFile(w);
  await sharp(f.path).rotate().resize({width:640,height:640,fit:'inside'}).webp({quality:72}).toFile(path.join(d,'thumb',id+'.webp'));
  c.photos.push({id,mb:mbf(w)});n++}catch(e){}finally{fs.unlink(f.path,()=>{})}}
 save();r.json({added:n})});
app.delete('/api/h/:h/c/:c/photos/:p',auth,(q,r)=>{const c=cat(q);if(!c)return r.sendStatus(404);const d=path.join(M,q.params.h,'photos',c.id);
 rm(path.join(d,'web',q.params.p+'.jpg'));rm(path.join(d,'thumb',q.params.p+'.webp'));c.photos=c.photos.filter(p=>p.id!=q.params.p);save();r.json({ok:1})});
app.post('/api/h/:h/c/:c/photos/:p/cover',auth,(q,r)=>{const c=cat(q);if(!c)return r.sendStatus(404);
 fs.copyFileSync(path.join(M,q.params.h,'photos',c.id,'web',q.params.p+'.jpg'),path.join(M,q.params.h,'hero.jpg'));hot(q).heroImg='photo';hot(q).heroV=Date.now();save();r.json({ok:1})});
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
 if(h.heroImg&&h.heroImg!='photo'){rm(path.join(M,q.params.h,'hero.jpg'));h.heroImg=null}save();r.json({ok:1})});
app.delete('/api/h/:h/videos/:v',auth,(q,r)=>{const h=hot(q);if(!h)return r.sendStatus(404);for(const e of['.mp4','.jpg'])rm(path.join(M,q.params.h,'videos',q.params.v+e));
 if(h.heroVid==q.params.v){rm(path.join(M,q.params.h,'hero.mp4'));h.heroVid=null;h.heroV=Date.now()}
 if(h.heroImg=='video:'+q.params.v){rm(path.join(M,q.params.h,'hero.jpg'));h.heroImg=null;h.heroV=Date.now()}
 h.videos=h.videos.filter(v=>v.id!=q.params.v);save();r.json({ok:1})});
app.post('/api/logos',auth,up.array('files'),(q,r)=>{fs.mkdirSync(path.join(M,'logos'),{recursive:true});
 for(const f of q.files||[]){const id=rid(),ext=path.extname(f.originalname).toLowerCase().replace(/[^.a-z0-9]/g,'');fs.copyFileSync(f.path,path.join(M,'logos',id+ext));fs.unlink(f.path,()=>{});db.logos.push({id,ext,name:path.basename(f.originalname)})}save();r.json({ok:1})});
app.delete('/api/logos/:id',auth,(q,r)=>{const l=db.logos.find(x=>x.id==q.params.id);if(l)rm(path.join(M,'logos',l.id+l.ext));db.logos=db.logos.filter(x=>x.id!=q.params.id);save();r.json({ok:1})});
app.get('/admin',(q,r)=>r.sendFile(path.join(__dirname,'public','admin.html')));
app.use(express.static(path.join(__dirname,'public')));
app.use((e,q,r,n)=>r.status(500).json({error:'Erreur serveur'}));
const srv=app.listen(PORT,()=>console.log(`Site: http://localhost:${PORT}   Admin: http://localhost:${PORT}/admin`));
srv.requestTimeout=0;srv.timeout=0;
