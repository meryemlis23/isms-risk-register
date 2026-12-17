# Étape 6 — Tests et vérifications

## Test automatisé (`tests/smoke.js`)

Test de bout en bout avec [Playwright](https://playwright.dev) dans un vrai navigateur.

```bash
npm install playwright          # une seule fois
npx playwright install chromium # une seule fois
python3 -m http.server 8765     # à la racine du dépôt, dans un 1er terminal
node tests/smoke.js             # dans un 2e terminal
```

Ce qui est vérifié :

| Vérification | Pourquoi |
|---|---|
| Le titre du tableau de bord annonce « 5 risques critiques sur 13 » | Les indicateurs sont bien calculés depuis les données |
| La carte de chaleur s'affiche et un clic sur V3×I5 filtre 3 risques | Lien carte → registre |
| Le score se recalcule en direct (5×5 = 25) | Méthode appliquée dans le formulaire |
| Un nouveau risque est enregistré | Persistance |
| Une menace contenant `<script>` n'injecte pas de HTML | Protection XSS |
| La SoA liste 93 mesures | Référentiel Annexe A complet |
| Supprimer un actif qui a des risques est bloqué | Intégrité des données |
| Un changement de statut apparaît dans l'historique du risque et sur le tableau de bord | Journal des modifications (v2) |
| Le rapport affiche les deux cartographies et le bloc de validation | Rapport pour la direction (v2) |
| Un fichier JSON mal formé est refusé | Validation de l'import (v2) |
| Un fichier valide remplace le registre, son HTML est échappé, une mesure inexistante est écartée | Import sûr (v2) |
| Aucune erreur JavaScript | Stabilité |

Dernier résultat : **17/17 vérifications réussies** (Chrome, 17 décembre 2026).

## Vérifications manuelles

- Affichage mobile (390 px) : tableaux en fiches empilées, aucun défilement horizontal.
- Thème sombre du système : contraste lisible.
- Export CSV collé dans un tableur : colonnes correctement séparées.
- Mode hébergé Claude : un second appareil voit les modifications sans recharger.

## Contrôle de cohérence de la démo

- Scores résiduels ≤ appétence (9) pour les 13 risques → 0 risque au-dessus de l'appétence.
- Les 4 options de traitement sont représentées.
- Une échéance dépassée (R04) apparaît en retard.
