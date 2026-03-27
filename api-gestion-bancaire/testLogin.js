const axios = require('axios');

async function testLogin() {
  try {
    console.log('🔐 Test de login via API...\n');
    
    const response = await axios.post('http://localhost:3000/api/auth/login', {
      username: 'admin',
      password: 'password123'
    });
    
    console.log('✅ Login réussi!');
    console.log('Token:', response.data.token);
    console.log('Role:', response.data.role);
    console.log('Username:', response.data.username);
    
  } catch (error) {
    console.error('❌ Erreur de login:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Message:', error.response.data);
    } else if (error.request) {
      console.error('Le serveur ne répond pas. Vérifiez que le backend est démarré sur le port 3000');
    } else {
      console.error(error.message);
    }
  }
}

testLogin();
