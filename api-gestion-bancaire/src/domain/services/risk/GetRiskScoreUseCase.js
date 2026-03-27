const { NotFoundError } = require('../../exceptions/DomainError');

class GetRiskScoreUseCase {
  constructor(commitmentRepository, riskRepository) {
    this.commitmentRepo = commitmentRepository;
    this.riskRepo = riskRepository;
  }

  async execute(clientId, mois) {
    const commitment = await this.commitmentRepo.findByClientAndMois(clientId, mois);
    if (!commitment) throw new NotFoundError('Engagement client');

    const score = this._calculerScore(commitment);
    await this.riskRepo.upsert({ commitmentId: commitment.id, score, criteres: commitment });

    return { clientId, mois, score, statut: commitment.statut, provision: commitment.provision };
  }

  _calculerScore(commitment) {
    const scores = { SAIN: 100, RETARD: 60, DOUTEUX: 20 };
    return scores[commitment.statut] || 0;
  }
}
module.exports = GetRiskScoreUseCase;
