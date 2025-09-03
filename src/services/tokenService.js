// Servicio para validación de tokens
const axios = require('axios');

async function validateToken(token) {
  try {
    const response = await axios.post(process.env.TOKEN_VALIDATION_URL, {
      cmd: 'GetCurrentUser'
    }, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    if (response.data.ok) {
      return response.data.outData;
    }
    return null;
  } catch (err) {
    console.error('Token validation error', err.message);
    return null;
  }
}

module.exports = { validateToken };
