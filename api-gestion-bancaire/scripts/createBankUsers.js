const bcrypt = require('bcryptjs');
const { Pool } = require('pg');
const readline = require('readline');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || `postgresql://${process.env.DB_USER}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`
});

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function createBankUsers() {
  try {
    console.log('🏦 Configuration des utilisateurs de la banque\n');
    
    const users = [];
    
    // Admin
    console.log('👤 Utilisateur 1 - ADMINISTRATEUR');
    const adminUsername = await question('Nom d\'utilisateur (ex: directeur): ');
    const adminPassword = await question('Mot de passe: ');
    users.push({ username: adminUsername, password: adminPassword, role: 'ADMIN' });
    
    // Risk Manager
    console.log('\n👤 Utilisateur 2 - GESTIONNAIRE DE RISQUES');
    const riskUsername = await question('Nom d\'utilisateur (ex: risk_manager): ');
    const riskPassword = await question('Mot de passe: ');
    users.push({ username: riskUsername, password: riskPassword, role: 'RISK_MANAGER' });
    
    // Users
    const numUsers = await question('\nCombien d\'utilisateurs standards (gestionnaires) ? (1-5): ');
    for (let i = 0; i < parseInt(numUsers); i++) {
      console.log(`\n👤 Utilisateur ${i + 3} - GESTIONNAIRE`);
      const username = await question('Nom d\'utilisateur: ');
      const password = await question('Mot de passe: ');
      users.push({ username, password, role: 'USER' });
    }
    
    console.log('\n🔐 Création des utilisateurs...\n');
    
    // Supprimer les anciens utilisateurs
    await pool.query('DELETE FROM users');
    
    // Créer les nouveaux utilisateurs
    for (const user of users) {
      const hash = await bcrypt.hash(user.password, 10);
      const result = await pool.query(
        'INSERT INTO users (username, password_hash, role) VALUES ($1, $2, $3) RETURNING id, username, role',
        [user.username, hash, user.role]
      );
      console.log(`✅ ${result.rows[0].role.padEnd(15)} - ${result.rows[0].username}`);
    }
    
    console.log('\n📋 Récapitulatif des accès:\n');
    console.log('ADMIN (Accès complet):');
    users.filter(u => u.role === 'ADMIN').forEach(u => {
      console.log(`  - ${u.username} / ${u.password}`);
    });
    
    console.log('\nRISK_MANAGER (Gestion des risques):');
    users.filter(u => u.role === 'RISK_MANAGER').forEach(u => {
      console.log(`  - ${u.username} / ${u.password}`);
    });
    
    console.log('\nUSER (Consultation):');
    users.filter(u => u.role === 'USER').forEach(u => {
      console.log(`  - ${u.username} / ${u.password}`);
    });
    
    console.log('\n⚠️  IMPORTANT: Notez ces identifiants dans un endroit sécurisé!');
    console.log('⚠️  Changez les mots de passe après la première connexion.\n');
    
    await pool.end();
    rl.close();
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    rl.close();
    process.exit(1);
  }
}

createBankUsers();
