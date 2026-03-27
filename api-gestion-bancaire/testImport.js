const { Pool } = require('pg');
const fs = require('fs');
const csv = require('csv-parser');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

async function parseCSV(filePath) {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => resolve(results))
      .on('error', (error) => reject(error));
  });
}

async function testImport() {
  try {
    console.log('Test d\'import des donnees...\n');

    // Import clients
    console.log('[1] Import des clients...');
    const clients = await parseCSV('./data/test_clients.csv');
    for (const client of clients) {
      await pool.query(
        'INSERT INTO clients (nom, segment) VALUES ($1, $2)',
        [client.nom, client.segment]
      );
    }
    console.log(`    OK ${clients.length} clients importes\n`);

    // Import loans
    console.log('[2] Import des prets...');
    const loans = await parseCSV('./data/test_loans.csv');
    for (const loan of loans) {
      await pool.query(
        `INSERT INTO loans (client_id, montant, taux_annuel, duree_mois, date_debut, capital_restant, jours_retard, statut)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          parseInt(loan.client_id),
          parseFloat(loan.montant),
          parseFloat(loan.taux_annuel),
          parseInt(loan.duree_mois),
          loan.date_debut,
          parseFloat(loan.capital_restant),
          parseInt(loan.jours_retard),
          loan.statut
        ]
      );
    }
    console.log(`    OK ${loans.length} prets importes\n`);

    // Import accounts
    console.log('[3] Import des comptes...');
    const accounts = await parseCSV('./data/test_accounts.csv');
    for (const account of accounts) {
      await pool.query(
        'INSERT INTO accounts (client_id, numero, solde, devise) VALUES ($1, $2, $3, $4)',
        [
          parseInt(account.client_id),
          account.numero,
          parseFloat(account.solde),
          account.devise
        ]
      );
    }
    console.log(`    OK ${accounts.length} comptes importes\n`);

    // Import overdrafts
    console.log('[4] Import des decouvert...');
    const overdrafts = await parseCSV('./data/test_overdrafts.csv');
    for (const overdraft of overdrafts) {
      await pool.query(
        `INSERT INTO overdrafts (client_id, account_id, montant_autorise, montant_utilise, date_debut, date_fin, jours_depassement, statut)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          parseInt(overdraft.client_id),
          parseInt(overdraft.account_id),
          parseFloat(overdraft.montant_autorise),
          parseFloat(overdraft.montant_utilise),
          overdraft.date_debut,
          overdraft.date_fin,
          parseInt(overdraft.jours_depassement),
          overdraft.statut
        ]
      );
    }
    console.log(`    OK ${overdrafts.length} decouvert importes\n`);

    // Verification
    console.log('[5] Verification...');
    const { rows: clientCount } = await pool.query('SELECT COUNT(*) FROM clients');
    const { rows: loanCount } = await pool.query('SELECT COUNT(*) FROM loans');
    const { rows: accountCount } = await pool.query('SELECT COUNT(*) FROM accounts');
    const { rows: overdraftCount } = await pool.query('SELECT COUNT(*) FROM overdrafts');

    console.log(`    Clients: ${clientCount[0].count}`);
    console.log(`    Prets: ${loanCount[0].count}`);
    console.log(`    Comptes: ${accountCount[0].count}`);
    console.log(`    Decouvert: ${overdraftCount[0].count}\n`);

    console.log('SUCCESS - Import termine!\n');

    await pool.end();
  } catch (error) {
    console.error('ERREUR:', error.message);
    console.error(error);
    process.exit(1);
  }
}

testImport();
