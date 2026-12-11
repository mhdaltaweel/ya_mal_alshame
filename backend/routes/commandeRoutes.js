const express = require('express');
const router = express.Router();
const commandeController = require('../controllers/commandeController');
const authMiddleware = require('../middleware/auth');
const { body } = require('express-validator');
const {commandeLimiter} = require('../middleware/rateLimiter');

// geren toutes les routes nécessitent une authentification
router.use(authMiddleware);


// validation pour creer une commande
const createCommandeValidation =[
    body('type_commande')
        .isIn(['livraison' , 'a_emporter' , 'sur_place'])
        .withMessage('Type de commande invalide'),
    body('adresse_livraison')
        .if(body('type_commande').equals('livraison'))
        .notEmpty()
        .withMessage('adresse de livraison est requise pour une livraison')
];

router.post('/create',commandeLimiter,createCommandeValidation , commandeController.createCommande);
router.post('/calculate-frais',commandeController.calculateFrais);
router.get('/',commandeController.getMesCommande);
router.get('/:id' , commandeController.getMesCommandeDetails);
router.put('/:id/cancel' , commandeController.cancelCommande);


module.exports = router;