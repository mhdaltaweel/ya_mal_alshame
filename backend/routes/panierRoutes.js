const express = require('express');
const router = express.Router();
const panierController = require('../controllers/panierController');
const authMiddleware = require('../middleware/auth');

// ou je peux faire router.use(authMiddleware) au lieu la mettre dans chaque route
// il faut ajouter authMiddleware car on utilise userId dans le controller
// qui vient de auth "userId"
router.get('/', authMiddleware, panierController.getPanier);
router.post('/add', authMiddleware, panierController.addToPanier);
router.put('/item/:itemId', authMiddleware, panierController.updateQuantite);
router.delete('/item/:itemId', authMiddleware, panierController.removeFromPanier);
router.delete('/clear', authMiddleware, panierController.clearPanier);


module.exports = router;

