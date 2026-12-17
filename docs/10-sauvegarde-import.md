# Étape 10 — Sauvegarde et import des données (JSON)

## Pourquoi

- **Disponibilité** des informations documentées (§7.5.3) : en mode local, le registre ne vit que dans un navigateur ; une sauvegarde évite de le perdre.
- **Portabilité** : transférer un registre d'une copie de l'application à une autre (ex. de la démo en ligne vers une copie interne).

## Export

En bas de l'onglet « Rapport » :

- **Copier en JSON** : copie la sauvegarde dans le presse-papiers.
- **Télécharger (.json)** : fichier `registre-risques-AAAA-MM-JJ.json` (hors aperçu Claude, qui bloque les téléchargements).

Format :

```json
{
  "format": "isms-risk-register",
  "version": 2,
  "exporte": "2026-12-17",
  "organisation": "Argane Distribution SARL",
  "assets": [ … ],
  "risks": [ … ]
}
```

## Import

1. « Importer un fichier JSON » puis choisir le fichier.
2. L'application **valide** le fichier et annonce le nombre d'actifs et de risques.
3. « Confirmer l'import » **remplace** tout le registre.

## Contrôles de sécurité à l'import

Un fichier importé est une donnée non fiable. La fonction `validate()` de `js/app.js` :

| Contrôle | Effet |
|---|---|
| Structure | Refus si `assets` ou `risks` manque |
| Identifiants | Refus d'un actif ou risque sans `id` ou `code` |
| Intégrité référentielle | Refus d'un risque qui vise un actif absent du fichier |
| Notes | Ramenées dans les bornes (1–4 pour C/I/D, 1–5 pour V/I) |
| Listes fermées | Traitement, statut, type d'actif hors liste → valeur par défaut |
| Mesures | Seules les références existantes de l'Annexe A sont gardées |
| Champs inconnus | Ignorés (liste blanche de champs) |
| Textes | Tronqués à 2 000 caractères, puis échappés à l'affichage (pas de XSS) |
