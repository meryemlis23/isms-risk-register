// Méthode d'appréciation des risques (cf. docs/02-methodologie.md).
// Risque = Vraisemblance (1–5) × Impact (1–5) → score de 1 à 25.
window.METHODE = {
  vraisemblance: ["Rare", "Peu probable", "Possible", "Probable", "Quasi certain"],
  impact: ["Négligeable", "Mineur", "Modéré", "Majeur", "Catastrophique"],
  // Seuils de niveau (score minimum inclus)
  niveaux: [
    { min: 15, nom: "Critique", cls: "critique" },
    { min: 10, nom: "Élevé", cls: "eleve" },
    { min: 5, nom: "Modéré", cls: "modere" },
    { min: 1, nom: "Faible", cls: "faible" }
  ],
  // Appétence au risque : un risque résiduel au-dessus de ce score n'est pas acceptable.
  appetence: 9,
  traitements: ["Réduire", "Transférer", "Accepter", "Éviter"],
  statuts: ["Ouvert", "En cours", "Traité"],
  typesActif: ["Information", "Logiciel", "Matériel", "Service", "Personnel", "Site"],
  echelleCID: ["Faible", "Moyen", "Fort", "Très fort"] // besoin de sécurité, 1 à 4
};

window.niveau = score => METHODE.niveaux.find(n => score >= n.min);
