const { DomainError } = require('../../exceptions/DomainError');

class GetClassContagionUseCase {
  constructor(reportRepository) {
    this.reportRepository = reportRepository;
  }

  // SP_GET_CLASS_CONTAGION_CUSTOMERS
  async execute({ marge = 0, observations = 1, startingFrom = '0', minId = 0, maxId = 999999999 } = {}) {
    return this.reportRepository.getClassContagion({ marge, observations, startingFrom, minId, maxId });
  }
}

module.exports = GetClassContagionUseCase;
