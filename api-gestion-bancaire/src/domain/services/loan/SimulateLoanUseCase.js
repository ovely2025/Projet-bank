const { DomainError } = require('../../exceptions/DomainError');
const Loan = require('../../entities/Loan');

class SimulateLoanUseCase {
  // POST /loans/simulate — aucune écriture BDD
  execute({ montant, tauxAnnuel, dureeMois }) {
    if (!montant || montant <= 0) throw new DomainError('Montant invalide');
    if (!tauxAnnuel || tauxAnnuel <= 0) throw new DomainError('Taux invalide');
    if (!dureeMois || dureeMois <= 0) throw new DomainError('Durée invalide');

    const mensualite = Loan.calculerMensualite(montant, tauxAnnuel, dureeMois);
    const echeances = [];
    let crd = parseFloat(montant);
    const r = tauxAnnuel / 12;

    for (let n = 1; n <= dureeMois; n++) {
      const interets = crd * r;
      const capital = mensualite - interets;
      crd -= capital;
      echeances.push({
        num: n,
        mensualite: +mensualite.toFixed(2),
        capital: +capital.toFixed(2),
        interets: +interets.toFixed(2),
        capital_restant: +Math.max(crd, 0).toFixed(2),
      });
    }

    return {
      montant,
      taux_annuel: tauxAnnuel,
      duree_mois: dureeMois,
      mensualite: +mensualite.toFixed(2),
      cout_total: +(mensualite * dureeMois).toFixed(2),
      cout_interets: +(mensualite * dureeMois - montant).toFixed(2),
      echeances,
    };
  }
}
module.exports = SimulateLoanUseCase;
