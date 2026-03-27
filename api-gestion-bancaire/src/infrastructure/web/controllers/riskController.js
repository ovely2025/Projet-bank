class RiskController {
  constructor(getRiskScoreUseCase, reportRepository) {
    this.riskUc = getRiskScoreUseCase;
    this.reportRepo = reportRepository;
  }

  // GET /api/risk/score/:clientId?mois=2025-03
  getScore = async (req, res, next) => {
    try {
      const { clientId } = req.params;
      const mois = req.query.mois || new Date().toISOString().slice(0, 7);
      const data = await this.riskUc.execute(clientId, mois);
      res.json(data);
    } catch (err) { next(err); }
  };

  // GET /api/risk/bl32?mois=2025-03
  getBl32 = async (req, res, next) => {
    try {
      const mois = req.query.mois || new Date().toISOString().slice(0, 7);
      const data = await this.reportRepo.getBl32(mois);
      res.json(data);
    } catch (err) { next(err); }
  };
}
module.exports = RiskController;
