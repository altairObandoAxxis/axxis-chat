const express = require('express');
const router = express.Router();

router.get('/health', (_, res) => {
  res.json({ ok: true, message: 'API funcionando 🚀' });
});

// Endpoint to expose socket actions/messages
const socketActions = require('../controllers/socketActions');
router.get('/socket-actions', (req, res) => {
  res.json(socketActions);
});

module.exports = router;
