const Loan = require('../../../domain/entities/Loan');

class LoanRepositoryPostgres {
  constructor(pool) { this.pool = pool; }

  async findByClientId(clientId) {
    const { rows } = await this.pool.query(
      'SELECT * FROM loans WHERE client_id = $1 ORDER BY date_debut DESC', [clientId]
    );
    return rows.map(r => new Loan(r));
  }

  async findById(id) {
    const { rows } = await this.pool.query('SELECT * FROM loans WHERE id = $1', [id]);
    return rows[0] ? new Loan(rows[0]) : null;
  }

  async findActiveByMonth(mois) {
    const { rows } = await this.pool.query(
      `SELECT * FROM loans WHERE statut != 'CLOTURE' AND date_debut <= ($1 || '-01')::date`, [mois]
    );
    return rows.map(r => new Loan(r));
  }

  async create({ clientId, montant, tauxAnnuel, dureeMois, dateDebut, capitalRestant, joursRetard, statut }) {
    const { rows } = await this.pool.query(
      `INSERT INTO loans (client_id, montant, taux_annuel, duree_mois, date_debut, capital_restant, jours_retard, statut)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [clientId, montant, tauxAnnuel, dureeMois, dateDebut, capitalRestant || montant, joursRetard || 0, statut || 'SAIN']
    );
    return new Loan(rows[0]);
  }

  async getSchedules(loanId) {
    const { rows } = await this.pool.query(
      'SELECT * FROM loan_schedules WHERE loan_id = $1 ORDER BY num_echeance', [loanId]
    );
    return rows;
  }
}
module.exports = LoanRepositoryPostgres;
