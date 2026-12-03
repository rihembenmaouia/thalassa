# Thalassa Hotels : site + administration

Site vitrine pour les agences de voyage (photos, vidéos, logos libres de droits, téléchargement sans compte)
avec un tableau de bord administrateur : le manager modifie les textes, ajoute/supprime des hôtels, photos et vidéos.

## Démarrer (Windows)
Prérequis : [Node.js LTS](https://nodejs.org) et [ffmpeg](https://ffmpeg.org) (`winget install ffmpeg`).

```
npm install
npm start
```
- Site : http://localhost:3000
- Admin : http://localhost:3000/admin (la 1ère visite demande de créer le mot de passe)
- Autre port : `$env:PORT=3001; npm start`

## Où modifier quoi

| Je veux changer... | Fichier |
|---|---|
| Couleurs, polices, espacements du site | `public/style.css` (variables en haut: `:root`) |
| Page d'accueil (titre, cartes, section agences) | `public/app.js` repère `ACCUEIL` |
| Page d'un hôtel (galerie, vidéos, services, carte) | `public/app.js` repère `HOTEL` |
| Structure HTML de base / polices Google | `public/index.html`, `public/hotel.html` |
| Interface admin (onglets, formulaires, boutons) | `public/admin.html` |
| Qualité/taille des photos | `server.js`, repère `photos` (1920 px, qualité 80, miniature 640) |
| Compression des vidéos | `server.js`, repère `videos` (720p, crf 27) |
| Textes par défaut des 5 hôtels | `server.js`, début du fichier (`const H=` / `sousse:H(...)`) |
| Mot de passe oublié | supprimer `data/admin.json`, relancer, en créer un nouveau |

Plan détaillé du serveur : voir l'en-tête de `server.js`. Architecture : `docs/ARCHITECTURE.md`.

## Les données (dossier `data/`, NON versionné)
```
data/site.json    textes, catégories, liste des photos/vidéos
data/admin.json   mot de passe (chiffré)
data/media/       photos, miniatures, vidéos, logos
```
**À sauvegarder régulièrement** (copier le dossier `data`). Il n'est jamais envoyé sur GitHub.

## Autres documents
- `docs/ARCHITECTURE.md` : comment tout fonctionne
- `docs/GIT.md` : envoyer le projet sur GitHub, corriger et suivre les changements
- `docs/DEPLOIEMENT.md` : mise en ligne
- `CHANGELOG.md` : historique des versions
