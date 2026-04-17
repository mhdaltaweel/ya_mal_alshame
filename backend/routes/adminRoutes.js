const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const adminController = require('../controllers/adminController');
const produitAdminController = require('../controllers/produitAdminController');
const rapportController = require('../controllers/rapportController');
const clientController = require('../controllers/clientController');


// route de test accessible par admin 2 et superAdmin 3 
router.get('/test', authMiddleware, authorize(2 , 3), adminController.testAdminAccess);

//dashboard - statistique des commades
router.get('/dashboard/stats', authMiddleware,authorize(2,3) , adminController.getDashbordStats);

// gestion des commades 
router.get('/commandes',authMiddleware , authorize(2,3), adminController.getAllCommandes);
router.get('/commandes/:id',authMiddleware,authorize(2,3) ,adminController.getCommandeDetails);
router.put('/commandes/:id/accepter',authMiddleware,authorize(2,3),adminController.accepterCommande);
router.put('/commandes/:id/annuler',authMiddleware,authorize(2,3),adminController.annulerCommande);
router.put('/commandes/:id/livraison',authMiddleware,authorize(2,3),adminController.mettreEnLivraison);

////////////////////////////////////////////////////
//      gestion des Produits Admin + SuperAdmin
////////////////////////////////////////////////////
router.get('/produits' , authMiddleware , authorize(2,3) ,produitAdminController.getAllProduitsAdmin);
router.get('/produits/categories',authMiddleware,authorize(2,3),produitAdminController.getAllCategories);
router.get('/produits/:id',authMiddleware,authorize(2,3),produitAdminController.getProduitDetailsAdmin);
router.patch('/produits/:id/disponible',authMiddleware,authorize(2,3),produitAdminController.changeAvailability);

////////////////////////////////////////////////////
//       gestion des Produits SuperAdmin
////////////////////////////////////////////////////
router.post('/produits',authMiddleware,authorize(3),produitAdminController.createProduit);
router.put('/produits/:id',authMiddleware,authorize(3),produitAdminController.updateProduit);
router.delete('/produits/:id',authMiddleware,authorize(3),produitAdminController.deleteProduit);
router.patch('/produits/:id/prix',authMiddleware,authorize(3),produitAdminController.updatePrix);
router.post('/produits/:id/promotion',authMiddleware,authorize(3),produitAdminController.setPromotion);
router.delete('/produits/:id/promotion',authMiddleware,authorize(3),produitAdminController.removePromotion);

////////////////////////////////////////////////////
//       Rapports - SuperAdmin uniquement
////////////////////////////////////////////////////
router.get('/rapports/bilan', authMiddleware, authorize(3), rapportController.getRapportBilan);
router.get('/rapports/date', authMiddleware, authorize(3), rapportController.getRapportDatePrecise);
router.get('/rapports/periode', authMiddleware, authorize(3), rapportController.getRapportPeriodePersonnalisee);
router.get('/rapports/export/pdf', authMiddleware, authorize(3), rapportController.exportRapportPDF);
router.get('/rapports/export/excel', authMiddleware, authorize(3), rapportController.exportRapportExcel);


////////////////////////////////////////////////////
//       Clients - SuperAdmin uniquement
////////////////////////////////////////////////////
router.get('/clients', authMiddleware, authorize(3), clientController.getAllClients);
router.get('/clients/:id', authMiddleware, authorize(3), clientController.getClientDetails);
router.get('/clients/:id/commandes', authMiddleware, authorize(3), clientController.getClientCommandes);


////////////////////////////////////////////////////
//      notifications
////////////////////////////////////////////////////

// SSE — notifications temps réel (admin + superAdmin)
router.get('/notifications/stream', authMiddleware, authorize(2, 3), adminController.sseStream);



module.exports = router;