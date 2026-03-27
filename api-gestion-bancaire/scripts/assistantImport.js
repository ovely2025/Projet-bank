/**
 * Assistant d'import interactif
 * Aide la banque à mapper leurs données avec les tables PMS
 */

const { Pool } = require('pg');
const readline = require('readline');
require('dotenv').config();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function main() {
  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║   🏦 ASSISTANT D\'IMPORT DE DONNÉES BANCAIRES          ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');
  
  console.log('Cet assistant va vous aider à importer vos données.\n');
  
  // Étape 1 : Type de source
  console.log('📋 ÉTAPE 1 : Source de vos données\n');
  console.log('1. Fichiers CSV/Excel');
  console.log('2. Base de données PostgreSQL existante');
  console.log('3. Base de données MySQL');
  console.log('4. Fichiers SQL');
  
  const sourceType = await question('\nChoisissez votre source (1-4): ');
  
  if (sourceType === '1') {
    await guideCSV();
  } else if (sourceType === '2') {
    await guidePostgreSQL();
  } else if (sourceType === '3') {
    await guideMySQL();
  } else if (sourceType === '4') {
    await guideSQL();
  }
  
  rl.close();
}

async function guideCSV() {
  console.log('\n📊 IMPORT DEPUIS CSV\n');
  console.log('Vous devez préparer les fichiers CSV suivants :\n');
  
  console.log('1️⃣  data/clients.csv');
  console.log('   Colonnes requises: nom, segment');
  console.log('   Exemple:');
  console.log('   nom,segment');
  console.log('   "Entreprise ABC",ENTREPRISE');
  console.log('   "Jean Dupont",PARTICULIER\n');
  
  console.log('2️⃣  data/loans.csv');
  console.log('   Colonnes requises: client_id, montant, taux_annuel, duree_mois, date_debut, capital_restant, jours_retard, statut');
  console.log('   Exemple:');
  console.log('   client_id,montant,taux_annuel,duree_mois,date_debut,capital_restant,jours_retard,statut');
  console.log('   1,5000000,0.055,60,2024-01-01,4200000,0,SAIN\n');
  
  console.log('3️⃣  data/accounts.csv (optionnel)');
  console.log('   Colonnes: client_id, numero, solde, devise\n');
  
  console.log('4️⃣  data/overdrafts.csv (optionnel)');
  console.log('   Colonnes: client_id, account_id, montant_autorise, montant_utilise, date_debut, date_fin, jours_depassement, statut\n');
  
  const ready = await question('Avez-vous préparé vos fichiers CSV ? (oui/non): ');
  
  if (ready.toLowerCase() === 'oui') {
    console.log('\n✅ Parfait ! Exécutez maintenant :');
    console.log('   node scripts/importBankData.js\n');
  } else {
    console.log('\n📝 Préparez vos fichiers CSV selon les formats ci-dessus.');
    console.log('   Vous pouvez exporter depuis Excel avec "Enregistrer sous > CSV"\n');
  }
}

async function guidePostgreSQL() {
  console.log('\n🐘 IMPORT DEPUIS POSTGRESQL\n');
  
  const host = await question('Hôte de votre base existante (ex: localhost): ');
  const port = await question('Port (défaut 5432): ') || '5432';
  const database = await question('Nom de la base de données: ');
  const user = await question('Utilisateur: ');
  const password = await question('Mot de passe: ');
  
  console.log('\n📋 Maintenant, identifions vos tables:\n');
  
  const tableClients = await question('Nom de votre table CLIENTS: ');
  const tablePrets = await question('Nom de votre table PRÊTS: ');
  const tableComptes = await question('Nom de votre table COMPTES (optionnel): ');
  
  console.log('\n📝 Génération du script d\'import...\n');
  
  const script = `
-- Script d'import généré automatiquement
-- Source: PostgreSQL ${host}:${port}/${database}

-- Configuration de connexion à votre ancienne base
-- Créez une extension pour accéder à la base distante:
CREATE EXTENSION IF NOT EXISTS postgres_fdw;

CREATE SERVER old_bank_server
  FOREIGN DATA WRAPPER postgres_fdw
  OPTIONS (host '${host}', port '${port}', dbname '${database}');

CREATE USER MAPPING FOR CURRENT_USER
  SERVER old_bank_server
  OPTIONS (user '${user}', password '${password}');

-- Import des clients
INSERT INTO clients (nom, segment)
SELECT 
  nom_client,  -- ⚠️ ADAPTER selon vos colonnes
  CASE 
    WHEN type_client IN ('PME', 'ENTREPRISE') THEN 'ENTREPRISE'
    ELSE 'PARTICULIER'
  END
FROM ${tableClients};

-- Import des prêts
INSERT INTO loans (client_id, montant, taux_annuel, duree_mois, date_debut, capital_restant, jours_retard, statut)
SELECT 
  c.id,
  p.montant,        -- ⚠️ ADAPTER selon vos colonnes
  p.taux / 100,
  p.duree,
  p.date_debut,
  p.capital_restant,
  COALESCE(p.jours_retard, 0),
  'SAIN'
FROM ${tablePrets} p
JOIN clients c ON c.nom = p.nom_client;  -- ⚠️ ADAPTER la jointure

-- Nettoyage
DROP USER MAPPING FOR CURRENT_USER SERVER old_bank_server;
DROP SERVER old_bank_server;
`;
  
  const fs = require('fs');
  fs.writeFileSync('import_generated.sql', script);
  
  console.log('✅ Script généré : import_generated.sql');
  console.log('⚠️  IMPORTANT : Ouvrez ce fichier et adaptez les noms de colonnes selon votre base\n');
  console.log('Puis exécutez :');
  console.log(`   psql -U ${process.env.DB_USER} -d ${process.env.DB_NAME} -f import_generated.sql\n`);
}

async function guideMySQL() {
  console.log('\n🐬 IMPORT DEPUIS MYSQL\n');
  console.log('Pour importer depuis MySQL, vous devez d\'abord exporter vos données:\n');
  console.log('1. Exportez vos tables en CSV depuis MySQL:');
  console.log('   SELECT * FROM clients INTO OUTFILE \'/tmp/clients.csv\'');
  console.log('   FIELDS TERMINATED BY \',\' ENCLOSED BY \'"\'');
  console.log('   LINES TERMINATED BY \'\\n\';\n');
  console.log('2. Puis suivez le guide CSV ci-dessus.\n');
  
  const continueCSV = await question('Voulez-vous voir le guide CSV ? (oui/non): ');
  if (continueCSV.toLowerCase() === 'oui') {
    await guideCSV();
  }
}

async function guideSQL() {
  console.log('\n📄 IMPORT DEPUIS FICHIERS SQL\n');
  console.log('Si vous avez des fichiers SQL d\'export:\n');
  console.log('1. Assurez-vous que les INSERT correspondent aux tables PMS');
  console.log('2. Adaptez les noms de colonnes si nécessaire');
  console.log('3. Exécutez:');
  console.log(`   psql -U ${process.env.DB_USER} -d ${process.env.DB_NAME} -f votre_fichier.sql\n`);
  
  console.log('📋 Structure des tables PMS:');
  console.log('   - clients (nom, segment)');
  console.log('   - loans (client_id, montant, taux_annuel, duree_mois, date_debut, capital_restant, jours_retard, statut)');
  console.log('   - accounts (client_id, numero, solde, devise)');
  console.log('   - overdrafts (client_id, account_id, montant_autorise, montant_utilise, date_debut, date_fin, jours_depassement, statut)\n');
}

main().catch(console.error);
