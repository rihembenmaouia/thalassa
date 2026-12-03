# Architecture

```
Navigateur (public)            Navigateur (manager)
 index.html / hotel.html         /admin  (public/admin.html)
        |                               |
   /site.js  (données)            /api/...  (connexion requise)
        \_______________  ______________/
                        \/
                    server.js  (Express)
                        |
   data/site.json  +  data/media/  +  data/admin.json
```

## Flux principaux
- **Site public** : `index.html`/`hotel.html` chargent `/site.js`. Le serveur le génère à chaque demande à partir de `data/site.json` (fonction `pub()`), puis `public/app.js` construit les pages.
- **Photos** : l'admin envoie les fichiers par paquets de 15, le serveur crée une version 1920 px (téléchargement) et une miniature 640 px (galerie) avec `sharp`.
- **Vidéos** : envoyées une par une, compressées en 720p par `ffmpeg` (file d'attente). La première devient la vidéo d'accueil de l'hôtel (`hero.mp4`).
- **ZIP** : générés à la volée (`/zip/<hôtel>/<catégorie>`, `/zip/logos`), sans compte.
- **Hôtels** : liste dynamique (`db.order`). Le bouton « + Ajouter » crée un hôtel, qui apparaît tout de suite sur le site.

## Sécurité
Mot de passe chiffré (bcrypt), cookie de session HttpOnly, API protégée, textes échappés avant affichage. Mettre le site en **HTTPS** en production.
