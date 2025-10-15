const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');

//route public 
router.get('/',categoryController.getAllCategoriesWithPlatCount);
router.get('/:id',categoryController.getCategorieById);

module.exports = router;