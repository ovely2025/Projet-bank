/**
 * Script de test rapide du backend
 */

console.log('Test du backend...\n');

try {
  // Test 1: Charger l'application
  console.log('[1] Chargement de l\'application...');
  const app = require('./src/app');
  console.log('    OK Application chargee\n');

  // Test 2: Vérifier les repositories
  console.log('[2] Verification des repositories...');
  const ClientRepo = require('./src/infrastructure/database/repositories/ClientRepositoryPostgres');
  const LoanRepo = require('./src/infrastructure/database/repositories/LoanRepositoryPostgres');
  const AccountRepo = require('./src/infrastructure/database/repositories/AccountRepositoryPostgres');
  const OverdraftRepo = require('./src/infrastructure/database/repositories/OverdraftRepositoryPostgres');
  console.log('    OK Tous les repositories charges\n');

  // Test 3: Vérifier les controllers
  console.log('[3] Verification des controllers...');
  const ImportController = require('./src/infrastructure/web/controllers/importController');
  console.log('    OK ImportController charge\n');

  // Test 4: Vérifier les routes
  console.log('[4] Verification des routes...');
  const importRoutes = require('./src/infrastructure/web/routes/importRoutes');
  console.log('    OK Routes d\'import chargees\n');

  console.log('SUCCESS - Tous les tests passes!\n');
  console.log('Le backend est pret. Vous pouvez demarrer avec:');
  console.log('   npm start\n');

  process.exit(0);
} catch (error) {
  console.error('ERREUR:', error.message);
  console.error(error.stack);
  process.exit(1);
}
