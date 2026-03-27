const bcrypt = require('bcryptjs');
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

async function testAuth() {
  try {
    console.log('🔍 Test de connexion à la base de données...');
    
    // Test connexion
    await pool.query('SELECT NOW()');
    console.log('✅ Connexion à la base OK\n');
    
    // Vérifier si la table users existe
    const tableCheck = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'users'
      );
    `);
    
    if (!tableCheck.rows[0].exists) {
      console.log('❌ La table users n\'existe pas!');
      console.log('Exécutez d\'abord: psql -U postgres -d gestion_bancaire -f sql/schema.sql');
      process.exit(1);
    }
    
    console.log('✅ Table users existe\n');
    
    // Vérifier les utilisateurs existants
    const users = await pool.query('SELECT username, role FROM users');
    console.log('👥 Utilisateurs existants:', users.rows);
    
    // Créer un nouvel utilisateur admin
    const password = 'password123';
    const hash = await bcrypt.hash(password, 10);
    
    console.log('\n🔐 Suppression et recréation de l\'utilisateur admin...');
    
    await pool.query('DELETE FROM users WHERE username = $1', ['admin']);
    
    const result = await pool.query(
      'INSERT INTO users (username, password_hash, role) VALUES ($1, $2, $3) RETURNING id, username, role',
      ['admin', hash, 'ADMIN']
    );
    
    console.log('✅ Utilisateur créé:', result.rows[0]);
    
    // Test du mot de passe
    const testUser = await pool.query('SELECT * FROM users WHERE username = $1', ['admin']);
    const isValid = await bcrypt.compare(password, testUser.rows[0].password_hash);
    
    console.log('\n🔑 Test de validation du mot de passe:', isValid ? '✅ OK' : '❌ ÉCHEC');
    
    console.log('\n📋 Utilisez ces identifiants:');
    console.log('   Username: admin');
    console.log('   Password: password123');
    
    await pool.end();
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    console.error(error);
    process.exit(1);
  }
}

testAuth();
