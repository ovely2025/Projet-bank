const Client = require('../../../domain/entities/Client');

class ClientRepositoryPostgres {
  constructor(pool) { this.pool = pool; }

  async findById(id) {
    const { rows } = await this.pool.query('SELECT * FROM clients WHERE id = $1', [id]);
    return rows[0] ? new Client(rows[0]) : null;
  }

  async findAll({ page = 1, limit = 20 } = {}) {
    const offset = (page - 1) * limit;
    const { rows } = await this.pool.query(
      `SELECT c.*,
         COUNT(DISTINCT l.id) AS nb_prets,
         COUNT(DISTINCT o.id) AS nb_decouvert,
         COALESCE(MAX(cm.statut), 'SAIN') AS statut_risque
       FROM clients c
       LEFT JOIN loans l ON l.client_id = c.id
       LEFT JOIN overdrafts o ON o.client_id = c.id
       LEFT JOIN commitments cm ON cm.client_id = c.id
       GROUP BY c.id ORDER BY c.id
       LIMIT $1 OFFSET $2`, [limit, offset]
    );
    return rows;
  }

  async count() {
    const { rows } = await this.pool.query('SELECT COUNT(*) AS total FROM clients');
    return parseInt(rows[0].total);
  }

  async create({ nom, segment }) {
    const { rows } = await this.pool.query(
      'INSERT INTO clients (nom, segment) VALUES ($1, $2) RETURNING *',
      [nom, segment || 'PARTICULIER']
    );
    return new Client(rows[0]);
  }
}
module.exports = ClientRepositoryPostgres;
