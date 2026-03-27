const bcrypt = require('bcryptjs');
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

async function createOveyUser() {
  try {
    const username = 'ovey';
    const password = 'loveme';
    const hash = await bcrypt.hash(password, 10);
    
    console.log('🔐 Création de l\'utilisateur ovey...');
    
    // Supprimer l'ancien utilisateur s'il existe
    await pool.query('DELETE FROM users WHERE username = $1', [username]);
    
    // Créer le nouvel utilisateur
    const result = await pool.query(
      'INSERT INTO users (username, password_hash, role) VALUES ($1, $2, $3) RETURNING *',
      [username, hash, 'USER']
    );
    
    console.log('✅ Utilisateur créé:', result.rows[0]);
    console.log('\n📋 Identifiants de connexion:');
    console.log('   Username: ovey');
    console.log('   Password: loveme');
    console.log('   Role: USER');
    
    await pool.end();
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    process.exit(1);
  }
}

createOveyUser();
