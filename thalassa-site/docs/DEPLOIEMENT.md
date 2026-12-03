# Mise en ligne

Il faut un hébergement **Node.js** (pas un simple hébergement FTP statique) : VPS, ou cPanel avec « Setup Node.js App ».

1. Récupérer le code : `git clone https://github.com/VOTRE-COMPTE/thalassa-hotels.git`
2. Installer ffmpeg sur le serveur, puis `npm install --omit=dev`
3. Variables : `PORT` (port du serveur), `DATA_DIR` (dossier **persistant** pour `data`)
4. Lancer avec un gestionnaire de processus (ex: `pm2 start server.js --name thalassa`)
5. Mettre un reverse proxy (Nginx) avec **HTTPS**
6. Copier l'ancien dossier `data/` sur le serveur pour garder le contenu
7. Mise à jour plus tard : `git pull`, `npm install`, `pm2 restart thalassa`

Prévoir de l'espace disque (photos/vidéos) et des sauvegardes régulières de `data/`.
