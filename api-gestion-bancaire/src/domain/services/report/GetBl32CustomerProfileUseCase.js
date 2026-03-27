const { DomainError } = require('../../exceptions/DomainError');

class GetBl32CustomerProfileUseCase {
  constructor(reportRepository) {
    this.reportRepository = reportRepository;
  }

  // SP_GET_BL32_CUSTOMER_PROFILE
  async execute(monthendid) {
    if (!monthendid) throw new DomainError('monthendid requis');
    return this.reportRepository.getCustomerProfile(parseInt(monthendid));
  }
}

module.exports = GetBl32CustomerProfileUseCase;
