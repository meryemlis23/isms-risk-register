# Étape 3 — Modèle de données

Deux collections : `assets` (actifs) et `risks` (risques). Les mesures de l'Annexe A sont un référentiel fixe (`js/annexe-a.js`).

## Actif (`assets`)

| Champ | Type | Description |
|---|---|---|
| `id` | texte | Identifiant technique unique |
| `code` | texte | Référence lisible (A01, A02…) |
| `nom` | texte | Nom de l'actif |
| `type` | texte | Information, Logiciel, Matériel, Service, Personnel, Site |
| `proprietaire` | texte | Propriétaire de l'actif (fonction) |
| `c`, `i`, `d` | entier 1–4 | Besoins de confidentialité, intégrité, disponibilité |
| `description` | texte | Contexte |

## Risque (`risks`)

| Champ | Type | Description |
|---|---|---|
| `id`, `code` | texte | Identifiant et référence (R01…) |
| `assetId` | texte | Actif concerné → `assets.id` |
| `menace` | texte | Scénario de menace |
| `vulnerabilite` | texte | Faiblesse exploitée |
| `v`, `i` | entier 1–5 | Vraisemblance et impact **inhérents** |
| `traitement` | texte | Réduire, Transférer, Accepter, Éviter |
| `mesures` | liste | Références Annexe A (ex. `["8.5", "5.17"]`) |
| `plan` | texte | Actions prévues |
| `responsable` | texte | Propriétaire du risque |
| `echeance` | date `AAAA-MM-JJ` | Date cible |
| `statut` | texte | Ouvert, En cours, Traité |
| `rv`, `ri` | entier 1–5 | Vraisemblance et impact **résiduels** visés |

## Valeurs calculées (jamais stockées)

- Score inhérent `v × i`, score résiduel `rv × ri`, niveau (Faible → Critique).
- Criticité d'un actif `max(c, i, d)`.
- Retard : `echeance` dépassée et statut différent de « Traité ».
- Déclaration d'applicabilité : dérivée du champ `mesures` de tous les risques.

Ne stocker que les saisies évite les incohérences : changer un seuil dans `methode.js` met à jour tout l'affichage.

## Diagramme

```
assets (1) ──< (n) risks >── (n) Annexe A (93 mesures, référentiel fixe)
```
