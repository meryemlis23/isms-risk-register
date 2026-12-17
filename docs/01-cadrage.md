# Étape 1 — Cadrage du projet

## Objectif

Construire une application web légère qui outille le **processus d'appréciation et de traitement des risques** d'un Système de Management de la Sécurité de l'Information (SMSI) conforme à l'**ISO/IEC 27001:2022**, et la démontrer sur une entreprise d'exemple réaliste.

Le projet sert de pièce de portfolio GRC : il montre la compréhension de la norme (pas seulement du code).

## Exigences de la norme couvertes

| Exigence ISO/IEC 27001:2022 | Ce que fait l'application |
|---|---|
| 6.1.2 a) Critères d'acceptation et de réalisation de l'appréciation | Échelles de vraisemblance et d'impact, seuils de niveau, appétence au risque définis dans `js/methode.js` (voir [02-methodologie.md](02-methodologie.md)) |
| 6.1.2 c) Identification des risques | Registre : actif + menace + vulnérabilité, propriétaire du risque |
| 6.1.2 d) Analyse des risques | Cotation vraisemblance × impact, score 1–25 |
| 6.1.2 e) Évaluation des risques | Niveau automatique (Faible → Critique) et priorisation |
| 6.1.3 a–c) Traitement, choix des mesures, comparaison à l'Annexe A | Option de traitement + sélection parmi les 93 mesures de l'Annexe A |
| 6.1.3 d) Déclaration d'applicabilité | Générée automatiquement depuis le registre |
| 6.1.3 e–f) Plan de traitement, acceptation du risque résiduel | Plan, responsable, échéance, statut, score résiduel comparé à l'appétence |
| 8.2 / 8.3 Réalisation de l'appréciation et du traitement | Registre tenu à jour, tableau de bord de suivi |
| Annexe A 5.9 Inventaire des actifs | Inventaire avec propriétaire et besoins C/I/D |

## Périmètre fonctionnel

1. **Inventaire des actifs** — type, propriétaire, besoins de confidentialité, intégrité, disponibilité (1–4), criticité.
2. **Registre des risques** — menace, vulnérabilité, vraisemblance, impact, score et niveau calculés.
3. **Traitement** — Réduire / Transférer / Accepter / Éviter, mesures de l'Annexe A, plan, responsable, échéance, statut, risque résiduel.
4. **Tableau de bord** — carte de chaleur 5×5 (inhérent / résiduel), indicateurs, risques prioritaires, avancement.
5. **Déclaration d'applicabilité (SoA)** — les 93 mesures, retenues ou non, avec justification par les risques traités.

## Hors périmètre (volontairement)

- Gestion multi-utilisateurs avec rôles (l'hébergement Claude gère les droits de lecture/écriture).
- Workflow d'approbation, historique des versions de chaque risque.
- Calcul quantitatif (ALE, FAIR) : la méthode est qualitative/semi-quantitative, comme dans la plupart des PME.

## Choix techniques

- **HTML + CSS + JavaScript sans framework ni build** : le dépôt s'ouvre directement dans un navigateur et se publie tel quel sur GitHub Pages.
- **Interface en français**, public cible : PME marocaines et francophones.
- **Deux modes de stockage** (voir [04-architecture.md](04-architecture.md)) : base partagée quand l'app est hébergée comme artifact Claude, `localStorage` partout ailleurs.
