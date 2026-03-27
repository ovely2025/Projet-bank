const Overdraft = require('../../../domain/entities/Overdraft');

class OverdraftRepositoryPostgres {
  constructor(pool) { this.pool = pool; }

  async findByClientId(clientId) {
    const { rows } = await this.pool.query(
      'SELECT * FROM overdrafts WHERE client_id = $1 ORDER BY date_debut DESC', [clientId]
    );
    return rows.map(r => new Overdraft(r));
  }

  async findActiveByMonth(mois) {
    const { rows } = await this.pool.query(
      `SELECT * FROM overdrafts WHERE statut != 'CLOTURE' AND date_debut <= ($1 || '-01')::date`, [mois]
    );
    return rows.map(r => new Overdraft(r));
  }

  async create({ clientId, accountId, montantAutorise, montantUtilise, dateDebut, dateFin, joursDepassement, statut }) {
    const { rows } = await this.pool.query(
      `INSERT INTO overdrafts (client_id, account_id, montant_autorise, montant_utilise, date_debut, date_fin, jours_depassement, statut)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [clientId, accountId, montantAutorise, montantUtilise || 0, dateDebut, dateFin, joursDepassement || 0, statut || 'SAIN']
    );
    return new Overdraft(rows[0]);
  }
}
module.exports = OverdraftRepositoryPostgres;
