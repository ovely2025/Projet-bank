class AccountRepositoryPostgres {
  constructor(pool) { this.pool = pool; }

  async findByClientId(clientId) {
    const { rows } = await this.pool.query(
      'SELECT * FROM accounts WHERE client_id = $1', [clientId]
    );
    return rows;
  }

  async create({ clientId, numero, solde, devise }) {
    const { rows } = await this.pool.query(
      `INSERT INTO accounts (client_id, numero, solde, devise)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [clientId, numero, solde || 0, devise || 'XOF']
    );
    return rows[0];
  }
}

module.exports = AccountRepositoryPostgres;
