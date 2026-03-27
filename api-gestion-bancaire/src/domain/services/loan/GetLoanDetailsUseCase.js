const { NotFoundError } = require('../../exceptions/DomainError');

class GetLoanDetailsUseCase {
  constructor(loanRepository) {
    this.loanRepo = loanRepository;
  }

  async getByClient(clientId) {
    return this.loanRepo.findByClientId(clientId);
  }

  async getById(id) {
    const loan = await this.loanRepo.findById(id);
    if (!loan) throw new NotFoundError('Prêt');
    return loan;
  }

  async getSchedules(loanId) {
    return this.loanRepo.getSchedules(loanId);
  }
}
module.exports = GetLoanDetailsUseCase;
