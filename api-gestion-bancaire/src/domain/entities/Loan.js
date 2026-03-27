class Loan {
  constructor({ id, client_id, montant, taux_annuel, duree_mois, date_debut, capital_restant, jours_retard, statut }) {
    this.id = id;
    this.clientId = client_id;
    this.montant = montant;
    this.tauxAnnuel = taux_annuel;
    this.dureeMois = duree_mois;
    this.dateDebut = date_debut;
    this.capitalRestant = capital_restant;
    this.joursRetard = jours_retard;
    this.statut = statut;
  }

  // Formule PMT
  static calculerMensualite(montant, tauxAnnuel, dureeMois) {
    const r = tauxAnnuel / 12;
    if (r === 0) return montant / dureeMois;
    return (montant * r * Math.pow(1 + r, dureeMois)) / (Math.pow(1 + r, dureeMois) - 1);
  }

  static determinerStatut(joursRetard) {
    if (joursRetard >= 90) return 'DOUTEUX';
    if (joursRetard >= 30) return 'RETARD';
    return 'SAIN';
  }
}
module.exports = Loan;
