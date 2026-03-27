/**
 * Script d'import des données de la banque
 * 
 * Ce script permet à la banque d'importer ses propres données
 * depuis des fichiers CSV ou depuis leur base de données existante
 */

const { Pool } = require('pg');
const fs = require('fs');
const csv = require('csv-parser');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

/**
 * Importer les clients depuis un fichier CSV
 * Format CSV attendu: nom,segment
 */
async function importClients(csvPath) {
  console.log('📥 Import des clients...');
  const clients = [];
  
  return new Promise((resolve, reject) => {
    fs.createReadStream(csvPath)
      .pipe(csv())
      .on('data', (row) => {
        clients.push(row);
      })
      .on('end', async () => {
        try {
          for (const client of clients) {
            await pool.query(
              'INSERT INTO clients (nom, segment) VALUES ($1, $2) ON CONFLICT DO NOTHING',
              [client.nom, client.segment || 'PARTICULIER']
            );
          }
          console.log(`✅ ${clients.length} clients importés`);
          resolve();
        } catch (error) {
          reject(error);
        }
      });
  });
}

/**
 * Importer les prêts depuis un fichier CSV
 * Format CSV: client_id,montant,taux_annuel,duree_mois,date_debut,capital_restant,jours_retard,statut
 */
async function importLoans(csvPath) {
  console.log('📥 Import des prêts...');
  const loans = [];
  
  return new Promise((resolve, reject) => {
    fs.createReadStream(csvPath)
      .pipe(csv())
      .on('data', (row) => {
        loans.push(row);
      })
      .on('end', async () => {
        try {
          for (const loan of loans) {
            await pool.query(
              `INSERT INTO loans (client_id, montant, taux_annuel, duree_mois, date_debut, 
               capital_restant, jours_retard, statut) 
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
              [
                loan.client_id,
                loan.montant,
                loan.taux_annuel,
                loan.duree_mois,
                loan.date_debut,
                loan.capital_restant,
                loan.jours_retard || 0,
                loan.statut || 'SAIN'
              ]
            );
          }
          console.log(`✅ ${loans.length} prêts importés`);
          resolve();
        } catch (error) {
          reject(error);
        }
      });
  });
}

/**
 * Importer depuis une autre base de données PostgreSQL
 * (si la banque a déjà une base de données existante)
 */
async function importFromExistingDB(sourceConfig) {
  console.log('📥 Import depuis la base existante...');
  
  const sourcePool = new Pool(sourceConfig);
  
  try {
    // Exemple: importer les clients
    const { rows: clients } = await sourcePool.query(
      'SELECT nom_client as nom, type_client as segment FROM leur_table_clients'
    );
    
    for (const client of clients) {
      await pool.query(
        'INSERT INTO clients (nom, segment) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [client.nom, client.segment]
      );
    }
    
    console.log(`✅ ${clients.length} clients importés depuis la base existante`);
    
    await sourcePool.end();
  } catch (error) {
    console.error('❌ Erreur d\'import:', error);
    throw error;
  }
}

// Fonction principale
async function main() {
  try {
    console.log('🚀 Démarrage de l\'import des données de la banque\n');
    
    const path = require('path');
    
    // Vérifier si les fichiers existent
    const clientsFile = path.join(__dirname, '../data/clients.csv');
    const loansFile = path.join(__dirname, '../data/loans.csv');
    const accountsFile = path.join(__dirname, '../data/accounts.csv');
    
    if (!fs.existsSync(clientsFile)) {
      console.log('⚠️  Fichier clients.csv non trouvé');
      console.log('📝 Créez le fichier data/clients.csv avec vos données');
      console.log('   Voir data/exemple_clients.csv pour le format\n');
      process.exit(1);
    }
    
    // Import depuis CSV
    await importClients(clientsFile);
    
    if (fs.existsSync(loansFile)) {
      await importLoans(loansFile);
    } else {
      console.log('⚠️  Fichier loans.csv non trouvé (optionnel)');
    }
    
    if (fs.existsSync(accountsFile)) {
      await importAccounts(accountsFile);
    } else {
      console.log('⚠️  Fichier accounts.csv non trouvé (optionnel)');
    }
    
    console.log('\n✅ Import terminé avec succès!');
    console.log('\n📊 Vérification des données importées:');
    
    const clientCount = await pool.query('SELECT COUNT(*) FROM clients');
    const loanCount = await pool.query('SELECT COUNT(*) FROM loans');
    const accountCount = await pool.query('SELECT COUNT(*) FROM accounts');
    
    console.log(`   - ${clientCount.rows[0].count} clients`);
    console.log(`   - ${loanCount.rows[0].count} prêts`);
    console.log(`   - ${accountCount.rows[0].count} comptes\n`);
    
    await pool.end();
  } catch (error) {
    console.error('❌ Erreur:', error);
    process.exit(1);
  }
}

/**
 * Importer les comptes depuis un fichier CSV
 */
async function importAccounts(csvPath) {
  console.log('📥 Import des comptes...');
  const accounts = [];
  
  return new Promise((resolve, reject) => {
    fs.createReadStream(csvPath)
      .pipe(csv())
      .on('data', (row) => {
        accounts.push(row);
      })
      .on('end', async () => {
        try {
          for (const account of accounts) {
            await pool.query(
              'INSERT INTO accounts (client_id, numero, solde, devise) VALUES ($1, $2, $3, $4) ON CONFLICT (numero) DO NOTHING',
              [account.client_id, account.numero, account.solde, account.devise || 'XOF']
            );
          }
          console.log(`✅ ${accounts.length} comptes importés`);
          resolve();
        } catch (error) {
          reject(error);
        }
      });
  });
}

// Exécuter si appelé directement
if (require.main === module) {
  main();
}

module.exports = { importClients, importLoans, importFromExistingDB };
