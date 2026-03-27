const bcrypt = require('bcrypt');
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

async function createTestUsers() {
  try {
    const password = 'password123';
    const hash = await bcrypt.hash(password, 10);
    
    console.log('Hash généré pour "password123":', hash);
    
    // Supprimer les anciens utilisateurs
    await pool.query('DELETE FROM users');
    
    // Créer les nouveaux utilisateurs avec le bon hash
    await pool.query(`
      INSERT INTO users (username, password_hash, role) VALUES
      ('admin', $1, 'ADMIN'),
      ('gestionnaire1', $1, 'USER'),
      ('risk1', $1, 'RISK_MANAGER')
    `, [hash]);
    
    console.log('✅ Utilisateurs créés avec succès!');
    console.log('\nVous pouvez maintenant vous connecter avec:');
    console.log('Username: admin');
    console.log('Password: password123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error);
    process.exit(1);
  }
}

createTestUsers();
