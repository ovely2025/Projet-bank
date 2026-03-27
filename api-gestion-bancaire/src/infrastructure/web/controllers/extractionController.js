class ExtractionController {
  constructor(extractUseCase) {
    this.uc = extractUseCase;
  }

  // POST /api/extract/month  body: { mois: "2025-03" }
  extract = async (req, res, next) => {
    try {
      const { mois } = req.body;
      const result = await this.uc.execute(mois);
      res.json(result);
    } catch (err) { next(err); }
  };

  // GET /api/extract/month/:mois
  getCommitments = async (req, res, next) => {
    try {
      const data = await this.uc.getByMois(req.params.mois);
      res.json(data);
    } catch (err) { next(err); }
  };
}
module.exports = ExtractionController;
