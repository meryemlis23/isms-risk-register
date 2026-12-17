# Étape 4 — Architecture technique

## Arborescence

```
index.html          Page unique : en-tête, navigation, zone de vue, fenêtre d'édition
css/style.css       Styles (thème clair/sombre automatique, responsive mobile)
js/annexe-a.js      Référentiel des 93 mesures ISO/IEC 27001:2022 Annexe A
js/methode.js       Échelles, seuils, appétence, listes de valeurs (paramétrage)
js/seed.js          Entreprise d'exemple fictive (11 actifs, 13 risques)
js/store.js         Persistance (base partagée Claude ou localStorage)
js/app.js           Calculs, rendu des 4 vues, formulaires, export CSV
docs/               Documentation de chaque étape
```

Pas de framework ni d'étape de compilation : les scripts sont chargés dans l'ordre par `index.html`.

## Persistance (`js/store.js`)

```
            ┌───────────────────────────┐
 app.js ──► │ Store.save / remove /      │
            │ loadExample / start(cb)    │
            └──────────┬────────────────┘
        hébergé sur claude.ai ?   │
          oui ▼                   ▼ non
   base `db` partagée        localStorage
   1 document par actif      clé "isms-risques-v1"
   et par risque             (exemple chargé au 1er lancement)
```

- **Mode artifact Claude** : `claude.use("db")` donne une base de documents ; l'application s'abonne aux collections `assets` et `risks` (`onSnapshot`), donc les modifications se propagent aux autres appareils. Un lecteur sans droit d'écriture voit le registre mais ses enregistrements sont refusés : la mise à jour optimiste est alors annulée et un message s'affiche.
- **Mode local** (GitHub Pages, ouverture du fichier) : les données restent dans le navigateur. Un bandeau le signale et permet de recharger l'exemple.
- Si la base ne répond pas sous 10 s, l'application bascule en mode local au lieu de rester bloquée.

## Rendu (`js/app.js`)

- Routage par ancre d'URL : `#tableau`, `#actifs`, `#risques`, `#soa` (liens partageables).
- Chaque vue a une partie fixe (titre, filtres) et une partie rafraîchie (tableau) : taper dans la recherche ne fait pas perdre le focus.
- Toutes les valeurs calculées (scores, niveaux, retards, SoA) sont recalculées à chaque rendu depuis les données brutes.
- Un clic sur une case de la carte de chaleur filtre le registre sur cette combinaison vraisemblance × impact.

## Sécurité de l'application

- Toute donnée saisie est **échappée** (`esc()`) avant insertion dans le HTML : pas d'injection de script via un nom d'actif ou une menace (XSS).
- Aucune donnée n'est envoyée à un service tiers ; seules les polices Google Fonts sont chargées depuis l'extérieur.
- Suppression en deux temps (« Confirmer la suppression ») avec possibilité d'annuler, et blocage de la suppression d'un actif qui porte encore des risques (intégrité référentielle).

## Accessibilité et ergonomie

- Cibles tactiles de 44 px, focus clavier visible, libellés sur tous les champs.
- Tableaux transformés en fiches empilées sous 600 px de large.
- Thème sombre suivant le réglage du système.
- Export CSV (séparateur `;`, compatible Excel français) du registre et de la SoA via le presse-papiers.
