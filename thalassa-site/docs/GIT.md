# Utiliser Git et GitHub

## 1. Première fois
1. Installer Git : https://git-scm.com (Windows).
2. Se présenter (une seule fois) :
```
git config --global user.name "Votre Nom"
git config --global user.email "vous@exemple.com"
```
3. Sur github.com : **New repository** → nom `thalassa-hotels` → **Private** → ne rien cocher (pas de README) → Create.
4. Dans le dossier du projet (terminal VS Code) :
```
git init -b main
git add .
git commit -m "Version initiale"
git remote add origin https://github.com/VOTRE-COMPTE/thalassa-hotels.git
git push -u origin main
```
5. Vérifier : `git status` ne doit JAMAIS montrer `data/` ni `node_modules/` (ils sont ignorés).

## 2. Chaque fois qu'on corrige ou ajoute quelque chose
```
git status                      # voir ce qui a changé
git add .
git commit -m "Fix: la vidéo supprimée disparaît du site"
git push
```
Messages conseillés : `Fix: ...` (correction), `Ajout: ...` (nouveauté), `Design: ...`, `Texte: ...`.

## 3. Pour essayer sans risque (optionnel)
```
git checkout -b essai-nouveau-design
# ... modifications ...
git add . ; git commit -m "Design: essai"
git checkout main                       # revenir à la version stable
git merge essai-nouveau-design          # garder l'essai s'il est bon
```

## 4. Retrouver ou annuler
```
git log --oneline                # historique
git restore public/style.css     # annuler les changements d'un fichier non enregistré
git revert <numéro-du-commit>    # annuler un ancien changement proprement
```

## 5. Marquer une version
```
git tag v1.2 ; git push --tags
```
Mettre aussi à jour `CHANGELOG.md`.

## Règles
- Ne jamais envoyer `data/` ni `.env` sur GitHub (mot de passe, photos).
- Garder le dépôt **Private**.
- Sauvegarder `data/` séparément (copie du dossier).
