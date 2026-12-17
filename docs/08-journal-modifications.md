# Étape 8 — Journal des modifications (traçabilité)

## Pourquoi

L'ISO/IEC 27001:2022 exige de **conserver des informations documentées** sur les résultats de l'appréciation (§8.2) et du traitement des risques (§8.3), et de maîtriser ces informations (§7.5.3). En audit, la question classique est : *« Qui a changé la cotation de ce risque, quand, et pourquoi le statut est-il passé à Traité ? »*

## Fonctionnement

- À chaque enregistrement d'un risque, l'application compare l'ancienne et la nouvelle version, champ par champ : menace, actif, vraisemblance, impact, traitement, mesures, responsable, échéance, statut, cotation résiduelle.
- Les différences sont ajoutées en tête du champ `historique` du risque, avec la date et l'heure locales, par exemple :
  `2026-11-28 16:05 — Statut : En cours → Traité`
- La création d'un risque est journalisée ; un enregistrement sans changement n'ajoute rien.
- Les 30 entrées les plus récentes sont conservées par risque (taille des documents maîtrisée).

## Où le voir

- Dans la fiche du risque : section repliable « Historique des modifications ».
- Sur le tableau de bord : tableau « Dernières modifications » (6 plus récentes, tous risques confondus), cliquable.

## Modèle de données

Nouveau champ optionnel du risque :

| Champ | Type | Description |
|---|---|---|
| `historique` | liste de `{ quand, quoi }` | `quand` : `AAAA-MM-JJ HH:MM` (heure locale) ; `quoi` : changements séparés par « ; » |

Les données de démonstration contiennent un historique réaliste sur R01, R02, R06, R10 et R12.

## Limite connue

Le journal ne mentionne pas l'auteur de la modification : l'application n'a pas de gestion d'utilisateurs (voir le hors périmètre du [cadrage](01-cadrage.md)).
