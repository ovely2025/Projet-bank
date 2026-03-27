/**
 * Interface port – doit être implémentée par l'infrastructure
 */
class IClientRepository {
    async findById(cli) { throw new Error('Method not implemented'); }
    async countDistinct() { throw new Error('Method not implemented'); }
    async getContagionData(params) { throw new Error('Method not implemented'); }
}
module.exports = IClientRepository;