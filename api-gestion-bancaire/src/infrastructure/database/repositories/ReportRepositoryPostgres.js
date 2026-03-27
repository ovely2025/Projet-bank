class ReportRepositoryPostgres {
  constructor(pool) { this.pool = pool; }

  async getBl32(mois) {
    const { rows } = await this.pool.query(
      `SELECT
         cl.id, cl.nom, cl.segment,
         c.mois, c.exposition, c.provision, c.statut, c.score_risque,
         rs.score AS risk_score
       FROM commitments c
       JOIN clients cl ON cl.id = c.client_id
       LEFT JOIN risk_score rs ON rs.commitment_id = c.id
       WHERE c.mois = $1
       ORDER BY c.statut DESC, c.exposition DESC`, [mois]
    );
    return rows;
  }
}
module.exports = ReportRepositoryPostgres;
