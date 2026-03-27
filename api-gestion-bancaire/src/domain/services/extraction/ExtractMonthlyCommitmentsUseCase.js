const Commitment = require('../../entities/Commitment');
const { DomainError } = require('../../exceptions/DomainError');

class ExtractMonthlyCommitmentsUseCase {
  constructor(loanRepository, overdraftRepository, commitmentRepository, auditRepository) {
    this.loanRepo = loanRepository;
    this.overdraftRepo = overdraftRepository;
    this.commitmentRepo = commitmentRepository;
    this.auditRepo = auditRepository;
  }

  async execute(mois) {
    if (!mois || !/^\d{4}-\d{2}$/.test(mois)) throw new DomainError('Format mois invalide (YYYY-MM)');

    // 1. EXTRACT
    const loans = await this.loanRepo.findActiveByMonth(mois);
    const overdrafts = await this.overdraftRepo.findActiveByMonth(mois);

    // 2. TRANSFORM — agrégation par client
    const clientMap = {};

    for (const loan of loans) {
      const cid = loan.clientId;
      if (!clientMap[cid]) clientMap[cid] = { exposition: 0, statuts: [] };
      clientMap[cid].exposition += parseFloat(loan.capitalRestant || 0);
      clientMap[cid].statuts.push(loan.statut);
    }

    for (const od of overdrafts) {
      const cid = od.clientId;
      if (!clientMap[cid]) clientMap[cid] = { exposition: 0, statuts: [] };
      clientMap[cid].exposition += parseFloat(od.montantUtilise || 0);
      clientMap[cid].statuts.push(od.statut);
    }

    // 3. VALIDATE + calcul provision
    const commitments = [];
    for (const [clientId, data] of Object.entries(clientMap)) {
      if (data.exposition < 0) continue; // validation
      const statut = Commitment.statutDominant(data.statuts);
      const provision = Commitment.calculerProvision(data.exposition, statut);
      commitments.push({ clientId: parseInt(clientId), mois, exposition: data.exposition, provision, statut });
    }

    // 4. LOAD — UPSERT idempotent
    let inserted = 0;
    for (const c of commitments) {
      await this.commitmentRepo.upsert(c);
      inserted++;
    }

    await this.auditRepo.log({ action: 'EXTRACT_MONTH', ressource: 'commitments', details: { mois, inserted } });

    return { mois, clients_traites: inserted, statut: 'OK' };
  }

  async getByMois(mois) {
    return this.commitmentRepo.findByMois(mois);
  }
}
module.exports = ExtractMonthlyCommitmentsUseCase;
