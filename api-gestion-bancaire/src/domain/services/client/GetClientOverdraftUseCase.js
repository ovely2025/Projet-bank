const { NotFoundError } = require('../../exceptions/DomainError');

class GetClientOverdraftUseCase {
  constructor(clientRepository, overdraftRepository) {
    this.clientRepository = clientRepository;
    this.overdraftRepository = overdraftRepository;
  }

  async execute(clientId) {
    const client = await this.clientRepository.findById(clientId);
    if (!client) throw new NotFoundError('Client');
    return this.overdraftRepository.findByClientId(clientId);
  }
}

module.exports = GetClientOverdraftUseCase;
