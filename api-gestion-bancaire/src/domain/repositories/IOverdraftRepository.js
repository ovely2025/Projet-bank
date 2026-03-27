class IOverdraftRepository {
  async findByClientId(clientId) { throw new Error('Not implemented'); }
  async findActiveByClientId(clientId) { throw new Error('Not implemented'); }
}

module.exports = IOverdraftRepository;
