require('dotenv').config();
const app = require('./src/app');
const pool = require('./src/infrastructure/database/pool');

const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {
  try {
    const client = await pool.connect();
    client.release();
    console.log('✅ PostgreSQL connecté');
  } catch (err) {
    console.error('❌ Connexion PostgreSQL échouée:', err.message);
  }
  console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
});
