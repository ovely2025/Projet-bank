class ClientController {
  constructor(clientRepository, loanRepository, overdraftRepository) {
    this.clientRepo = clientRepository;
    this.loanRepo = loanRepository;
    this.overdraftRepo = overdraftRepository;
  }

  getAll = async (req, res, next) => {
    try {
      const { page, limit } = req.query;
      const data = await this.clientRepo.findAll({ page, limit });
      res.json(data);
    } catch (err) { next(err); }
  };

  getCount = async (req, res, next) => {
    try {
      const total = await this.clientRepo.count();
      res.json({ total });
    } catch (err) { next(err); }
  };

  getById = async (req, res, next) => {
    try {
      const { id } = req.params;
      const client = await this.clientRepo.findById(id);
      if (!client) return res.status(404).json({ error: 'Client non trouvé' });
      res.json(client);
    } catch (err) { next(err); }
  };

  getLoans = async (req, res, next) => {
    try {
      const { id } = req.params;
      const loans = await this.loanRepo.findByClientId(id);
      res.json(loans);
    } catch (err) { next(err); }
  };

  getOverdraft = async (req, res, next) => {
    try {
      const { id } = req.params;
      const overdrafts = await this.overdraftRepo.findByClientId(id);
      if (overdrafts.length === 0) return res.status(404).json({ error: 'Aucun découvert' });
      res.json(overdrafts[0]); // Retourner le premier découvert
    } catch (err) { next(err); }
  };
}
module.exports = ClientController;
