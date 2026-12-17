# Étape 2 — Méthodologie d'appréciation des risques

Méthode qualitative inspirée de l'ISO/IEC 27005:2022, paramétrée dans [`js/methode.js`](../js/methode.js).

## 1. Besoins de sécurité des actifs (C / I / D)

Chaque actif reçoit une note de 1 à 4 pour la confidentialité, l'intégrité et la disponibilité :

| Note | Libellé | Exemple |
|---|---|---|
| 1 | Faible | Information publique, arrêt toléré plusieurs jours |
| 2 | Moyen | Usage interne, arrêt toléré 1 à 2 jours |
| 3 | Fort | Données confidentielles, arrêt toléré quelques heures |
| 4 | Très fort | Données personnelles sensibles, activité stoppée immédiatement |

**Criticité de l'actif = note la plus haute** des trois critères.

## 2. Échelles de cotation du risque

| Note | Vraisemblance | Impact |
|---|---|---|
| 1 | Rare (moins d'une fois en 5 ans) | Négligeable |
| 2 | Peu probable (une fois en 2 à 5 ans) | Mineur |
| 3 | Possible (une fois par an) | Modéré |
| 4 | Probable (plusieurs fois par an) | Majeur |
| 5 | Quasi certain (mensuel ou plus) | Catastrophique (survie de l'entreprise, sanction lourde) |

L'impact s'apprécie sur les axes financier, opérationnel, juridique/réglementaire (ex. loi 09-08) et image.

## 3. Score et niveau

**Score = Vraisemblance × Impact** (de 1 à 25).

| Score | Niveau | Attendu |
|---|---|---|
| 15 – 25 | Critique | Traitement immédiat, suivi par la direction |
| 10 – 14 | Élevé | Plan de traitement sous 3 mois |
| 5 – 9 | Modéré | Traitement planifié ou acceptation argumentée |
| 1 – 4 | Faible | Acceptable, surveillance |

## 4. Appétence au risque (critère d'acceptation, ISO 27001 §6.1.2 a)

Un risque dont le **score résiduel est ≤ 9** est acceptable. Au-delà, le plan de traitement doit être renforcé ou le risque formellement accepté par la direction.

## 5. Options de traitement (§6.1.3)

| Option | Quand l'utiliser | Exemple dans la démo |
|---|---|---|
| Réduire | Mettre en place des mesures de l'Annexe A | R01 rançongiciel : sensibilisation, EDR, sauvegardes |
| Transférer | Partager le risque (contrat, assurance) | R09 prestataire de paiement : clauses contractuelles, assurance cyber |
| Accepter | Risque sous l'appétence, coût du traitement disproportionné | R11 accès physique à l'entrepôt |
| Éviter | Supprimer l'activité à l'origine du risque | R12 : cesser de stocker les numéros de carte |

## 6. Risque inhérent et risque résiduel

- **Inhérent** : risque avant les nouvelles mesures.
- **Résiduel visé** : cotation attendue une fois le plan réalisé. Le tableau de bord bascule entre les deux cartes de chaleur pour montrer l'effet du traitement.

## 7. Déclaration d'applicabilité

Une mesure de l'Annexe A est **retenue** si elle traite au moins un risque du registre. Son état est « Mise en œuvre » quand tous les risques liés sont traités, sinon « Planifiée ». Les mesures non retenues apparaissent pour qu'on justifie leur exclusion (exigence §6.1.3 d).
