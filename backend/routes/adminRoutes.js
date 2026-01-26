const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const adminController = require('../controllers/adminController');

// route de test accessible par admin 2 et superAdmin 3 
router.get('/test', authMiddleware, authorize(2 , 3), adminController.testAdminAccess);

//dashboard - statistique des commades
router.get('/dashboard/stats', authMiddleware,authorize(2,3) , adminController.getDashbordStats);

// gestion des commades 
router.get('/commandes',authMiddleware , authorize(2,3), adminController.getAllCommandes);
router.get('/commandes/:id',authMiddleware,authorize(2,3) ,adminController.getCommandeDetails);
router.put('/commandes/:id/accpter',authMiddleware,authorize(2,3),adminController.accepteCommande);
router.put('/commandes/:id/annuler',authMiddleware,authorize(2,3),adminController.annulerCommande);
router.put('/commandes/:id/livraison',authMiddleware,authorize(2,3),adminController.mettreEnLivraison);

module.exports = router;