class CommitmentRepositoryPostgres {
  constructor(pool) { this.pool = pool; }

  async upsert({ clientId, mois, exposition, provision, statut }) {
    await this.pool.query(
      `INSERT INTO commitments (client_id, mois, exposition, provision, statut)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (client_id, mois) DO UPDATE
         SET exposition = EXCLUDED.exposition,
             provision  = EXCLUDED.provision,
             statut     = EXCLUDED.statut`,
      [clientId, mois, exposition, provision, statut]
    );
  }

  async findByMois(mois) {
    const { rows } = await this.pool.query(
      `SELECT c.*, cl.nom FROM commitments c
       JOIN clients cl ON cl.id = c.client_id
       WHERE c.mois = $1 ORDER BY c.statut DESC`, [mois]
    );
    return rows;
  }

  async findByClientAndMois(clientId, mois) {
    const { rows } = await this.pool.query(
      'SELECT * FROM commitments WHERE client_id = $1 AND mois = $2', [clientId, mois]
    );
    return rows[0] || null;
  }
}
module.exports = CommitmentRepositoryPostgres;
