class GetAllClientsUseCase {
  constructor(clientRepository) {
    this.clientRepository = clientRepository;
  }

  async execute({ page = 1, limit = 20 } = {}) {
    return this.clientRepository.findAllWithStatus({ page, limit });
  }
}

module.exports = GetAllClientsUseCase;
