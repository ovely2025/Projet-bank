class Overdraft {
  constructor({ id, client_id, account_id, montant_autorise, montant_utilise, date_debut, date_fin, jours_depassement, statut }) {
    this.id = id;
    this.clientId = client_id;
    this.accountId = account_id;
    this.montantAutorise = montant_autorise;
    this.montantUtilise = montant_utilise;
    this.dateDebut = date_debut;
    this.dateFin = date_fin;
    this.joursDepassement = jours_depassement;
    this.statut = statut;
  }

  static determinerStatut(joursDepassement, montantUtilise, montantAutorise) {
    if (joursDepassement >= 90) return 'DOUTEUX';
    if (montantUtilise > montantAutorise) return 'RETARD';
    return 'SAIN';
  }
}
module.exports = Overdraft;
