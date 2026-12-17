# Registre des risques SMSI — ISO/IEC 27001:2022

Application web de **gestion des risques de sécurité de l'information** pour un SMSI conforme à l'ISO/IEC 27001:2022 : inventaire des actifs, appréciation des risques, plan de traitement relié aux 93 mesures de l'Annexe A, déclaration d'applicabilité et tableau de bord avec carte de chaleur.

Démonstration sur **Argane Distribution SARL**, une PME **fictive** de distribution et d'e-commerce basée à Casablanca.

![Tableau de bord](docs/img/tableau-de-bord.png)

## Fonctionnalités

| Module | Contenu | Exigence ISO 27001 |
|---|---|---|
| Inventaire des actifs | Type, propriétaire, besoins C/I/D (1–4), criticité | Annexe A 5.9 |
| Registre des risques | Actif, menace, vulnérabilité, vraisemblance × impact, niveau automatique | §6.1.2 |
| Traitement | Réduire / Transférer / Accepter / Éviter, mesures Annexe A, plan, responsable, échéance, statut, risque résiduel | §6.1.3, §8.3 |
| Tableau de bord | Carte de chaleur 5×5 inhérent / résiduel, indicateurs, risques prioritaires, retards | §9.1 |
| Déclaration d'applicabilité | 93 mesures, retenues ou non, justifiées par les risques traités | §6.1.3 d |
| Journal des modifications | Qui a changé quoi sur chaque risque, avec date et heure (ancienne → nouvelle valeur) | §7.5, §8.2 |
| Rapport pour la direction | Synthèse rédigée, cartographies avant/après, plan, points d'attention, bloc de signature, impression PDF | §6.1.3 f, §9.3 |
| Sauvegarde et import | Export JSON du registre complet, import validé (contrôles de structure et d'intégrité) | §7.5.3 |

Autres : recherche et filtres, clic sur la carte de chaleur pour filtrer le registre, export CSV (Excel), annulation des suppressions, mobile et thème sombre.

| Carte de chaleur après traitement | Registre des risques |
|---|---|
| ![Carte résiduelle](docs/img/carte-residuelle.png) | ![Registre](docs/img/registre.png) |

![Rapport pour la direction](docs/img/rapport.png)

## Démarrage rapide

Aucune installation : ouvrez `index.html` dans un navigateur, ou servez le dossier :

```bash
python3 -m http.server 8000
# puis http://localhost:8000
```

Les données sont enregistrées dans le navigateur (`localStorage`). Le bouton « Recharger l'exemple » restaure la démo.

## Méthode en bref

- **Score = Vraisemblance (1–5) × Impact (1–5)** → Faible (1–4), Modéré (5–9), Élevé (10–14), Critique (15–25).
- **Appétence au risque** : score résiduel ≤ 9.
- Détails : [docs/02-methodologie.md](docs/02-methodologie.md).

## Documentation du projet, étape par étape

| Étape | Document |
|---|---|
| 1. Cadrage et exigences ISO couvertes | [docs/01-cadrage.md](docs/01-cadrage.md) |
| 2. Méthodologie d'appréciation des risques | [docs/02-methodologie.md](docs/02-methodologie.md) |
| 3. Modèle de données | [docs/03-modele-donnees.md](docs/03-modele-donnees.md) |
| 4. Architecture technique | [docs/04-architecture.md](docs/04-architecture.md) |
| 5. Entreprise d'exemple | [docs/05-donnees-demo.md](docs/05-donnees-demo.md) |
| 6. Tests et vérifications | [docs/06-tests.md](docs/06-tests.md) |
| 7. Mise en ligne sur GitHub | [docs/07-deploiement-github.md](docs/07-deploiement-github.md) |
| 8. Journal des modifications (v2) | [docs/08-journal-modifications.md](docs/08-journal-modifications.md) |
| 9. Rapport pour la direction (v2) | [docs/09-rapport-direction.md](docs/09-rapport-direction.md) |
| 10. Sauvegarde et import JSON (v2) | [docs/10-sauvegarde-import.md](docs/10-sauvegarde-import.md) |

## Structure

```
index.html        page de l'application
css/style.css     styles
js/annexe-a.js    93 mesures ISO/IEC 27001:2022 Annexe A
js/methode.js     échelles, seuils, appétence (paramétrage)
js/seed.js        entreprise d'exemple fictive
js/store.js       persistance
js/app.js         calculs et interface
tests/smoke.js    test de bout en bout (Playwright)
docs/             documentation
```

## Technologies

HTML, CSS et JavaScript sans framework ni compilation. Tests de bout en bout avec Playwright.

## Avertissement

Projet pédagogique et de portfolio. Les intitulés des mesures de l'Annexe A sont des résumés en français (traduction libre) ; le texte officiel de la norme est publié par l'ISO. L'entreprise d'exemple et ses données sont fictives.

## Licence

[MIT](LICENSE)
