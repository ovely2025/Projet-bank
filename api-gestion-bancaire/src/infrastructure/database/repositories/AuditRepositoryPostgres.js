class AuditRepositoryPostgres {
  constructor(pool) { this.pool = pool; }

  async log({ action, ressource, utilisateur = 'system', details = {} }) {
    await this.pool.query(
      'INSERT INTO audit_log (action, ressource, utilisateur, details) VALUES ($1, $2, $3, $4)',
      [action, ressource, utilisateur, JSON.stringify(details)]
    );
  }

  async findAll({ limit = 50 } = {}) {
    const { rows } = await this.pool.query(
      'SELECT * FROM audit_log ORDER BY created_at DESC LIMIT $1', [limit]
    );
    return rows;
  }
}
module.exports = AuditRepositoryPostgres;
