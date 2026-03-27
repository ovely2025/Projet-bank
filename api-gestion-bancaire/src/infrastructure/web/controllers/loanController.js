class LoanController {
  constructor(getLoanDetailsUseCase, simulateLoanUseCase) {
    this.getLoanDetailsUseCase = getLoanDetailsUseCase;
    this.simulateLoanUseCase = simulateLoanUseCase;
  }

  // GET /api/loans/client/:clientId
  getByClient = async (req, res, next) => {
    try {
      const loans = await this.getLoanDetailsUseCase.getByClient(req.params.clientId);
      res.json(loans);
    } catch (err) { next(err); }
  };

  // GET /api/loans/:id
  getById = async (req, res, next) => {
    try {
      const loan = await this.getLoanDetailsUseCase.getById(req.params.id);
      res.json(loan);
    } catch (err) { next(err); }
  };

  // GET /api/loans/:id/schedules
  getSchedules = async (req, res, next) => {
    try {
      const data = await this.getLoanDetailsUseCase.getSchedules(req.params.id);
      res.json(data);
    } catch (err) { next(err); }
  };

  // POST /api/loans/simulate
  simulate = async (req, res, next) => {
    try {
      const result = this.simulateLoanUseCase.execute(req.body);
      res.json(result);
    } catch (err) { next(err); }
  };
}
module.exports = LoanController;
