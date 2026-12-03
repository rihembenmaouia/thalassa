/* Valeurs par défaut de la page d'accueil (modifiables ensuite dans Admin > Accueil) */
const T={
 fr:{nav_hotels:"Hôtels",nav_x1:"Expériences",nav_x2:"Actualités",nav_agences:"Agences",nav_contact:"Contact",
hero_eyebrow:"THALASSA HOTELS",hero_title:"Monastir, Mahdia, Sousse.",hero_text:"Nos hôtels, séjours d'exception en Tunisie. Choisissez un lieu pour des vacances inoubliables.",hero_btn:"Découvrir nos hôtels",
welcome:"Bienvenue sur notre site de photos ! Nous vous invitons à les consulter et à les charger, elles sont libres de tout droit.",
sec_eyebrow:"NOS HÔTELS",sec_title:"Découvrez nos établissements",sec_text:"Des hôtels d'exception au cœur des plus belles destinations tunisiennes",
brand_tag:"Le choix idéal pour vos vacances",brand_btn:"En savoir plus",
ag_title:"Pour les agences de voyage",ag_text:"Photos, vidéos et logos libres de droits. Téléchargement direct, sans compte.",ag_mail:"Nous écrire",
foot_place:"Tunisie",foot_follow:"Suivez-nous",foot_rights:"Tous droits réservés.",foot_legal1:"Mentions légales",foot_legal2:"Politique de confidentialité"},
 en:{nav_hotels:"Hotels",nav_x1:"Experiences",nav_x2:"News",nav_agences:"Agencies",nav_contact:"Contact",
hero_eyebrow:"THALASSA HOTELS",hero_title:"Monastir, Mahdia, Sousse.",hero_text:"Our hotels, exceptional stays in Tunisia. Choose a destination for an unforgettable holiday.",hero_btn:"Discover our hotels",
welcome:"Welcome to our photo site! You are invited to browse and download them, they are completely royalty-free.",
sec_eyebrow:"OUR HOTELS",sec_title:"Discover our properties",sec_text:"Exceptional hotels in the heart of Tunisia's most beautiful destinations",
brand_tag:"The ideal choice for your holidays",brand_btn:"Learn more",
ag_title:"For travel agencies",ag_text:"Royalty-free photos, videos and logos. Direct download, no account needed.",ag_mail:"Write to us",
foot_place:"Tunisia",foot_follow:"Follow us",foot_rights:"All rights reserved.",foot_legal1:"Legal notice",foot_legal2:"Privacy policy"},
 de:{nav_hotels:"Hotels",nav_x1:"Erlebnisse",nav_x2:"Neuigkeiten",nav_agences:"Agenturen",nav_contact:"Kontakt",
hero_eyebrow:"THALASSA HOTELS",hero_title:"Monastir, Mahdia, Sousse.",hero_text:"Unsere Hotels, außergewöhnliche Aufenthalte in Tunesien. Wählen Sie einen Ort für unvergessliche Ferien.",hero_btn:"Unsere Hotels entdecken",
welcome:"Willkommen auf unserer Fotoseite! Sie können die Fotos ansehen und herunterladen, sie sind vollständig rechtefrei.",
sec_eyebrow:"UNSERE HOTELS",sec_title:"Entdecken Sie unsere Häuser",sec_text:"Außergewöhnliche Hotels in den schönsten Reisezielen Tunesiens",
brand_tag:"Die ideale Wahl für Ihren Urlaub",brand_btn:"Mehr erfahren",
ag_title:"Für Reisebüros",ag_text:"Rechtefreie Fotos, Videos und Logos. Direkter Download, ohne Konto.",ag_mail:"Schreiben Sie uns",
foot_place:"Tunesien",foot_follow:"Folgen Sie uns",foot_rights:"Alle Rechte vorbehalten.",foot_legal1:"Impressum",foot_legal2:"Datenschutz"},
 ru:{nav_hotels:"Отели",nav_x1:"Впечатления",nav_x2:"Новости",nav_agences:"Агентствам",nav_contact:"Контакты",
hero_eyebrow:"THALASSA HOTELS",hero_title:"Монастир, Махдия, Сусс.",hero_text:"Наши отели — незабываемый отдых в Тунисе. Выберите место для идеального отпуска.",hero_btn:"Открыть наши отели",
welcome:"Добро пожаловать на наш фотосайт! Приглашаем вас просматривать и скачивать фотографии — они свободны от авторских прав.",
sec_eyebrow:"НАШИ ОТЕЛИ",sec_title:"Откройте для себя наши отели",sec_text:"Выдающиеся отели в самых красивых уголках Туниса",
brand_tag:"Идеальный выбор для вашего отпуска",brand_btn:"Подробнее",
ag_title:"Для турагентств",ag_text:"Фото, видео и логотипы без ограничений по правам. Прямая загрузка без регистрации.",ag_mail:"Написать нам",
foot_place:"Тунис",foot_follow:"Мы в соцсетях",foot_rights:"Все права защищены.",foot_legal1:"Правовая информация",foot_legal2:"Политика конфиденциальности"}};
const KEYS=Object.keys(T.fr);
 const LABELS={nav_hotels:"Menu: Hôtels",nav_x1:"Menu: Expériences",nav_x2:"Menu: Actualités",nav_agences:"Menu: Agences",nav_contact:"Menu: Contact",
hero_eyebrow:"Haut de page: petit titre doré",hero_title:"Haut de page: grand titre",hero_text:"Haut de page: texte",hero_btn:"Haut de page: bouton",
welcome:"Phrase de bienvenue",sec_eyebrow:"Section hôtels: petit titre",sec_title:"Section hôtels: titre",sec_text:"Section hôtels: sous-titre",
brand_tag:"Carte logo: phrase",brand_btn:"Carte logo: bouton",ag_title:"Bannière agences: titre",ag_text:"Bannière agences: texte",ag_mail:"Bannière agences: bouton email",
foot_place:"Pied de page: pays / lieu",foot_follow:"Pied de page: « Suivez-nous »",foot_rights:"Pied de page: droits réservés",foot_legal1:"Pied de page: lien 1",foot_legal2:"Pied de page: lien 2"};
const LONG=['hero_text','welcome','sec_text','ag_text'];
 const MENU=()=>[{id:'hotels',url:'#hotels',show:true},{id:'x1',url:'',show:false},{id:'x2',url:'',show:false},{id:'agences',url:'#agences',show:true},{id:'contact',url:'#contact',show:true}];
 const LINKS=()=>({brand_url:'#logos-card',ag_url:'/zip/logos',fb:'',ig:'',yt:'',li:'',legal1:'',legal2:''});
const DEF=()=>({t:JSON.parse(JSON.stringify(T)),menu:MENU(),links:LINKS(),colors:{gold:'#c9a24d',navy:'#0b2a55'},logo:null,slides:[],agBg:null,v:1});
module.exports={DEF,KEYS,LABELS,LONG,T,MENU,LINKS};
