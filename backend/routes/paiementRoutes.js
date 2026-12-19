const express = require('express');
const router = express.Router();
const paiementController = require('../controllers/paiementController');
const paypalController = require('../controllers/paypalController');
const authMiddleware = require('../middleware/auth');
const { body } = require('express-validator');
const { paiementLimiter } = require('../middleware/rateLimiter');



// Routes protégées  authentification
router.post('/initier', authMiddleware, paiementController.initierPaiement);
router.get('/verifier/:tap_id', authMiddleware, paiementController.verifierPaiement);
router.get('/historique', authMiddleware, paiementController.getMesPaiements);

// PayPal (routes protégées)
router.post('/paypal/initier',
    authMiddleware,
    paiementLimiter,
    body('commande_id')
        .not().isArray().withMessage('commande invalide')
        .isInt({ min : 1 }).withMessage('commande invalide')
        .toInt(),
    paypalController.initierPaypal
);

// order_id = identifiant de l'ordre PayPal renvoyé dans l'URL de retour (?token=...)
router.post('/paypal/capturer',
    authMiddleware,
    body('order_id')
        .isString().withMessage('ordre PayPal invalide')
        .matches(/^[A-Z0-9]{10,40}$/).withMessage('ordre PayPal invalide'),
    paypalController.capturerPaypal
);

// Webhook Tap public - appelé par Tap
router.post('/webhook/tap', paiementController.webhookTap);

module.exports = router;
