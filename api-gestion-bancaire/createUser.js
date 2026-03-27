const bcrypt = require('bcryptjs');
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

async function createUser() {
  try {
    const password = 'password123';
    const hash = await bcrypt.hash(password, 10);
    
    console.log('🔐 Création de l\'utilisateur admin...');
    
    // Supprimer l'ancien admin s'il existe
    await pool.query('DELETE FROM users WHERE username = $1', ['admin']);
    
    // Créer le nouvel admin
    const result = await pool.query(
      'INSERT INTO users (username, password_hash, role) VALUES ($1, $2, $3) RETURNING *',
      ['admin', hash, 'ADMIN']
    );
    
    console.log('✅ Utilisateur créé:', result.rows[0]);
    console.log('\n📋 Identifiants de connexion:');
    console.log('   Username: admin');
    console.log('   Password: password123');
    
    await pool.end();
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    process.exit(1);
  }
}

createUser();
