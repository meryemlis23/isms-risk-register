# Étape 7 — Mise en ligne sur GitHub

Le dossier est déjà un dépôt git, avec un commit par étape du projet (`git log --oneline` pour les voir).

## 1. Créer le dépôt sur GitHub

Sur github.com → **New repository**, par exemple `isms-risk-register`, **sans** README ni licence (ils existent déjà ici).

## 2. Pousser le code

```bash
cd isms-risk-app
git remote add origin https://github.com/<votre-compte>/isms-risk-register.git
git push -u origin main
```

## 3. Publier la démo avec GitHub Pages

Dépôt → **Settings** → **Pages** → Source : *Deploy from a branch* → Branche `main`, dossier `/ (root)` → **Save**.

Après une ou deux minutes, l'application est en ligne à l'adresse `https://<votre-compte>.github.io/isms-risk-register/`. Sur GitHub Pages, elle fonctionne en **mode local** : chaque visiteur a sa propre copie de l'exemple dans son navigateur.

## 4. Soigner la page du dépôt

- **About** (roue dentée) : description courte, lien vers la démo, sujets `iso27001`, `isms`, `risk-management`, `grc`, `cybersecurity`.
- Épingler le dépôt sur votre profil GitHub.
- Ajouter le lien de la démo dans le CV et sur LinkedIn.

## 5. Adapter à un autre contexte

- Changer l'entreprise : modifier `js/seed.js` puis cliquer « Recharger l'exemple ».
- Changer la méthode (échelles, seuils, appétence) : modifier `js/methode.js` ; tout l'affichage suit.
