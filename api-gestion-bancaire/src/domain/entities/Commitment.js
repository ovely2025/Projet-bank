class Commitment {
  constructor({ id, client_id, mois, exposition, provision, statut, score_risque }) {
    this.id = id;
    this.clientId = client_id;
    this.mois = mois;
    this.exposition = exposition;
    this.provision = provision;
    this.statut = statut;
    this.scoreRisque = score_risque;
  }

  // Règle du statut dominant (principe de prudence)
  static statutDominant(statuts) {
    if (statuts.includes('DOUTEUX')) return 'DOUTEUX';
    if (statuts.includes('RETARD')) return 'RETARD';
    return 'SAIN';
  }

  // Calcul provision CRR III
  static calculerProvision(exposition, statut) {
    const taux = { SAIN: 0, RETARD: 0.05, DOUTEUX: 0.20 };
    return exposition * (taux[statut] || 0);
  }
}
module.exports = Commitment;
