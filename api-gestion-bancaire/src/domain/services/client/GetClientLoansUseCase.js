const { NotFoundError } = require('../../exceptions/DomainError');

class GetClientLoansUseCase {
  constructor(clientRepository, loanRepository) {
    this.clientRepository = clientRepository;
    this.loanRepository = loanRepository;
  }

  async execute(clientId) {
    const client = await this.clientRepository.findById(clientId);
    if (!client) throw new NotFoundError('Client');
    return this.loanRepository.findByClientId(clientId);
  }
}

module.exports = GetClientLoansUseCase;
