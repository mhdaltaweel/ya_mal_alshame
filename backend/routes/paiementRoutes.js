const express = require('express');
const router = express.Router();
const paiementController = require('../controllers/paiementController');
const authMiddleware = require('../middleware/auth');



// Routes protégées  authentification
router.post('/initier', authMiddleware, paiementController.initierPaiement);
router.get('/verifier/:tap_id', authMiddleware, paiementController.verifierPaiement);
router.get('/historique', authMiddleware, paiementController.getMesPaiements);

// Webhook Tap public - appelé par Tap
router.post('/webhook/tap', paiementController.webhookTap);

module.exports = router;
