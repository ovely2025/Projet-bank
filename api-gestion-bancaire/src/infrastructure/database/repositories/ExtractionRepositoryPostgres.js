const IExtractionRepository = require('../../../domain/repositories/IExtractionRepository');
const Commitment = require('../../../domain/entities/Commitment');

class ExtractionRepositoryPostgres extends IExtractionRepository {
  constructor(pool) {
    super();
    this.pool = pool;
  }

  // SP_EXTRACT_INSERT_COMM_MI — extraction mensuelle
  async extractAndInsert(monthendid) {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      // Vérifier que la période existe
      const { rows: period } = await client.query(
        'SELECT * FROM pms_month_end WHERE monthendid = $1', [monthendid]
      );
      if (!period[0]) throw new Error(`Période ${monthendid} introuvable`);

      // Supprimer les engagements existants pour cette période
      await client.query('DELETE FROM pms_commitment WHERE monthendid = $1', [monthendid]);

      // Insérer les prêts actifs comme engagements
      await client.query(
        `INSERT INTO pms_commitment
           (monthendid, commitmenttype, client_number, client_name, account_ref,
            crr, ln_principal, currency, branch)
         SELECT $1, 'LOAN', d.cli,
                c.nom || ' ' || c.pre,
                d.eve || '-' || d.age,
                c.aclas, d.mon, d.dev, d.age
         FROM bkdosprt d
         JOIN bkcli c ON c.cli = d.cli
         WHERE d.eta IN ('VA', 'DE') AND d.ctr != '9'`,
        [monthendid]
      );

      // Insérer les découverts actifs
      await client.query(
        `INSERT INTO pms_commitment
           (monthendid, commitmenttype, client_number, client_name, account_ref,
            crr, od_balance, currency, branch)
         SELECT $1, 'OD', co.cli,
                cl.nom || ' ' || cl.pre,
                a.ncp || '-' || a.age,
                cl.aclas, ABS(co.sde), a.dev, a.age
         FROM bkaut a
         JOIN bkcom co ON co.ncp = a.ncp AND co.age = a.age AND co.dev = a.dev
         JOIN bkcli cl ON cl.cli = co.cli
         WHERE a.eta = 'VA' AND co.sde < 0`,
        [monthendid]
      );

      await client.query('COMMIT');
      return { status: 1, message: 'Extraction réussie' };
    } catch (err) {
      await client.query('ROLLBACK');
      await this.pool.query(
        'INSERT INTO error_msg (err_code, err_desc) VALUES ($1, $2)',
        ['EXTRACT_ERROR', err.message]
      );
      throw err;
    } finally {
      client.release();
    }
  }

  async findCommitmentsByPeriod(monthendid) {
    const { rows } = await this.pool.query(
      'SELECT * FROM pms_commitment WHERE monthendid = $1 ORDER BY client_number',
      [monthendid]
    );
    return rows.map(r => new Commitment(r));
  }
}

module.exports = ExtractionRepositoryPostgres;
