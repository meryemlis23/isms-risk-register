# Étape 5 — Entreprise d'exemple

> **Argane Distribution SARL est une entreprise fictive.** Toute ressemblance avec une société réelle est fortuite.

## Contexte

- Distributeur avec boutique en ligne, siège à **Casablanca**, entrepôt à **Bouskoura**, environ 120 salariés.
- SI typique de PME : ERP hébergé dans une petite salle serveurs, messagerie en SaaS, 35 portables nomades, 2 administrateurs.
- Contraintes réglementaires marocaines prises en compte dans les scénarios :
  - **Loi 09-08** relative à la protection des personnes physiques à l'égard du traitement des données à caractère personnel (contrôle par la **CNDP**) → risques R02 (fuite de données clients) et R13 (paie).
  - Exigences des partenaires de paiement sur les données de carte → risque R12, traité par évitement.

## Périmètre du SMSI

SI du siège, plateforme e-commerce et entrepôt de Bouskoura.

## Inventaire (11 actifs)

| Réf. | Actif | Type | C | I | D |
|---|---|---|---|---|---|
| A01 | Base de données clients (CRM) | Information | 4 | 3 | 3 |
| A02 | ERP gestion commerciale et stocks | Logiciel | 3 | 4 | 4 |
| A03 | Site e-commerce et paiement en ligne | Service | 3 | 4 | 4 |
| A04 | Salle serveurs du siège | Site | 2 | 3 | 4 |
| A05 | Messagerie et bureautique cloud | Service | 3 | 3 | 3 |
| A06 | Postes de travail et portables | Matériel | 3 | 2 | 2 |
| A07 | Données RH et paie | Information | 4 | 4 | 2 |
| A08 | Sauvegardes | Information | 3 | 4 | 4 |
| A09 | Réseau, pare-feu et VPN | Matériel | 3 | 3 | 4 |
| A10 | Équipe IT (2 administrateurs) | Personnel | 2 | 3 | 4 |
| A11 | Entrepôt de Bouskoura | Site | 1 | 2 | 3 |

## Registre (13 risques)

| Réf. | Scénario | Inhérent | Traitement | Mesures Annexe A | Résiduel |
|---|---|---|---|---|---|
| R01 | Rançongiciel via hameçonnage | 4×5 = 20 | Réduire | 6.3, 8.7, 8.13, 5.24 | 8 |
| R02 | Fuite de données clients (loi 09-08) | 3×5 = 15 | Réduire | 5.15, 5.18, 5.34, 8.12 | 8 |
| R03 | Attaque applicative sur la boutique | 3×4 = 12 | Réduire | 8.26, 8.28, 8.29, 8.20 | 6 |
| R04 | Panne de climatisation salle serveurs | 3×4 = 12 | Réduire | 7.5, 7.11, 8.14 | 4 |
| R05 | Restauration impossible après sinistre | 3×5 = 15 | Réduire | 8.13, 5.30, 5.29 | 5 |
| R06 | Prise de contrôle de comptes de messagerie | 4×4 = 16 | Réduire | 8.5, 5.17, 8.16 | 6 |
| R07 | Départ d'un administrateur clé | 2×4 = 8 | Réduire | 5.37, 6.5, 8.2 | 4 |
| R08 | Vol d'un portable non chiffré | 3×3 = 9 | Réduire | 8.24, 8.1, 7.9 | 3 |
| R09 | Défaillance du prestataire de paiement | 2×4 = 8 | Transférer | 5.19, 5.20, 5.22 | 4 |
| R10 | Intrusion via une faille du VPN | 3×5 = 15 | Réduire | 8.8, 8.9, 8.22 | 6 |
| R11 | Accès physique non autorisé à l'entrepôt | 2×2 = 4 | Accepter | — | 4 |
| R12 | Vol de numéros de carte stockés dans l'ERP | 2×5 = 10 | Éviter | 5.31, 8.11, 5.34 | 2 |
| R13 | Modification non autorisée de la paie | 2×3 = 6 | Réduire | 5.3, 8.3, 8.15 | 3 |

## Ce que la démo met en évidence

- 5 risques critiques avant traitement, **aucun au-dessus de l'appétence** une fois les plans réalisés.
- Les 4 options de traitement sont illustrées.
- R04 a une échéance dépassée et reste « Ouvert » : il apparaît **en retard** sur le tableau de bord (situation volontaire pour montrer le suivi).
- 37 mesures de l'Annexe A sur 93 sont retenues ; la SoA liste les autres à justifier.
