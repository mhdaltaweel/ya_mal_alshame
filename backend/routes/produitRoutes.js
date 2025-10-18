const express = require('express');
const router = express.Router();
const produitController = require('../controllers/produitController');

// route public 
router.get('/',produitController.getAllProduits);
router.get('/popular',produitController.getPopularProduits);
router.get('/search', produitController.searchProduits);
router.get('/:id',produitController.getProduitById);

module.exports = router;
