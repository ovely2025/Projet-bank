class RiskRepositoryPostgres {
  constructor(pool) { this.pool = pool; }

  async upsert({ commitmentId, score, criteres }) {
    await this.pool.query(
      `INSERT INTO risk_score (commitment_id, score, criteres)
       VALUES ($1, $2, $3)
       ON CONFLICT (commitment_id) DO UPDATE SET score = EXCLUDED.score, criteres = EXCLUDED.criteres`,
      [commitmentId, score, JSON.stringify(criteres)]
    );
  }

  async findByCommitmentId(commitmentId) {
    const { rows } = await this.pool.query('SELECT * FROM risk_score WHERE commitment_id = $1', [commitmentId]);
    return rows[0] || null;
  }
}
module.exports = RiskRepositoryPostgres;
