/**
 * Fonctions utilitaires — traduction des fonctions Oracle
 * Chaque fonction reçoit le pool pg en paramètre
 */

// GET_NOM_CLI
async function getNomCli(pool, cli) {
  const { rows } = await pool.query(
    "SELECT nom || ' ' || pre AS nom_complet FROM bkcli WHERE cli = $1", [cli]
  );
  return rows[0]?.nom_complet || null;
}

// GET_QUALITY_CLI
async function getQualityCli(pool, cli) {
  const { rows } = await pool.query('SELECT aclas FROM bkcli WHERE cli = $1', [cli]);
  return rows[0]?.aclas || null;
}

// GET_LIB1_NOM (libellé agence)
async function getLib1Nom(pool, age) {
  const { rows } = await pool.query('SELECT lib FROM bkage WHERE age = $1', [age]);
  return rows[0]?.lib || null;
}

// GET_CATN (catégorie client)
async function getCatN(pool, cli) {
  const { rows } = await pool.query('SELECT acat FROM bkcli WHERE cli = $1', [cli]);
  return rows[0]?.acat || null;
}

// GET_TAUX_IND (taux indicatif par devise)
async function getTauxInd(pool, dev, date) {
  // À adapter selon ta table de taux
  return 0;
}

module.exports = { getNomCli, getQualityCli, getLib1Nom, getCatN, getTauxInd };
