class GetClientCountUseCase {
  constructor(clientRepository) {
    this.clientRepository = clientRepository;
  }

  async execute() {
    return this.clientRepository.count();
  }
}

module.exports = GetClientCountUseCase;
