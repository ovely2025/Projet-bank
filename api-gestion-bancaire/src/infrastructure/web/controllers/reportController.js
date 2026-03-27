class ReportController {
  constructor(getBl32CustomerProfileUseCase, getClassContagionUseCase, reportRepository) {
    this.bl32Uc = getBl32CustomerProfileUseCase;
    this.contagionUc = getClassContagionUseCase;
    this.reportRepo = reportRepository;
  }

  // GET /api/reports/simulated-date
  getSimulatedDate = async (req, res, next) => {
    try {
      const date = await this.reportRepo.getSimulatedDate();
      res.json({ report_date: date });
    } catch (err) { next(err); }
  };

  // GET /api/reports/bl32/:monthendid
  getCustomerProfile = async (req, res, next) => {
    try {
      const data = await this.bl32Uc.execute(req.params.monthendid);
      res.json(data);
    } catch (err) { next(err); }
  };

  // GET /api/reports/contagion?marge=&observations=&startingFrom=&minId=&maxId=
  getClassContagion = async (req, res, next) => {
    try {
      const data = await this.contagionUc.execute(req.query);
      res.json(data);
    } catch (err) { next(err); }
  };
}

module.exports = ReportController;
